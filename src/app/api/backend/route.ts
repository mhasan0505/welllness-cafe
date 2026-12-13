import { NextRequest, NextResponse } from "next/server";
import {
  STATUSES,
  createMessage,
  createOrder,
  getHistory,
  getMessages,
  getOrders,
  isAuthed,
  readContent,
  restoreVersion,
  saveContent,
  saveUpload,
  updateMessage,
  updateOrder,
  verifyLogin,
} from "@/lib/backendStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { headers: { "Cache-Control": "no-store" } };

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const action = p.get("action") || "";
  const key = p.get("key") || "";

  try {
    if (action === "content") {
      const content = await readContent();
      return NextResponse.json({ ok: true, content }, NO_STORE);
    }

    if (!isAuthed(key)) {
      return NextResponse.json(
        { ok: false, error: "Wrong password" },
        { status: 401, ...NO_STORE }
      );
    }

    if (action === "history") {
      const history = await getHistory();
      return NextResponse.json({ ok: true, history }, NO_STORE);
    }

    const [orders, messages] = await Promise.all([getOrders(), getMessages()]);
    return NextResponse.json(
      {
        ok: true,
        orders,
        statuses: STATUSES,
        messages,
      },
      NO_STORE
    );
  } catch (err) {
    console.error("[api/backend GET]", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Server error" },
      { status: 500, ...NO_STORE }
    );
  }
}

export async function POST(req: NextRequest) {
  let d: Record<string, unknown>;
  try {
    const raw = await req.text();
    d = JSON.parse(raw || "{}");
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  }

  const action = String(d.action || "");
  const key = String(d.key || "");

  try {
    switch (action) {
      case "login": {
        const res = verifyLogin(String(d.email || ""), key);
        return NextResponse.json(res, { status: res.ok ? 200 : 401 });
      }
      case "saveContent": {
        if (!isAuthed(key)) {
          return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
        }
        const res = await saveContent(d.content, String(d.note || ""));
        return NextResponse.json(res);
      }
      case "restore": {
        if (!isAuthed(key)) {
          return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
        }
        const res = await restoreVersion(String(d.id || ""), String(d.when || ""));
        return NextResponse.json(res);
      }
      case "upload": {
        if (!isAuthed(key)) {
          return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
        }
        const res = await saveUpload({
          mime: String(d.mime || ""),
          data: String(d.data || ""),
          name: String(d.name || ""),
        });
        return NextResponse.json(res);
      }
      case "update": {
        if (!isAuthed(key)) {
          return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
        }
        const res = await updateOrder(
          String(d.id || ""),
          d.status != null ? String(d.status) : undefined,
          d.staff != null ? String(d.staff) : undefined
        );
        return NextResponse.json(res);
      }
      case "message": {
        const res = await createMessage(d);
        return NextResponse.json(res);
      }
      case "msgUpdate": {
        if (!isAuthed(key)) {
          return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
        }
        const res = await updateMessage(String(d.id || ""), String(d.status || ""));
        return NextResponse.json(res);
      }
      default: {
        const res = await createOrder(d);
        return NextResponse.json(res);
      }
    }
  } catch (err) {
    console.error("[api/backend POST]", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Server error" },
      { status: 500, ...NO_STORE }
    );
  }
}
