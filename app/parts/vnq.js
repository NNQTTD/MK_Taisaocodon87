/* Lọc cổ phiếu VN gần như không có giao dịch thật ("bo cung") — chủ dự án 03/12/2026:
   "lọc ra các cổ như này, loại bỏ không cần đưa vào vừa mất công lại tốn time tôi xem".
   Danh sách tính bằng webapp/vn_quality.py trên nến ngày của chính trang; mỗi mã có lý do cụ thể.
   Đây là suy đoán theo dấu hiệu thống kê, KHÔNG phải kết luận ai thao túng. Bật lại được bằng nút trong
   danh sách mã (lưu lựa chọn trong trình duyệt). */
const VNQ = {d: null, show: store.get('vnq-show', 0)};
try { VNQ.d = JSON.parse(document.getElementById('vn-quality').textContent || '{}'); } catch (e) { VNQ.d = {}; }
window.__VNQ=VNQ;/* để kiểm thử */
const vnqBad = s => !VNQ.show && VNQ.d && VNQ.d.loai && Object.prototype.hasOwnProperty.call(VNQ.d.loai, s);
const vnqWhy = s => {
  const v = VNQ.d && VNQ.d.loai && VNQ.d.loai[s];
  if (!v) return '';
  return Object.values(v).join(' · ');
};

{const _bl = buildLists; buildLists = function () {
  _bl();
  if (LIST.vn && VNQ.d && VNQ.d.loai) {
    VNQ.n = LIST.vn.filter(s => Object.prototype.hasOwnProperty.call(VNQ.d.loai, s)).length;
    if (!VNQ.show) LIST.vn = LIST.vn.filter(s => !Object.prototype.hasOwnProperty.call(VNQ.d.loai, s));
  }
}; }

/* nút bật/tắt dưới danh sách mã */
function vnqBar() {
  const host = document.getElementById('mk-cnt');
  if (!host || !VNQ.d || !VNQ.d.loai) return;
  let b = document.getElementById('vnq-bar');
  if (!b) {
    b = document.createElement('div'); b.id = 'vnq-bar'; b.className = 'vnq-bar';
    b.addEventListener('click', e => {
      if (!e.target.closest('[data-vnq]')) return;
      VNQ.show = VNQ.show ? 0 : 1; store.set('vnq-show', VNQ.show);
      if (typeof initMarket === 'function') initMarket(); else location.reload();
      setTimeout(vnqBar, 30);
    });
    host.parentElement.insertBefore(b, host.nextSibling);
  }
  const on = (MK.tab === 'vn');
  b.hidden = !on;
  if (!on) return;
  const n = VNQ.n || 0;
  b.innerHTML = VNQ.show
    ? '<button type="button" data-vnq>Ẩn lại ' + n + ' mã thanh khoản kém</button><span>Đang hiện cả mã gần như không giao dịch.</span>'
    : '<button type="button" data-vnq>Hiện ' + n + ' mã đã lọc</button><span>Đã bỏ ' + n + ' mã gần như không có giao dịch thật (nến thưa, bước giá thô, khớp lệnh vài chục triệu/phiên).</span>';
}

/* Cảnh báo RSI nằm ở khối script khác (biến R không thấy được từ đây) nên chưa lọc ở đó.
   Kiểm 03/12/2026: 44 mã trong bảng Cảnh báo RSI, KHÔNG mã nào thuộc danh sách lọc — nên chưa cần.
   Khi nào cần thì lọc ngay trong webapp/parts/rsiw.js lúc dựng trang. */

addEventListener('hashchange', () => setTimeout(vnqBar, 60));
document.addEventListener('click', e => { if (e.target.closest('#mk-tabs')) setTimeout(vnqBar, 60); });
setTimeout(vnqBar, 300);

/* ghi lý do vào tiêu đề biểu đồ khi vẫn mở một mã đã bị lọc (vào thẳng bằng tìm kiếm hoặc liên kết cũ) */
{const _tr = typeof tvRender === 'function' ? tvRender : null;
 if (_tr) { tvRender = function (s, u, sym) {
   const r = _tr.apply(this, arguments);
   try {
     const why = (u && u.m === 'vn') ? vnqWhy(sym) : '';
     let w = document.getElementById('vnq-warn');
     const host = document.getElementById('ch-h') || document.querySelector('.ch-h');
     if (why && host) {
       if (!w) { w = document.createElement('p'); w.id = 'vnq-warn'; w.className = 'vnq-warn'; host.parentElement.insertBefore(w, host.nextSibling); }
       w.textContent = 'Mã này đã bị lọc khỏi danh sách: ' + why + '. Biểu đồ kỹ thuật ở đây gần như không nói lên điều gì.';
       w.hidden = false;
     } else if (w) { w.hidden = true; }
   } catch (e) { /* cảnh báo chỉ là phụ, không được làm hỏng biểu đồ */ }
   return r;
 }; } }
