/* Wellness Cafe CMS runtime: loads site content (backend > cache > built-in defaults) and renders it into the page. */
(function(){
  var D = window.WC_DEFAULT || {}, ICONS = window.WC_ICONS || {}, EP = window.WC_ORDER_ENDPOINT || '';
  var root = document.documentElement;
  function lsGet(k){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function isObj(x){ return x && typeof x === 'object' && !Array.isArray(x); }
  function merge(base, over){
    if (!isObj(over)) return base;
    var r = {}, k;
    for (k in base) r[k] = base[k];
    for (k in over) r[k] = (isObj(over[k]) && isObj(base[k])) ? merge(base[k], over[k]) : over[k];
    return r;
  }
  var C = D, preview = /[?&]preview=1/.test(location.search);
  var local = lsGet('wc_cms_local');           // edits saved in this browser (dashboard demo mode / preview)
  var cache = EP ? lsGet('wc_cms_cache') : null;
  var pv = preview ? lsGet('wc_cms_preview') : null;
  if (pv) C = merge(D, pv.data);
  else if (local && !EP) C = merge(D, local.data || local);
  else if (cache) C = merge(D, cache.data);
  var BOT = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless/i.test(navigator.userAgent);
  var resolved = BOT || !(EP && !cache && !pv), domReady = document.readyState !== 'loading', rendered = false, queue = [];
  var st = document.createElement('style');
  st.textContent = 'html.wc-wait main,html.wc-wait .ann,html.wc-wait footer{opacity:0}main,.ann,footer{transition:opacity .35s ease}';
  document.head.appendChild(st);
  if (!resolved) root.classList.add('wc-wait');
  function fetchFresh(){
    return fetch(EP + (EP.indexOf('?') < 0 ? '?' : '&') + 'action=content&t=' + Date.now())
      .then(function(r){ return r.json(); })
      .then(function(d){ if (d && d.ok && d.content) { lsSet('wc_cms_cache', {t: Date.now(), data: d.content}); return d.content; } });
  }
  if (EP && !pv) {
    var p = fetchFresh().catch(function(){});
    if (!resolved) {
      var fin = function(fresh){ if (resolved) return; if (fresh) C = merge(D, fresh); resolved = true; flush(); };
      p.then(fin); setTimeout(function(){ fin(null); }, 2500);
    }
  }
  document.addEventListener('DOMContentLoaded', function(){ domReady = true; flush(); });
  function flush(){
    if (!resolved || !domReady) return;
    if (!rendered) { rendered = true; try { render(); } catch (e) { if (window.console) console.error(e); } root.classList.remove('wc-wait'); }
    while (queue.length) { var fn = queue.shift(); try { fn(); } catch (e) { if (window.console) console.error(e); } }
  }

  /* ---------- helpers ---------- */
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function md(s){ return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>'); }
  function tk(n){ return '৳' + Number(n).toLocaleString('en-US'); }
  function ico(k){ return ICONS[k] || ICONS.cup || ''; }
  function $$(sel, el){ return [].slice.call((el || document).querySelectorAll(sel)); }
  function on(list){ return (list || []).filter(function(x){ return x && !x.off; }); }
  function mapUrl(o){ return o.map || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Wellness Cafe ' + o.short + ' ' + (o.address || ''))); }
  function stores(){
    return on(C.outlets).map(function(o){
      return {short:o.short, name:'Wellness Cafe ' + o.short, tag:o.h24 ? 'Open 24 hours' : 'Outlet', city:o.city || '', area:o.area || '', address:o.address || '',
        hours:o.h24 ? (o.hours || 'Open 24 hours, every day') : (o.hours || ''), phone:o.phone || '', h24:!!o.h24, lat:+o.lat, lon:+o.lon, thana:o.thana || '', map:mapUrl(o), fp:o.fp || ''};
    });
  }

  /* ---------- render ---------- */
  function render(){
    var S = C.settings || {}, T = C.text || {}, I = C.img || {};
    // settings
    $$('[data-s]').forEach(function(el){ var v = S[el.getAttribute('data-s')]; if (v != null && v !== '') el.textContent = v; });
    $$('[data-s-tel]').forEach(function(el){ var v = S[el.getAttribute('data-s-tel')]; if (v) el.href = 'tel:' + String(v).replace(/[^0-9+]/g, ''); });
    $$('[data-s-mail]').forEach(function(el){ var v = S[el.getAttribute('data-s-mail')]; if (v) el.href = el.getAttribute('href').replace(/^mailto:[^?]*/, 'mailto:' + v); });
    $$('[data-s-copy]').forEach(function(el){ var v = S[el.getAttribute('data-s-copy')]; if (v) el.setAttribute('data-copy', v); });
    $$('[data-s-href]').forEach(function(el){ var v = S[el.getAttribute('data-s-href')]; if (v) el.href = v; });
    // text + images
    $$('[data-k]').forEach(function(el){ var v = T[el.getAttribute('data-k')]; if (v != null && el.innerHTML.trim() !== v) el.innerHTML = v; });
    $$('[data-ki]').forEach(function(el){ var v = I[el.getAttribute('data-ki')]; if (v && el.getAttribute('src') !== v) el.src = v; });
    $$('[data-kp]').forEach(function(el){ var v = I[el.getAttribute('data-kp')]; if (v) el.setAttribute('poster', v); });
    $$('[data-kv]').forEach(function(el){ var v = I[el.getAttribute('data-kv')]; if (v && el.getAttribute('src') !== v) el.setAttribute('src', v); });
    // ticker
    var tr = document.querySelector('.ann-track'), tks = (S.ticker || []).filter(function(x){ return String(x).trim(); });
    if (tr) { var bar = tr.closest('.ann'), on = S.tickerOn !== false && tks.length > 0; if (bar) bar.hidden = !on; if (on) { var h = tks.map(function(x){ return '<span>' + esc(x) + '</span>'; }).join(''); tr.innerHTML = h + h; } }
    hero(); menu(); favs(); cakes(); corp(); press(); faq(); fpSheet(); seo();
    var fee = +S.deliveryFee;
    if (fee >= 0) {
      var fr = document.querySelector('#ckFeeRow b'); if (fr) fr.textContent = tk(fee);
      var n1 = document.getElementById('ckNote1'); if (n1) n1.textContent = fee ? 'Home delivery inside Dhaka ' + tk(fee) + ', added at checkout.' : 'Free home delivery inside Dhaka.';
    }
  }
  function seo(){
    var pg = document.querySelector('.page[data-page]'), S = C.seo, k = pg && pg.getAttribute('data-page');
    if (!S || !S[k]) return;
    var t = S[k].t, d = S[k].d;
    function m(sel, v){ var el = document.querySelector(sel); if (el && v) el.setAttribute('content', v); }
    if (t) { document.title = t; m('meta[property="og:title"]', t); m('meta[name="twitter:title"]', t); }
    if (d) { m('meta[name="description"]', d); m('meta[property="og:description"]', d); m('meta[name="twitter:description"]', d); }
  }
  function hero(){
    var h = document.getElementById('hero'), H = C.hero; if (!h || !H) return;
    var media = h.querySelector('.hero-media'), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (media) {
      var want = (H.type === 'video' && H.video && !reduce)
        ? '<video src="' + esc(H.video) + '"' + (H.poster ? ' poster="' + esc(H.poster) + '"' : '') + ' autoplay muted loop playsinline preload="auto"></video>'
        : '<img src="' + esc(H.type === 'video' ? (H.poster || H.image) : H.image) + '" alt="" width="1700" height="1420" fetchpriority="high">';
      var cur = media.firstElementChild, src = cur && (cur.getAttribute('src') || '');
      if (!cur || want.indexOf('src="' + esc(src) + '"') < 0 || (cur.tagName === 'VIDEO') !== (want.indexOf('<video') === 0)) media.innerHTML = want;
      var v = media.querySelector('video'); if (v) { v.muted = true; var pp = v.play(); if (pp && pp.catch) pp.catch(function(){}); }
    }
    h.style.setProperty('--hv', (H.veil == null ? 100 : +H.veil) / 100);
    var t1 = h.querySelector('h1'); if (t1 && H.title) t1.innerHTML = md(H.title);
    var sb = h.querySelector('.sub'); if (sb && H.sub != null) { sb.textContent = H.sub; sb.hidden = !H.sub; }
    var bs = h.querySelectorAll('.actions .btn');
    [H.b1, H.b2].forEach(function(b, i){ var a = bs[i]; if (!a || !b) return; a.textContent = b.t || ''; if (b.u) a.href = b.u; a.hidden = !b.t; });
  }
  function dimg(it){
    if (it.img !== undefined) return it.img;
    var r = ''; (((window.WC_DEFAULT || {}).menu || {}).cats || []).forEach(function(c){ (c.items || []).forEach(function(x){ if (!r && x.n === it.n) r = x.img || ''; }); }); return r;
  }
  function menu(){
    var g = document.getElementById('menuGrid'), M = C.menu; if (!g || !M || !M.cats) return;
    var cats = M.cats.filter(function(c){ return on(c.items).length; });
    g.innerHTML = cats.map(function(c){
      var its = on(c.items);
      return '<section class="mgroup mcard" data-c="' + esc(c.key) + '"><div class="mc-h"><span class="mg-ic">' + ico(c.icon) + '</span><h3>' + esc(c.name) + '</h3><span class="mc-n">' + its.length + (its.length === 1 ? ' item' : ' items') + '</span></div><div class="mitems">' +
        its.map(function(r){
          r = Object.assign({}, r, {img: dimg(r)});
          return '<article class="mi"><div class="mi-img' + (r.img ? ' has' : '') + '">' + (r.img ? '<img src="' + esc(r.img) + '" alt="' + esc(r.n) + '" width="900" height="720" loading="lazy" decoding="async">' : ico(c.icon)) + '</div><div class="mi-b"><h4>' + esc(r.n) + '</h4>' +
            (r.note ? '<p class="md">' + esc(r.note) + '</p>' : '') + '<span class="mp">' + (r.p ? tk(r.p) : 'Ask at counter') + '</span></div></article>';
        }).join('') + '</div></section>';
    }).join('');
    var ch = document.querySelector('.chips[aria-label="Filter menu"]');
    if (ch) ch.innerHTML = '<button type="button" class="chip" data-f="all" aria-pressed="true">All</button>' + cats.map(function(c){ return '<button type="button" class="chip" data-f="' + esc(c.key) + '" aria-pressed="false">' + esc(c.name) + '</button>'; }).join('');
  }
  function findItem(n){
    var r = null; ((C.menu || {}).cats || []).forEach(function(c){ (c.items || []).forEach(function(it){ if (!r && it.n === n) r = {c:c, it:it}; }); }); return r;
  }
  function favs(){
    var g = document.querySelector('.pgrid'); if (!g || !C.favourites) return;
    g.innerHTML = C.favourites.map(function(f, k){
      var m = findItem(f.n); if (!m || m.it.off) return ''; m.it = Object.assign({}, m.it, {img: dimg(m.it)});
      return '<article class="pcard" data-c="' + esc(m.c.key) + '" data-cat="' + esc(m.c.name) + '"><div class="pimg t' + (k % 3 + 1) + (m.it.img ? ' has' : '') + '">' + (m.it.img ? '<img class="ok" src="' + esc(m.it.img) + '" alt="' + esc(f.n) + '" width="900" height="720" loading="lazy" decoding="async">' : ico(m.c.icon)) + '</div><div class="pbody"><h3>' + esc(f.n) + '</h3>' +
        (f.d ? '<p>' + esc(f.d) + '</p>' : '') + (m.it.p ? '<span class="pprice">' + tk(m.it.p) + '</span>' : '<span class="pprice na">Price at the counter</span>') + '</div></article>';
    }).join('');
  }
  function cakes(){
    var g = document.querySelector('.ck-grid'); if (!g || !C.cakes) return;
    $$('article.ck[data-id]', g).forEach(function(a){ a.remove(); });
    var custom = g.querySelector('.ck-custom'), tmp = document.createElement('div');
    tmp.innerHTML = on(C.cakes).map(function(c){
      var n = esc(c.name);
      return '<article class="ck" data-id="' + esc(c.id) + '" data-c="' + esc(c.cat) + '"><div class="ck-img' + (c.photo ? ' ph' : '') + '"><img src="' + esc(c.photo || c.img) + '" data-cut="' + esc(c.img) + '" alt="' + n + '" width="520" height="400" loading="eager" decoding="async"></div>' +
        '<div class="ck-body"><h3>' + n + '</h3><div class="ck-size" role="group" aria-label="Size for ' + n + '"><button type="button" data-s="1" aria-pressed="true">1 kg<span>' + tk(c.p1) + '</span></button>' +
        '<button type="button" data-s="0.5" aria-pressed="false">0.5 kg<span>' + tk(c.p05) + '</span></button></div><button type="button" class="btn btn-solid ck-add"><span class="ck-add-l">Add to order</span><span class="ck-add-s" aria-hidden="true">Add</span><b class="ck-price">' + tk(c.p1) + '</b></button></div></article>';
    }).join('');
    while (tmp.firstChild) g.insertBefore(tmp.firstChild, custom);
    var sel = document.getElementById('ckOutlet');
    if (sel) sel.innerHTML = stores().map(function(s){ return '<option>' + esc(s.short) + '</option>'; }).join('');
  }
  function corp(){
    var g = document.getElementById('corpGrid'); if (!g || !C.corporate) return;
    g.innerHTML = on(C.corporate).map(function(x){
      return '<figure class="cp-tile"><div class="cp-img ph"><img src="' + esc(x.photo || x.img) + '" alt="Corporate cake: ' + esc(x.title) + '" loading="lazy" decoding="async"></div><figcaption><span>' + esc(x.tag) + '</span><b>' + esc(x.title) + '</b></figcaption></figure>';
    }).join('');
  }
  function press(){
    if (!C.press) return;
    var fe = document.getElementById('bpFeature'), list = C.press;
    if (fe) { var f = list[0]; fe.hidden = !f; list = list.slice(1); if (f) fe.innerHTML = '<a class="bpf" href="' + esc(f.url) + '" target="_blank" rel="noopener"><div class="bpf-img"><img src="about.webp" alt="Inside a Wellness Cafe outlet" loading="lazy" decoding="async"><span class="bpf-tag">Featured story</span></div><div class="bpf-body"><span class="ap-pub">' + esc(f.pub) + '</span><blockquote>“' + esc(f.q) + '”</blockquote><div class="bpf-foot"><div><b>' + esc(f.title) + '</b><small>' + esc(f.date) + '</small></div><span class="bpf-cta">Read the story <span aria-hidden="true">↗</span></span></div></div></a>';
      var sub = document.querySelector('.bp-sub'); if (sub) sub.hidden = !list.length; }
    $$('ul.ap-list').forEach(function(ul){
      ul.hidden = !list.length;
      ul.innerHTML = list.map(function(p){
        return '<li><a class="ap-card" href="' + esc(p.url) + '" target="_blank" rel="noopener"><span class="ap-pub">' + esc(p.pub) + '</span><blockquote>“' + esc(p.q) + '”</blockquote><span class="ap-foot"><span class="ap-t">' + esc(p.title) +
          '</span><span class="ap-meta"><span>' + esc(p.date) + '</span><i>Read article <span aria-hidden="true">↗</span></i></span></span></a></li>';
      }).join('');
    });
  }
  function faq(){
    var f = document.querySelector('.faq'); if (!f || !C.faq) return;
    f.innerHTML = C.faq.map(function(x){ return '<details><summary>' + esc(x.q) + '</summary><p>' + md(x.a).replace(/&lt;a href=&quot;([^&]+)&quot;&gt;(.*?)&lt;\/a&gt;/g, '<a href="$1">$2</a>').replace(/&lt;span data-s=&quot;([a-zA-Z]+)&quot;&gt;(.*?)&lt;\/span&gt;/g, function(_, k, v){ return '<span data-s="' + k + '">' + (S && S[k] ? esc(S[k]) : v) + '</span>'; }) + '</p></details>'; }).join('');
  }
  function fpSheet(){
    var b = document.querySelector('#fpSheet .fp-body'); if (!b) return;
    var all = stores().filter(function(s){ return s.fp; });
    var row = function(s){ return '<li><a class="fp-row" href="' + esc(s.fp) + '" target="_blank" rel="noopener"><span class="fp-n"><b>' + esc(s.short) + '</b><small>' + esc(s.area) + '</small></span><span class="fp-go">Order <span aria-hidden="true">↗</span></span></a></li>'; };
    var dh = all.filter(function(s){ return s.city === 'Dhaka'; }), ot = all.filter(function(s){ return s.city !== 'Dhaka'; });
    b.innerHTML = (dh.length ? '<p class="fp-g">Dhaka</p><ul>' + dh.map(row).join('') + '</ul>' : '') + (ot.length ? '<p class="fp-g">Outside Dhaka</p><ul>' + ot.map(row).join('') + '</ul>' : '') + '<p class="fp-note">Opens the outlet’s page on foodpanda.</p>';
  }

  window.WC = {
    ready: function(fn){ queue.push(fn); flush(); },
    content: function(){ return C; },
    stores: stores,
    defaults: D,
    merge: merge,
    refresh: fetchFresh
  };
})();

/* ---- Menu photo viewer: tap a menu/favourite photo to see it large ---- */
(function(){
  if (window.__wcLB) return; window.__wcLB = 1;
  var css = '.mi-img.has,.pimg.has{cursor:zoom-in}' +
    '.mi-img.has::after,.pimg.has::after{content:"";position:absolute;right:10px;bottom:10px;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.92) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23556B4E%27 stroke-width=%272%27 stroke-linecap=%27round%27%3E%3Cpath d=%27M15 4h5v5M9 20H4v-5M20 4l-6 6M4 20l6-6%27/%3E%3C/svg%3E") center/14px no-repeat;box-shadow:0 4px 12px -4px rgba(31,36,33,.3);opacity:.9;transition:transform .2s;pointer-events:none;z-index:2}' +
    '.mi-img.has{position:relative}' +
    '.mi:hover .mi-img.has::after,.pcard:hover .pimg.has::after{transform:scale(1.08)}' +
    '.lb{position:fixed;inset:0;z-index:300;display:grid;place-items:center;padding:max(16px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}' +
    '.lb[hidden]{display:none}' +
    '.lb-bg{position:absolute;inset:0;background:rgba(31,36,33,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .3s}' +
    '.lb.on .lb-bg{opacity:1}' +
    '.lb-card{position:relative;margin:0;width:min(560px,100%);max-height:100%;display:flex;flex-direction:column;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 40px 80px -30px rgba(0,0,0,.5);transform:translateY(24px) scale(.96);opacity:0;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .3s}' +
    '.lb.on .lb-card{transform:none;opacity:1}' +
    '.lb-stage{position:relative;background:#ECEAE8;aspect-ratio:5/4;overflow:hidden;touch-action:pan-y;flex:none;max-height:62vh;width:100%}' +
    '.lb-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;mix-blend-mode:multiply;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .25s;cursor:zoom-in;user-select:none;-webkit-user-drag:none}' +
    '.lb-stage img.ph{mix-blend-mode:normal}' +
    '.lb-stage.z img{transform:scale(2.2);cursor:zoom-out;transition:transform .35s cubic-bezier(.2,.8,.2,1)}' +
    '.lb-stage.z{touch-action:none}' +
    '.lb-x,.lb-nav{position:absolute;z-index:3;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.94);color:#1F2421;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 18px -6px rgba(31,36,33,.35);transition:transform .2s,background .2s}' +
    '.lb-x:hover,.lb-nav:hover{transform:scale(1.06);background:#fff}' +
    '.lb-x{top:12px;right:12px}.lb-nav{top:50%;margin-top:-21px}.lb-prev{left:12px}.lb-next{right:12px}' +
    '.lb-x svg,.lb-nav svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.lb-nav[disabled]{opacity:0;pointer-events:none}' +
    '.lb-hint{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:3;font:600 .7rem/1 var(--body,sans-serif);letter-spacing:.04em;color:#556B4E;background:rgba(255,255,255,.9);padding:7px 12px;border-radius:999px;white-space:nowrap;pointer-events:none;transition:opacity .3s}' +
    '.lb-stage.z .lb-hint{opacity:0}' +
    '.lb-cap{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 22px 22px}' +
        '.lb-cap h3{margin:0;font-family:var(--display,serif);font-weight:400;font-size:clamp(1.35rem,4.5vw,1.7rem);line-height:1.15;color:#1F2421;text-wrap:balance}' +
    '.lb-d{margin:6px 0 0;font-size:.88rem;line-height:1.5;color:rgba(31,36,33,.68)}' +
    '.lb-r{text-align:right;flex:none}' +
    '.lb-p{display:block;font-weight:700;font-size:1.25rem;color:#556B4E;white-space:nowrap}' +
    '.lb-n{display:block;margin-top:6px;font-size:.72rem;letter-spacing:.08em;color:rgba(31,36,33,.5)}' +
    '@media (max-width:560px){.lb-card{border-radius:20px}.lb-nav{width:38px;height:38px;margin-top:-19px}.lb-cap{padding:16px 18px 18px}}' +
    '@media (prefers-reduced-motion:reduce){.lb-card,.lb-bg,.lb-stage img{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var ARR = function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var lb, stage, img, list = [], idx = 0, lastFocus = null;
  var PHOTO = /(orange\.|green-apple|pineapple|watermelon)/;
  function build(){
    lb = document.createElement('div'); lb.className = 'lb'; lb.hidden = true; lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true'); lb.setAttribute('aria-label','Menu photo'); lb.setAttribute('data-lenis-prevent','');
    lb.innerHTML = '<div class="lb-bg" data-lbx></div><figure class="lb-card"><div class="lb-stage"><img alt=""><span class="lb-hint">' + (window.matchMedia && matchMedia('(hover:hover)').matches ? 'Double-click to zoom' : 'Double-tap to zoom') + '</span>' +
      '<button class="lb-nav lb-prev" type="button" aria-label="Previous item">' + ARR('M15 5l-7 7 7 7') + '</button><button class="lb-nav lb-next" type="button" aria-label="Next item">' + ARR('M9 5l7 7-7 7') + '</button>' +
      '<button class="lb-x" type="button" aria-label="Close" data-lbx>' + ARR('M6 6l12 12M18 6L6 18') + '</button></div>' +
      '<figcaption class="lb-cap"><div><h3></h3><p class="lb-d" hidden></p></div><div class="lb-r"><span class="lb-p"></span><span class="lb-n"></span></div></figcaption></figure>';
    document.body.appendChild(lb);
    stage = lb.querySelector('.lb-stage'); img = stage.querySelector('img');
    lb.addEventListener('click', function(e){ if (e.target.closest('[data-lbx]')) close(); });
    lb.querySelector('.lb-prev').onclick = function(){ go(-1); };
    lb.querySelector('.lb-next').onclick = function(){ go(1); };
    // zoom: double-click / double-tap
    var lastTap = 0;
    function zoomAt(x, y){
      var r = stage.getBoundingClientRect();
      if (stage.classList.contains('z')) { stage.classList.remove('z'); img.style.transformOrigin = ''; return; }
      img.style.transformOrigin = ((x - r.left) / r.width * 100) + '% ' + ((y - r.top) / r.height * 100) + '%';
      stage.classList.add('z');
    }
    var ptype = 'mouse';
    img.addEventListener('dblclick', function(e){ e.preventDefault(); if (ptype === 'mouse') zoomAt(e.clientX, e.clientY); });
    // pointer: swipe to change item, double-tap to zoom, drag to pan when zoomed
    var sx = 0, sy = 0, down = false, moved = false;
    stage.addEventListener('pointerdown', function(e){ ptype = e.pointerType; if (e.target.closest('button')) return; down = true; moved = false; sx = e.clientX; sy = e.clientY; });
    stage.addEventListener('pointermove', function(e){
      if (!down) return;
      if (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8) moved = true;
      if (stage.classList.contains('z')) { var r = stage.getBoundingClientRect(); img.style.transformOrigin = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)) + '% ' + Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)) + '%'; }
    });
    stage.addEventListener('pointerup', function(e){
      if (!down) return; down = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!stage.classList.contains('z') && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) { go(dx < 0 ? 1 : -1); return; }
      if (!moved && e.pointerType !== 'mouse') { var t = Date.now(); if (t - lastTap < 320) { zoomAt(e.clientX, e.clientY); lastTap = 0; } else lastTap = t; }
    });
    stage.addEventListener('pointercancel', function(){ down = false; });
    document.addEventListener('keydown', function(e){
      if (lb.hidden) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Tab') { var f = [].slice.call(lb.querySelectorAll('button:not([disabled])')); var i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
  }
  function read(card){
    var im = card.querySelector('img'); if (!im) return null;
    var grp = card.closest('.mcard'), cat = grp ? (grp.querySelector('.mc-h h3') || {}).textContent : (card.getAttribute('data-cat') || '');
    return { src: im.currentSrc || im.src, alt: im.alt, n: (card.querySelector('h4,h3') || {}).textContent || im.alt, p: (card.querySelector('.mp,.pprice') || {}).textContent || '', d: (card.querySelector('.md,.pbody p') || {}).textContent || '', cat: cat || '' };
  }
  function show(){
    var it = list[idx]; stage.classList.remove('z'); img.style.transformOrigin = '';
    img.style.opacity = 0;
    var n = new Image(); n.onload = n.onerror = function(){ img.src = it.src; img.alt = it.alt; img.classList.toggle('ph', PHOTO.test(it.src)); img.style.opacity = 1; }; n.src = it.src;
    lb.querySelector('.lb-cap h3').textContent = it.n;
    var d = lb.querySelector('.lb-d'); d.textContent = it.d; d.hidden = !it.d;
    lb.querySelector('.lb-p').textContent = it.p;
    lb.querySelector('.lb-n').textContent = list.length > 1 ? (idx + 1) + ' / ' + list.length : '';
    lb.querySelector('.lb-prev').disabled = idx === 0;
    lb.querySelector('.lb-next').disabled = idx === list.length - 1;
    lb.setAttribute('aria-label', it.n);
  }
  function go(s){ var j = idx + s; if (j < 0 || j >= list.length) return; idx = j; show(); }
  function open(card){
    if (!lb) build();
    var wrap = card.closest('.mitems,.pgrid') || card.parentNode;
    var cards = [].slice.call(wrap.querySelectorAll('.mi,.pcard')).filter(function(c){ return c.querySelector('.has img'); });
    list = cards.map(read).filter(Boolean); idx = Math.max(0, cards.indexOf(card));
    lastFocus = document.activeElement;
    lb.hidden = false; document.documentElement.style.overflow = 'hidden';
    show(); requestAnimationFrame(function(){ lb.classList.add('on'); lb.querySelector('.lb-x').focus({preventScroll:true}); });
  }
  function close(){
    lb.classList.remove('on'); document.documentElement.style.overflow = '';
    setTimeout(function(){ lb.hidden = true; stage.classList.remove('z'); }, 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true});
  }
  document.addEventListener('click', function(e){
    var h = e.target.closest('.mi-img.has,.pimg.has'); if (!h) return;
    var card = h.closest('.mi,.pcard'); if (!card) return;
    e.preventDefault(); open(card);
  });
  // make photos keyboard-reachable
  function tabbable(){ [].forEach.call(document.querySelectorAll('.mi-img.has,.pimg.has'), function(h){ if (!h.hasAttribute('tabindex')) { h.tabIndex = 0; h.setAttribute('role','button'); h.setAttribute('aria-label','View larger photo'); } }); }
  document.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.mi-img.has,.pimg.has')) { e.preventDefault(); open(e.target.closest('.mi,.pcard')); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tabbable); else tabbable();
  setTimeout(tabbable, 1500);
})();
