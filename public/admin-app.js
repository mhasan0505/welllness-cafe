(function(){
'use strict';
var D = window.WC_DEFAULT, META = window.WC_META || {text:[], img:[], pages:{}}, ICONS = window.WC_ICONS || {};
var EP = '', KEY = '', MODE = 'remote';
var published = null, draft = null, ORDERS = [], MESSAGES = [], mfilter = 'New', STATUSES = ['New','Confirmed','Baking','Ready','Completed','Cancelled'];
var view = 'overview', ofilter = 'All', cur = null, timer = null, pageTab = 'home';
var $ = function(id){ return document.getElementById(id); };
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function clone(x){ return JSON.parse(JSON.stringify(x)); }
function isObj(x){ return x && typeof x === 'object' && !Array.isArray(x); }
function merge(base, over){ if (!isObj(over)) return clone(base); var r = clone(base), k; for (k in over) r[k] = (isObj(over[k]) && isObj(base[k])) ? merge(base[k], over[k]) : clone(over[k]); return r; }
function ls(k, v){ try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
function tk(n){ return '৳' + Number(n || 0).toLocaleString('en-US'); }
function toast(t){ var el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(el._t); el._t = setTimeout(function(){ el.hidden = true; }, 2600); }
function icon(n){ return '<svg class="i"><use href="#i-' + n + '"/></svg>'; }
function todayStr(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function nice(d){ if (!d) return ''; var x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short'}); }
function copy(t){ var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject(); p.then(function(){ toast('Copied'); }, function(){ toast('Copy is not allowed here'); }); }
function keys(p){ var m = /^(text|img)\.(.+)$/.exec(p); return m ? [m[1], m[2]] : p.split('.'); }
function getPath(o, p){ return keys(p).reduce(function(a, k){ return a == null ? a : a[k]; }, o); }
function setPath(o, p, v){ var ks = keys(p), last = ks.pop(), t = ks.reduce(function(a, k){ if (a[k] == null) a[k] = /^\d+$/.test(k) ? [] : {}; return a[k]; }, o); t[last] = v; }
// rich text <-> simple: *accent* for <em>, new line for <br>
function toPlain(h){ return String(h || '').replace(/<em>(.*?)<\/em>/g, '*$1*').replace(/<br\s*\/?>/g, '\n').replace(/<span data-s="\w+">(.*?)<\/span>/g, '$1').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' '); }
function toHtml(p){ return esc(p).replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>'); }

/* ---------------- backend ---------------- */
function parseJson(r){
  return r.text().then(function(t){
    var d;
    try { d = JSON.parse(t); }
    catch (e) {
      var err = new Error('Server returned an unexpected response (' + r.status + ')');
      err.status = r.status;
      throw err;
    }
    return { status: r.status, data: d };
  });
}
function api(body){
  return fetch(EP, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(body)}).then(parseJson).then(function(res){
    var d = res.data;
    if (!d || !d.ok) {
      var err = new Error((d && d.error) || 'Request failed');
      err.status = res.status;
      throw err;
    }
    return d;
  });
}
function apiGet(q){
  return fetch(EP + (EP.indexOf('?') < 0 ? '?' : '&') + q + '&t=' + Date.now()).then(parseJson).then(function(res){
    var d = res.data;
    if (!d || !d.ok) {
      var err = new Error((d && d.error) || 'Request failed');
      err.status = res.status;
      throw err;
    }
    return d;
  });
}
function loadContent(){
  if (MODE === 'local') { var l = ls('wc_cms_local'); published = merge(D, l ? (l.data || l) : {}); return Promise.resolve(); }
  return apiGet('action=content').then(function(d){ published = merge(D, d.content || {}); });
}
function loadOrders(){
  if (MODE === 'local') { ORDERS = []; MESSAGES = []; return Promise.resolve(); }
  return apiGet('key=' + encodeURIComponent(KEY)).then(function(d){ ORDERS = d.orders || []; MESSAGES = d.messages || []; if (d.statuses) STATUSES = d.statuses; badge(); });
}
function badge(){ var n = ORDERS.filter(function(o){ return o.status === 'New'; }).length; $('navNew').textContent = n; $('navNew').hidden = !n; var m = MESSAGES.filter(function(o){ return o.status !== 'Done'; }).length; $('navMsg').textContent = m; $('navMsg').hidden = !m; }

/* ---------------- draft state ---------------- */
function dirty(){ return JSON.stringify(draft) !== JSON.stringify(published); }
function saveDraft(){ ls('wc_cms_draft', {base: JSON.stringify(published).length, data: draft}); }
function changed(){
  saveDraft();
  var d = dirty(), st = $('saveSt');
  st.classList.toggle('dirty', d); st.querySelector('span').textContent = d ? 'Unpublished changes' : 'All changes published';
  $('publishBtn').disabled = !d; $('discardBtn').hidden = !d;
}
function publish(){
  var btn = $('publishBtn'); btn.disabled = true; btn.textContent = 'Publishing…';
  var data = draft;
  var p = MODE === 'local' ? (ls('wc_cms_local', {data:data, t:Date.now()}), Promise.resolve()) : api({action:'saveContent', key:KEY, content:data, note:'Published from dashboard'});
  p.then(function(){
    published = clone(draft); ls('wc_cms_draft', null);
    if (MODE === 'remote') ls('wc_cms_cache', {t: Date.now(), data: published});
    toast(MODE === 'local' ? 'Saved in this browser' : 'Published. The website now shows your changes.');
  }, function(e){ toast('Could not publish: ' + e.message); })
  .then(function(){ btn.textContent = 'Publish'; changed(); if (view === 'history') render(); });
}
$('publishBtn').addEventListener('click', publish);
$('discardBtn').addEventListener('click', function(){
  confirmBox('Discard changes?', 'Everything you changed since the last publish will be lost.', 'Discard', function(){ draft = clone(published); changed(); render(); toast('Changes discarded'); });
});
$('previewBtn').addEventListener('click', function(){ ls('wc_cms_preview', {data:draft, t:Date.now()}); });

/* ---------------- uploads ---------------- */
var pickCb = null;
$('filePick').addEventListener('change', function(){ var f = this.files[0]; this.value = ''; if (f && pickCb) pickCb(f); });
function pickFile(accept, cb){ var fp = $('filePick'); fp.accept = accept; pickCb = cb; fp.click(); }
function shrinkImage(file, max, cb){
  var img = new Image(), url = URL.createObjectURL(file);
  img.onload = function(){
    var s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    var x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    var type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    cb(c.toDataURL(type, .86), type);
  };
  img.onerror = function(){ toast('Could not read that image'); };
  img.src = url;
}
function upload(kind, cb){
  pickFile(kind === 'video' ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp', function(f){
    if (kind === 'video') {
      if (MODE === 'local') { toast('Video upload needs the backend. Paste a video link instead.'); return; }
      if (f.size > 45 * 1024 * 1024) { toast('Video is larger than 45 MB. Compress it first.'); return; }
      var r = new FileReader();
      r.onload = function(){ send(String(r.result).split(',')[1], f.type, f.name); };
      r.readAsDataURL(f); return;
    }
    shrinkImage(f, MODE === 'local' ? 1400 : 2200, function(dataUrl, type){
      if (MODE === 'local') { cb(dataUrl); toast('Image added'); return; }
      send(dataUrl.split(',')[1], type, f.name.replace(/\.\w+$/, '') + (type === 'image/png' ? '.png' : '.jpg'));
    });
  });
  function send(b64, type, name){
    var m = modal('<h3>Uploading…</h3><p>' + esc(name) + '</p><div class="prog"><i></i></div>', true);
    api({action:'upload', key:KEY, data:b64, mime:type, name:name}).then(function(d){ m.close(); cb(d.url); toast('Uploaded'); }, function(e){ m.close(); toast('Upload failed: ' + e.message); });
  }
}

/* ---------------- modal / confirm ---------------- */
function modal(html, noClose){
  var bg = document.createElement('div'); bg.className = 'modal-bg'; bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
  document.body.appendChild(bg);
  var api = {el: bg, close: function(){ bg.remove(); }};
  if (!noClose) bg.addEventListener('click', function(e){ if (e.target === bg) api.close(); });
  return api;
}
function confirmBox(title, text, okLabel, onOk){
  var m = modal('<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p><div class="row" style="justify-content:flex-end"><button class="btn out" data-x>Cancel</button><button class="btn" data-ok>' + esc(okLabel) + '</button></div>');
  m.el.querySelector('[data-x]').onclick = m.close;
  m.el.querySelector('[data-ok]').onclick = function(){ m.close(); onOk(); };
  m.el.querySelector('[data-ok]').focus();
}

/* ---------------- views ---------------- */
var VIEWS = {
  overview: {t:'Overview', s:'Today at Wellness Cafe'},
  orders: {t:'Cake orders', s:'Orders placed on the cake page'},
  messages: {t:'Messages', s:'Sent from the Contact page form'},
  hero: {t:'Hero', s:'The first thing visitors see on the home page'},
  pages: {t:'Pages & text', s:'Every heading and paragraph on the website'},
  menu: {t:'Menu', s:'Categories, items, prices and home page favourites'},
  cakes: {t:'Cakes', s:'The cake order menu, prices and photos'},
  outlets: {t:'Outlets', s:'Addresses, map pins and foodpanda links'},
  press: {t:'Press', s:'Articles shown on the Blog page'},
  faq: {t:'FAQ', s:'Questions on the Outlets page'},
  settings: {t:'Settings', s:'Contact details, announcement bar and orders'},
  history: {t:'History', s:'Published versions you can go back to'}
};
function go(v){
  if (!VIEWS[v]) v = 'overview';
  view = v;
  [].forEach.call(document.querySelectorAll('#nav a'), function(a){ a.setAttribute('aria-current', a.dataset.v === v ? 'page' : 'false'); });
  $('vTitle').textContent = VIEWS[v].t; $('vSub').textContent = VIEWS[v].s;
  $('app').classList.remove('nav-open'); $('scrim').hidden = true;
  render(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', function(){ if (!$('app').hidden) go(location.hash.slice(1)); });
$('burger').addEventListener('click', function(){ $('app').classList.add('nav-open'); $('scrim').hidden = false; });
$('scrim').addEventListener('click', function(){ $('app').classList.remove('nav-open'); $('scrim').hidden = true; });

function render(){
  var v = $('view');
  v.innerHTML = ({overview:vOverview, orders:vOrders, messages:vMessages, hero:vHero, pages:vPages, menu:vMenu, cakes:vCakes, outlets:vOutlets, press:vPress, faq:vFaq, settings:vSettings, history:vHistory})[view]();
  if (view === 'history') loadHistory();
}

/* generic bound field */
function fld(label, path, opts){
  opts = opts || {};
  var val = getPath(draft, path); if (val == null) val = '';
  var input = opts.area
    ? '<textarea class="in" data-p="' + path + '"' + (opts.rows ? ' rows="' + opts.rows + '"' : '') + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : '') + '>' + esc(val) + '</textarea>'
    : '<input class="in" data-p="' + path + '" type="' + (opts.type || 'text') + '" value="' + esc(val) + '"' + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : '') + (opts.type === 'number' ? ' inputmode="decimal"' : '') + '>';
  return '<label class="field"><span>' + esc(label) + '</span>' + input + (opts.hint ? '<small>' + opts.hint + '</small>' : '') + '</label>';
}
function sw(path, label){ var v = getPath(draft, path); return '<label class="swl"><span class="sw"><input type="checkbox" data-p="' + path + '" data-bool' + (v ? ' checked' : '') + '><span></span></span>' + (label ? esc(label) : '') + '</label>'; }
function swOn(path, label){ var v = getPath(draft, path); return '<label class="swl"><span class="sw"><input type="checkbox" data-p="' + path + '" data-inv' + (v ? '' : ' checked') + '><span></span></span>' + esc(label) + '</label>'; }
$('view').addEventListener('keydown', function(e){ if (e.key === 'Enter' && e.target.id === 'tkNew') { e.preventDefault(); $('tkAdd').click(); } });
$('view').addEventListener('input', function(e){
  var el = e.target, p = el.getAttribute('data-p'); if (!p) return;
  var v = el.type === 'checkbox' ? (el.hasAttribute('data-inv') ? !el.checked : el.checked) : (el.type === 'number' || el.type === 'range') ? (el.value === '' ? null : +el.value) : el.value;
  if (el.hasAttribute('data-rich')) v = toHtml(v);
  setPath(draft, p, v); changed();
  if (el.closest('.tfield')) el.closest('.tfield').classList.toggle('changed', v !== getPath(D, p));
  if (view === 'hero') heroPrev();
});
$('view').addEventListener('change', function(e){ if (e.target.matches('[data-p="settings.tickerOn"]')) { keepOpen(render); toast(e.target.checked ? 'Announcement bar on' : 'Announcement bar off'); return; } if (e.target.closest('.media') && e.target.matches('input[data-p]')) { keepOpen(render); return; } if (e.target.type === 'checkbox' && view !== 'orders') { var c = e.target.closest('.cake,.list-row,.out-row'); if (c) c.classList.toggle('off', !!getPath(draft, e.target.getAttribute('data-p').replace(/\.off$/, '') + '.off')); } });

/* list ops via data-act */
(function(){
  function tkMove(from, to){ var t = draft.settings.ticker; if (to < 0 || to >= t.length || from === to) return false; t.splice(to, 0, t.splice(from, 1)[0]); changed(); render(); return true; }
  $('view').addEventListener('keydown', function(e){
    var g = e.target.closest('[data-tkdrag]'); if (!g || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault(); var i = +g.dataset.tkdrag, to = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (tkMove(i, to)) { var n = document.querySelector('[data-tkdrag="' + to + '"]'); if (n) n.focus(); }
  });
  $('view').addEventListener('pointerdown', function(e){
    var g = e.target.closest('[data-tkdrag]'); if (!g || e.button > 0) return;
    var row = g.closest('.tk-row'), list = row.parentNode, rows = [].slice.call(list.querySelectorAll('.tk-row'));
    if (rows.length < 2) return;
    e.preventDefault();
    var from = rows.indexOf(row), y0 = e.clientY, h = row.getBoundingClientRect().height + 8, to = from, moved = false;
    try { g.setPointerCapture(e.pointerId); } catch (_) {}
    function move(ev){
      var dy = ev.clientY - y0; if (!moved && Math.abs(dy) < 4) return;
      if (!moved) { moved = true; row.classList.add('drag'); list.classList.add('sorting'); document.body.classList.add('tk-sorting'); }
      dy = Math.max(-from * h, Math.min((rows.length - 1 - from) * h, dy));
      row.style.transform = 'translateY(' + dy + 'px)';
      to = Math.max(0, Math.min(rows.length - 1, from + Math.round(dy / h)));
      rows.forEach(function(r, k){ if (r === row) return; var s = 0; if (to > from && k > from && k <= to) s = -h; if (to < from && k < from && k >= to) s = h; r.style.transform = s ? 'translateY(' + s + 'px)' : ''; });
    }
    function up(){
      g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up);
      document.body.classList.remove('tk-sorting'); list.classList.remove('sorting');
      rows.forEach(function(r){ r.style.transform = ''; }); row.classList.remove('drag');
      if (moved && to !== from) { tkMove(from, to); toast('Order updated'); }
    }
    g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  });
})();
$('view').addEventListener('click', function(e){
  var b = e.target.closest('[data-act]'); if (!b) return;
  var act = b.dataset.act, p = b.dataset.path, i = +b.dataset.i, arr = p ? getPath(draft, p) : null;
  if (act === 'up' && i > 0) { var x = arr.splice(i, 1)[0]; arr.splice(i - 1, 0, x); }
  else if (act === 'down' && i < arr.length - 1) { var y = arr.splice(i, 1)[0]; arr.splice(i + 1, 0, y); }
  else if (act === 'del') { confirmBox('Remove this?', 'You can still discard before you publish.', 'Remove', function(){ arr.splice(i, 1); changed(); keepOpen(render); }); return; }
  else if (act === 'add') { arr.push(clone(JSON.parse(b.dataset.tpl))); changed(); keepOpen(render, arr.length - 1); return; }
  else if (act === 'upload') { upload(b.dataset.kind || 'image', function(url){ setPath(draft, b.dataset.target, url); if (/\.img$/.test(b.dataset.target)) setPath(draft, b.dataset.target.replace(/\.img$/, '.photo'), ''); changed(); keepOpen(render); }); return; }
  else if (act === 'reset') { setPath(draft, p, clone(getPath(D, p))); changed(); keepOpen(render); toast('Back to the original'); return; }
  else return;
  changed(); keepOpen(render);
});
function keepOpen(fn, openIdx){
  var open = [].map.call(document.querySelectorAll('details[open][data-key]'), function(d){ return d.dataset.key; });
  var y = window.scrollY; fn();
  open.forEach(function(k){ var d = document.querySelector('details[data-key="' + k + '"]'); if (d) d.open = true; });
  if (openIdx != null) { var all = document.querySelectorAll('details[data-key]'); if (all[openIdx]) { all[openIdx].open = true; all[openIdx].scrollIntoView({block:'center'}); } }
  else window.scrollTo(0, y);
}

/* ---------- Overview ---------- */
function vOverview(){
  var t = todayStr(), open = ORDERS.filter(function(o){ return o.status !== 'Completed' && o.status !== 'Cancelled'; });
  var nNew = ORDERS.filter(function(o){ return o.status === 'New'; }).length, due = open.filter(function(o){ return o.date === t; }).length;
  var month = t.slice(0, 7), mOrders = ORDERS.filter(function(o){ return String(o.received).slice(0, 7) === month && o.status !== 'Cancelled'; });
  var days = [], mx = 1;
  for (var k = 13; k >= 0; k--) { var d = new Date(); d.setDate(d.getDate() - k); var ds = todayStr(d), n = ORDERS.filter(function(o){ return String(o.received).slice(0, 10) === ds; }).length; mx = Math.max(mx, n); days.push({d:d, ds:ds, n:n}); }
  var hr = new Date().getHours(), hi = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  var c = draft;
  return '<div class="hello"><div><span class="lbl">' + new Date().toLocaleDateString('en-GB', {weekday:'long', day:'numeric', month:'long'}) + '</span><h2>' + hi + '. <em>Here is today.</em></h2></div>' +
    '<a class="btn out" href="#orders">' + icon('bag') + 'All orders</a></div>' +
    (MODE === 'local' ? '<div class="notice">' + icon('info') + '<div><b>Browser-only mode.</b> Edits are saved in this browser and show on the website only here. Connect the backend in Settings → How to go live to publish for everyone and receive orders.</div></div>' : '') +
    '<div class="grid g4 kpis" style="margin-bottom:16px">' +
      '<div class="kpi hl"><span class="lbl">New orders</span><b>' + nNew + '</b><small>Waiting for a call</small></div>' +
      '<div class="kpi"><span class="lbl">Due today</span><b>' + due + '</b><small>Pickup or delivery</small></div>' +
      '<div class="kpi"><span class="lbl">Open value</span><b>' + tk(open.reduce(function(a, o){ return a + (o.total || 0); }, 0)) + '</b><small>' + open.length + ' open orders</small></div>' +
      '<div class="kpi"><span class="lbl">This month</span><b>' + mOrders.length + '</b><small>' + tk(mOrders.reduce(function(a, o){ return a + (o.total || 0); }, 0)) + ' in orders</small></div>' +
    '</div>' +
    '<div class="grid g-ov" id="ovGrid">' +
      '<div class="card"><div class="card-h"><div><h2>Orders, last 14 days</h2><p>' + days.reduce(function(a, x){ return a + x.n; }, 0) + ' orders received</p></div></div>' +
        '<div class="chart">' + days.map(function(x, i){ return '<div class="bar' + (i === 13 ? ' today' : '') + '" title="' + x.ds + ': ' + x.n + ' orders"><i style="height:' + Math.max(3, Math.round(x.n / mx * 130)) + 'px"></i><span>' + x.d.getDate() + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="card"><div class="card-h"><div><h2>Latest orders</h2><p>Tap one to open it</p></div></div>' +
        (ORDERS.length ? '<ul class="plain recent">' + ORDERS.slice(0, 5).map(function(o){ return '<li data-open="' + esc(o.id) + '"><span class="av">' + esc((o.name || '?').slice(0, 1).toUpperCase()) + '</span><span class="m"><b>' + esc(o.name) + '</b><small>' + esc(o.id) + ' · ' + (o.total ? tk(o.total) : 'Quote') + '</small></span><span class="pill s-' + esc(o.status) + '">' + esc(o.status) + '</span></li>'; }).join('') + '</ul>'
          : '<div class="empty"><b>No orders yet</b>' + (MODE === 'local' ? 'Orders arrive once the backend is connected.' : 'New cake orders will show here.') + '</div>') +
      '</div>' +
    '</div>' +
    '<h2 style="font-size:1.3rem;margin:28px 0 14px">Edit the website</h2>' +
    '<div class="grid g4">' +
      sc('hero', 'image', 'Hero', (c.hero.type === 'video' ? 'Video' : 'Photo') + ' on the home page') +
      sc('menu', 'cup', 'Menu', c.menu.cats.reduce(function(a, x){ return a + x.items.length; }, 0) + ' items in ' + c.menu.cats.length + ' categories') +
      sc('cakes', 'cake', 'Cakes', c.cakes.length + ' cakes on the order page') +
      sc('outlets', 'pin', 'Outlets', c.outlets.length + ' outlets on the map') +
    '</div>';
  function sc(v, ic, t, s){ return '<a class="shortcut" href="#' + v + '"><span class="ic">' + icon(ic) + '</span><b>' + t + '</b><small>' + esc(s) + '</small></a>'; }
}

/* ---------- Orders ---------- */
function vMessages(){
  if (MODE === 'local') return '<div class="card"><p class="hint" style="margin:0">Messages from the Contact page arrive here once the backend is connected (Settings → How to go live). Until then the form opens the visitor\u2019s email app instead.</p></div>';
  var n = MESSAGES.filter(function(m){ return m.status !== 'Done'; }).length;
  var list = MESSAGES.filter(function(m){ return mfilter === 'All' || (mfilter === 'New' ? m.status !== 'Done' : m.status === 'Done'); });
  return '<div class="bar2"><div class="chips" id="mchips">' + [['New', n], ['Done', MESSAGES.length - n], ['All', MESSAGES.length]].map(function(x){ return '<button class="chip" type="button" data-m="' + x[0] + '" aria-pressed="' + (x[0] === mfilter) + '">' + x[0] + ' <i>' + x[1] + '</i></button>'; }).join('') + '</div>' +
    '<button class="btn out sm" type="button" id="mRefresh">Refresh</button></div>' +
    (list.length ? '<div class="msgs">' + list.map(function(m){
      return '<article class="msgc' + (m.status === 'Done' ? ' done' : '') + '"><div class="msgc-h"><b>' + esc(m.name) + '</b><span class="pill">' + esc(m.topic) + '</span><span class="sub">' + esc(m.received) + '</span></div>' +
        '<p>' + esc(m.message) + '</p><div class="msgc-a">' +
        (m.phone ? '<a class="btn out sm" href="tel:' + esc(m.phone) + '">' + esc(m.phone) + '</a>' : '') +
        (m.email ? '<a class="btn out sm" href="mailto:' + esc(m.email) + '?subject=' + encodeURIComponent('Re: your message to Wellness Cafe') + '">Reply by email</a>' : '') +
        '<button class="btn ' + (m.status === 'Done' ? 'out' : 'sage') + ' sm" type="button" data-mdone="' + esc(m.id) + '">' + (m.status === 'Done' ? 'Mark as new' : 'Mark as done') + '</button></div></article>';
    }).join('') + '</div>' : '<div class="empty"><b>No messages here</b><span>New messages from the Contact page show up here.</span></div>') +
    '<p class="hint">Messages are also in the "Messages" tab of your Google Sheet.</p>';
}
$('view').addEventListener('click', function(e){
  var c = e.target.closest('#mchips .chip'); if (c) { mfilter = c.dataset.m; render(); return; }
  if (e.target.closest('#mRefresh')) { loadOrders().then(function(){ render(); toast('Updated'); }, function(){ toast('Could not refresh'); }); return; }
  var b = e.target.closest('[data-mdone]'); if (!b) return;
  var m = null; MESSAGES.forEach(function(x){ if (x.id === b.dataset.mdone) m = x; }); if (!m) return;
  var prev = m.status; m.status = prev === 'Done' ? 'New' : 'Done'; badge(); render();
  api({action:'msgUpdate', key:KEY, id:m.id, status:m.status}).then(function(){ toast(m.status === 'Done' ? 'Marked as done' : 'Marked as new'); }, function(){ m.status = prev; badge(); render(); toast('Could not update'); });
});
function vOrders(){
  var counts = {All: ORDERS.length}; STATUSES.forEach(function(s){ counts[s] = 0; }); ORDERS.forEach(function(o){ counts[o.status] = (counts[o.status] || 0) + 1; });
  return '<div class="bar2"><div class="chips" id="ochips">' + ['All'].concat(STATUSES).map(function(s){ return '<button class="chip" type="button" data-s="' + s + '" aria-pressed="' + (s === ofilter) + '">' + s + ' <i>' + (counts[s] || 0) + '</i></button>'; }).join('') + '</div>' +
    '<div class="search">' + icon('search') + '<input class="in" id="oq" type="search" placeholder="Name, phone or order no." aria-label="Search orders"></div>' +
    '<button class="btn out sm" type="button" id="oRefresh">Refresh</button></div>' +
    '<div class="tbox"><table><thead><tr><th>Order</th><th>Customer</th><th>Need by</th><th>Method</th><th>Items</th><th class="num">Total</th><th>Status</th></tr></thead><tbody id="orows"></tbody></table><div class="empty" id="oempty" hidden><b>No orders here</b>' + (MODE === 'local' ? 'Connect the backend to receive cake orders.' : 'Try another filter.') + '</div></div>' +
    '<p class="hint">Orders are also in the "Orders" tab of your Google Sheet. This list refreshes every minute.</p>';
}
function chipCounts(){ var c = {All: ORDERS.length}; ORDERS.forEach(function(o){ c[o.status] = (c[o.status] || 0) + 1; }); [].forEach.call(document.querySelectorAll('#ochips .chip'), function(x){ var i = x.querySelector('i'); if (i) i.textContent = c[x.dataset.s] || 0; }); }
function drawRows(){ chipCounts();
  var tb = $('orows'); if (!tb) return;
  var t = todayStr(), q = ($('oq') && $('oq').value || '').trim().toLowerCase();
  var list = ORDERS.filter(function(o){ return (ofilter === 'All' || o.status === ofilter) && (!q || (o.id + ' ' + o.name + ' ' + o.phone + ' ' + o.items).toLowerCase().indexOf(q) >= 0); });
  tb.innerHTML = list.map(function(o){
    var due = o.date === t && o.status !== 'Completed' && o.status !== 'Cancelled';
    return '<tr data-open="' + esc(o.id) + '" tabindex="0"><td class="id">' + esc(o.id) + '<span class="sub" style="font-weight:400">' + esc(o.received) + '</span></td>' +
      '<td class="c-cust">' + esc(o.name) + '<span class="sub">' + esc(o.phone) + '</span></td>' +
      '<td class="c-date' + (due ? ' soon' : '') + '">' + (due ? 'Today' : esc(nice(o.date))) + '</td>' +
      '<td class="c-method">' + esc(o.method) + '<span class="sub">' + esc(o.method === 'Delivery' ? 'Delivery' : o.where) + '</span></td>' +
      '<td class="c-items"><span class="sub" style="max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(String(o.items).split('\n').map(function(l){ return l.split(' – ')[0]; }).join(', ')) + '</span></td>' +
      '<td class="num c-total">' + (o.total ? tk(o.total) : 'Quote') + '</td><td class="c-status"><span class="pill s-' + esc(o.status) + '">' + esc(o.status) + '</span></td></tr>';
  }).join('');
  $('oempty').hidden = list.length > 0;
}
$('view').addEventListener('click', function(e){
  var c = e.target.closest('#ochips .chip'); if (c) { ofilter = c.dataset.s; [].forEach.call(document.querySelectorAll('#ochips .chip'), function(x){ x.setAttribute('aria-pressed', x === c); }); drawRows(); return; }
  var r = e.target.closest('[data-open]'); if (r) { openOrder(r.dataset.open); return; }
  if (e.target.closest('#oRefresh')) loadOrders().then(function(){ render(); toast('Updated'); }, function(){ toast('Could not refresh'); });
});
$('view').addEventListener('keydown', function(e){ if (e.key === 'Enter') { var r = e.target.closest('tr[data-open]'); if (r) openOrder(r.dataset.open); } });
$('view').addEventListener('input', function(e){ if (e.target.id === 'oq') drawRows(); });
function find(id){ for (var i = 0; i < ORDERS.length; i++) if (ORDERS[i].id === id) return ORDERS[i]; }
function openOrder(id){
  var o = find(id); if (!o) return; cur = id;
  var dr = $('drawer');
  dr.innerHTML = '<div class="dh"><div><h2>' + esc(o.id) + '</h2><span class="hint" style="margin:0">Received ' + esc(o.received) + '</span></div><button class="ibtn" id="dClose" aria-label="Close">' + icon('x') + '</button></div>' +
    '<div class="db"><div class="sec"><span class="lbl">Status</span><div class="steps" id="dSteps">' + STATUSES.map(function(s){ return '<button type="button" data-s="' + s + '" aria-pressed="' + (s === o.status) + '">' + s + '</button>'; }).join('') + '</div></div>' +
    '<div class="sec"><span class="lbl">Customer</span><dl><dt>Name</dt><dd>' + esc(o.name) + '</dd><dt>Phone</dt><dd>' + esc(o.phone) + '</dd><dt>Need by</dt><dd>' + esc(nice(o.date)) + '</dd><dt>' + esc(o.method) + '</dt><dd>' + esc(o.where) + '</dd></dl></div>' +
    '<div class="sec"><span class="lbl">Cakes</span><div class="lines">' + String(o.items).split('\n').filter(Boolean).map(function(l){ var p = l.split(' – '); return '<div><span>' + esc(p[0]) + '</span><span>' + esc(p[1] || '') + '</span></div>'; }).join('') + '<div><span>Total</span><span>' + (o.total ? tk(o.total) : 'Quote') + '</span></div></div></div>' +
    (o.message ? '<div class="sec"><span class="lbl">Message on cake</span><div class="msg">“' + esc(o.message) + '”</div></div>' : '') +
    (o.note ? '<div class="sec"><span class="lbl">Instructions</span><p style="margin:0;white-space:pre-wrap">' + esc(o.note) + '</p></div>' : '') +
    '<div class="sec"><span class="lbl">Staff note</span><textarea class="in" id="dStaff" placeholder="Advance paid, design reference, who is baking…">' + esc(o.staff || '') + '</textarea><div style="margin-top:8px"><button class="btn out sm" id="dSave">Save note</button></div></div></div>' +
    '<div class="df"><button class="btn sage" id="dPh">Copy phone</button><button class="btn out" id="dCp">Copy order</button></div>';
  dr.hidden = false; $('dscrim').hidden = false; $('dClose').focus();
  $('dClose').onclick = closeOrder;
  $('dSteps').onclick = function(e){
    var b = e.target.closest('button'); if (!b) return; var prev = o.status; o.status = b.dataset.s;
    [].forEach.call(this.children, function(x){ x.setAttribute('aria-pressed', x === b); }); drawRows(); badge();
    api({action:'update', key:KEY, id:o.id, status:o.status}).then(function(){ toast(o.id + ' → ' + o.status); }, function(){ o.status = prev; openOrder(o.id); drawRows(); toast('Could not update'); });
  };
  $('dSave').onclick = function(){ var v = $('dStaff').value.trim(), b = this; b.disabled = true; api({action:'update', key:KEY, id:o.id, staff:v}).then(function(){ o.staff = v; toast('Note saved'); }, function(){ toast('Could not save'); }).then(function(){ b.disabled = false; }); };
  $('dPh').onclick = function(){ copy(o.phone); };
  $('dCp').onclick = function(){ copy('Order ' + o.id + '\n' + o.items + (o.total ? '\nTotal: ' + tk(o.total) : '\nTotal: Quote') + '\n\nName: ' + o.name + '\nPhone: ' + o.phone + '\nNeed by: ' + o.date + '\n' + o.method + ': ' + o.where + (o.message ? '\nMessage on cake: ' + o.message : '') + (o.note ? '\nInstructions: ' + o.note : '')); };
}
function closeOrder(){ $('drawer').hidden = true; $('dscrim').hidden = true; var r = document.querySelector('[data-open="' + cur + '"]'); cur = null; if (r) r.focus(); }
$('dscrim').addEventListener('click', closeOrder);
document.addEventListener('keydown', function(e){ if (e.key === 'Escape') { if (!$('drawer').hidden) closeOrder(); var m = document.querySelector('.modal-bg'); if (m) m.remove(); } });

/* ---------- Hero ---------- */
function vHero(){
  var h = draft.hero, vid = h.type === 'video';
  return '<div class="grid g-hero" id="heroGrid">' +
    '<div>' +
      '<div class="card"><div class="card-h"><div><h2>Background</h2><p>Show a photo or a looping video behind the headline.</p></div></div>' +
        '<div class="seg" role="group" aria-label="Background type" style="margin-bottom:18px"><button type="button" data-ht="image" aria-pressed="' + !vid + '">' + icon('image') + 'Photo</button><button type="button" data-ht="video" aria-pressed="' + vid + '">' + icon('video') + 'Video</button></div>' +
        (vid
          ? mediaField('Video', 'hero.video', 'video', 'MP4, landscape, 10–20 seconds and under 15 MB loads best. It plays muted and loops.') + mediaField('Cover image', 'hero.poster', 'image', 'Shows while the video loads, and on phones in power-saving mode.')
          : mediaField('Photo', 'hero.image', 'image', 'Landscape, at least 2000 px wide. JPG works best.')) +
        '<label class="field" style="margin-top:6px"><span>Overlay strength</span><div class="range"><input type="range" min="0" max="100" step="5" data-p="hero.veil" value="' + (h.veil == null ? 100 : h.veil) + '" aria-label="Overlay strength"><b id="veilV">' + (h.veil == null ? 100 : h.veil) + '%</b></div><small>More overlay makes the text easier to read on busy photos.</small></label>' +
      '</div>' +
      '<div class="card"><div class="card-h"><div><h2>Words</h2><p>Put a word between *stars* to show it in the sage italic.</p></div></div>' +
        fld('Headline', 'hero.title', {ph:'Coffee meets *Calm.*'}) + fld('Line under the headline', 'hero.sub', {area:true, rows:2}) +
        '<div class="grid g2">' + fld('First button', 'hero.b1.t') + linkSel('hero.b1.u') + fld('Second button', 'hero.b2.t', {hint:'Leave empty to hide it.'}) + linkSel('hero.b2.u') + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="card prev-card"><div class="card-h"><div><h2>Preview</h2><p>Roughly how it looks on the home page.</p></div></div><div class="hero-prev" id="heroPrev"></div></div>' +
  '</div>';
}
var LINKS = [['menu.html','Menu'],['outlets.html','Outlets'],['cakes.html','Cakes'],['about.html','About'],['contact.html','Contact'],['blog.html','Blog'],['careers.html','Careers'],['#foodpanda','foodpanda (outlet picker)']];
function linkSel(path){
  var v = getPath(draft, path) || '';
  var has = LINKS.some(function(l){ return l[0] === v; });
  return '<label class="field"><span>Opens</span><select class="in" data-p="' + path + '">' + LINKS.map(function(l){ return '<option value="' + l[0] + '"' + (l[0] === v ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + (has || !v ? '' : '<option value="' + esc(v) + '" selected>' + esc(v) + '</option>') + '</select></label>';
}
function mediaField(label, path, kind, hint){
  var v = getPath(draft, path) || '';
  var th = v ? (kind === 'video' ? '<video src="' + esc(v) + '" muted loop autoplay playsinline></video>' : '<img src="' + esc(v) + '" alt="">') : (kind === 'video' ? 'No video yet' : 'No photo yet');
  return '<div class="media" style="margin-bottom:16px"><div class="thumb">' + th + '</div><div><label class="field"><span>' + esc(label) + ' link</span><input class="in" data-p="' + path + '" value="' + esc(v.indexOf('data:') === 0 ? '(uploaded in this browser)' : v) + '" placeholder="https://…"' + (v.indexOf('data:') === 0 ? ' readonly' : '') + '><small>' + esc(hint) + '</small></label>' +
    '<div class="row"><button class="btn sm" type="button" data-act="upload" data-kind="' + kind + '" data-target="' + path + '">' + icon('upload') + 'Upload ' + (kind === 'video' ? 'video' : 'photo') + '</button>' +
    (getPath(D, path) !== undefined && v !== getPath(D, path) ? '<button class="btn ghost sm" type="button" data-act="reset" data-path="' + path + '">' + icon('undo') + 'Original</button>' : '') + '</div></div></div>';
}
function heroPrev(){
  var el = $('heroPrev'); if (!el) return; var h = draft.hero, vid = h.type === 'video' && h.video;
  var vv = h.veil == null ? 100 : h.veil; if ($('veilV')) $('veilV').textContent = vv + '%';
  el.innerHTML = '<div class="m">' + (vid ? '<video src="' + esc(h.video) + '" poster="' + esc(h.poster || '') + '" muted loop autoplay playsinline></video>' : '<img src="' + esc(h.type === 'video' ? (h.poster || h.image) : h.image) + '" alt="">') + '</div>' +
    '<div class="v" style="opacity:' + (vv / 100) + '"></div><div class="t"><h3>' + toHtml(h.title || '') + '</h3>' + (h.sub ? '<p>' + esc(h.sub) + '</p>' : '') + '<div class="b">' + (h.b1 && h.b1.t ? '<span>' + esc(h.b1.t) + '</span>' : '') + (h.b2 && h.b2.t ? '<span>' + esc(h.b2.t) + '</span>' : '') + '</div></div>';
}
$('view').addEventListener('click', function(e){
  var b = e.target.closest('[data-ht]'); if (!b) return;
  draft.hero.type = b.dataset.ht; changed(); render();
});

/* ---------- Pages & text ---------- */
function vPages(){
  var pages = {}; META.text.forEach(function(m){ (pages[m.page] = pages[m.page] || []).push(m); });
  var keys = Object.keys(META.pages).filter(function(k){ return pages[k]; }); if (keys.indexOf(pageTab) < 0) pageTab = keys[0];
  var list = pages[pageTab] || [], groups = [], g = null;
  list.forEach(function(m){ if (!g || g.sec !== m.sec) { g = {sec:m.sec, items:[]}; groups.push(g); } g.items.push(m); });
  var imgs = (META.img || []).filter(function(x){ return x.k.split('.')[0] === pageTab; });
  return '<div class="tabs" role="tablist">' + keys.map(function(k){ return '<button class="chip" type="button" data-tab="' + k + '" aria-pressed="' + (k === pageTab) + '">' + esc(META.pages[k]) + ' <i>' + pages[k].length + '</i></button>'; }).join('') + '</div>' +
    '<div class="notice">' + icon('info') + '<div>Edit any text, then press <b>Publish</b>. Put a word between *stars* to make it the sage italic accent. A new line becomes a line break.</div></div>' +
    (imgs.length ? '<div class="card"><div class="card-h"><div><h2>Photos and video</h2><p>Images used on this page.</p></div></div>' + imgs.map(function(x){ return mediaField(x.label.replace(/^[^:]+: /, ''), 'img.' + x.k, x.type, x.type === 'video' ? 'MP4 under 20 MB.' : 'JPG or PNG.'); }).join('') + '</div>' : '') +
    groups.map(function(gr){
      return '<div class="card"><div class="card-h"><div><span class="lbl">Section</span><h2>' + esc(gr.sec || META.pages[pageTab]) + '</h2></div></div>' + gr.items.map(function(m){
        var path = 'text.' + m.k, v = getPath(draft, path), d0 = getPath(D, path), plain = toPlain(v);
        var raw = /<(?!\/?(em|br)\b|\/?span data-s|\/span>)/.test(v || ''), shown = raw ? v : plain, rich = raw ? '' : ' data-rich';
        var long = shown.length > 70 || /Paragraph|Quote|Intro/.test(m.kind);
        return '<div class="tfield' + (v !== d0 ? ' changed' : '') + '"><div class="k"><b>' + esc(m.kind) + '</b><small>' + esc(m.k) + (raw ? ' · HTML' : '') + '</small></div>' +
          (long ? '<textarea class="in" data-p="' + path + '"' + rich + ' rows="' + Math.min(6, Math.max(2, Math.ceil(shown.length / 70))) + '">' + esc(shown) + '</textarea>' : '<input class="in" data-p="' + path + '"' + rich + ' value="' + esc(shown) + '">') +
          '<button class="ibtn" type="button" title="Back to the original" aria-label="Back to the original text" data-act="reset" data-path="' + path + '"' + (v === d0 ? ' disabled' : '') + '>' + icon('undo') + '</button></div>';
      }).join('') + '</div>';
    }).join('');
}
$('view').addEventListener('click', function(e){ var b = e.target.closest('[data-tab]'); if (b) { pageTab = b.dataset.tab; render(); } });

/* ---------- Menu ---------- */
function vMenu(){
  var cats = draft.menu.cats, iconOpts = Object.keys(ICONS);
  var allItems = []; cats.forEach(function(c){ c.items.forEach(function(it){ allItems.push(it.n); }); });
  return '<div class="card"><div class="card-h"><div><h2>Home page favourites</h2><p>Four items shown under “Loved at every hour”. Price and category come from the menu.</p></div></div>' +
      '<div class="grid g2">' + draft.favourites.map(function(f, i){
        return '<div style="border:1px solid var(--line);border-radius:14px;padding:14px"><span class="lbl">Card ' + (i + 1) + '</span><label class="field" style="margin-top:8px"><span>Item</span><select class="in" data-p="favourites.' + i + '.n">' + allItems.map(function(n){ return '<option' + (n === f.n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>' + fld('Short description', 'favourites.' + i + '.d') + '</div>';
      }).join('') + '</div></div>' +
    '<div class="card-h" style="margin:26px 0 14px"><div><h2>Full menu</h2><p>' + cats.length + ' categories. Switch an item off to hide it without deleting.</p></div><button class="btn" type="button" data-act="add" data-path="menu.cats" data-tpl=\'' + esc(JSON.stringify({key:'new' + Date.now().toString(36), name:'New category', icon:'cup', items:[{n:'New item', p:0, note:'', img:''}]})) + '\'>' + icon('plus') + 'Add category</button></div>' +
    cats.map(function(c, i){
      var base = 'menu.cats.' + i;
      return '<details class="cat" data-key="cat' + i + '"><summary><span class="ic">' + (ICONS[c.icon] || '') + '</span><span><b>' + esc(c.name) + '</b><small>' + c.items.length + ' items</small></span>' +
        '<svg class="i chev"><use href="#i-down"/></svg></summary><div class="body">' +
        '<div class="cat-meta">' + fld('Category name', base + '.name') + '<label class="field"><span>Icon</span><select class="in" data-p="' + base + '.icon">' + iconOpts.map(function(k){ return '<option' + (k === c.icon ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></label>' +
        '<div class="acts" style="padding-bottom:16px"><button class="ibtn" type="button" title="Move up" aria-label="Move category up" data-act="up" data-path="menu.cats" data-i="' + i + '"' + (i ? '' : ' disabled') + '>' + icon('up') + '</button><button class="ibtn" type="button" title="Move down" aria-label="Move category down" data-act="down" data-path="menu.cats" data-i="' + i + '"' + (i < cats.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button><button class="ibtn" type="button" title="Delete category" aria-label="Delete category" data-act="del" data-path="menu.cats" data-i="' + i + '">' + icon('trash') + '</button></div></div>' +
        '<div class="list-row mrow-ph" style="border-bottom:0;padding-bottom:0"><span class="lbl">Photo</span><span class="lbl">Item</span><span class="lbl">Price (৳)</span><span class="lbl note">Note</span><span></span></div>' +
        c.items.map(function(it, j){
          var p = base + '.items.' + j;
          return '<div class="list-row mrow-ph' + (it.off ? ' off' : '') + '"><button class="mthumb" type="button" data-act="upload" data-target="' + p + '.img" title="' + (it.img ? 'Change photo' : 'Add photo') + '" aria-label="' + (it.img ? 'Change photo for ' : 'Add photo for ') + esc(it.n) + '">' + (it.img ? '<img src="' + esc(it.img) + '" alt="">' : icon('upload')) + '</button><input class="in" data-p="' + p + '.n" value="' + esc(it.n) + '" aria-label="Item name"><input class="in" type="number" min="0" data-p="' + p + '.p" value="' + (it.p == null ? '' : it.p) + '" placeholder="Ask" aria-label="Price"><input class="in note" data-p="' + p + '.note" value="' + esc(it.note || '') + '" placeholder="Optional, e.g. Non-coffee" aria-label="Note">' +
            '<div class="acts">' + swOn(p + '.off', '') + '<button class="ibtn" type="button" aria-label="Move up" data-act="up" data-path="' + base + '.items" data-i="' + j + '"' + (j ? '' : ' disabled') + '>' + icon('up') + '</button><button class="ibtn" type="button" aria-label="Move down" data-act="down" data-path="' + base + '.items" data-i="' + j + '"' + (j < c.items.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button><button class="ibtn" type="button" aria-label="Delete item" data-act="del" data-path="' + base + '.items" data-i="' + j + '">' + icon('trash') + '</button></div></div>';
        }).join('') +
        '<div style="margin-top:12px"><button class="btn out sm" type="button" data-act="add" data-path="' + base + '.items" data-tpl=\'' + esc(JSON.stringify({n:'New item', p:0, note:'', img:''})) + '\'>' + icon('plus') + 'Add item</button></div>' +
        '</div></details>';
    }).join('') +
    '<p class="hint">Click a photo to change it. Square or landscape photos on a white background look best. Leave the price empty to show “Ask at counter”. The switch shows or hides an item.</p>';
}

/* ---------- Cakes ---------- */
function vCakes(){
  var cs = draft.cakes, S = draft.settings;
  return '<div class="card"><div class="card-h"><div><h2>Ordering</h2><p>Rules used by the cake order form.</p></div></div><div class="grid g3">' +
      fld('Delivery charge inside Dhaka (৳)', 'settings.deliveryFee', {type:'number', hint:'0 for free delivery.'}) + fld('Orders up to (days ahead)', 'settings.cakeDays', {type:'number'}) + '</div></div>' +
    '<div class="card-h" style="margin:26px 0 14px"><div><h2>Cakes</h2><p>' + cs.length + ' cakes. Photos with a clear or white background look best.</p></div><button class="btn" type="button" data-act="add" data-path="cakes" data-tpl=\'' + esc(JSON.stringify({id:'cake-' + Date.now().toString(36), name:'New cake', cat:'classic', p1:2000, p05:1000, img:'', off:false})) + '\'>' + icon('plus') + 'Add cake</button></div>' +
    '<div class="cakes">' + cs.map(function(c, i){
      var p = 'cakes.' + i;
      return '<div class="cake' + (c.off ? ' off' : '') + '"><div class="img">' + (c.img ? '<img src="' + esc(c.photo || c.img) + '" alt=""' + (c.photo ? ' style="max-width:100%;max-height:100%;width:100%;height:100%;object-fit:cover"' : '') + '>' : '<span class="muted">No photo</span>') +
        '<button class="btn sm up" type="button" data-act="upload" data-target="' + p + '.img">' + icon('upload') + 'Photo</button></div><div class="b">' +
        '<input class="in" data-p="' + p + '.name" value="' + esc(c.name) + '" aria-label="Cake name" style="font-weight:600">' +
        '<select class="in" data-p="' + p + '.cat" aria-label="Category">' + [['classic','Classic'],['chocolate','Chocolate'],['cheesecake','Cheesecake']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === c.cat ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
        '<div class="pr"><label class="field" style="margin:0"><span>1 kg (৳)</span><input class="in" type="number" min="0" data-p="' + p + '.p1" value="' + c.p1 + '"></label><label class="field" style="margin:0"><span>0.5 kg (৳)</span><input class="in" type="number" min="0" data-p="' + p + '.p05" value="' + c.p05 + '"></label></div>' +
        '<div class="f">' + swOn(p + '.off', 'On sale') + '<div class="acts"><button class="ibtn" type="button" aria-label="Move earlier" data-act="up" data-path="cakes" data-i="' + i + '"' + (i ? '' : ' disabled') + '>' + icon('up') + '</button><button class="ibtn" type="button" aria-label="Move later" data-act="down" data-path="cakes" data-i="' + i + '"' + (i < cs.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button><button class="ibtn" type="button" aria-label="Delete cake" data-act="del" data-path="cakes" data-i="' + i + '">' + icon('trash') + '</button></div></div>' +
        '</div></div>';
    }).join('') + '</div>' + vCorp();
}
function vCorp(){
  var cs = draft.corporate || (draft.corporate = []);
  return '<div class="card-h" style="margin:34px 0 14px"><div><h2>Corporate cakes gallery</h2><p>Photos in the “Corporate cakes” section. A clean, cut-out photo looks best.</p></div><button class="btn" type="button" data-act="add" data-path="corporate" data-tpl=\'' + esc(JSON.stringify({img:'', tag:'Logo cake', title:'Company name', off:false})) + '\'>' + icon('plus') + 'Add photo</button></div>' +
    '<div class="cakes">' + cs.map(function(c, i){
      var p = 'corporate.' + i;
      return '<div class="cake' + (c.off ? ' off' : '') + '"><div class="img">' + (c.img ? '<img src="' + esc(c.photo || c.img) + '" alt=""' + (c.photo ? ' style="max-width:100%;max-height:100%;width:100%;height:100%;object-fit:cover"' : '') + '>' : '<span class="muted">No photo</span>') +
        '<button class="btn sm up" type="button" data-act="upload" data-target="' + p + '.img">' + icon('upload') + 'Photo</button></div><div class="b">' +
        '<label class="field" style="margin:0"><span>Occasion</span><input class="in" data-p="' + p + '.tag" value="' + esc(c.tag) + '"></label>' +
        '<label class="field" style="margin:0"><span>Caption</span><input class="in" data-p="' + p + '.title" value="' + esc(c.title) + '"></label>' +
        '<div class="f">' + swOn(p + '.off', 'Show') + '<div class="acts"><button class="ibtn" type="button" aria-label="Move earlier" data-act="up" data-path="corporate" data-i="' + i + '"' + (i ? '' : ' disabled') + '>' + icon('up') + '</button><button class="ibtn" type="button" aria-label="Move later" data-act="down" data-path="corporate" data-i="' + i + '"' + (i < cs.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button><button class="ibtn" type="button" aria-label="Delete photo" data-act="del" data-path="corporate" data-i="' + i + '">' + icon('trash') + '</button></div></div></div></div>';
    }).join('') + '</div>';
}

/* ---------- Outlets ---------- */
function vOutlets(){
  var os = draft.outlets;
  return '<div class="card-h" style="margin-bottom:14px"><div><h2>' + os.length + ' outlets</h2><p>The map, outlet list, foodpanda picker and cake pickup list all use this.</p></div><button class="btn" type="button" data-act="add" data-path="outlets" data-tpl=\'' + esc(JSON.stringify({short:'New outlet', city:'Dhaka', area:'', address:'', hours:'', phone:'', lat:23.75, lon:90.39, map:'', fp:'', thana:'', h24:false, off:false})) + '\'>' + icon('plus') + 'Add outlet</button></div>' +
    '<div class="notice">' + icon('info') + '<div><b>Map pin:</b> open the outlet in Google Maps, right-click the spot and click the numbers at the top (like 23.7425, 90.3795). Paste the first number into Latitude and the second into Longitude.</div></div>' +
    os.map(function(o, i){
      var p = 'outlets.' + i;
      return '<details class="out-row' + (o.off ? ' off' : '') + '" data-key="out' + i + '"><summary><span class="n">' + String(i + 1).padStart(2, '0') + '</span><span><b>' + esc(o.short) + '</b><small>' + esc(o.area || o.address || '') + '</small></span>' +
        '<span class="row">' + (o.h24 ? '<span class="tag dark">24 hours</span>' : '') + (o.fp ? '<span class="tag">foodpanda</span>' : '') + (o.off ? '<span class="tag">Hidden</span>' : '') + '</span><svg class="i chev"><use href="#i-down"/></svg></summary>' +
        '<div class="body"><div class="grid g3">' + fld('Name', p + '.short', {hint:'Shown as “Wellness Cafe ' + esc(o.short) + '”.'}) + fld('City', p + '.city', {hint:'“Dhaka” groups it with Dhaka outlets.'}) + fld('Short address', p + '.area', {hint:'One line under the name.'}) + '</div>' +
        fld('Full address', p + '.address', {area:true, rows:2}) +
        '<div class="grid g3">' + fld('Opening hours', p + '.hours', {ph:'10 AM – 10 PM'}) + fld('Phone', p + '.phone', {ph:'+880 …'}) + '<div class="field"><span>Open 24 hours</span><div style="padding-top:8px">' + sw(p + '.h24', 'Yes, 24 hours') + '</div></div></div>' +
        '<div class="grid g3">' + fld('Latitude', p + '.lat', {type:'number'}) + fld('Longitude', p + '.lon', {type:'number'}) + fld('Area on the Dhaka map', p + '.thana', {hint:'Optional, e.g. Dhanmondi, Gulshan'}) + '</div>' +
        '<div class="grid g2">' + fld('Google Maps link', p + '.map', {ph:'https://maps.google.com/…', hint:'Leave empty to search by address.'}) + fld('foodpanda link', p + '.fp', {ph:'https://www.foodpanda.com.bd/restaurant/…', hint:'Leave empty if not on foodpanda.'}) + '</div>' +
        '<div class="row" style="justify-content:space-between;margin-top:6px">' + swOn(p + '.off', 'Show on website') + '<div class="acts"><button class="btn out sm" type="button" data-act="up" data-path="outlets" data-i="' + i + '"' + (i ? '' : ' disabled') + '>' + icon('up') + 'Up</button><button class="btn out sm" type="button" data-act="down" data-path="outlets" data-i="' + i + '"' + (i < os.length - 1 ? '' : ' disabled') + '>' + icon('down') + 'Down</button><button class="btn danger sm" type="button" data-act="del" data-path="outlets" data-i="' + i + '">' + icon('trash') + 'Delete</button></div></div>' +
        '</div></details>';
    }).join('');
}

/* ---------- Press & FAQ ---------- */
function vPress(){
  var ps = draft.press;
  return '<div class="card-h" style="margin-bottom:14px"><div><h2>' + ps.length + ' articles</h2><p>Shown as cards on the Blog page (“Written about us”).</p></div><button class="btn" type="button" data-act="add" data-path="press" data-tpl=\'' + esc(JSON.stringify({pub:'Publication', q:'Quote from the article', title:'Article title', date:'', url:'https://'})) + '\'>' + icon('plus') + 'Add article</button></div>' +
    ps.map(function(x, i){
      var p = 'press.' + i;
      return '<div class="card"><div class="grid g3">' + fld('Publication', p + '.pub') + fld('Date', p + '.date', {ph:'24 May 2026'}) + fld('Link', p + '.url', {type:'url'}) + '</div>' + fld('Quote', p + '.q', {area:true, rows:2}) + fld('Article title', p + '.title') +
        '<div class="row" style="justify-content:flex-end"><button class="ibtn" type="button" aria-label="Move up" data-act="up" data-path="press" data-i="' + i + '"' + (i ? '' : ' disabled') + '>' + icon('up') + '</button><button class="ibtn" type="button" aria-label="Move down" data-act="down" data-path="press" data-i="' + i + '"' + (i < ps.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button><button class="btn danger sm" type="button" data-act="del" data-path="press" data-i="' + i + '">' + icon('trash') + 'Delete</button></div></div>';
    }).join('');
}
function vFaq(){
  var fs = draft.faq;
  return '<div class="card-h" style="margin-bottom:14px"><div><h2>' + fs.length + ' questions</h2><p>“Before you come” on the Outlets page.</p></div><button class="btn" type="button" data-act="add" data-path="faq" data-tpl=\'' + esc(JSON.stringify({q:'New question?', a:'Answer.'})) + '\'>' + icon('plus') + 'Add question</button></div>' +
    fs.map(function(x, i){
      var p = 'faq.' + i;
      return '<div class="card">' + fld('Question', p + '.q') + fld('Answer', p + '.a', {area:true, rows:3}) +
        '<div class="row" style="justify-content:flex-end"><button class="ibtn" type="button" aria-label="Move up" data-act="up" data-path="faq" data-i="' + i + '"' + (i ? '' : ' disabled') + '>' + icon('up') + '</button><button class="ibtn" type="button" aria-label="Move down" data-act="down" data-path="faq" data-i="' + i + '"' + (i < fs.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button><button class="btn danger sm" type="button" data-act="del" data-path="faq" data-i="' + i + '">' + icon('trash') + 'Delete</button></div></div>';
    }).join('');
}

/* ---------- Settings ---------- */
function vSettings(){
  var S = draft.settings; if (S.tickerOn === undefined) S.tickerOn = true; if (!S.ticker) S.ticker = [];
  return '<div class="card"><div class="card-h"><div><h2>Contact</h2><p>Used in the header, footer, contact page and every call or email button.</p></div></div>' +
      '<div class="grid g2">' + fld('Hotline', 'settings.phone', {ph:'+880 1766-663333'}) + fld('Email', 'settings.email', {type:'email'}) + fld('Facebook page', 'settings.facebook', {type:'url'}) + fld('Instagram', 'settings.instagram', {type:'url'}) + '</div>' +
      fld('Header status', 'settings.status', {hint:'The small pill at the top right, e.g. “Dhanmondi · Open 24/7”.'}) + '</div>' +
    '<div class="card"><div class="card-h"><div><h2>Announcement bar</h2><p>The moving line at the very top of every page. Turn it off any time; your messages stay saved.</p></div>' + sw('settings.tickerOn', S.tickerOn ? 'On' : 'Off') + '</div>' +
      '<div class="tk-list' + (S.tickerOn ? '' : ' tk-off') + '">' + (S.ticker.length ? S.ticker.map(function(x, i){ return '<div class="tk-row"><button class="tk-grip" type="button" title="Drag to reorder" aria-label="Reorder message ' + (i + 1) + ' (drag, or use arrow keys)" data-tkdrag="' + i + '">' + icon('grip') + '</button><input class="in" data-p="settings.ticker.' + i + '" value="' + esc(x) + '" maxlength="90" aria-label="Message ' + (i + 1) + '"><button class="ibtn" type="button" title="Remove" aria-label="Remove message ' + (i + 1) + '" data-act="del" data-path="settings.ticker" data-i="' + i + '">' + icon('x') + '</button></div>'; }).join('') : '<p class="hint" style="margin:0">No messages yet. Add one below.</p>') + '</div>' +
      '<div class="row" style="margin-top:14px"><input class="in" id="tkNew" maxlength="90" placeholder="Add a message, e.g. New: Biscoff Cheesecake" style="flex:1;min-width:200px"><button class="btn out" type="button" id="tkAdd">' + icon('plus') + 'Add</button></div>' +
      '<p class="hint">Keep each message short (under 60 letters reads best). Press Publish to update the site.</p></div>' +
    '<div class="card"><div class="card-h"><div><h2>Google search (SEO)</h2><p>The title and description Google shows for each page. Titles up to 60 letters, descriptions up to 160 work best.</p></div></div>' +
      Object.keys(draft.seo || {}).map(function(k){
        var s = draft.seo[k];
        return '<div style="padding:14px 0;border-bottom:1px solid var(--line)"><span class="lbl">' + esc(META.pages[k] || k) + '</span><div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);margin-top:8px">' +
          fld('Title · ' + (s.t || '').length + ' letters', 'seo.' + k + '.t') + fld('Description · ' + (s.d || '').length + ' letters', 'seo.' + k + '.d', {area:true, rows:2}) + '</div></div>';
      }).join('') + '</div>' +
    '<div class="card"><div class="card-h"><div><h2>Cake orders</h2><p>Delivery charge and how far ahead people can order.</p></div></div><div class="grid g2">' + fld('Delivery charge inside Dhaka (৳)', 'settings.deliveryFee', {type:'number'}) + fld('Orders up to (days ahead)', 'settings.cakeDays', {type:'number'}) + '</div></div>' +
    (MODE === 'local'
      ? '<div class="card"><div class="card-h"><div><h2>How to go live</h2><p>You are in browser-only mode.</p></div></div>' +
        '<ol style="margin:0;padding-left:20px;line-height:1.8"><li>Create a Google Sheet and open Extensions → Apps Script.</li><li>Paste <b>backend/Code.gs</b>, set <b>ADMIN_PASSWORD</b>, and deploy it as a Web app (Execute as: Me, Access: Anyone).</li><li>Paste the Web app link into <b>order-config.js</b> on your hosting.</li><li>Sign in with your admin email and password. Publish once to copy everything to the backend.</li></ol>'
      : '<div class="card"><div class="card-h"><div><h2>Backup</h2><p>Save a copy of all website content. If anything goes wrong, import it to bring everything back.</p></div></div>') +
      '<div class="row" style="margin-top:' + (MODE === 'local' ? 16 : 0) + 'px"><button class="btn out sm" type="button" id="expJson">' + icon('down') + 'Download backup</button><button class="btn out sm" type="button" id="impJson">' + icon('upload') + 'Restore backup</button><button class="btn danger sm" type="button" id="resetAll">' + icon('undo') + 'Reset everything to the original</button></div></div>';
}
$('view').addEventListener('click', function(e){
  if (e.target.closest('#tkAdd')) { var v = $('tkNew').value.trim(); if (!v) { $('tkNew').focus(); return; } draft.settings.ticker.push(v); changed(); render(); toast('Message added'); }
  if (e.target.closest('#resetAll')) confirmBox('Reset everything?', 'All texts, menu, cakes, outlets and settings go back to the original website. You can still discard before publishing.', 'Reset', function(){ draft = clone(D); changed(); render(); });
  if (e.target.closest('#expJson')) {
    var m = modal('<h3>Export content</h3><p>Copy this and keep it safe. You can import it later.</p><textarea class="in" rows="10" readonly>' + esc(JSON.stringify(draft)) + '</textarea><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn out" data-x>Close</button><button class="btn" data-c>Copy</button></div>');
    m.el.querySelector('[data-x]').onclick = m.close; m.el.querySelector('[data-c]').onclick = function(){ copy(JSON.stringify(draft)); };
  }
  if (e.target.closest('#impJson')) {
    var m2 = modal('<h3>Import content</h3><p>Paste exported content. It replaces your current draft.</p><textarea class="in" rows="10" id="impTxt"></textarea><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn out" data-x>Cancel</button><button class="btn" data-i>Import</button></div>');
    m2.el.querySelector('[data-x]').onclick = m2.close;
    m2.el.querySelector('[data-i]').onclick = function(){ try { draft = merge(D, JSON.parse($('impTxt').value)); changed(); m2.close(); render(); toast('Imported. Publish to make it live.'); } catch (err) { toast('That is not valid content'); } };
  }
});
$('view').addEventListener('keydown', function(e){ if (e.target.id === 'tkNew' && e.key === 'Enter') { e.preventDefault(); $('tkAdd').click(); } });

/* ---------- History ---------- */
function vHistory(){
  return '<div class="card"><div class="card-h"><div><h2>Published versions</h2><p>Every publish is saved. Restore one to bring the website back to that moment.</p></div></div><div id="histBox"><div class="empty">Loading…</div></div></div>';
}
function loadHistory(){
  var box = $('histBox'); if (!box) return;
  if (MODE === 'local') { box.innerHTML = '<div class="empty"><b>History needs the backend</b>In browser-only mode only the latest version is kept. Use Settings → Export content to keep a copy.</div>'; return; }
  apiGet('action=history&key=' + encodeURIComponent(KEY)).then(function(d){
    var h = d.history || [];
    box.innerHTML = h.length ? '<ul class="plain hist">' + h.map(function(x, i){ return '<li><span class="dot"></span><span><b>' + esc(x.when) + '</b>' + (i === 0 ? ' <span class="tag dark">Live</span>' : '') + '<br><small class="muted">' + esc(x.note) + ' · ' + esc(x.kb) + ' KB</small></span>' + (i ? '<button class="btn out sm" type="button" data-restore="' + esc(x.id) + '" data-when="' + esc(x.when) + '">' + icon('undo') + 'Restore</button>' : '<span></span>') + '</li>'; }).join('') + '</ul>' : '<div class="empty"><b>Nothing published yet</b>Your first publish will show here.</div>';
  }, function(){ box.innerHTML = '<div class="empty">Could not load the history.</div>'; });
}
$('view').addEventListener('click', function(e){
  var b = e.target.closest('[data-restore]'); if (!b) return;
  confirmBox('Restore this version?', 'The website goes back to how it was on ' + b.dataset.when + '. Your current version stays in the history.', 'Restore', function(){
    api({action:'restore', key:KEY, id:b.dataset.restore, when:b.dataset.when}).then(function(){ return loadContent(); }).then(function(){ draft = clone(published); changed(); render(); toast('Restored'); }, function(err){ toast('Could not restore: ' + err.message); });
  });
});

/* ---------------- sign in ---------------- */
function start(){
  $('login').hidden = true; $('app').hidden = false;
  $('modeLbl').querySelector('span').textContent = MODE === 'local' ? 'This browser only' : 'Connected';
  var saved = ls('wc_cms_draft');
  draft = saved && saved.data ? merge(D, saved.data) : clone(published);
  changed(); go(location.hash.slice(1) || 'overview');
  if (saved && saved.data && dirty()) toast('Your unpublished changes were restored');
  clearInterval(timer);
  if (MODE === 'remote') timer = setInterval(function(){ if (document.hidden) return; loadOrders().then(function(){ if (view === 'overview' && !document.querySelector('.in:focus')) render(); if (view === 'orders') drawRows(); }, function(){}); }, 60000);
  if (view === 'orders') drawRows();
}
var _render = render; render = function(){ _render(); if (view === 'orders') drawRows(); if (view === 'hero') heroPrev(); };
function setLoginBtnLabel(btn, text){
  var lbl = btn && btn.querySelector('.btn-lbl');
  if (lbl) lbl.textContent = text;
  else if (btn) btn.textContent = text;
}
var pwToggle = $('pwToggle');
if (pwToggle) pwToggle.addEventListener('click', function(){
  var inp = $('pw'); if (!inp) return;
  var showing = inp.type === 'text';
  inp.type = showing ? 'password' : 'text';
  pwToggle.setAttribute('aria-pressed', String(!showing));
  pwToggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  var u = pwToggle.querySelector('use');
  if (u) u.setAttribute('href', showing ? '#i-eye' : '#i-eye-off');
});
$('loginForm').addEventListener('submit', function(e){
  e.preventDefault(); var btn = $('loginBtn'); var epEl = $('ep'); EP = window.WC_ORDER_ENDPOINT || (epEl ? epEl.value.trim() : '') || '/api/backend'; KEY = $('pw').value; MODE = 'remote'; var EM = $('em').value.trim().toLowerCase();
  if (!EM) { showErr('Enter your admin email.'); $('em').focus(); return; }
  if (!KEY) { showErr('Enter your password.'); $('pw').focus(); return; }
  btn.disabled = true; setLoginBtnLabel(btn, 'Signing in…'); $('loginErr').hidden = true;
  api({action:'login', key:KEY, email:EM}).then(function(){ return Promise.all([loadContent(), loadOrders()]); }).then(function(){
    ls('wc_admin', {ep:EP, key:KEY, em:EM}); ls('wc_admin_em', EM); start();
  }, function(err){
    var msg = (err && err.message) || '';
    showErr(err && err.status === 401 ? (msg || 'Email or password is not right.') : (msg || 'Could not reach the server. Please try again in a moment.'));
  })
  .then(function(){ btn.disabled = false; setLoginBtnLabel(btn, 'Sign in'); });
});
function showErr(t){ $('loginErr').textContent = t; $('loginErr').hidden = false; }
if ($('demoBtn')) $('demoBtn').addEventListener('click', function(){ MODE = 'local'; ls('wc_admin', {local:true}); loadContent().then(start); });
$('logout').addEventListener('click', function(e){
  e.preventDefault();
  var out = function(){ ls('wc_admin', null); clearInterval(timer); KEY = ''; $('app').hidden = true; $('login').hidden = false; $('pw').value = ''; };
  if (dirty()) confirmBox('Sign out?', 'You have unpublished changes. They stay saved in this browser for next time.', 'Sign out', out); else out();
});
window.addEventListener('beforeunload', function(e){ if (draft && dirty()) { e.preventDefault(); e.returnValue = ''; } });

var A = ls('wc_admin');
if ($('ep')) $('ep').value = window.WC_ORDER_ENDPOINT || (A && A.ep) || '/api/backend';
var LIVE = !!(window.WC_ORDER_ENDPOINT || '/api/backend');
if ($('epWrap')) $('epWrap').hidden = LIVE;
if ($('orSep')) $('orSep').hidden = LIVE;
if ($('demoBtn')) $('demoBtn').hidden = LIVE;
if ($('demoHint')) $('demoHint').hidden = LIVE;
$('em').value = ls('wc_admin_em') || '';
if (A && A.local && !window.WC_ORDER_ENDPOINT) { MODE = 'local'; loadContent().then(start); }
else if (A && A.key) { EP = window.WC_ORDER_ENDPOINT || A.ep || '/api/backend'; KEY = A.key; Promise.all([loadContent(), loadOrders()]).then(start, function(){ ls('wc_admin', null); }); }
})();
