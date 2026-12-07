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
  if (document.querySelector('.tv-dlg[open], dialog[open]')) return;   // hộp thoại tự xử lý Esc
  const rb = document.getElementById('rb-bar');
  if (rb && !rb.hidden) return;                                        // thanh soát lệnh backtest có Esc riêng
  navBack();
});

navBar();
