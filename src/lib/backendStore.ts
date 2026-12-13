import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { ensureMysqlSchema, isMysqlConfigured } from "@/lib/db";

export const STATUSES = [
  "New",
  "Confirmed",
  "Baking",
  "Ready",
  "Completed",
  "Cancelled",
] as const;

const ALLOWED_MIMES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function getDataDir(): string {
  const configured = (process.env.DATA_DIR || "").trim();
  if (configured) return path.resolve(configured);
  return path.join(process.cwd(), ".data");
}

function getTz(): string {
  return process.env.NEXT_PUBLIC_TZ || "Asia/Dhaka";
}

function getMinDaysAhead(): number {
  const n = Number(process.env.NEXT_PUBLIC_MIN_DAYS_AHEAD);
  return Number.isFinite(n) && n >= 0 ? n : 1;
}

function getKeepVersions(): number {
  const n = Number(process.env.KEEP_VERSIONS);
  return Number.isFinite(n) && n > 0 ? n : 40;
}

function getMaxOrders10Min(): number {
  const n = Number(process.env.MAX_ORDERS_10MIN);
  return Number.isFinite(n) && n > 0 ? n : 40;
}

function getMaxMsgs10Min(): number {
  const n = Number(process.env.MAX_MSGS_10MIN);
  return Number.isFinite(n) && n > 0 ? n : 30;
}

function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || "rizvisdesign@gmail.com";
  return raw
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
}

function getAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || "Wellness@2026").trim();
}

// Simple in-memory rate limiters (10-minute windows)
const counters = new Map<string, { count: number; expiresAt: number }>();

function getCount(key: string): number {
  const entry = counters.get(key);
  if (!entry || Date.now() > entry.expiresAt) {
    counters.delete(key);
    return 0;
  }
  return entry.count;
}

function bumpCount(key: string, ttlMs = 10 * 60 * 1000): number {
  const cur = getCount(key);
  const next = cur + 1;
  counters.set(key, { count: next, expiresAt: Date.now() + ttlMs });
  return next;
}

export function checkFlood(key: string, max: number): boolean {
  if (getCount(key) >= max) return true;
  bumpCount(key);
  return false;
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function isAuthed(key?: string): boolean {
  if (getCount("auth_fails") > 20) return false;
  const pw = getAdminPassword();
  if (key && pw && !pw.startsWith("change-this") && safeEqual(String(key), pw)) {
    return true;
  }
  if (key) bumpCount("auth_fails");
  return false;
}

export function isEmailAllowed(email?: string): boolean {
  const e = String(email || "").trim().toLowerCase();
  if (!e) return false;
  return getAdminEmails().includes(e);
}

export function verifyLogin(
  email?: string,
  key?: string
): { ok: boolean; error?: string } {
  if (getCount("auth_fails") > 20) {
    return {
      ok: false,
      error: "Too many failed sign-in attempts. Please wait 10 minutes and try again.",
    };
  }
  if (!isEmailAllowed(email)) {
    bumpCount("auth_fails");
    return { ok: false, error: "Email or password is not right." };
  }
  if (!isAuthed(key)) {
    return { ok: false, error: "Email or password is not right." };
  }
  counters.delete("auth_fails");
  return { ok: true };
}

function clean(v: unknown, max = 300): string {
  return String(v == null ? "" : v)
    .replace(/[\u0000-\u0009\u000b-\u001f]/g, " ")
    .trim()
    .slice(0, max);
}

function oneLine(v: unknown, max = 300): string {
  return clean(
    String(v == null ? "" : v).replace(/[\r\n\u2028\u2029]+/g, " "),
    max
  );
}

function formatDateInTz(
  d: Date,
  tz: string
): { ymd: string; ymdd: string; full: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const map: Record<string, string> = {};
  parts.forEach((p) => {
    map[p.type] = p.value;
  });
  const y = map.year || "2026";
  const m = map.month || "01";
  const day = map.day || "01";
  const h = map.hour === "24" ? "00" : map.hour || "00";
  const min = map.minute || "00";
  return {
    ymd: `${y}-${m}-${day}`,
    ymdd: `${y.slice(-2)}${m}${day}`,
    full: `${y}-${m}-${day} ${h}:${min}`,
  };
}

function nowStr(): string {
  return formatDateInTz(new Date(), getTz()).full;
}

function tomorrowYmd(): string {
  const d = new Date(Date.now() + getMinDaysAhead() * 86400000);
  return formatDateInTz(d, getTz()).ymd;
}

async function ensureDirs() {
  const dir = getDataDir();
  await fs.mkdir(path.join(dir, "history"), { recursive: true });
  await fs.mkdir(path.join(dir, "uploads"), { recursive: true });
  return dir;
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile(filePath: string, data: unknown): Promise<void> {
  const tmp = filePath + "." + crypto.randomBytes(4).toString("hex") + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, filePath);
}

/* ---------- Content & History ---------- */

export interface HistoryEntry {
  when: string;
  note: string;
  kb: number;
  id: string;
}

export async function readContent(): Promise<Record<string, unknown> | null> {
  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT data FROM wc_content WHERE id = 1 LIMIT 1"
    );
    if (!rows.length || !rows[0].data) return null;
    try {
      return JSON.parse(String(rows[0].data));
    } catch {
      return null;
    }
  }

  const dir = getDataDir();
  return readJsonFile<Record<string, unknown> | null>(
    path.join(dir, "content.json"),
    null
  );
}

export async function saveContent(
  content: unknown,
  note?: string
): Promise<{ ok: boolean; updated?: string; error?: string }> {
  const json = JSON.stringify(content || {});
  if (json.length > 2_000_000) {
    return { ok: false, error: "Content too large" };
  }
  const when = nowStr();
  const snapId = `snap-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const cleanNote = clean(note, 200) || "Published from dashboard";
  const kb = Math.round(json.length / 102.4) / 10;
  const keep = getKeepVersions();

  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    await pool.execute(
      `INSERT INTO wc_content (id, data, updated_at) VALUES (1, ?, ?)
       ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = VALUES(updated_at)`,
      [json, when]
    );
    await pool.execute(
      `INSERT INTO wc_history (id, published_at, note, kb, data, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [snapId, when, cleanNote, kb, json, Date.now()]
    );
    // Keep only latest KEEP_VERSIONS rows
    const [allRows] = await pool.execute<RowDataPacket[]>(
      "SELECT id FROM wc_history ORDER BY created_at DESC"
    );
    if (allRows.length > keep) {
      const stale = allRows.slice(keep).map((r) => String(r.id));
      for (const oldId of stale) {
        await pool.execute("DELETE FROM wc_history WHERE id = ?", [oldId]);
      }
    }
    return { ok: true, updated: when };
  }

  const dir = await ensureDirs();
  await writeJsonFile(path.join(dir, "content.json"), content || {});
  await fs.writeFile(path.join(dir, "history", `${snapId}.json`), json, "utf8");

  const histPath = path.join(dir, "history.json");
  const hist = await readJsonFile<HistoryEntry[]>(histPath, []);
  hist.push({ when, note: cleanNote, kb, id: snapId });

  if (hist.length > keep) {
    const removed = hist.splice(0, hist.length - keep);
    for (const r of removed) {
      await fs.unlink(path.join(dir, "history", `${r.id}.json`)).catch(() => {});
    }
  }
  await writeJsonFile(histPath, hist);
  return { ok: true, updated: when };
}

export async function getHistory(): Promise<HistoryEntry[]> {
  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT id, published_at, note, kb FROM wc_history ORDER BY created_at DESC"
    );
    return rows.map((r) => ({
      id: String(r.id),
      when: String(r.published_at),
      note: String(r.note),
      kb: Number(r.kb) || 0,
    }));
  }

  const dir = getDataDir();
  const hist = await readJsonFile<HistoryEntry[]>(
    path.join(dir, "history.json"),
    []
  );
  return [...hist].reverse();
}

export async function restoreVersion(
  id?: string,
  when?: string
): Promise<{ ok: boolean; updated?: string; error?: string }> {
  const cleanId = String(id || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!cleanId) return { ok: false, error: "Version not found" };

  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT data FROM wc_history WHERE id = ? LIMIT 1",
      [cleanId]
    );
    if (!rows.length || !rows[0].data) {
      return { ok: false, error: "Version not found" };
    }
    try {
      const parsed = JSON.parse(String(rows[0].data));
      return saveContent(parsed, `Restored version from ${clean(when, 40)}`);
    } catch {
      return { ok: false, error: "Version not found" };
    }
  }

  const dir = getDataDir();
  try {
    const raw = await fs.readFile(
      path.join(dir, "history", `${cleanId}.json`),
      "utf8"
    );
    const parsed = JSON.parse(raw);
    return saveContent(parsed, `Restored version from ${clean(when, 40)}`);
  } catch {
    return { ok: false, error: "Version not found" };
  }
}

/* ---------- Media Uploads ---------- */

export async function saveUpload(d: {
  mime?: string;
  data?: string;
  name?: string;
}): Promise<{ ok: boolean; url?: string; id?: string; error?: string }> {
  const mime = clean(d.mime, 60);
  const ext = ALLOWED_MIMES[mime];
  if (!ext) {
    return { ok: false, error: "Only JPG, PNG, WebP, GIF, MP4 or WebM" };
  }
  const buf = Buffer.from(String(d.data || ""), "base64");
  if (buf.length > 45 * 1024 * 1024) {
    return { ok: false, error: "File is larger than 45 MB" };
  }
  const baseName = (
    clean(d.name, 80)
      .replace(/\.[^.]+$/, "")
      .replace(/[^\w-]+/g, "-") || "upload"
  ).slice(0, 60);
  const fileName = `${Date.now()}-${baseName}${ext}`;

  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    await pool.execute(
      "INSERT INTO wc_media (id, mime, data, created_at) VALUES (?, ?, ?, ?)",
      [fileName, mime, buf, Date.now()]
    );
    return {
      ok: true,
      url: `/api/media/${encodeURIComponent(fileName)}`,
      id: fileName,
    };
  }

  const dir = await ensureDirs();
  await fs.writeFile(path.join(dir, "uploads", fileName), buf);
  return {
    ok: true,
    url: `/api/media/${encodeURIComponent(fileName)}`,
    id: fileName,
  };
}

export async function readMediaFile(
  rawFile: string
): Promise<{ buf: Buffer; mime: string } | null> {
  const safe = path.basename(rawFile).replace(/[^a-zA-Z0-9._-]/g, "");
  if (!safe || safe !== rawFile) return null;

  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT mime, data FROM wc_media WHERE id = ? LIMIT 1",
      [safe]
    );
    if (!rows.length || !rows[0].data) return null;
    const rawBuf = rows[0].data;
    return {
      buf: Buffer.isBuffer(rawBuf) ? rawBuf : Buffer.from(rawBuf),
      mime: String(rows[0].mime || "application/octet-stream"),
    };
  }

  const ext = path.extname(safe).toLowerCase();
  const mime = EXT_TO_MIME[ext];
  if (!mime) return null;
  const filePath = path.join(getDataDir(), "uploads", safe);
  try {
    const buf = await fs.readFile(filePath);
    return { buf, mime };
  } catch {
    return null;
  }
}

/* ---------- Cake Orders ---------- */

export interface OrderRecord {
  id: string;
  received: string;
  status: string;
  name: string;
  phone: string;
  date: string;
  method: string;
  where: string;
  items: string;
  total: number;
  message: string;
  note: string;
  staff: string;
  updated: string;
}

export async function createOrder(d: Record<string, unknown>): Promise<{
  ok: boolean;
  id?: string;
  error?: string;
}> {
  if (clean(d.website)) return { ok: true, id: "-" };
  const rawItems = Array.isArray(d.items) ? d.items : [];
  if (!rawItems.length) return { ok: false, error: "No items" };
  const name = oneLine(d.name, 80);
  const phone = oneLine(d.phone, 20);
  if (!name || phone.replace(/\D/g, "").length < 10) {
    return { ok: false, error: "Missing name or phone" };
  }
  const when = oneLine(d.date, 12);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(when)) {
    return { ok: false, error: "Pick a date for the cake" };
  }
  const minDay = tomorrowYmd();
  if (when < minDay) {
    return {
      ok: false,
      error: `Cakes need at least 1 day. Please pick ${minDay} or later.`,
    };
  }
  if (checkFlood("orders_10m", getMaxOrders10Min())) {
    return { ok: false, error: "Too many orders right now. Please call us." };
  }

  const itemsText = rawItems
    .slice(0, 30)
    .map((x: Record<string, unknown>) => {
      const sz = clean(x.size, 10);
      return `${clean(x.q, 3)} × ${clean(x.name, 60)}${
        sz ? ` (${sz})` : ""
      } – ${clean(x.line, 12)}`;
    })
    .join("\n");

  const now = formatDateInTz(new Date(), getTz());
  const id = `WC-${now.ymdd}-${Math.floor(1000 + Math.random() * 9000)}`;
  const record: OrderRecord = {
    id,
    received: now.full,
    status: "New",
    name,
    phone,
    date: when,
    method: oneLine(d.method, 12) || "Pickup",
    where: clean(d.where, 300),
    items: itemsText,
    total: Number(d.total) || 0,
    message: oneLine(d.message, 60),
    note: clean(d.note, 600),
    staff: "",
    updated: now.full,
  };

  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    await pool.execute(
      `INSERT INTO wc_orders
        (id, received, status, name, phone, need_date, method, where_text, items, total, message, note, staff, updated, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.received,
        record.status,
        record.name,
        record.phone,
        record.date,
        record.method,
        record.where,
        record.items,
        record.total,
        record.message,
        record.note,
        record.staff,
        record.updated,
        Date.now(),
      ]
    );
    return { ok: true, id };
  }

  const dir = await ensureDirs();
  const ordersPath = path.join(dir, "orders.json");
  const orders = await readJsonFile<OrderRecord[]>(ordersPath, []);
  orders.push(record);
  await writeJsonFile(ordersPath, orders);
  return { ok: true, id };
}

export async function getOrders(): Promise<OrderRecord[]> {
  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT id, received, status, name, phone, need_date, method, where_text, items, total, message, note, staff, updated FROM wc_orders ORDER BY created_at DESC"
    );
    return rows.map((r) => ({
      id: String(r.id),
      received: String(r.received),
      status: String(r.status),
      name: String(r.name),
      phone: String(r.phone),
      date: String(r.need_date),
      method: String(r.method),
      where: String(r.where_text),
      items: String(r.items),
      total: Number(r.total) || 0,
      message: String(r.message || ""),
      note: String(r.note || ""),
      staff: String(r.staff || ""),
      updated: String(r.updated),
    }));
  }

  const dir = getDataDir();
  const orders = await readJsonFile<OrderRecord[]>(
    path.join(dir, "orders.json"),
    []
  );
  return [...orders].reverse();
}

export async function updateOrder(
  id?: string,
  status?: string,
  staff?: string
): Promise<{ ok: boolean; error?: string }> {
  const validStatus =
    !!status && (STATUSES as readonly string[]).includes(status);
  if (!validStatus && staff == null) {
    return { ok: false, error: "Bad status" };
  }

  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    const sets: string[] = [];
    const params: string[] = [];
    if (validStatus && status) {
      sets.push("status = ?");
      params.push(status);
    }
    if (staff != null) {
      sets.push("staff = ?");
      params.push(clean(staff, 400));
    }
    sets.push("updated = ?");
    params.push(nowStr());
    params.push(String(id || ""));

    const [res] = await pool.execute<ResultSetHeader>(
      `UPDATE wc_orders SET ${sets.join(", ")} WHERE id = ?`,
      params
    );
    if (!res.affectedRows) return { ok: false, error: "Order not found" };
    return { ok: true };
  }

  const dir = await ensureDirs();
  const ordersPath = path.join(dir, "orders.json");
  const orders = await readJsonFile<OrderRecord[]>(ordersPath, []);
  const target = orders.find((o) => String(o.id) === String(id));
  if (!target) return { ok: false, error: "Order not found" };
  if (validStatus && status) target.status = status;
  if (staff != null) target.staff = clean(staff, 400);
  target.updated = nowStr();
  await writeJsonFile(ordersPath, orders);
  return { ok: true };
}

/* ---------- Contact Messages ---------- */

export interface MessageRecord {
  id: string;
  received: string;
  status: string;
  name: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
}

export async function createMessage(d: Record<string, unknown>): Promise<{
  ok: boolean;
  id?: string;
  error?: string;
}> {
  if (clean(d.website)) return { ok: true, id: "-" };
  const name = oneLine(d.name, 80);
  const phone = oneLine(d.phone, 20);
  const email = oneLine(d.email, 120);
  const msg = clean(d.message, 1500);
  if (!name || !msg) return { ok: false, error: "Missing name or message" };
  if (
    phone.replace(/\D/g, "").length < 10 &&
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
  ) {
    return { ok: false, error: "Add a phone or email" };
  }
  if (checkFlood("msgs_10m", getMaxMsgs10Min())) {
    return {
      ok: false,
      error: "Too many messages right now. Please call us.",
    };
  }

  const now = formatDateInTz(new Date(), getTz());
  const id = `MSG-${now.ymdd}-${Math.floor(1000 + Math.random() * 9000)}`;
  const record: MessageRecord = {
    id,
    received: now.full,
    status: "New",
    name,
    phone,
    email,
    topic: oneLine(d.topic, 40) || "General",
    message: msg,
  };

  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    await pool.execute(
      `INSERT INTO wc_messages
        (id, received, status, name, phone, email, topic, message, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.received,
        record.status,
        record.name,
        record.phone,
        record.email,
        record.topic,
        record.message,
        Date.now(),
      ]
    );
    return { ok: true, id };
  }

  const dir = await ensureDirs();
  const msgsPath = path.join(dir, "messages.json");
  const msgs = await readJsonFile<MessageRecord[]>(msgsPath, []);
  msgs.push(record);
  await writeJsonFile(msgsPath, msgs);
  return { ok: true, id };
}

export async function getMessages(): Promise<MessageRecord[]> {
  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT id, received, status, name, phone, email, topic, message FROM wc_messages ORDER BY created_at DESC LIMIT 300"
    );
    return rows.map((r) => ({
      id: String(r.id),
      received: String(r.received),
      status: String(r.status),
      name: String(r.name),
      phone: String(r.phone || ""),
      email: String(r.email || ""),
      topic: String(r.topic || "General"),
      message: String(r.message),
    }));
  }

  const dir = getDataDir();
  const msgs = await readJsonFile<MessageRecord[]>(
    path.join(dir, "messages.json"),
    []
  );
  return [...msgs].reverse().slice(0, 300);
}

export async function updateMessage(
  id?: string,
  status?: string
): Promise<{ ok: boolean; error?: string }> {
  if (!status || !["New", "Done"].includes(status)) {
    return { ok: false, error: "Bad status" };
  }

  if (isMysqlConfigured()) {
    const pool = await ensureMysqlSchema();
    const [res] = await pool.execute<ResultSetHeader>(
      "UPDATE wc_messages SET status = ? WHERE id = ?",
      [status, String(id || "")]
    );
    if (!res.affectedRows) return { ok: false, error: "Message not found" };
    return { ok: true };
  }

  const dir = await ensureDirs();
  const msgsPath = path.join(dir, "messages.json");
  const msgs = await readJsonFile<MessageRecord[]>(msgsPath, []);
  const target = msgs.find((m) => String(m.id) === String(id));
  if (!target) return { ok: false, error: "Message not found" };
  target.status = status;
  await writeJsonFile(msgsPath, msgs);
  return { ok: true };
}
