/* ============================================================
   KHO CHART CỦA TÔI (bản 4.48, 07/12/2026)

   Mục đích: chủ dự án chụp biểu đồ đang nghiên cứu, ghi lại nhận định của mình,
   để dần dựng thành kho tư duy; sau này đưa kho đó cho Claude đọc và kiểm chứng setup.

   Ảnh LƯU THÀNH FILE TRÊN MÁY, không nằm trong trang:
     - Trong app Windows: POST /__app/note → ghi vào %LOCALAPPDATA%\MarketDeskV2\notes\img\<id>.png
       kèm notes\index.json. Đây là "kho ảnh" thật, mở được bằng Explorer.
     - Trên web (artifact / GitHub Pages): trình duyệt không ghi thẳng vào đĩa được,
       nên trang tải ảnh về thư mục Tải xuống của máy, và giữ bản sao trong IndexedDB
       để kho vẫn xem được khi mở lại.
   Ghi chú (nhận định, hướng, setup, thẻ) luôn nằm trong IndexedDB + index.json.

   Thêm ảnh có sẵn: nút "Thêm ảnh từ máy" hoặc kéo-thả ảnh vào trang Kho — vẫn hỏi chú thích như khi chụp.

   Phím tắt: Ctrl+Shift+K chụp biểu đồ đang xem.
   API cho kiểm thử và cho Claude: window.__NT
   ============================================================ */
const NT = {
  db: null, kind: 'web', dir: '', list: [], ready: null,
  SETUPS: ['MMR', 'MMRA', 'T0', 'TA', 'P2', 'P3', 'B', 'Cờ nén', 'Chạm EMA200', 'Tích luỹ đáy',
           'Minervini VCP', 'Qullamaggie', 'Volman', 'Supply/Demand', 'SMC / Order block', 'Turtle Soup', 'Khác'],
};
window.__NT = NT;

/* ---------- IndexedDB: n = ghi chú, img = ảnh (bản web), th = ảnh nhỏ ---------- */
function ntOpen() {
  if (NT.ready) return NT.ready;
  NT.ready = new Promise((res, rej) => {
    let rq;
    try { rq = indexedDB.open('md-notes', 1); } catch (e) { return rej(e); }
    rq.onupgradeneeded = () => {
      const d = rq.result;
      if (!d.objectStoreNames.contains('n')) d.createObjectStore('n', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('img')) d.createObjectStore('img');
      if (!d.objectStoreNames.contains('th')) d.createObjectStore('th');
    };
    rq.onsuccess = () => { NT.db = rq.result; res(rq.result); };
    rq.onerror = () => rej(rq.error);
  });
  return NT.ready;
}
function ntTx(store, mode, fn) {
  return ntOpen().then(db => new Promise((res, rej) => {
    const t = db.transaction(store, mode), s = t.objectStore(store);
    let out; try { out = fn(s); } catch (e) { return rej(e); }
    t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  }));
}
const ntPut = (st, v, k) => ntTx(st, 'readwrite', s => s.put(v, k));
const ntGet = (st, k) => ntTx(st, 'readonly', s => s.get(k));
const ntDel1 = (st, k) => ntTx(st, 'readwrite', s => s.delete(k));
const ntAll = () => ntTx('n', 'readonly', s => s.getAll());

/* ---------- cầu nối app Windows ---------- */
function ntBridge() {
  /* app Windows chèn window.MDAPP={app:1,…,token:'…'} vào trang (server.py) */
  const a = window.MDAPP;
  return (a && a.app && a.token) ? a : null;
}
async function ntApiPost(path, body) {
  const m = ntBridge(); if (!m) throw new Error('không có app');
  const h = { 'Content-Type': 'application/json' };
  if (m.token) h['X-MarketDesk-Token'] = m.token;
  const r = await fetch(path, { method: 'POST', headers: h, body: JSON.stringify(body) });
  let j = null;
  try { j = await r.json(); } catch (e) { }
  if (!r.ok) {
    /* máy chủ trong app trả lời kèm câu giải thích tiếng Việt — đừng để lạc mất nó */
    if (j && typeof j === 'object' && 'ok' in j) return j;
    throw new Error((j && j.err) || ('HTTP ' + r.status));
  }
  return j === null ? {} : j;
}
async function ntDetect() {
  if (ntBridge()) {
    try {
      const j = await ntApiPost('/__app/note', { op: 'info' });
      NT.kind = 'app'; NT.dir = j.dir || '';
      return;
    } catch (e) { /* có cầu nối mà gọi hỏng thì coi như không có */ }
  }
  /* Trong artifact: lưu THẲNG vào kho của chính artifact (ảnh vào assets, ghi chú vào db).
     Ảnh nằm lại trong artifact, mở máy khác vẫn thấy, không phải tải về rồi đẩy lên. */
  try {
    const u = window.claude && claude.use;
    if (u) {
      const [as, db] = await Promise.all([claude.use('assets').catch(() => null),
                                          claude.use('db').catch(() => null)]);
      if (as && db) { NT.kind = 'art'; NT.as = as; NT.db = db; return; }
    }
  } catch (e) { }
  NT.kind = 'web';
}
const NT_COL = 'charts';                                   /* bộ ghi chú trong db của artifact */

/* ---------- tiện ích ---------- */
const ntId = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ntEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function ntSafe(s) {                                   // tên file an toàn cho Windows
  return String(s || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, '_').slice(0, 40) || 'chart';
}
function ntWhen(ms) {
  const d = new Date(ms), p = n => String(n).padStart(2, '0');
  return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function ntStamp(ms) {
  const d = new Date(ms), p = n => String(n).padStart(2, '0');
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}
function ntFile(r) { return ntStamp(r.at) + '_' + ntSafe(r.sym) + '_' + ntSafe(r.tf) + '_' + r.id + '.png'; }

/* ảnh nhỏ để xếp lưới cho nhẹ (không phụ thuộc file gốc) */
function ntThumb(dataUrl, w) {
  w = w || 360;
  return new Promise(res => {
    const im = new Image();
    im.onload = () => {
      try {
        const sc = Math.min(1, w / im.width), cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(im.width * sc)); cv.height = Math.max(1, Math.round(im.height * sc));
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        res(cv.toDataURL('image/jpeg', 0.72));
      } catch (e) { res(''); }
    };
    im.onerror = () => res('');
    im.src = dataUrl;
  });
}
/* Tải file về máy người xem.
   Trong trình xem artifact của claude.ai, thẻ <a download> KHÔNG chạy — phải đi qua
   khả năng "downloads" (người xem bấm xác nhận). Ngoài artifact (app Windows, GitHub Pages,
   mở file thẳng) thì <a download> chạy bình thường. Thử đường artifact trước, không có thì quay về <a>.
   Trả: 'saved' | 'declined' | 'link' | '' (không tải được). */
function ntBlob(dataUrl) {
  const [head, b64] = String(dataUrl).split(',');
  const type = (head.match(/data:([^;]+)/) || [, 'application/octet-stream'])[1];
  if (!/;base64/.test(head)) return new Blob([decodeURIComponent(b64 || '')], { type });
  const bin = atob(b64 || ''), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type });
}
function ntLink(name, url) {
  try {
    const a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.append(a); a.click(); a.remove();
    return 'link';
  } catch (e) { return ''; }
}
async function ntDownload(name, dataUrl) {
  try {
    const d = window.claude && claude.use ? await claude.use('downloads') : null;
    if (d) {
      try {
        await d.save({ filename: name, data: ntBlob(dataUrl) });
        return 'saved';
      } catch (e) {
        if (e && e.code === 'declined') return 'declined';
        return ntLink(name, dataUrl);          // mọi lỗi khác: thử cách thường
      }
    }
  } catch (e) { /* không có khả năng này thì dùng cách thường */ }
  return ntLink(name, dataUrl);
}

/* ---------- bối cảnh biểu đồ đang xem (để Claude dựng lại đúng khung hình) ---------- */
function ntCtxDom() {
  /* Khi mã trang nằm trong IIFE (bản vá vào artifact) thì không với tới TV/MK được,
     nên đọc mã, khung và giá từ chính giao diện. */
  const o = { sym: '', tf: '', px: null };
  try {
    const m = /^#\/thi-truong\/([^/?]+)/.exec(location.hash || '');
    if (m) o.sym = decodeURIComponent(m[1]);
    if (!o.sym) {
      const n = document.getElementById('ch-name');
      if (n) o.sym = (n.textContent || '').trim().split(/\s|·/)[0];
    }
    const tb = document.querySelector('#ch-tf button[aria-pressed="true"]');
    if (tb) o.tf = (tb.textContent || '').trim();
    const px = document.getElementById('ch-px');
    if (px) {
      const v = parseFloat((px.textContent || '').replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
      if (isFinite(v)) o.px = v;
    }
  } catch (e) { }
  return o;
}
function ntCtx() {
  const o = { sym: '', tf: '', market: '', px: null, t0: null, t1: null, inds: [], drw: 0 };
  try {
    if (typeof TV !== 'undefined' && TV) {
      o.sym = TV.sym || '';
      o.inds = (TV.inds || []).filter(x => x && x.vis !== 0).map(x => ({ t: x.t, p: x.p }));
      if (TV.main && TV.main.timeScale) {
        const r = TV.main.timeScale().getVisibleRange && TV.main.timeScale().getVisibleRange();
        if (r) { o.t0 = r.from; o.t1 = r.to; }
      }
      if (TV.s && TV.s.c && TV.s.c.length) o.px = TV.s.c[TV.s.c.length - 1];
    }
    if (typeof MK !== 'undefined' && MK) o.tf = MK.tf || '';
    if (typeof U !== 'undefined' && U && U[o.sym]) o.market = U[o.sym].m || U[o.sym].market || '';
    if (typeof DRW !== 'undefined' && DRW && DRW.list) o.drw = DRW.list.length;
  } catch (e) { }
  if (!o.sym || !o.tf) {                                 /* bù phần đọc được từ giao diện */
    const d = ntCtxDom();
    if (!o.sym) o.sym = d.sym;
    if (!o.tf) o.tf = d.tf;
    if (o.px == null) o.px = d.px;
  }
  return o;
}

/* ============================================================
   LƯU
   ============================================================ */
async function ntSaveRecord(rec, dataUrl) {
  let where = '';
  if (NT.kind === 'art') {                              // kho của chính artifact
    const up = await NT.as.upload(ntBlob(dataUrl), { type: 'image/png' });
    rec.asset = up.id;
    rec.path = '';
    await NT.db.collection(NT_COL).doc(rec.id).set(rec);
    where = 'kho ảnh của trang';
    const th = await ntThumb(dataUrl);
    if (th) { try { await ntPut('th', th, rec.id); } catch (e) { } }   // ảnh nhỏ để lưới mở nhanh
    NT.list = await ntList();
    return where;
  }
  if (NT.kind === 'app') {                              // app Windows: ghi file thật
    const j = await ntApiPost('/__app/note', { op: 'save', id: rec.id, file: ntFile(rec), png: dataUrl, meta: rec });
    rec.path = j.path || ''; where = rec.path;
  } else {                                              // web: tải về máy + giữ bản sao xem lại
    const name = ntFile(rec);
    rec.path = name;
    const r = await ntDownload(name, dataUrl);
    where = r === 'saved' ? 'đã lưu vào máy · ' + name
      : r === 'link' ? 'thư mục Tải xuống · ' + name
      : r === 'declined' ? 'chưa tải về máy (bạn đã từ chối) — ảnh vẫn nằm trong kho của trang'
      : 'chưa tải về máy được — ảnh vẫn nằm trong kho của trang';
    try { await ntPut('img', dataUrl, rec.id); } catch (e) { }
  }
  const th = await ntThumb(dataUrl);
  if (th) { try { await ntPut('th', th, rec.id); } catch (e) { } }
  await ntPut('n', rec);
  NT.list = await ntList();
  return where;
}

/* Đọc danh sách ghi chú từ nơi đang lưu */
async function ntList() {
  if (NT.kind === 'art') {
    try {
      const snap = await NT.db.collection(NT_COL).get();
      const out = [];
      snap.forEach ? snap.forEach(d => out.push(d.data())) : (snap.docs || []).forEach(d => out.push(d.data()));
      return out.filter(Boolean);
    } catch (e) { return []; }
  }
  return await ntAll().catch(() => []);
}
async function ntDelete(id) {
  if (NT.kind === 'art') {
    const r = (NT.list || []).find(x => x.id === id);
    try { await NT.db.collection(NT_COL).doc(id).delete(); } catch (e) { }
    if (r && r.asset) { try { await NT.as.delete(r.asset); } catch (e) { } }
    try { await ntDel1('th', id); } catch (e) { }
    NT.list = await ntList();
    return;
  }
  if (NT.kind === 'app') { try { await ntApiPost('/__app/note', { op: 'del', id }); } catch (e) { } }
  await ntDel1('n', id);
  try { await ntDel1('img', id); } catch (e) { }
  try { await ntDel1('th', id); } catch (e) { }
  NT.list = await ntList();
}
async function ntImgUrl(r) {
  if (r.asset) return '/_blob/' + r.asset;              // ảnh nằm trong kho của artifact
  if (NT.kind === 'app' && r.path) return '/__app/note/img/' + encodeURIComponent(r.id) + '.png';
  const v = await ntGet('img', r.id);
  if (v) return v;
  return await ntGet('th', r.id) || '';
}

/* ============================================================
   HỘP THOẠI CHÚ THÍCH (dùng chung cho ảnh chụp và ảnh tải lên)
   ============================================================ */
/* Hộp thoại riêng, dùng khi không với tới tvDlg của trang (mã trang nằm trong IIFE).
   Giữ đúng tên lớp của tv.css nên giao diện y hệt hộp thoại sẵn có. */
function ntDlg(cls2, title, inner) {
  const w = document.createElement('div');
  w.className = 'tv-dlg ' + cls2;
  w.setAttribute('role', 'dialog');
  w.setAttribute('aria-modal', 'true');
  w.setAttribute('aria-label', title);
  w.innerHTML = '<div class="tv-dlg-box"><div class="tv-dlg-h"><b>' + ntEsc(title) + '</b>' +
    '<button type="button" class="tv-x" data-x aria-label="Đóng">' +
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' + inner + '</div>';
  const close = () => { w.remove(); document.removeEventListener('keydown', k); };
  const k = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-x]')) close(); });
  document.addEventListener('keydown', k);
  document.body.append(w);
  w.close = close;
  return w;
}
function ntForm(dataUrl, seed, onDone) {
  const c = Object.assign({ sym: '', tf: '', market: '', px: null, t0: null, t1: null, inds: [], drw: 0 }, seed || {});
  const dlg = (typeof tvDlg === 'function') ? tvDlg : ntDlg;
  const inner =
    '<div class="nt-shot">' +
      '<div class="nt-img"><img src="' + dataUrl + '" alt="Ảnh biểu đồ ' + ntEsc(c.sym) + '">' +
        '<p class="nt-meta"><b>' + ntEsc(c.sym || 'Ảnh tải lên') + '</b>' +
        (c.tf ? ' · khung ' + ntEsc(c.tf) : '') +
        (c.px != null ? ' · giá ' + ntEsc(c.px) : '') +
        (c.inds && c.inds.length ? ' · ' + c.inds.length + ' chỉ báo' : '') +
        (c.drw ? ' · ' + c.drw + ' hình vẽ' : '') + '</p></div>' +
      '<form class="nt-form" id="nt-f">' +
        '<div><span class="lbl" style="font-size:11.5px;color:var(--muted)">Hướng</span>' +
          '<div class="nt-side" id="nt-side">' +
            '<button type="button" data-s="buy" aria-pressed="false">Mua</button>' +
            '<button type="button" data-s="sell" aria-pressed="false">Bán</button>' +
            '<button type="button" data-s="watch" aria-pressed="true">Theo dõi</button>' +
          '</div></div>' +
        '<label>Setup / mẫu hình<input id="nt-setup" list="nt-setups" autocomplete="off" placeholder="ví dụ: cờ nén, MMR…">' +
          '<datalist id="nt-setups">' + NT.SETUPS.map(s => '<option value="' + ntEsc(s) + '">').join('') + '</datalist></label>' +
        '<label>Thẻ (cách nhau dấu phẩy)<input id="nt-tags" autocomplete="off" placeholder="nén, EMA200, chờ phá"></label>' +
        '<label>Nhận định của tôi<textarea id="nt-note" placeholder="Vì sao vào, chờ gì, sai ở đâu thì bỏ…"></textarea></label>' +
        '<div class="nt-acts">' +
          '<button type="submit" class="nt-ok" id="nt-save">Lưu vào kho</button>' +
          '<button type="button" class="nt-b" id="nt-dl">Tải ảnh về</button>' +
          '<span class="grow"></span></div>' +
        '<p class="nt-msg" id="nt-msg" aria-live="polite">' +
          (NT.kind === 'app' ? 'Ảnh sẽ ghi vào kho trên máy.'
            : NT.kind === 'art' ? 'Ảnh sẽ lưu thẳng vào kho của trang này.'
            : 'Ảnh sẽ tải về máy và giữ bản xem lại trong trang.') +
        '</p>' +
      '</form>' +
    '</div>';
  const w = dlg ? dlg('nt-dlg', 'Lưu chart vào kho', inner) : null;
  if (!w) return;
  let side = 'watch';
  const q = s => w.querySelector(s), msg = q('#nt-msg');
  q('#nt-side').addEventListener('click', e => {
    const b = e.target.closest('button[data-s]'); if (!b) return;
    side = b.dataset.s;
    q('#nt-side').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  });
  q('#nt-dl').addEventListener('click', async () => {
    const r = { at: Date.now(), sym: c.sym || 'anh', tf: c.tf || '', id: ntId() };
    const k = await ntDownload(ntFile(r), dataUrl);
    if (!k) { msg.className = 'nt-msg err'; msg.textContent = 'Trình xem này không cho tải file về.'; }
  });
  setTimeout(() => { try { q('#nt-note').focus(); } catch (e) { } }, 60);
  q('#nt-f').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = q('#nt-save'); btn.disabled = true;
    msg.className = 'nt-msg'; msg.textContent = 'Đang lưu…';
    const rec = {
      id: ntId(), at: Date.now(), sym: c.sym || '', tf: c.tf || '', market: c.market || '',
      px: c.px == null ? null : c.px, t0: c.t0, t1: c.t1, inds: c.inds || [], drw: c.drw || 0,
      side, setup: q('#nt-setup').value.trim(),
      tags: q('#nt-tags').value.split(',').map(s => s.trim()).filter(Boolean),
      note: q('#nt-note').value.trim(), src: c.sym ? 'chart' : 'upload', v: 1,
    };
    try {
      const where = await ntSaveRecord(rec, dataUrl);
      msg.className = 'nt-msg ok';
      msg.textContent = 'Đã lưu' + (where ? ' → ' + where : '') + '. Xem lại ở mục "Kho của tôi".';
      if (onDone) onDone(rec);
      setTimeout(() => { try { w.close(); } catch (e) { } }, 1600);
    } catch (err) {
      btn.disabled = false;
      msg.className = 'nt-msg err';
      msg.textContent = 'Chưa lưu được: ' + (err && err.message || 'lỗi không rõ') + '. Bấm "Tải ảnh về" để giữ ảnh.';
    }
  });
  return w;
}

/* gọi từ tv.js sau khi dựng xong ảnh PNG */
NT.shot = function (dataUrl) { ntForm(dataUrl, ntCtx(), () => ntDraw()); };

/* ---------- thêm ảnh có sẵn từ máy ---------- */
function ntAddFiles(files) {
  const list = [...(files || [])].filter(f => /^image\//.test(f.type));
  if (!list.length) return;
  const next = i => {
    if (i >= list.length) return;
    const fr = new FileReader();
    fr.onload = () => {
      const w = ntForm(fr.result, { sym: '', tf: '' }, () => ntDraw());
      if (w) w.addEventListener('click', e => { if (e.target === w) setTimeout(() => next(i + 1), 50); });
      else next(i + 1);
    };
    fr.readAsDataURL(list[i]);
  };
  next(0);
}
function ntPick() {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = 'image/*'; i.multiple = true;
  i.addEventListener('change', () => ntAddFiles(i.files));
  i.click();
}

/* ============================================================
   TRANG "KHO CỦA TÔI"
   ============================================================ */
const NTV = { q: '', side: '', sort: 'new' };
function ntMatch(r) {
  if (NTV.side && r.side !== NTV.side) return false;
  if (!NTV.q) return true;
  const s = (r.sym + ' ' + r.tf + ' ' + r.setup + ' ' + (r.tags || []).join(' ') + ' ' + r.note).toLowerCase();
  return s.includes(NTV.q.toLowerCase());
}
function ntViewHtml() {
  return '<header class="v3-hd"><div><span class="eb">Kho của tôi · chart và nhận định</span>' +
    '<h1>Chart tôi đã <em>đánh dấu</em></h1>' +
    '<p class="lead">Chụp biểu đồ bằng <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>K</kbd> hoặc nút máy ảnh trên thanh biểu đồ, ' +
    'ghi lại nhận định của mình. Ảnh lưu thành file trên máy; ghi chú lưu kèm để sau này đưa cho Claude đọc.</p></div></header>' +
    '<div class="pn"><div class="nt-bar">' +
      '<input type="search" class="inp" id="nt-q" placeholder="Tìm mã, setup, thẻ, nhận định…" aria-label="Tìm trong kho">' +
      '<div class="seg" id="nt-fs" role="group" aria-label="Lọc hướng">' +
        '<button type="button" data-s="" aria-pressed="true">Tất cả</button>' +
        '<button type="button" data-s="buy" aria-pressed="false">Mua</button>' +
        '<button type="button" data-s="sell" aria-pressed="false">Bán</button>' +
        '<button type="button" data-s="watch" aria-pressed="false">Theo dõi</button></div>' +
      '<span class="grow"></span>' +
      '<button type="button" class="nt-b" id="nt-add">Thêm ảnh từ máy</button>' +
      '<button type="button" class="nt-b" id="nt-exp">Xuất kho (JSON)</button>' +
      '<button type="button" class="nt-b" id="nt-exp2">Xuất gọn cho Claude</button>' +
      '<button type="button" class="nt-b" id="nt-imp">Nhập kho</button>' +
      '<button type="button" class="nt-b" id="nt-sync2">Đồng bộ hai chiều</button>' +
    '</div><div class="nt-bar" id="nt-sybar"><span class="nt-msg" id="nt-sy2">'
    + 'Đồng bộ hai chiều: chọn file kho của bên kia — trang gộp hai bên rồi tạo file đã gộp để mang ngược lại.'
    + '</span></div><div id="nt-sync" hidden></div>' +
    '<div id="nt-where" class="pn-f"></div><div id="nt-body"></div></div>';
}

/* ---------- liên thông với Artifact (chỉ hiện khi chạy trong app trên máy) ---------- */
function ntSyncHtml() {
  return '<div class="nt-bar">' +
    '<button type="button" class="nt-b" id="nt-pull">Cập nhật theo Artifact</button>' +
    '<button type="button" class="nt-b" id="nt-push">Đẩy dữ liệu cho Claude</button>' +
    '<button type="button" class="nt-b" id="nt-push2">Đẩy kèm ảnh</button>' +
    '<button type="button" class="nt-b" id="nt-res" title="Gói kết quả backtest và ảnh lệnh trên máy để nhận vào Artifact (Backtest › Nhận kết quả từ máy nhà…)">Gói kết quả backtest cho Artifact</button>' +
    '<button type="button" class="nt-b" id="nt-open">Mở thư mục kho ảnh</button>' +
    '<span class="grow"></span><span class="nt-msg" id="nt-sy" aria-live="polite"></span></div>';
}
async function ntSyncWire(host) {
  host.innerHTML = ntSyncHtml(); host.hidden = false;
  const sy = document.getElementById('nt-sy');
  const say = (t, k) => { sy.textContent = t; sy.className = 'nt-msg' + (k ? ' ' + k : ''); };
  const call = (op, extra) => ntApiPost('/__app/sync', Object.assign({ op }, extra || {}));
  document.getElementById('nt-pull').addEventListener('click', async () => {
    say('Đang xem có mã mới không…');
    try {
      const r = await call('pull');
      if (!r.ok) return say(r.err || 'Không cập nhật được.', 'err');
      say(r.doi && r.doi.length
        ? 'Đã tải ' + r.doi.length + ' phần mã mới (bản ' + (r.ver || '?') + '). Bấm Dữ liệu › Cập nhật để dựng lại trang.'
        : 'Trang trong app đã khớp Artifact, không có gì mới.', 'ok');
    } catch (e) { say('Không gọi được: ' + (e && e.message || 'lỗi'), 'err'); }
  });
  const push = async kind => {
    say('Đang gói dữ liệu…');
    try {
      const r = await call('export', { kind });
      if (!r.ok) return say(r.err || 'Không gói được.', 'err');
      const d = r.dem || {};
      say('Đã gói ' + r.name + ' (' + r.mb + ' MB · ' + (d.ghi_chu || 0) + ' ghi chú'
        + (d.anh ? ' · ' + d.anh + ' ảnh' : '') + '). Gửi file này cho Claude.', 'ok');
      try { await ntApiPost('/__app/open', { what: 'export' }); } catch (e) { }
    } catch (e) { say('Không gọi được: ' + (e && e.message || 'lỗi'), 'err'); }
  };
  /* bản 4.55: kết quả backtest + ảnh lệnh → file .zip để nhận vào Artifact (desktop/mdapp/sync.py export_results) */
  document.getElementById('nt-res').addEventListener('click', async () => {
    say('Đang gói kết quả backtest…');
    try {
      const r = await call('export', { kind: 'artifact' });
      if (!r.ok) return say(r.err || 'Không gói được.', 'err');
      const d = r.dem || {};
      say('Đã gói ' + r.name + ' (' + r.mb + ' MB · ' + (d.rules || 0) + ' quy tắc · ' + (d.images || 0) + ' ảnh lệnh). '
        + 'Mở Artifact › Backtest › "Nhận kết quả từ máy nhà…" và chọn file này.', 'ok');
      try { await ntApiPost('/__app/open', { what: 'export_file', name: r.name }); } catch (e) { }
    } catch (e) { say('Không gọi được: ' + (e && e.message || 'lỗi'), 'err'); }
  });
  document.getElementById('nt-push').addEventListener('click', () => push('claude'));
  document.getElementById('nt-push2').addEventListener('click', () => push('full'));
  document.getElementById('nt-open').addEventListener('click', async () => {
    try { await ntApiPost('/__app/open', { what: 'notes' }); } catch (e) { say('Không mở được thư mục.', 'err'); }
  });
}
async function ntDraw() {
  const body = document.getElementById('nt-body'); if (!body) return;
  NT.list = await ntList();
  const rows = NT.list.filter(ntMatch).sort((a, b) => NTV.sort === 'new' ? b.at - a.at : a.at - b.at);
  const wh = document.getElementById('nt-where');
  if (wh) wh.textContent = NT.kind === 'app'
    ? 'Kho ảnh trên máy: ' + (NT.dir || '%LOCALAPPDATA%\\MarketDeskV2\\notes') + ' · ' + NT.list.length + ' ảnh'
    : NT.kind === 'art'
      ? 'Ảnh lưu thẳng trong kho của trang này — mở ở máy khác vẫn thấy · ' + NT.list.length + ' ảnh'
      : 'Ảnh tải về thư mục Tải xuống của máy; trang giữ bản xem lại trong trình duyệt này · ' + NT.list.length + ' ảnh';
  if (!rows.length) {
    body.innerHTML = '<div class="nt-empty"><p>' + (NT.list.length ? 'Không có ảnh nào khớp bộ lọc.' : 'Kho còn trống.') + '</p>' +
      (NT.list.length ? '' : '<p>Mở một biểu đồ ở mục Thị trường rồi bấm <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>K</kbd>, ' +
        'hoặc bấm “Thêm ảnh từ máy”.</p>') + '</div>';
    return;
  }
  body.innerHTML = '<div class="nt-grid" id="nt-grid">' + rows.map(r =>
    '<button type="button" class="nt-card" data-id="' + ntEsc(r.id) + '">' +
      '<img data-th="' + ntEsc(r.id) + '" alt="" loading="lazy">' +
      '<div class="nt-bd"><div class="nt-h"><b>' + ntEsc(r.sym || 'Ảnh tải lên') + '</b>' +
        (r.tf ? '<span>' + ntEsc(r.tf) + '</span>' : '') +
        '<span class="grow"></span><span class="nt-sd ' + ntEsc(r.side) + '">' +
        ({ buy: 'MUA', sell: 'BÁN', watch: 'THEO DÕI' }[r.side] || '—') + '</span></div>' +
        '<div class="nt-h"><span>' + ntWhen(r.at) + (r.setup ? ' · ' + ntEsc(r.setup) : '') + '</span></div>' +
        (r.note ? '<p>' + ntEsc(r.note) + '</p>' : '') +
        (r.tags && r.tags.length ? '<div class="nt-tags">' + r.tags.map(t => '<span class="chip">' + ntEsc(t) + '</span>').join('') + '</div>' : '') +
      '</div></button>').join('') + '</div>';
  for (const r of rows) {                                   // nạp ảnh nhỏ lần lượt cho nhẹ
    const img = body.querySelector('img[data-th="' + CSS.escape(r.id) + '"]'); if (!img) continue;
    const th = await ntGet('th', r.id).catch(() => '');
    img.src = th || await ntImgUrl(r).catch(() => '') || '';
  }
}
async function ntOpenOne(id) {
  const r = (NT.list || []).find(x => x.id === id); if (!r) return;
  const url = await ntImgUrl(r).catch(() => '');
  const w = ((typeof tvDlg === 'function') ? tvDlg : ntDlg)('nt-dlg', (r.sym || 'Ảnh') + (r.tf ? ' · ' + r.tf : ''),
    '<div class="nt-shot"><div class="nt-img"><img src="' + url + '" alt="">' +
      '<p class="nt-meta">Lưu ' + ntWhen(r.at) + (r.path ? ' · <b>' + ntEsc(r.path) + '</b>' : '') + '</p></div>' +
    '<form class="nt-form" id="nt-ef">' +
      '<label>Setup / mẫu hình<input id="nt-setup" value="' + ntEsc(r.setup) + '"></label>' +
      '<label>Thẻ<input id="nt-tags" value="' + ntEsc((r.tags || []).join(', ')) + '"></label>' +
      '<label>Nhận định của tôi<textarea id="nt-note">' + ntEsc(r.note) + '</textarea></label>' +
      '<div class="nt-acts"><button type="submit" class="nt-ok">Lưu sửa</button>' +
        (r.sym ? '<button type="button" class="nt-b" id="nt-go">Mở lại chart</button>' : '') +
        '<span class="grow"></span>' +
        '<button type="button" class="nt-b" id="nt-del">Xoá</button></div>' +
      '<p class="nt-msg" id="nt-msg" aria-live="polite"></p></form></div>');
  const q = s => w.querySelector(s);
  if (r.sym) q('#nt-go').addEventListener('click', () => { w.close(); location.hash = '#/thi-truong/' + r.sym; });
  q('#nt-del').addEventListener('click', async () => {
    if (!confirm('Xoá ghi chú này khỏi kho?' + (NT.kind === 'app' ? ' Ảnh trên máy cũng bị xoá.' : ''))) return;
    await ntDelete(r.id); w.close(); ntDraw();
  });
  q('#nt-ef').addEventListener('submit', async e => {
    e.preventDefault();
    r.setup = q('#nt-setup').value.trim();
    r.tags = q('#nt-tags').value.split(',').map(s => s.trim()).filter(Boolean);
    r.note = q('#nt-note').value.trim();
    r.edited = Date.now();                               /* mốc để hợp nhất hai kho biết bản nào mới */
    try {
      if (NT.kind === 'art') await NT.db.collection(NT_COL).doc(r.id).set(r);
      else await ntPut('n', r);
      if (NT.kind === 'app') { try { await ntApiPost('/__app/note', { op: 'meta', id: r.id, meta: r }); } catch (e) { } }
      q('#nt-msg').className = 'nt-msg ok'; q('#nt-msg').textContent = 'Đã lưu.';
      ntDraw();
    } catch (err) { q('#nt-msg').className = 'nt-msg err'; q('#nt-msg').textContent = 'Chưa lưu được.'; }
  });
}

/* ---------- ghi một bản ghi vào nơi đang lưu (dùng cho nhập kho và đồng bộ) ---------- */
async function ntWriteRecord(o, png) {
  if (NT.kind === 'art') {
    if (png && !o.asset) {
      try { o.asset = (await NT.as.upload(ntBlob(png), { type: 'image/png' })).id; } catch (e) { }
    }
    await NT.db.collection(NT_COL).doc(o.id).set(o);
  } else if (NT.kind === 'app') {
    if (png) await ntApiPost('/__app/note', { op: 'save', id: o.id, file: ntFile(o), png, meta: o });
    else await ntApiPost('/__app/note', { op: 'put', id: o.id, meta: o });
    await ntPut('n', o);
  } else {
    await ntPut('n', o);
    if (png) { try { await ntPut('img', png, o.id); } catch (e) { } }
  }
  if (png) { const th = await ntThumb(png); if (th) { try { await ntPut('th', th, o.id); } catch (e) { } } }
}
const ntWhen2 = r => (r && (r.edited || r.at)) || 0;

/* ---------- ĐỒNG BỘ HAI CHIỀU ----------
   Hai kho (kho trên máy của phần mềm và kho của artifact) không gọi thẳng nhau được:
   phần mềm chạy ở 127.0.0.1 trên máy, trang artifact chạy trên claude.ai — trình duyệt chặn
   gọi chéo, và mở cổng đó ra cho web là nới lỏng bảo vệ của chính máy chủ dự án.
   Nên một lượt đồng bộ đi qua MỘT file: nhận vào → hợp nhất theo mốc thời gian → trả ra
   file đã gộp đủ cả hai bên, mang sang bên kia nạp là xong. Không bên nào mất ghi chú. */
async function ntMergeItems(items) {
  const cur = await ntList();
  const by = new Map(cur.map(r => [r.id, r]));
  let them = 0, cap = 0, giu = 0;
  for (const o of (items || [])) {
    if (!o || !o.id) continue;
    const png = o.png; const rec = Object.assign({}, o); delete rec.png;
    const old = by.get(rec.id);
    if (!old) { delete rec.asset; delete rec.path; await ntWriteRecord(rec, png); them++; }
    else if (ntWhen2(rec) > ntWhen2(old)) {
      const m = Object.assign({}, old);
      for (const k of ['side', 'setup', 'tags', 'note', 'edited']) if (k in rec) m[k] = rec[k];
      await ntWriteRecord(m, null); cap++;
    } else giu++;
  }
  NT.list = await ntList();
  return { them, cap, giu, tong: NT.list.length };
}
async function ntSyncFile() {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = 'application/json,.json';
  const sy = document.getElementById('nt-sy2');
  const say = (t, k) => { if (sy) { sy.textContent = t; sy.className = 'nt-msg' + (k ? ' ' + k : ''); } };
  i.addEventListener('change', () => {
    const f = i.files && i.files[0]; if (!f) return;
    const fr = new FileReader();
    fr.onload = async () => {
      let j; try { j = JSON.parse(fr.result); } catch (e) { say('File không đọc được.', 'err'); return; }
      say('Đang hợp nhất…');
      try {
        const r = await ntMergeItems((j && j.items) || []);
        await ntDraw();
        say('Đã gộp: thêm ' + r.them + ', cập nhật ' + r.cap + ', giữ nguyên ' + r.giu
          + ' · kho nay có ' + r.tong + '. Đang tạo file gộp để mang sang bên kia…', 'ok');
        await ntExport(true);
        say('Đã gộp (thêm ' + r.them + ', cập nhật ' + r.cap + ') và tạo file gộp. '
          + 'Nạp file vừa tạo ở bên kia là hai kho giống nhau.', 'ok');
      } catch (e) { say('Hợp nhất hỏng: ' + (e && e.message || 'lỗi'), 'err'); }
    };
    fr.readAsText(f);
  });
  i.click();
}
NT.merge = ntMergeItems;

/* ---------- xuất / nhập ---------- */
async function ntJson(obj, name) {
  const txt = JSON.stringify(obj, null, 1);
  try {
    const d = window.claude && claude.use ? await claude.use('downloads') : null;
    if (d) {
      try { await d.save({ filename: name, data: new Blob([txt], { type: 'application/json' }) }); return; }
      catch (e) { if (e && e.code === 'declined') return; }
    }
  } catch (e) { }
  const u = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
  ntLink(name, u);
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
async function ntExport(withImg) {
  const rows = await ntAll();
  const out = { v: 1, at: new Date().toISOString(), kho: 'Market Desk — kho chart của tôi', n: rows.length, items: [] };
  for (const r of rows) {
    const o = Object.assign({}, r);
    if (withImg) {
      let d = await ntGet('img', r.id).catch(() => null);
      if (!d && r.asset) {                                  // ảnh nằm trong kho artifact: đọc về rồi gói
        try {
          const b = await (await fetch('/_blob/' + r.asset)).blob();
          d = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(b); });
        } catch (e) { d = null; }
      }
      if (d) o.png = d;
    }
    out.items.push(o);
  }
  await ntJson(out, 'kho-chart-' + ntStamp(Date.now()) + (withImg ? '' : '-gon') + '.json');
}
function ntImport() {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = 'application/json,.json';
  i.addEventListener('change', () => {
    const f = i.files && i.files[0]; if (!f) return;
    const fr = new FileReader();
    fr.onload = async () => {
      let j; try { j = JSON.parse(fr.result); } catch (e) { alert('File không đọc được.'); return; }
      const items = (j && j.items) || [];
      let n = 0;
      for (const o of items) {
        if (!o || !o.id) continue;
        const png = o.png; delete o.png;
        if (NT.kind === 'art' && png) {
          try {
            const up = await NT.as.upload(ntBlob(png), { type: 'image/png' });
            o.asset = up.id;
            await NT.db.collection(NT_COL).doc(o.id).set(o);
            const th = await ntThumb(png); if (th) await ntPut('th', th, o.id);
            n++; continue;
          } catch (e) { /* hỏng thì rơi xuống cách thường */ }
        }
        if (NT.kind === 'art') { try { await NT.db.collection(NT_COL).doc(o.id).set(o); n++; continue; } catch (e) { } }
        await ntPut('n', o);
        if (png) { try { await ntPut('img', png, o.id); const th = await ntThumb(png); if (th) await ntPut('th', th, o.id); } catch (e) { } }
        n++;
      }
      await ntDraw();
      alert('Đã nhập ' + n + ' mục vào kho.');
    };
    fr.readAsText(f);
  });
  i.click();
}

/* ============================================================
   NỐI VÀO TRANG
   ============================================================ */
async function ntInit() {
  const v = document.getElementById('v-kho'); if (!v) return;
  if (!v.dataset.built) { v.innerHTML = ntViewHtml(); v.dataset.built = '1'; }
  await ntDetect();
  const q = document.getElementById('nt-q');
  if (q && !q.dataset.w) {
    q.dataset.w = '1';
    q.addEventListener('input', () => { NTV.q = q.value; ntDraw(); });
    document.getElementById('nt-fs').addEventListener('click', e => {
      const b = e.target.closest('button[data-s]'); if (!b) return;
      NTV.side = b.dataset.s;
      document.getElementById('nt-fs').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      ntDraw();
    });
    document.getElementById('nt-add').addEventListener('click', ntPick);
    document.getElementById('nt-exp').addEventListener('click', () => ntExport(true));
    document.getElementById('nt-exp2').addEventListener('click', () => ntExport(false));
    document.getElementById('nt-imp').addEventListener('click', ntImport);
    document.getElementById('nt-sync2').addEventListener('click', ntSyncFile);
    document.getElementById('nt-body').addEventListener('click', e => {
      const c = e.target.closest('.nt-card'); if (c) ntOpenOne(c.dataset.id);
    });
    v.addEventListener('dragover', e => { e.preventDefault(); });
    v.addEventListener('drop', e => { e.preventDefault(); ntAddFiles(e.dataTransfer && e.dataTransfer.files); });
  }
  const sh = document.getElementById('nt-sync');
  if (sh && NT.kind === 'app' && !sh.dataset.w) { sh.dataset.w = '1'; await ntSyncWire(sh); }
  await ntDraw();
}
NT.init = ntInit; NT.draw = ntDraw; NT.export = ntExport; NT.form = ntForm;

function ntWire() {
  /* mục trong thanh điều hướng + khung trang */
  if (!document.getElementById('v-kho')) {
    const s = document.createElement('section');
    s.className = 'view gut'; s.dataset.view = 'kho'; s.id = 'v-kho'; s.hidden = true;
    const last = [...document.querySelectorAll('.view')].pop();
    (last && last.parentNode ? last.parentNode : document.body).append(s);
  }
  const nav = document.getElementById('nav');
  if (nav && !nav.querySelector('a[data-v="kho"]')) {
    const a = document.createElement('a');
    a.href = '#/kho'; a.dataset.v = 'kho'; a.textContent = 'Kho của tôi';
    const bt = nav.querySelector('a[data-v="backtest"]');
    if (bt) bt.insertAdjacentElement('afterend', a); else nav.append(a);
  }
  /* Nối vào bộ định tuyến của trang khi với tới được (trang dựng từ template.html:
     notes.js nằm cùng phạm vi với route()). Khi vá vào artifact bằng thẻ <script> riêng thì
     mã trang nằm trong IIFE, VIEWS/INIT không với tới được — khi đó tự lo phần định tuyến. */
  let hooked = false;
  try {
    if (typeof VIEWS !== 'undefined' && Array.isArray(VIEWS)) {
      if (VIEWS.indexOf('kho') < 0) VIEWS.push('kho');
      hooked = true;
    }
  } catch (e) { }
  try { if (typeof INIT !== 'undefined' && INIT) INIT.kho = ntInit; } catch (e) { }
  NT.hooked = hooked;

  function ntShow() {                                   /* tự mở trang kho khi không nối được */
    if (!/^#\/kho/.test(location.hash)) return;
    const v = document.getElementById('v-kho'); if (!v) return;
    document.querySelectorAll('.view').forEach(s => { s.hidden = s !== v; });
    document.querySelectorAll('#nav a').forEach(a => {
      if (a.dataset.v === 'kho') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    ntInit();
  }
  if (!hooked) addEventListener('hashchange', () => setTimeout(ntShow, 0));
  /* nếu đang ở #/kho ngay khi tải trang thì vẽ luôn */
  if (/^#\/kho/.test(location.hash)) setTimeout(hooked ? ntInit : ntShow, 0);

  /* Trang dựng từ mã nguồn mới: tv.js gọi thẳng __NT.shot. Trang cũ (bản vá vào artifact) vẫn mở
     hộp xem ảnh "tv-shotd" — bắt lấy hộp đó, lấy ảnh ra rồi mở hộp lưu kèm nhận định. Trang mới
     không bao giờ mở hộp cũ nên bộ theo dõi này không chạy ở đó. */
  try {
    new MutationObserver(ms => {
      for (const m of ms) {
        for (const n of m.addedNodes || []) {
          if (!n || n.nodeType !== 1 || !n.classList || !n.classList.contains('tv-shotd')) continue;
          const img = n.querySelector('img');
          const url = img && img.src;
          /* 09/12/2026: trước đây so 15 ký tự đầu với chuỗi 14 ký tự 'data:image/png' nên KHÔNG BAO GIỜ khớp —
             hộp cũ không bao giờ được thay bằng hộp lưu kho (chủ dự án: "chụp xong không biết lưu vào kho như nào") */
          if (!url || url.indexOf('data:image/png') !== 0) continue;
          try { n.remove(); } catch (e) { }
          ntForm(url, ntCtx(), () => ntDraw());
        }
      }
    }).observe(document.body, { childList: true });
  } catch (e) { }

  /* Ctrl+Shift+K: chụp biểu đồ đang xem.
     09/12/2026: bắt ở pha capture của window và chặn lan truyền — trước đây phím Ctrl+K của ô tìm nhanh (app_v3.js)
     cũng nhận Ctrl+Shift+K nên chụp xong lại bật thêm ô "Tìm mọi thứ". e.code để chạy cả khi bàn phím đang gõ tiếng Việt. */
  addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || !e.shiftKey || e.altKey || !(e.key === 'K' || e.key === 'k' || e.code === 'KeyK')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (document.querySelector('.tv-dlg')) return;
    const b = document.getElementById('tv-shot');
    if (b && b.offsetParent !== null) { b.click(); return; }
    if (typeof tvShot === 'function') { try { tvShot(); return; } catch (err) { } }
    if (!/^#\/thi-truong/.test(location.hash)) location.hash = '#/thi-truong';
  }, true);
  ntDetect();
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', ntWire);
else setTimeout(ntWire, 0);
