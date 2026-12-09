/* Nút "Quay lại" chung — chủ dự án 03/12/2026: "tôi mở tab thị trường, hoặc mẫu hình, kích vào 1 mã,
   ko làm sao quay ngược lại được. Tôi sử dụng iphone để xem."
   Khung xem artifact trên iPhone không có nút back của trình duyệt, nên trang phải tự có.
   Giữ một ngăn xếp hash; nút nằm ngay trong thanh trên nên luôn với tới được, không đè lên nội dung. */
const NAV = {st: [], last: location.hash || '#/tong-quan', lock: 0};   // mặc định để lần chuyển đầu tiên cũng có nút quay lại
window.__NAV = NAV;/* để kiểm thử */

function navLabel(h) {
  if (!h) return 'Quay lại';
  const a = [...document.querySelectorAll('.nav a[href^="#/"]')]
    .filter(x => h === x.getAttribute('href') || h.indexOf(x.getAttribute('href') + '/') === 0)
    .sort((p, q) => q.getAttribute('href').length - p.getAttribute('href').length)[0];
  if (!a) return 'Quay lại';
  const t = (a.firstChild && a.firstChild.nodeType === 3 ? a.firstChild.textContent : a.textContent) || '';
  return t.trim() || 'Quay lại';
}

function navBar() {
  const host = document.querySelector('.top-in');
  if (!host) return;
  let b = document.getElementById('nav-back');
  if (!b) {
    b = document.createElement('button');
    b.type = 'button'; b.id = 'nav-back'; b.className = 'nav-back';
    b.addEventListener('click', navBack);
    host.insertBefore(b, host.firstChild);
  }
  const prev = NAV.st[NAV.st.length - 1];
  b.hidden = !prev;
  document.body.classList.toggle('has-back', !!prev);
  if (prev) {
    b.innerHTML = '<span aria-hidden="true">‹</span> ' + esc(navLabel(prev));
    b.setAttribute('aria-label', 'Quay lại ' + navLabel(prev));
  }
}

function navBack() {
  const h = NAV.st.pop();
  if (h == null) return;
  NAV.lock = 1; NAV.last = h;
  location.hash = h;
  setTimeout(navBar, 40);
}

addEventListener('hashchange', () => {
  if (NAV.lock) { NAV.lock = 0; }
  else if (NAV.last && NAV.last !== location.hash) {
    /* đi sâu thêm một bậc (danh sách -> một mã) thì nhớ chỗ cũ; đổi mã trong cùng màn hình thì không chồng
       thêm (back vẫn về danh sách); đi ngược ra thì bỏ bậc trên cùng nếu trùng. */
    const seg = x => (x || '').split('/').filter(Boolean);
    const a = seg(NAV.last), z = seg(location.hash);
    if (z.length > a.length) NAV.st.push(NAV.last);
    else if (z.length === a.length) { if (a[1] !== z[1]) NAV.st.push(NAV.last); }
    else if (NAV.st[NAV.st.length - 1] === location.hash) NAV.st.pop();
    else NAV.st.push(NAV.last);
    if (NAV.st.length > 20) NAV.st.shift();
  }
  NAV.last = location.hash;
  setTimeout(navBar, 40);
});

/* Vuốt từ trái sang phải để quay lại (chủ dự án 04/12/2026) — bỏ qua khi điểm chạm nằm trong vùng tự cuộn
   ngang (thanh tab, băng giá, bảng) hoặc trong biểu đồ, vì ở đó vuốt ngang là để cuộn/kéo nến. */
const SW = {x: 0, y: 0, t: 0, ok: 0};
const swScrollable = el => {
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    if (n.id === 'ch-box' || n.closest && n.classList && n.classList.contains('tv-dlg')) return true;
    if (n.scrollWidth - n.clientWidth > 8) {
      const st = getComputedStyle(n).overflowX;
      if (st === 'auto' || st === 'scroll') return true;
    }
  }
  return false;
};
addEventListener('touchstart', e => {
  if (e.touches.length !== 1) { SW.ok = 0; return; }
  const t = e.touches[0];
  SW.x = t.clientX; SW.y = t.clientY; SW.t = Date.now();
  /* Vuốt từ sát mép trái luôn được tính là back (giống cử chỉ hệ thống của iPhone), kể cả khi bên dưới là
     biểu đồ hay thanh cuộn ngang — vì trên màn hình biểu đồ hầu hết diện tích đều là vùng cuộn ngang.
     Vuốt bắt đầu ở giữa màn hình thì chỉ tính khi chỗ đó không tự cuộn ngang. */
  SW.ok = NAV.st.length && (t.clientX <= 36 || !swScrollable(e.target)) ? 1 : 0;
}, {passive: true});
addEventListener('touchend', e => {
  if (!SW.ok) return;
  SW.ok = 0;
  const t = e.changedTouches && e.changedTouches[0];
  if (!t) return;
  const dx = t.clientX - SW.x, dy = t.clientY - SW.y;
  if (Date.now() - SW.t > 700) return;                       // vuốt chậm quá thì coi như đang đọc, không phải back
  if (dx < 80 || Math.abs(dy) > Math.abs(dx) * 0.6) return;  // phải đủ dài và đủ ngang
  navBack();
}, {passive: true});

addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !NAV.st.length) return;
  /* 09/12/2026: hộp thoại (tvDlg, kho chart, ô tìm nhanh, ngăn chi tiết) đóng bằng chính phím Esc này ở tầng document —
     tới đây nó đã bị gỡ khỏi trang nên dò DOM không thấy, rồi lại lùi trang. Hộp nào tự xử lý Esc đều gọi preventDefault. */
  if (e.defaultPrevented) return;
  if (document.querySelector('.tv-dlg, .v3-pal, .v3-drawer, dialog[open], #gl-lb:not([hidden])')) return;   // hộp thoại tự xử lý Esc
  const rb = document.getElementById('rb-bar');
  if (rb && !rb.hidden) return;                                        // thanh soát lệnh backtest có Esc riêng
  navBack();
});

navBar();

/* ============================================================
   CUỘN NGANG VÀ PHÍM MŨI TÊN (bản 4.49, 08/12/2026)
   Chủ dự án 08/12: "khi tôi lia đến các tab… lia chuột không tự kéo sang trái phải để tìm các tab
   bị lấp… khi tôi xem chart, muốn bấm biểu tượng chụp lại chart, nhưng màn hình cố định không thể
   kéo lia sang chỗ có biểu tượng được. Mà tôi lại không muốn phóng to khung hình artifact."

   Ba việc:
   1. Lăn chuột dọc trên một thanh chỉ cuộn ngang được thì cuộn ngang nó (không cuộn cả trang).
   2. ← → chuyển tab chính tới/lui (khi không ở trong ô nhập và không có hộp thoại).
   3. Thanh công cụ biểu đồ xuống hàng khi khung hẹp (xem nav.css) — nút chụp không bao giờ bị khuất.
   ============================================================ */

/* phần tử cuộn ngang gần nhất: cuộn ngang được, KHÔNG cuộn dọc được */
function navHScroll(el) {
  for (let n = el; n && n !== document.body && n.nodeType === 1; n = n.parentElement) {
    const s = getComputedStyle(n);
    if (!/(auto|scroll)/.test(s.overflowX)) continue;
    const dx = n.scrollWidth - n.clientWidth, dy = n.scrollHeight - n.clientHeight;
    if (dx <= 2) continue;
    /* Thanh cuộn ngang chiếm vài px chiều cao nên dy hay dương một chút — đừng vì thế mà
       tưởng là thanh cuộn dọc. Chỉ nhường cho chiều dọc khi nó thật sự cuộn nhiều hơn. */
    if (dy > dx && dy > 24 && /(auto|scroll)/.test(s.overflowY)) continue;
    return n;
  }
  return null;
}
addEventListener('wheel', e => {
  if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;        // đã là cuộn ngang thật thì không đụng
  const t = e.target;
  if (!t || t.nodeType !== 1) return;
  const el = navHScroll(t);
  if (!el) return;
  const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * el.clientWidth : e.deltaY;
  const truoc = el.scrollLeft;
  el.scrollLeft += d;
  if (el.scrollLeft !== truoc) e.preventDefault();             // chỉ chặn khi thật sự cuộn được
}, {passive: false, capture: true});

/* ← → : tab chính tới/lui. Trong một nhóm tab khác (.tabs, .mk-tabs, .fin-tabs…) thì đi trong nhóm đó. */
function navTabStep(dir) {
  const act = document.activeElement;
  const grp = act && act.closest && act.closest('.tabs,.mk-tabs,.fin-tabs,.wl-tabs,.mc-top,.tv-tf,.seg,.nx-flt');
  if (grp) {
    const bs = [...grp.querySelectorAll('button,a')].filter(b => b.offsetParent !== null);
    const i = bs.indexOf(act);
    if (i >= 0 && bs.length > 1) {
      const n = bs[(i + dir + bs.length) % bs.length];
      n.focus(); n.click();
      if (n.scrollIntoView) n.scrollIntoView({block: 'nearest', inline: 'nearest'});
      return true;
    }
  }
  const as = [...document.querySelectorAll('#nav a[href^="#/"]')].filter(a => a.offsetParent !== null);
  if (as.length < 2) return false;
  let i = as.findIndex(a => a.hasAttribute('aria-current'));
  if (i < 0) i = 0;
  const n = as[(i + dir + as.length) % as.length];
  location.hash = n.getAttribute('href');
  if (n.scrollIntoView) n.scrollIntoView({block: 'nearest', inline: 'nearest'});
  return true;
}
addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
  const t = e.target, tag = (t && t.tagName) || '';
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (t && t.isContentEditable)) return;
  if (document.querySelector('.tv-dlg,.v3-pal,.pal:not([hidden]),[role="dialog"]:not([hidden])')) return;
  if (navTabStep(e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault();
});

/* ---- Rê chuột tới mép thanh thì thanh tự trượt (bản 4.50, 08/12/2026) ----
   Chủ dự án: "tôi lia chuột có chạy sang phía tab ẩn được đâu". Ý là RÊ chuột, không phải lăn.
   Khi con trỏ vào vùng 52 px sát mép trái/phải của một thanh đang bị tràn, thanh trượt dần
   về phía đó, càng sát mép càng nhanh. Rời ra là dừng. Không đụng gì tới cuộn dọc của trang. */
const NAVAS = {el: null, v: 0, raf: 0};
const NAV_EDGE = 52, NAV_VMAX = 16;

function navAutoStep() {
  NAVAS.raf = 0;
  const el = NAVAS.el;
  if (!el || !NAVAS.v || !el.isConnected) { NAVAS.el = null; return; }
  const truoc = el.scrollLeft;
  el.scrollLeft += NAVAS.v;
  if (el.scrollLeft === truoc) { NAVAS.v = 0; NAVAS.el = null; return; }   // đã tới đầu/cuối
  NAVAS.raf = requestAnimationFrame(navAutoStep);
}
function navAutoSet(el, v) {
  NAVAS.el = v ? el : null;
  NAVAS.v = v;
  if (v && !NAVAS.raf) NAVAS.raf = requestAnimationFrame(navAutoStep);
}
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;                  /* cảm ứng đã vuốt được rồi */
  const t = e.target;
  const el = (t && t.nodeType === 1) ? navHScroll(t) : null;
  if (!el) { if (NAVAS.el) navAutoSet(null, 0); return; }
  const r = el.getBoundingClientRect();
  const dL = e.clientX - r.left, dR = r.right - e.clientX;
  let v = 0;
  if (dL >= 0 && dL < NAV_EDGE && el.scrollLeft > 0) v = -Math.ceil((1 - dL / NAV_EDGE) * NAV_VMAX);
  else if (dR >= 0 && dR < NAV_EDGE && el.scrollLeft < el.scrollWidth - el.clientWidth - 1)
    v = Math.ceil((1 - dR / NAV_EDGE) * NAV_VMAX);
  navAutoSet(el, v);
}, {passive: true});
addEventListener('pointerleave', () => navAutoSet(null, 0), true);
addEventListener('pointerdown', () => navAutoSet(null, 0), true);

/* ============================================================
   NÚT "LINK CHIA SẺ" TRÊN ĐẦU TRANG (bản 4.52, 08/12/2026)
   Chủ dự án: "link đó bạn dán lên trên đầu trang artifact, tôi chỉ việc ấn copy là gửi được
   cho người khác, tránh quên, phải đi mò trong đoạn chat."
   Chia sẻ công khai của artifact không bật được (trang quá lớn để claude.ai xét duyệt),
   nên đường chia sẻ thật là trang GitHub Pages — để ngay trên thanh đầu cho khỏi quên.
   ============================================================ */
const NAV_SHARE = 'https://nnqttd.github.io/MK_Taisaocodon87/';

async function navCopy(txt) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(txt); return true; }
  } catch (e) { /* khung artifact có thể chặn, thử cách cũ */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-100px;left:0;opacity:0';
    document.body.append(ta); ta.select(); ta.setSelectionRange(0, txt.length);
    const ok = document.execCommand && document.execCommand('copy');
    ta.remove();
    return !!ok;
  } catch (e) { return false; }
}
function navShareDlg() {                                  /* chép không được thì cho chọn tay */
  if (typeof tvDlg !== 'function') { prompt('Link chia sẻ:', NAV_SHARE); return; }
  const w = tvDlg('nav-sh', 'Link chia sẻ',
    '<div class="nav-shb"><p>Gửi link này cho người khác — ai bấm cũng xem được, không cần tài khoản.</p>'
    + '<input id="nav-shi" readonly value="' + NAV_SHARE + '"></div>');
  const i = w.querySelector('#nav-shi');
  setTimeout(() => { try { i.focus(); i.select(); } catch (e) { } }, 60);
}
function navShareBar() {
  const host = document.querySelector('.top-in');
  if (!host || document.getElementById('nav-share')) return;
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'nav-share'; b.className = 'iconbtn nav-share';
  b.title = 'Sao chép link chia sẻ: ' + NAV_SHARE;
  b.innerHTML = '<span aria-hidden="true">🔗</span><span class="nav-sh-t">Link chia sẻ</span>';
  b.addEventListener('click', async () => {
    const ok = await navCopy(NAV_SHARE);
    if (!ok) { navShareDlg(); return; }
    const cu = b.innerHTML;
    b.classList.add('ok');
    b.innerHTML = '<span aria-hidden="true">✓</span><span class="nav-sh-t">Đã chép link</span>';
    setTimeout(() => { b.innerHTML = cu; b.classList.remove('ok'); }, 1800);
  });
  const st = host.querySelector('.stamp');
  if (st) st.insertAdjacentElement('afterend', b); else host.append(b);
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', navShareBar);
else setTimeout(navShareBar, 0);
