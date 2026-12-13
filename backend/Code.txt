/**
 * Wellness Cafe – website backend (Google Apps Script + Google Sheet + Google Drive)
 *
 * What it does
 *   • Website content (texts, hero, menu, cakes, outlets, press, FAQ, settings) – edited in admin.html, saved to Drive
 *   • Photo / video uploads from the dashboard – stored in a Drive folder, shared as view-only links
 *   • Cake orders – saved to the "Orders" sheet, optional email for each new order
 *   • Contact messages – saved to the "Messages" sheet, email for each new message
 *   • Version history – every publish keeps a snapshot you can restore from the dashboard
 *
 * Setup (once): see SETUP.txt. In short – paste this file into Extensions → Apps Script of a Google Sheet,
 * set ADMIN_EMAILS, ADMIN_PASSWORD and NOTIFY_EMAIL, then Deploy → New deployment → Web app (Execute as: Me, Access: Anyone).
 */
const ADMIN_PASSWORD = 'WC-6FuYJzllLwKoIDIf';          // staff use this to sign in to admin.html
const NOTIFY_EMAIL = 'rizvisdesign@gmail.com';         // new orders and messages are emailed here – blank = no email
const ADMIN_EMAILS = 'rizvisdesign@gmail.com';         // who can sign in to admin.html – add more, separated by commas
const FOLDER_NAME = 'Wellness Cafe Website';                // Drive folder for content, history and uploads
const KEEP_VERSIONS = 40;                                   // how many published versions to keep
const TZ = 'Asia/Dhaka';                                    // order IDs, dates and times use Bangladesh time
const MIN_DAYS_AHEAD = 1;                                   // every cake must be ordered at least 1 day ahead
const MAX_ORDERS_10MIN = 40, MAX_MSGS_10MIN = 30;           // flood guard for the public forms

const ORDERS = 'Orders', HISTORY = 'Content history', MESSAGES = 'Messages';
const MSG_HEAD = ['Message ID','Received','Status','Name','Phone','Email','Topic','Message'];
const HEAD = ['Order ID','Received','Status','Name','Phone','Need by','Method','Outlet / Address','Items','Total (BDT)','Message on cake','Instructions','Staff note','Updated'];
const STATUSES = ['New','Confirmed','Baking','Ready','Completed','Cancelled'];
const PROPS = PropertiesService.getScriptProperties();

/* ---------- helpers ---------- */
function out_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function one_(v, n) { return clean_(String(v == null ? '' : v).replace(/[\r\n\u2028\u2029]+/g, ' '), n); }   // single-line fields (names, phones, subjects)
function clean_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n || 300); }
function cell_(v) { v = String(v == null ? '' : v); return v ? "'" + v : ''; }   // store as plain text: keeps dates/phones as typed and blocks formulas
function mail_(o) { try { MailApp.sendEmail(o); } catch (e) { console.warn('Mail failed: ' + e); } }   // a mail problem never loses an order
function now_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }
function sheet_(name, head) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight('bold'); }
  return sh;
}
function folder_(sub) {
  let id = PROPS.getProperty('folder'), f = null;
  if (id) { try { f = DriveApp.getFolderById(id); } catch (e) { f = null; } }
  if (!f) { f = DriveApp.createFolder(FOLDER_NAME); PROPS.setProperty('folder', f.getId()); }
  if (!sub) return f;
  const it = f.getFoldersByName(sub);
  return it.hasNext() ? it.next() : f.createFolder(sub);
}
function authed_(key) {
  const c = CacheService.getScriptCache(), fails = Number(c.get('fails') || 0);
  if (fails > 20) return false;                         // slow down guessing: 20 wrong tries locks sign-in for 10 minutes
  if (key === ADMIN_PASSWORD && ADMIN_PASSWORD.indexOf('change-this') !== 0) return true;
  if (key) c.put('fails', String(fails + 1), 600);     // an empty key (a bot opening the link) is not a guess
  return false;
}
function emailOk_(email) {
  const e = String(email || '').trim().toLowerCase();
  return !!e && ADMIN_EMAILS.toLowerCase().split(',').map(function(x){ return x.trim(); }).indexOf(e) >= 0;
}
function login_(d) {
  if (!emailOk_(d.email)) {
    const c = CacheService.getScriptCache(); c.put('fails', String(Number(c.get('fails') || 0) + 1), 600);
    return out_({ok:false, error:'Wrong email or password'});
  }
  return authed_(d.key) ? out_({ok:true}) : out_({ok:false, error:'Wrong email or password'});
}
function flood_(key, max) {                             // true when a public form is being flooded
  const c = CacheService.getScriptCache(), n = Number(c.get(key) || 0);
  if (n >= max) return true;
  c.put(key, String(n + 1), 600); return false;
}
function tomorrow_() { return Utilities.formatDate(new Date(Date.now() + MIN_DAYS_AHEAD * 86400000), TZ, 'yyyy-MM-dd'); }
function deny_() { return out_({ok:false, error:'Wrong password'}); }

/* ---------- content ---------- */
function contentFile_() {
  const id = PROPS.getProperty('content');
  if (id) { try { return DriveApp.getFileById(id); } catch (e) {} }
  return null;
}
function readContent_() {
  const c = CacheService.getScriptCache(), n = Number(c.get('content_n') || 0);
  if (n) {
    let s = ''; const parts = c.getAll(Array.from({length:n}, (_, i) => 'content_' + i));
    for (let i = 0; i < n; i++) { if (parts['content_' + i] == null) { s = null; break; } s += parts['content_' + i]; }
    if (s) return s;
  }
  const f = contentFile_(); if (!f) return null;
  const s = f.getBlob().getDataAsString('UTF-8'); cacheContent_(s); return s;
}
function cacheContent_(s) {
  const c = CacheService.getScriptCache(), size = 30000, map = {}; let n = 0;   // 30k chars stays under the 100 KB cache limit even for Bangla text
  for (let i = 0; i < s.length; i += size) map['content_' + (n++)] = s.slice(i, i + size);
  map.content_n = String(n);
  try { c.putAll(map, 21600); } catch (e) { try { c.remove('content_n'); } catch (x) {} }
}
function saveContent_(d) {
  if (!authed_(d.key)) return deny_();
  const json = JSON.stringify(d.content || {});
  if (json.length > 2000000) return out_({ok:false, error:'Content too large'});
  const when = now_(), f = contentFile_();
  if (f) f.setContent(json); else PROPS.setProperty('content', folder_().createFile('content.json', json, 'application/json').getId());
  cacheContent_(json);
  const snap = folder_('history').createFile('content-' + when.replace(/[: ]/g, '-') + '.json', json, 'application/json');
  const sh = sheet_(HISTORY, ['Published','Note','Size (KB)','Snapshot file id']);
  sh.appendRow([cell_(when), cell_(clean_(d.note, 200) || 'Published from dashboard'), Math.round(json.length / 102.4) / 10, snap.getId()]);
  const extra = sh.getLastRow() - 1 - KEEP_VERSIONS;
  if (extra > 0) {
    sh.getRange(2, 4, extra, 1).getValues().forEach(function(r){ try { DriveApp.getFileById(r[0]).setTrashed(true); } catch (e) {} });
    sh.deleteRows(2, extra);
  }
  return out_({ok:true, updated:when});
}
function history_() {
  const sh = sheet_(HISTORY, ['Published','Note','Size (KB)','Snapshot file id']);
  const v = sh.getDataRange().getDisplayValues(); v.shift();
  return v.map(function(r){ return {when:r[0], note:r[1], kb:r[2], id:r[3]}; }).reverse();
}
function restore_(d) {
  if (!authed_(d.key)) return deny_();
  const ids = sheet_(HISTORY, ['Published','Note','Size (KB)','Snapshot file id']).getDataRange().getDisplayValues().map(function(r){ return r[3]; });
  if (!d.id || ids.indexOf(String(d.id)) < 1) return out_({ok:false, error:'Version not found'});
  let s; try { s = DriveApp.getFileById(d.id).getBlob().getDataAsString('UTF-8'); } catch (e) { return out_({ok:false, error:'Version not found'}); }
  return saveContent_({key:d.key, content:JSON.parse(s), note:'Restored version from ' + clean_(d.when, 40)});
}

/* ---------- uploads ---------- */
function upload_(d) {
  if (!authed_(d.key)) return deny_();
  const mime = clean_(d.mime, 60);
  if (!/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm))$/.test(mime)) return out_({ok:false, error:'Only JPG, PNG, WebP, GIF, MP4 or WebM'});
  const bytes = Utilities.base64Decode(d.data || '');
  if (bytes.length > 45 * 1024 * 1024) return out_({ok:false, error:'File is larger than 45 MB'});
  const name = clean_(d.name, 80).replace(/[^\w.\-]+/g, '-') || 'upload';
  const f = folder_('media').createFile(Utilities.newBlob(bytes, mime, Date.now() + '-' + name));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const id = f.getId();
  const url = mime.indexOf('image/') === 0 ? 'https://lh3.googleusercontent.com/d/' + id : 'https://drive.google.com/uc?export=download&id=' + id;
  return out_({ok:true, url:url, id:id});
}

/* ---------- orders ---------- */
function newOrder_(d) {
  if (clean_(d.website)) return out_({ok:true, id:'-'});            // spam trap
  if (!Array.isArray(d.items) || !d.items.length) return out_({ok:false, error:'No items'});
  if (!one_(d.name) || one_(d.phone).replace(/\D/g, '').length < 10) return out_({ok:false, error:'Missing name or phone'});
  const when = one_(d.date, 12);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(when)) return out_({ok:false, error:'Pick a date for the cake'});
  if (when < tomorrow_()) return out_({ok:false, error:'Cakes need at least 1 day. Please pick ' + tomorrow_() + ' or later.'});
  if (flood_('orders_10m', MAX_ORDERS_10MIN)) return out_({ok:false, error:'Too many orders right now. Please call us.'});
  const items = d.items.slice(0, 30).map(function(x){ return clean_(x.q, 3) + ' × ' + clean_(x.name, 60) + (clean_(x.size, 10) ? ' (' + clean_(x.size, 10) + ')' : '') + ' – ' + clean_(x.line, 12); }).join('\n');
  const total = Number(d.total) || 0;
  const id = 'WC-' + Utilities.formatDate(new Date(), TZ, 'yyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000);
  const now = now_();
  const method = one_(d.method, 12), corp = method === 'Corporate';
  sheet_(ORDERS, HEAD).appendRow([id, cell_(now), 'New', cell_(one_(d.name, 80)), cell_(one_(d.phone, 20)), cell_(when), cell_(method),
    cell_(clean_(d.where, 300)), cell_(items), total, cell_(one_(d.message, 60)), cell_(clean_(d.note, 600)), '', cell_(now)]);
  if (NOTIFY_EMAIL) {
    mail_({to: NOTIFY_EMAIL, subject: (corp ? 'Corporate cake request ' + id : 'New cake order ' + id + ' – ৳' + total),
      body: (corp ? 'Corporate quote request ' : 'Order ') + id + '\n\n' + items + (corp ? '' : '\nTotal: ৳' + total) +
        '\n\nName: ' + one_(d.name, 80) + '\nPhone: ' + one_(d.phone, 20) + '\nNeed by: ' + when +
        '\n' + (corp ? 'Company' : method) + ': ' + clean_(d.where, 300) + (d.message ? '\nMessage on cake: ' + one_(d.message, 60) : '') + (d.note ? '\nInstructions: ' + clean_(d.note, 600) : '') +
        '\n\nOpen the dashboard to confirm it.'});
  }
  return out_({ok:true, id:id});
}
function orders_() {
  const v = sheet_(ORDERS, HEAD).getDataRange().getDisplayValues(); v.shift();
  return v.map(function(r){ return {id:r[0], received:r[1], status:r[2], name:r[3], phone:r[4], date:r[5], method:r[6], where:r[7], items:r[8], total:Number(String(r[9]).replace(/[^0-9.]/g, '')) || 0, message:r[10], note:r[11], staff:r[12], updated:r[13]}; }).reverse();
}
/* ---------- contact messages ---------- */
function newMessage_(d) {
  if (clean_(d.website)) return out_({ok:true, id:'-'});            // spam trap
  const name = one_(d.name, 80), phone = one_(d.phone, 20), email = one_(d.email, 120), msg = clean_(d.message, 1500);
  if (!name || !msg) return out_({ok:false, error:'Missing name or message'});
  if (phone.replace(/\D/g, '').length < 10 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out_({ok:false, error:'Add a phone or email'});
  if (flood_('msgs_10m', MAX_MSGS_10MIN)) return out_({ok:false, error:'Too many messages right now. Please call us.'});
  const id = 'MSG-' + Utilities.formatDate(new Date(), TZ, 'yyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000);
  const topic = one_(d.topic, 40) || 'General';
  sheet_(MESSAGES, MSG_HEAD).appendRow([id, cell_(now_()), 'New', cell_(name), cell_(phone), cell_(email), cell_(topic), cell_(msg)]);
  if (NOTIFY_EMAIL) {
    const m = {to: NOTIFY_EMAIL, subject: 'Website message (' + topic + ') from ' + name,
      body: msg + '\n\n— ' + name + (phone ? '\nPhone: ' + phone : '') + (email ? '\nEmail: ' + email : '') + '\n' + id};
    if (email) m.replyTo = email;
    mail_(m);
  }
  return out_({ok:true, id:id});
}
function messages_() {
  const v = sheet_(MESSAGES, MSG_HEAD).getDataRange().getDisplayValues(); v.shift();
  return v.map(function(r){ return {id:r[0], received:r[1], status:r[2], name:r[3], phone:r[4], email:r[5], topic:r[6], message:r[7]}; }).reverse().slice(0, 300);
}
function updateMessage_(d) {
  if (!authed_(d.key)) return deny_();
  if (['New','Done'].indexOf(d.status) < 0) return out_({ok:false, error:'Bad status'});
  const sh = sheet_(MESSAGES, MSG_HEAD), ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(d.id)) { sh.getRange(i + 2, 3).setValue(d.status); return out_({ok:true}); }
  return out_({ok:false, error:'Message not found'});
}
function updateOrder_(d) {
  if (!authed_(d.key)) return deny_();
  if (STATUSES.indexOf(d.status) < 0 && d.staff == null) return out_({ok:false, error:'Bad status'});
  const sh = sheet_(ORDERS, HEAD), ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(d.id)) {
      const row = i + 2;
      if (STATUSES.indexOf(d.status) >= 0) sh.getRange(row, 3).setValue(d.status);
      if (d.staff != null) sh.getRange(row, 13).setValue(cell_(clean_(d.staff, 400)));
      sh.getRange(row, 14).setValue(cell_(now_()));
      return out_({ok:true});
    }
  }
  return out_({ok:false, error:'Order not found'});
}

/* ---------- routes ---------- */
function doGet(e) {
  const p = e.parameter || {};
  if (p.action === 'content') {                       // public: the website reads its content here
    const s = readContent_();
    return out_({ok:true, content: s ? JSON.parse(s) : null});
  }
  if (!authed_(p.key)) return deny_();
  if (p.action === 'history') return out_({ok:true, history:history_()});
  return out_({ok:true, orders:orders_(), statuses:STATUSES, messages:messages_()});   // default: orders + messages (dashboard)
}
function doPost(e) {
  let d; try { d = JSON.parse(e.postData.contents || '{}'); } catch (err) { return out_({ok:false, error:'Bad request'}); }
  if (d.action === 'upload') return upload_(d);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return out_({ok:false, error:'Busy, please try again'});
  try {
    switch (d.action) {
      case 'login':       return login_(d);
      case 'saveContent': return saveContent_(d);
      case 'restore':     return restore_(d);
      case 'update':      return updateOrder_(d);
      case 'message':     return newMessage_(d);
      case 'msgUpdate':   return updateMessage_(d);
      default:            return newOrder_(d);
    }
  } catch (err) {
    return out_({ok:false, error:String(err)});
  } finally { lock.releaseLock(); }
}
