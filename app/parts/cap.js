/* ---- Mô phỏng vốn (bản 4.36, 23/11/2026; mdscan.capital): tài khoản 1.000$, rủi ro 0,5% mỗi lệnh, trên lệnh ngoài mẫu của vòng lặp ---- */
(function(){
const C=D.capital;const $c=id=>document.getElementById(id);
const S={w:'Toàn kỳ'};
const nf=(v,d=0)=>v==null||isNaN(v)?'–':Number(v).toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d});
const pc=v=>v==null?'–':(v>0?'+':'')+nf(v,1)+'%';
const sg=v=>v==null?'':v>0?'up':v<0?'down':'';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MKN={vn:'VN',us:'Mỹ',crypto:'Coin',fx:'FX, vàng',crypto4h:'Coin H4',crypto1h:'Coin H1',fx4h:'FX H4',fx1h:'FX H1',fx15:'FX M15',fx5:'FX M5'};
function spark(cv,start,w=150,h=34){if(!cv||cv.length<2)return '';const v=cv.map(x=>x[1]),lo=Math.min(start,...v),hi=Math.max(start,...v),r=hi-lo||1;
  const X=i=>(i/(v.length-1)*w).toFixed(1),Y=e=>(h-2-(e-lo)/r*(h-4)).toFixed(1);const end=v[v.length-1];
  return '<svg class="cp-sp" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="'+w+'" y1="'+Y(start)+'" y2="'+Y(start)+'" class="cp-base"/><polyline fill="none" class="'+(end>=start?'cp-up':'cp-dn')+'" points="'+v.map((e,i)=>X(i)+','+Y(e)).join(' ')+'"/></svg>';}
/* bản 4.37 (chủ dự án 23/11): mỗi thị trường một tài khoản — FX 10.000$, coin 10.000$, CK Mỹ 10.000$, CK Việt Nam 500 triệu đồng; giữ bản gộp 1.000$ */
const ACC=()=>(C.accounts||[]).map(a=>({id:a.id,title:a.title,ccy:a.ccy,start:a.start_ccy,runs:a.runs})).concat([{id:'all',title:'Gộp mọi thị trường',ccy:'USD',start:C.meta.start,runs:C.runs,old:true}]);
const money=(v,ccy)=>v==null?'–':ccy==='VND'?nf(v/1e6,1)+' tr đ':nf(v)+'$';
S.a=S.a||'fx';
function draw(){const box=$c('cap-box');if(!box||!C||!C.runs)return;box.hidden=false;const M=C.meta;
  const AC=ACC(),A=AC.find(a=>a.id===S.a)||AC[0];const end=r=>A.ccy==='VND'?r.end_ccy:r.end;
  const ws=[...new Set(A.runs.map(r=>r.window))];if(!ws.includes(S.w))S.w=ws[0];
  const rs=A.runs.filter(r=>r.window===S.w),all=rs[0]||{},my=rs.find(r=>r.name==='Setup của tôi')||{};
  const best=rs.filter(r=>r.n).sort((a,b)=>(end(b)||0)-(end(a)||0))[0]||{};
  let h='<div class="rs-h"><div><span class="eb">Mô phỏng vốn · rủi ro '+nf(M.risk*100,1)+'% mỗi lệnh · lô thật · trượt giá</span><h2>Nếu đánh thật <em>với '+money(A.start,A.ccy)+'</em> thì sao?</h2>'
    +'<p class="tx-lead">Lấy đúng <b>các lệnh ngoài mẫu</b> vòng lặp đã chọn, đi theo thời gian; mỗi lệnh mạo hiểm <b>'+nf(M.risk*100,1)+'% vốn đang có</b> (lãi kép), làm tròn theo <b>lô thật</b>, tối đa <b>'+M.max_open+' lệnh mở</b>, có <b>trượt giá</b>. Mỗi thị trường là <b>một tài khoản riêng</b>.</p>'
    +'<div class="tx-chips"><span>CK VN lô <b>100 cp</b> · '+nf(M.usd_vnd)+' đ/USD</span><span>CK Mỹ <b>1 cp</b>, không ký quỹ</span><span>Coin hợp đồng <b>'+M.lev.coin+'×</b>, tối thiểu '+M.coin_min+'$</span><span>FX/vàng <b>0,01 lot</b>, đòn bẩy 1:'+M.lev.fx+'</span><span>trượt giá mỗi chiều: CK/coin <b>0,05%</b>, FX <b>0,005%</b></span></div>'
    +'<details class="tx-more"><summary>Cách mô phỏng · chạy '+esc(M.at)+'</summary><ul class="tx-k"><li>'+esc(M.rule)+'.</li><li>Tỷ giá: '+esc(M.usd_vnd_src)+'.</li><li>Vốn tính theo <b>lãi lỗ đã chốt</b> — sụt giảm lúc đang giữ lệnh có thể sâu hơn.</li>'+(M.fx_data?'<li>FX trong ngày: '+esc(M.fx_data)+'.</li>':'')+'</ul></details></div>'
    +'<div class="wf-sum"><div><span>'+esc(all.name||'')+' · vốn cuối</span><b class="'+sg((end(all)||0)-A.start)+'">'+money(end(all),A.ccy)+'</b></div>'+(my.n?'<div><span>Setup của tôi · vốn cuối</span><b class="'+sg((end(my)||0)-A.start)+'">'+money(end(my),A.ccy)+'</b></div>':'')+'<div><span>Tốt nhất · '+esc(best.name||'')+'</span><b class="'+sg((end(best)||0)-A.start)+'">'+money(end(best),A.ccy)+'</b></div></div></div>';
  if(A.id==='fx')h+='<div class="tx-warn"><b>Dữ liệu FX đang chờ cập nhật</b><ul class="tx-k"><li>Khung <b>D</b> tới 11/2026; khung <b>H4 · H1 · M15 là dữ liệu cũ, chỉ tới 04/03/2022</b>; chưa có <b>M5</b>.</li><li>Đang tải nến mới từ Dukascopy (máy chủ giới hạn tốc độ) — sẽ chạy lại khi đủ dữ liệu.</li></ul></div>';
  h+='<div class="wf-bar"><div class="seg" role="group" aria-label="Tài khoản">'+AC.map(a=>'<button type="button" data-cpa="'+a.id+'" aria-pressed="'+(A.id===a.id)+'">'+esc(a.title)+' · '+money(a.start,a.ccy)+'</button>').join('')+'</div>'
    +'<div class="seg" role="group" aria-label="Giai đoạn">'+ws.map(w=>'<button type="button" data-cpw="'+esc(w)+'" aria-pressed="'+(S.w===w)+'">'+esc(w)+'</button>').join('')+'</div></div>';
  h+='<div class="rs-tw"><table class="wf-t cp-t"><thead><tr><th>Danh mục</th><th>Đường vốn</th><th class="r">Vốn cuối</th><th class="r">Lãi/lỗ</th><th class="r">%/năm</th><th class="r">Sụt giảm<small>đỉnh → đáy</small></th><th class="r wf-hm">Lệnh vào<small>bỏ qua</small></th><th class="r wf-hm">Thắng</th><th class="r wf-hm">Năm dương</th><th class="r wf-hm">Thua liền</th></tr></thead><tbody>'
    +rs.map(r=>!r.n?'<tr><th scope="row">'+esc(r.name)+'</th><td colspan="9" class="fin-na">không có lệnh nào vào được'+(r.skip&&Object.keys(r.skip).length?' ('+esc(Object.entries(r.skip).sort((a,b)=>b[1]-a[1])[0][0])+')':'')+'</td></tr>':
      '<tr class="cp-r'+(/^Khung /.test(r.name)?' cp-tf':'')+'" data-cpn="'+esc(r.name)+'" tabindex="0"><th scope="row">'+esc(r.name)+'<small>'+esc(r.from)+' → '+esc(r.to)+'</small></th><td>'+spark(r.curve,A.start)+'</td><td class="r num '+sg(end(r)-A.start)+'"><b>'+money(end(r),A.ccy)+'</b></td><td class="r num '+sg(r.ret_pct)+'">'+pc(r.ret_pct)+'</td><td class="r num '+sg(r.cagr)+'">'+pc(r.cagr)+'</td><td class="r num down">−'+nf(r.dd_pct,1)+'%</td>'
      +'<td class="r num wf-hm">'+nf(r.n)+'<small>'+nf(r.skip_n)+'</small></td><td class="r num wf-hm">'+nf(r.win,0)+'%</td><td class="r num wf-hm">'+(r.y_pos==null?'–':nf(r.y_pos,0)+'%')+'</td><td class="r num wf-hm">'+r.loss_streak+'</td></tr>'
      +(S.open===r.name?'<tr class="cp-dr"><td colspan="10">'+detail(r,A.ccy)+'</td></tr>':'')).join('')+'</tbody></table></div>'
    +'<p class="wf-note">Bấm một dòng để xem lãi/lỗ từng năm, từng thị trường/khung và lý do bỏ lệnh. Dòng <b>"Khung …"</b> = chỉ các lệnh ở khung đó, cùng tài khoản.</p>';
  if(A.old)h+=layers()+sens();
  h+='<div class="tx-warn"><b>Đọc trước khi tin</b><ul class="tx-k"><li>Tín hiệu thường nhiều hơn sức chứa của tài khoản: lệnh vào <b>theo thứ tự đến trước</b> → kết quả <b>phụ thuộc lệnh nào lọt vào</b>.</li><li><b>Lô tối thiểu</b> (100 cp VN, 0,01 lot FX) chặn lệnh stop rộng khi số tiền rủi ro nhỏ.</li><li>Vốn theo lãi lỗ <b>đã chốt</b>; chưa tính lãi qua đêm FX, phí rút/nạp, thuế; tỷ giá VND cố định.</li><li>Kết quả backtest mô phỏng trên dữ liệu quá khứ; chưa kiểm chứng bằng giao dịch thật.</li></ul></div>'
    +'<p class="wf-note">Kết quả backtest mô phỏng trên dữ liệu quá khứ (đã trừ phí và trượt giá giả định); chưa kiểm chứng bằng giao dịch thật; không phải khuyến nghị đầu tư.</p>';
  box.innerHTML=h;
  box.querySelectorAll('[data-cpa]').forEach(b=>b.onclick=()=>{S.a=b.dataset.cpa;S.open=null;draw();});
  box.querySelectorAll('[data-cpw]').forEach(b=>b.onclick=()=>{S.w=b.dataset.cpw;S.open=null;draw();});
  box.querySelectorAll('tr.cp-r').forEach(tr=>{const go=()=>{S.open=S.open===tr.dataset.cpn?null:tr.dataset.cpn;draw();};tr.onclick=go;tr.onkeydown=e=>{if(e.key==='Enter')go();};});}
function detail(r,ccy){const yr=Object.entries(r.yearly||{}),mk=Object.entries(r.by_market||{}),sk=Object.entries(r.skip||{}).sort((a,b)=>b[1]-a[1]);
  return '<div class="cp-det"><div><h4>Từng năm</h4><div class="tx-chips">'+yr.map(([y,v])=>'<span><b>'+y+'</b> <i class="'+sg(v)+'">'+pc(v)+'</i></span>').join('')+'</div></div>'
    +'<div><h4>Theo thị trường / khung</h4><div class="tx-chips">'+mk.map(([m,v])=>'<span><b>'+esc(MKN[m]||m)+'</b> '+nf(v.n)+' lệnh · <i class="'+sg(v.pnl)+'">'+(v.pnl>0?'+':'')+money(v.pnl,ccy||'USD')+'</i></span>').join('')+'</div></div>'
    +'<div><h4>Lệnh bị bỏ qua · '+nf(r.skip_n)+'</h4><ul class="tx-k">'+sk.map(([k,v])=>'<li><b>'+nf(v)+'</b> '+esc(k)+'</li>').join('')+'</ul></div>'
    +'<p class="wf-note">R trung bình các lệnh đã vào: <b class="'+sg(r.R_avg)+'">'+(r.R_avg>0?'+':'')+nf(r.R_avg,3)+'R</b> · sụt giảm sâu nhất kết thúc '+esc(r.dd_at||'–')+(r.ruin?' · <b class="down">cháy tài khoản (vốn &lt; 2%)</b>':'')+'</p></div>';}
function layers(){const L=C.layers||[];if(!L.length)return '';
  return '<details class="sk-pipe"><summary>Vì sao khác kết quả vòng lặp? Tách từng lớp ràng buộc (toàn kỳ)</summary><ul class="tx-k"><li><b>Khối lượng lẻ</b> = bỏ ràng buộc lô tối thiểu (như CFD) — vẫn giới hạn '+C.meta.max_open+' lệnh mở và tiền/ký quỹ.</li><li><b>Không giới hạn số lệnh mở</b> = chỉ còn giới hạn tiền/ký quỹ.</li></ul>'
    +'<div class="rs-tw"><table class="wf-t"><thead><tr><th>Danh mục</th><th class="r">Đủ ràng buộc<small>bảng trên</small></th><th class="r">Khối lượng lẻ</th><th class="r">+ không giới hạn lệnh mở</th></tr></thead><tbody>'
    +L.map(l=>{const m=(C.runs.find(r=>r.window==='Toàn kỳ'&&r.name===l.name))||{};const c=x=>x&&x.n?'<b class="'+sg(x.end-C.meta.start)+'">'+nf(x.end)+'$</b><small>'+nf(x.n)+' lệnh · '+(x.R_avg>0?'+':'')+nf(x.R_avg,3)+'R</small>':'–';
      return '<tr><th scope="row">'+esc(l.name)+'</th><td class="r">'+c(m)+'</td><td class="r">'+c(l.frac)+'</td><td class="r">'+c(l.frac_nolimit)+'</td></tr>';}).join('')+'</tbody></table></div></details>';}
function sens(){const Z=C.sens||[];if(!Z.length)return '';
  return '<details class="sk-pipe"><summary>Độ nhạy: Tất cả quy tắc với số lệnh mở, trượt giá và mức rủi ro khác</summary><div class="rs-tw"><table class="wf-t"><thead><tr><th class="r">Lệnh mở tối đa</th><th>Trượt giá</th><th class="r">Rủi ro/lệnh</th><th class="r">Lệnh vào</th><th class="r">Vốn cuối</th><th class="r">%/năm</th><th class="r">Sụt giảm</th></tr></thead><tbody>'
    +Z.map(z=>'<tr><td class="r">'+z.max_open+'</td><td>'+(z.slip?'có':'không')+'</td><td class="r">'+nf(z.risk*100,1)+'%</td><td class="r">'+nf(z.n)+'</td><td class="r '+sg(z.end-C.meta.start)+'">'+nf(z.end)+'$</td><td class="r '+sg(z.cagr)+'">'+pc(z.cagr)+'</td><td class="r down">−'+nf(z.dd_pct,1)+'%</td></tr>').join('')
    +'</tbody></table></div><p class="wf-note">Cùng một bộ lệnh mà vốn cuối dao động rất rộng theo cách chọn lệnh lọt vào → đừng tin một con số duy nhất.</p></details>';}
window.CPV={init:draw};
})();
