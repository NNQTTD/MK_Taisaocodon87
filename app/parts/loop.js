/* ---- Vòng lặp backtest walk-forward (bản 4.32, 20/11/2026): mỗi năm chọn lại quy tắc chỉ bằng dữ liệu các năm trước ---- */
(function(){
const L=D.loop;const $w=id=>document.getElementById(id);
const S={mk:'all',fam:'all',g:'AB',rid:null,pf:null,yr:null,lim:100};
try{const v=JSON.parse(localStorage.getItem('md2-wf')||'null');if(v)Object.assign(S,v,{rid:null});}catch(e){}
const save=()=>{try{localStorage.setItem('md2-wf',JSON.stringify({mk:S.mk,fam:S.fam,g:S.g}));}catch(e){}};
const FAM={my:['Setup của tôi',p=>/^MY_/.test(p)],nh:['Nhật Hoài',p=>/^NH2?_/.test(p)],kv:['Key Volume',p=>/^KV[23]?_/.test(p)],cl:['Kinh điển + mdscan',p=>!/^(MY|NH2?|KV[23]?)_/.test(p)]};
const MKN={vn:'VN',us:'Mỹ',crypto:'Coin',fx:'FX, vàng',crypto4h:'Coin H4',crypto1h:'Coin H1',fx4h:'FX H4',fx1h:'FX H1',fx15:'FX M15',fx5:'FX M5'};
const MGN={T2R:'chốt 2R',T3R:'chốt 3R',M20:'thoát theo MA20',E21:'thoát khi đóng ngược EMA21',H3E:'hòa vốn ở 1R · chốt 1/2 ở 3R · còn lại theo EMA21',SMA10:'thoát dưới SMA10',H10:'giữ 10 phiên'};
const STN={B:'stop gốc',L10:'stop đáy nến −0,10 ATR',L25:'stop đáy nến −0,25 ATR',L50:'stop đáy nến −0,50 ATR'};
const mg=m=>{if(!m)return 'đứng ngoài';const [b,v]=String(m).split('@');return (MGN[b]||b)+(v&&STN[v]?' · '+STN[v]:'');};
const pn=p=>(window.RSV&&RSV.name?RSV.name(p):p);
const sg=v=>v==null?'':v>0?'up':v<0?'down':'';
const f2=(v,d)=>v==null?'–':(v>0?'+':'')+nf(v,d==null?2:d);
function curve(c,w,h,cls){if(!c||c.length<2)return '<span class="wf-na">–</span>';const ys=c.map(p=>p[1]);const lo=Math.min(0,...ys),hi=Math.max(0,...ys),sp=(hi-lo)||1;
  const X=i=>(i/(c.length-1)*w).toFixed(1),Y=v=>(h-2-(v-lo)/sp*(h-4)).toFixed(1);
  return '<svg class="wf-cv '+(cls||'')+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" role="img" aria-label="Đường vốn theo R"><line x1="0" x2="'+w+'" y1="'+Y(0)+'" y2="'+Y(0)+'" class="z"/><path d="'+c.map((p,i)=>(i?'L':'M')+X(i)+' '+Y(p[1])).join('')+'" class="'+(ys[ys.length-1]>=0?'p':'n')+'"/></svg>';}
function bigCurve(c){if(!c||c.length<2)return '';const w=640,h=150;const ys=c.map(p=>p[1]);const lo=Math.min(0,...ys),hi=Math.max(0,...ys),sp=(hi-lo)||1;
  const X=i=>(46+i/(c.length-1)*(w-52)).toFixed(1),Y=v=>(8+(1-(v-lo)/sp)*(h-26)).toFixed(1);   /* 26/11: lề trái 46 để nhãn 1.589 không bị cắt */
  const yrs=[];c.forEach((p,i)=>{if(p[0].slice(5)==='01'||i===0)yrs.push([i,p[0].slice(0,4)]);});
  const step=Math.max(1,Math.ceil(yrs.length/8));
  return '<svg class="wf-big" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Đường vốn walk-forward"><line x1="46" x2="'+w+'" y1="'+Y(0)+'" y2="'+Y(0)+'" class="z"/>'
    +'<text x="42" y="'+(+Y(hi)+4)+'" text-anchor="end">'+nf(hi,0)+'</text><text x="42" y="'+(+Y(lo)+4)+'" text-anchor="end">'+nf(lo,0)+'</text>'
    +yrs.filter((_,k)=>k%step===0).map(([i,y])=>'<text x="'+X(i)+'" y="'+(h-3)+'" text-anchor="middle">'+y+'</text>').join('')
    +'<path d="'+c.map((p,i)=>(i?'L':'M')+X(i)+' '+Y(p[1])).join('')+'" class="'+(ys[ys.length-1]>=0?'p':'n')+'"/></svg>';}
function rules(){return L.rules.filter(r=>r.wf&&r.wf.n&&(S.mk==='all'||r.market===S.mk)&&(S.fam==='all'||FAM[S.fam][1](r.pattern))&&(S.g==='all'||S.g.includes(r.grade)));}
function chips(id,items,cur){return '<div class="seg" id="'+id+'" role="group">'+items.map(([k,t])=>'<button type="button" data-k="'+k+'" aria-pressed="'+(cur===k)+'">'+t+'</button>').join('')+'</div>';}
/* bản 4.35 (chủ dự án 23/11: "kích vào ô mdscan không hiện, cần xem chi tiết các lệnh, mẫu hình từng lệnh để kiểm tra"):
   bấm thẻ danh mục -> danh sách quy tắc trong danh mục; mỗi quy tắc mở bảng theo năm hoặc ảnh từng lệnh trong Kho ảnh entry */
const PFK={'Tất cả quy tắc':'all','Setup của tôi':'my','Nhật Hoài':'nh','Key Volume':'kv','Kiểu kinh điển + mdscan':'cl'};
const hasGal=rid=>!!(D.research&&D.research.gal&&D.research.gal.of&&D.research.gal.of[rid]);
const galN=rid=>hasGal(rid)?D.research.gal.of[rid][1]:0;
function pfPanel(p){const k=PFK[p.name]||'all';const rs=L.rules.filter(r=>r.wf&&r.wf.n&&(k==='all'||FAM[k][1](r.pattern))).sort((a,b)=>b.wf.sum-a.wf.sum);
  let h='<div class="wf-pp" id="wf-pp"><div class="wf-pph"><b>'+esc(p.name)+'</b><span>'+rs.length+' quy tắc có lệnh ngoài mẫu · '+nf(p.n,0)+' lệnh · tổng '+f2(p.sum,0)+'R</span><button type="button" class="wf-ppx" data-pfx="1" aria-label="Đóng">✕</button></div>'
    +'<dl class="tx-def"><dt>Theo năm</dt><dd>vòng lặp chọn gì mỗi năm → bấm năm để xem <b>từng lệnh</b></dd><dt>Ảnh từng lệnh</dt><dd>Kho ảnh entry: nến tín hiệu, giá vào, stop, mục tiêu, thoát, R — <b>tối đa 400 lệnh gần nhất</b> (theo bảng nghiên cứu, có thể khác một phần lệnh vòng lặp)</dd></dl>'
    +'<div class="rs-tw"><table class="wf-t wf-ppt"><thead><tr><th>Hạng</th><th>TT</th><th>Mẫu hình</th><th class="r">Lệnh</th><th class="r">R TB</th><th class="r">Tổng R</th><th class="r wf-hide">Sụt giảm</th><th class="wf-act1">Xem</th></tr></thead><tbody>'
    +rs.map(r=>{const m=r.wf,act='<button type="button" data-pyr="'+esc(r.rid)+'">Theo năm</button>'+(hasGal(r.rid)?'<button type="button" data-pgal="'+esc(r.rid)+'">Ảnh từng lệnh · '+nf(galN(r.rid),0)+'</button>':'<span class="wf-na">chưa có ảnh</span>');
      return '<tr><td><i class="rs-g g-'+(r.grade==='?'?'q':r.grade)+'">'+r.grade+'</i></td><td class="wf-mk">'+esc(MKN[r.market]||r.market)+'</td><th scope="row">'+esc(pn(r.pattern))+'<small>'+esc(r.pattern)+'</small><div class="wf-act wf-act2">'+act+'</div></th><td class="r">'+nf(m.n,0)+'</td><td class="r '+sg(m.R)+'">'+f2(m.R)+'</td><td class="r '+sg(m.sum)+'">'+f2(m.sum,1)+'</td><td class="r wf-hide">'+nf(m.dd,1)+'</td>'
      +'<td class="wf-act wf-act1">'+act+'</td></tr>';}).join('')
    +'</tbody></table></div></div>';
  return h;}
/* bản 4.35 (chủ dự án 23/11: "xem lệnh theo năm, bấm vào năm không ra gì"): bấm một năm -> từng lệnh vòng lặp đã vào năm đó
   (tải data/loopt_<k>.txt khi cần); mỗi lệnh mở ảnh trong Kho ảnh (nếu là lệnh có ảnh) hoặc biểu đồ đầy đủ có vạch vào/stop */
const LT={d:{},p:{}};
const ltIx=()=>L.tr||null;
function ltShard(i){if(LT.p[i])return LT.p[i];LT.p[i]=(async()=>{const r=await mdFetch('data/loopt_'+i+'.txt');if(!r.ok)throw new Error('Không đọc được danh sách lệnh vòng lặp (phần '+i+', HTTP '+(r.mdDiag||r.status)+')');
  const d=await gunzipB64(await r.text());Object.assign(LT.d,d);return d;})();LT.p[i].catch(()=>{delete LT.p[i];});return LT.p[i];}
async function ltGet(rid){const ix=ltIx();if(!ix||!ix.of[rid])return null;await ltShard(ix.of[rid][0]);return LT.d[rid]||[];}
const INTRA={crypto4h:1,crypto1h:1,fx4h:1,fx1h:1,fx15:1,fx5:1};
/* 26/11/2026: nến D lưu mốc giờ UTC trong đúng ngày giao dịch (Mỹ 17:00 UTC) — cộng 7 giờ làm ngày Mỹ trễ 1 ngày; chỉ cộng 7 giờ cho khung trong ngày */
const vnT=(t,mk)=>{if(t==null)return '–';const d=new Date((t+(INTRA[mk]?7*3600:0))*1000),p=n=>String(n).padStart(2,'0');return p(d.getUTCDate())+'/'+p(d.getUTCMonth()+1)+'/'+d.getUTCFullYear()+(INTRA[mk]?' '+p(d.getUTCHours())+':'+p(d.getUTCMinutes()):'');};
const px=(v,mk)=>v==null?'–':mk==='vn'?nf(v*1000,0):nf(v,v<1?5:v<20?3:2);
/* bản 4.41 (02/12/2026, chủ dự án: "kích vào năm 2012 hay các năm khác đều không tự nhảy sang các lệnh đã backtest, phải cuộn chuột xuống"):
   trước đây cuộn 'nearest' ngay khi khối mới chỉ có dòng "Đang tải" nên danh sách hiện ra nằm dưới mép màn hình. Nay chờ vẽ xong rồi cuộn đầu
   khối lên sát thanh trên cùng, nháy viền 1 giây; trong khối có nút "↑ Bảng năm" để quay lại đúng dòng năm. */
/* chiều cao phần dính trên cùng: thanh trên của trang + thanh tên setup (.wfx-top, dính ở cột phải) */
function yrOff(){const hd=document.querySelector('header.top');let o=hd?hd.getBoundingClientRect().bottom:0;
  const t=document.querySelector('#wf-box .wfx-top');if(t&&getComputedStyle(t).position==='sticky')o=Math.max(o,(parseFloat(getComputedStyle(t).top)||0)+t.offsetHeight);return o;}
function yrJump(box){if(!S.yrJump||!box)return;S.yrJump=false;
  const top=box.getBoundingClientRect().top-yrOff()-10;
  let rm=false;try{rm=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
  if(Math.abs(top)>4)scrollBy({top:top,behavior:rm?'auto':'smooth'});
  box.classList.remove('wf-flash');void box.offsetWidth;box.classList.add('wf-flash');setTimeout(()=>box.classList.remove('wf-flash'),1300);}
function yrPanel(r,y){const box=document.getElementById('wf-yt');if(!box)return;box.innerHTML='<p class="wf-note">Đang tải danh sách lệnh…</p>';
  Promise.all([ltGet(r.rid),window.GLV&&GLV.keys?GLV.keys(r.rid).catch(()=>new Set()):Promise.resolve(new Set())]).then(([all,gk])=>{
    if(!all){box.innerHTML='<p class="wf-note">Bản dựng này chưa có danh sách từng lệnh của vòng lặp.</p>';return;}
    const T=all.filter(t=>t[0]===y),mk=r.market,chart=window.RBV&&!INTRA[mk]&&T.some(t=>RBV.has(t[1]));
    const p=(r.plan||[]).find(q=>q.y===y)||{};
    if(!T.length){box.innerHTML='<p class="wf-note">Năm '+y+' vòng lặp '+(p.mgmt?'chọn '+esc(mg(p.mgmt))+' nhưng không có lệnh nào qua bộ lọc':'đứng ngoài (không vào lệnh)')+'.</p>';return;}
    const sumR=T.reduce((a,t)=>a+t[7],0),win=T.filter(t=>t[7]>0).length,show=T.slice(0,S.lim);
    let h='<div class="wf-yh"><b>Năm '+y+' · '+T.length+' lệnh</b><span>'+esc(mg(p.mgmt))+(p.filter?' · '+esc(p.filter):'')+' · thắng '+win+'/'+T.length+' · tổng <b class="'+sg(sumR)+'">'+f2(sumR,1)+'R</b></span>'
      +(chart?'<button type="button" class="wf-ybtn" data-ych="0">Xem lần lượt trên biểu đồ ▶</button>':'')+'<button type="button" class="wf-ybtn wf-yback" data-yback="'+y+'">↑ Bảng năm</button></div>'
      +'<ul class="tx-k">'+(chart?'<li><b>Bấm một lệnh</b> → biểu đồ đầy đủ tại lệnh đó (vạch vào, stop, mục tiêu); <b>‹ ›</b> sang lệnh khác, <b>← Quay lại</b> về đây.</li>':INTRA[mk]?'<li><b>Khung trong ngày</b>: trang chưa có biểu đồ đầy đủ — dùng nút <b>Ảnh</b> nếu có.</li>':'')+'<li>Nút <b>Ảnh</b> chỉ có ở lệnh nằm trong Kho ảnh entry (400 lệnh gần nhất).</li></ul>'
      +'<ol class="wf-tl">'
      +show.map((t,i)=>{const [,sym,ts,te,tx,en,sl,R0,ex,mgv,sd]=t,rk=Math.abs(en-sl)/en*100,has=gk.has(ts+'|'+te),ok=chart&&RBV.has(sym);
        return '<li class="'+(ok?'wf-tr':'')+'" data-ti="'+i+'"'+(ok?' tabindex="0" title="Mở biểu đồ đầy đủ tại lệnh này"':'')+'><span class="wf-ti num">'+(i+1)+'</span>'
          +'<div class="wf-tm"><b>'+esc(sym)+'</b> <i class="'+(sd<0?'down':'up')+'">'+(sd<0?'Bán':'Mua')+'</i> <span class="num '+sg(R0)+' wf-tR">'+f2(R0)+'R</span>'
          +'<div class="wf-td">Tín hiệu '+vnT(ts,mk)+' · vào '+vnT(te,mk)+' giá <b class="num">'+px(en,mk)+'</b> · stop <b class="num">'+px(sl,mk)+'</b> ('+nf(rk,1)+'%)</div>'
          +'<div class="wf-td">Thoát '+vnT(tx,mk)+' · '+esc(window.RBV?RBV.rex(ex):ex)+(mgv!==p.mgmt?' · '+esc(mg(mgv)):'')+'</div></div>'
          +'<div class="wf-act">'+(ok?'<button type="button" data-ych="'+i+'">Biểu đồ</button>':chart?'<small class="wf-nc" title="Mã này không có nến ngày trong trang (đã hủy niêm yết hoặc ngoài danh sách tải)">chưa có nến</small>':'')+(has?'<button type="button" data-yimg="'+i+'">Ảnh</button>':'')+'</div></li>';}).join('')
      +'</ol>'+(T.length>show.length?'<p class="wf-note"><button type="button" class="wf-clr" data-ymore="1">Hiện thêm ('+(T.length-show.length)+' lệnh nữa)</button></p>':'');
    box.innerHTML=h;
    const rows=T.map(t=>({sym:t[1],sig:t[2],ent:t[3],ex:t[4],entry:t[5],stop:t[6],R:t[7],lab:pn(r.pattern)+' · '+y+' · vào '+vnT(t[3],mk)+' · '+f2(t[7])+'R'}));
    const openCh=i=>{while(rows[i]&&!RBV.has(rows[i].sym))i++;if(!rows[i]||!RBV.open(rows,i))alert2('Không mở được biểu đồ cho mã này trên trang.');};
    box.querySelectorAll('[data-ych]').forEach(b=>b.onclick=e=>{e.stopPropagation();openCh(+b.dataset.ych);});
    box.querySelectorAll('[data-yimg]').forEach(b=>b.onclick=e=>{e.stopPropagation();const t=T[+b.dataset.yimg];GLV.openTrade(r.rid,t[2],t[3]);});
    if(chart)box.querySelectorAll('li.wf-tr').forEach(tr=>{tr.onclick=()=>openCh(+tr.dataset.ti);tr.onkeydown=e=>{if(e.key==='Enter')openCh(+tr.dataset.ti);};});
    box.querySelectorAll('[data-ymore]').forEach(b=>b.onclick=()=>{S.lim+=200;yrPanel(r,y);});
    box.querySelectorAll('[data-yback]').forEach(b=>b.onclick=()=>{const tr=document.querySelector('tr.wf-yrr[data-yr="'+b.dataset.yback+'"]');if(!tr)return;
      scrollBy({top:tr.getBoundingClientRect().top-yrOff()-60,behavior:'smooth'});tr.focus({preventScroll:true});});
  }).catch(e=>{const m=e.message||String(e),exp=/HTTP 40[13]\b/.test(m);
    /* 26/11/2026 (điện thoại báo HTTP 403): trang mở từ trước khi đăng bản mới thì quyền đọc tệp dữ liệu có thể đã hết hạn — tải lại trang là đọc được */
    box.innerHTML='<p class="wf-note down">'+esc(m)+'</p>'+(exp?'<p class="wf-note">Trang này mở từ trước khi trang được cập nhật nên quyền đọc tệp dữ liệu đã hết hạn. <button type="button" class="wf-clr" data-reload="1">Tải lại trang</button></p>':'');
    const rb=box.querySelector('[data-reload]');if(rb)rb.onclick=()=>location.reload();}).finally(()=>yrJump(box));}
const alert2=m=>{const b=document.getElementById('wf-yt');if(b)b.insertAdjacentHTML('afterbegin','<p class="wf-note down">'+esc(m)+'</p>');};
function detail(r){const m=r.wf;
  const kv=[['Tổng',f2(m.sum,1)+'R'],['R TB / lệnh',f2(m.R)],['Thắng',nf(m.win,0)+'%'],['TB lệnh thắng / thua',f2(m.avg_w)+' / '+f2(m.avg_l)],['Hệ số lợi nhuận',m.pf==null?'–':nf(m.pf,2)],
    ['Sụt giảm lớn nhất',nf(m.dd,1)+'R'],['Chuỗi thua dài nhất',m.streak+' lệnh'],['Tháng dương',nf(m.m_pos,0)+'% · '+m.months+' tháng'],['"Sharpe" tháng',m.sharpe==null?'–':nf(m.sharpe,2)],['Năm dương',nf(m.y_pos,0)+'% · '+m.years+' năm']];
  return '<div class="wf-det"><div class="wf-dh"><b>'+esc(pn(r.pattern))+'</b><span>'+esc(MKN[r.market]||r.market)+' · vòng lặp giao dịch '+r.traded_years+'/'+r.years+' năm</span></div>'+bigCurve(m.curve)
    +'<dl class="wf-kv">'+kv.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'
    +'<table class="wf-yr"><thead><tr><th>Năm</th><th>Vòng lặp chọn (chỉ dùng dữ liệu trước năm đó)</th><th>Lệnh</th><th>R TB</th><th>Thắng</th><th>Tổng R</th></tr></thead><tbody>'
    +(hasGal(r.rid)?'<p class="wf-note"><a href="#/backtest" data-pgal="'+esc(r.rid)+'">Xem ảnh từng lệnh của quy tắc này trong Kho ảnh entry ('+nf(galN(r.rid),0)+' lệnh gần nhất: giá vào, stop, mục tiêu, điểm thoát) ↓</a></p>':'')
    +r.plan.map(p=>'<tr class="wf-yrr'+(S.yr===p.y?' on':'')+'" data-yr="'+p.y+'" tabindex="0" title="Bấm để xem từng lệnh năm '+p.y+'"><td><span class="wf-ylink">'+p.y+' '+(S.yr===p.y?'▾':'▸')+'</span></td><td class="wf-pk">'+(p.mgmt?esc(mg(p.mgmt))+'<small>'+esc(p.filter)+'</small>':'<i>'+esc(p.filter)+'</i>')+'</td><td class="r">'+(p.n||0)+'</td><td class="r '+sg(p.R)+'">'+(p.n?f2(p.R):'–')+'</td><td class="r">'+(p.n?nf(p.win,0)+'%':'–')+'</td><td class="r '+sg(p.sum)+'">'+(p.n?f2(p.sum,1):'–')+'</td></tr>').join('')
    +'</tbody></table>'+(ltIx()?'<p class="wf-note">Bấm vào một năm để xem từng lệnh vòng lặp đã vào năm đó.</p>':'')+'<div id="wf-yt"></div></div>';}
function draw(){const box=$w('wf-box');if(!box)return;box.hidden=false;
  const mks=[...new Set(L.rules.filter(r=>r.wf&&r.wf.n).map(r=>r.market))];
  const a=rules();const nA=L.rules.filter(r=>r.grade==='A').length,nB=L.rules.filter(r=>r.grade==='B').length;
  let h='<div class="rs-h"><div><span class="eb">Vòng lặp backtest · walk-forward</span><h2>Mỗi năm chọn lại, <em>chỉ nhìn quá khứ</em></h2>'
    +'<p class="tx-lead">Mỗi setup, mỗi thị trường, <b>từng năm một</b>: chỉ dùng lệnh của <b>các năm trước</b> để chọn cách quản lý lệnh + bộ lọc (hoặc đứng ngoài), rồi áp cho năm đó.</p>'
    +'<ul class="tx-k"><li>Nối các năm lại = <b>kết quả ngoài mẫu</b>: không lệnh nào được chọn bằng dữ liệu của chính nó.</li><li><b>Hạng A</b> cần: dải tin cậy &gt; 0, R &gt; 0 và ≥ 60% số năm dương.</li><li>Bấm <b>thẻ danh mục</b> hoặc <b>một dòng</b> trong bảng để xem từng năm và từng lệnh.</li></ul>'
    +'<details class="tx-more"><summary>Cách chấm điểm · chạy '+esc(L.meta.at)+'</summary><ul class="tx-k"><li>'+esc(L.meta.rule)+'.</li><li>'+nf(L.meta.tried,0)+' biến thể đã thử.</li></ul></details></div>'
    +'<div class="wf-sum"><div><span>Hạng A</span><b class="up">'+nA+'</b></div><div><span>Hạng B</span><b>'+nB+'</b></div><div><span>Quy tắc</span><b>'+L.rules.filter(r=>r.wf&&r.wf.n).length+'</b></div></div></div>';
  h+='<div class="wf-port">'+L.portfolio.map(p=>'<button type="button" class="wf-pc'+(S.pf===p.name?' on':'')+'" data-pf="'+esc(p.name)+'" aria-expanded="'+(S.pf===p.name)+'"><div class="wf-pt"><b>'+esc(p.name)+' <span aria-hidden="true">'+(S.pf===p.name?'▾':'▸')+'</span></b><span>'+p.rules+' quy tắc · '+nf(p.n,0)+' lệnh</span></div>'+curve(p.curve,240,52,'wf-pcv')
    +'<div class="wf-pm"><span>Tổng <b class="'+sg(p.sum)+'">'+f2(p.sum,0)+'R</b></span><span>R TB <b class="'+sg(p.R)+'">'+f2(p.R,3)+'</b></span><span>Sụt giảm <b>'+nf(p.dd,0)+'R</b></span><span>Tháng dương <b>'+nf(p.m_pos,0)+'%</b></span></div><div class="wf-pcl">Bấm để xem các quy tắc và từng lệnh</div></button>').join('')+'</div>';
  /* bản 4.46 (26/11/2026, chủ dự án: "xem ảnh entry xong cứ phải cuộn lên đầu trang để sang setup khác — rất bất tiện"):
     bàn soát hai cột thay cho bảng dài: trái = danh sách setup dính màn hình, cuộn riêng, ↑/↓ để đổi; phải = setup đang chọn,
     thanh trên cùng dính (‹ › đổi setup, thẻ "Theo năm" / "Ảnh từng lệnh"). Thẻ danh mục ở trên chỉ còn là bộ lọc nhóm. */
  const ok=r=>r.wf&&r.wf.n,inF=r=>S.fam==='all'||FAM[S.fam][1](r.pattern),inG=(r,g)=>g==='all'||g.includes(r.grade),inM=r=>S.mk==='all'||r.market===S.mk;
  const cG=g=>L.rules.filter(r=>ok(r)&&inF(r)&&inM(r)&&inG(r,g)).length,cF=k=>L.rules.filter(r=>ok(r)&&(k==='all'||FAM[k][1](r.pattern))&&inM(r)&&inG(r,S.g)).length,
    cM=m=>L.rules.filter(r=>ok(r)&&inF(r)&&inG(r,S.g)&&(m==='all'||r.market===m)).length;
  const sel=(id,lab,items,cur)=>'<label class="wfx-sel"><span>'+lab+'</span><select id="'+id+'">'+items.map(([k,t,n])=>'<option value="'+k+'"'+(cur===k?' selected':'')+'>'+t+' ('+n+')</option>').join('')+'</select></label>';
  const q=(S.q||'').trim().toLowerCase(),ORD={A:0,B:1,'?':2,C:3};
  const list=a.filter(r=>!q||(pn(r.pattern)+' '+r.pattern+' '+(MKN[r.market]||r.market)).toLowerCase().includes(q)).sort((x,y)=>(ORD[x.grade]??4)-(ORD[y.grade]??4)||y.wf.sum-x.wf.sum);
  if(!S.rid||!list.some(r=>r.rid===S.rid))S.rid=list.length?list[0].rid:null;
  const ci=list.findIndex(r=>r.rid===S.rid),cur=list[ci],nT=list.reduce((x,r)=>x+r.wf.n,0);
  if(cur&&!hasGal(cur.rid))S.tab='yr';
  h+='<div class="wfx" id="wfx"><aside class="wfx-l" aria-label="Danh sách setup"><div class="wfx-f">'
    +sel('wf-fam','Nhóm',[['all','Mọi nhóm',cF('all')]].concat(Object.entries(FAM).map(([k,v])=>[k,v[0],cF(k)])),S.fam)
    +sel('wf-g','Hạng',[['AB','A + B',cG('AB')],['A','Chỉ A',cG('A')],['all','Mọi hạng',cG('all')]],S.g)
    +sel('wf-mk','Thị trường',[['all','Mọi thị trường',cM('all')]].concat(mks.filter(m=>cM(m)||S.mk===m).map(m=>[m,MKN[m]||m,cM(m)])),S.mk)
    +'<input class="wfx-q" id="wfx-q" type="search" placeholder="Tìm setup (RSI, VCP, Mỹ…)" value="'+esc(S.q||'')+'" aria-label="Tìm setup"></div>'
    +'<div class="wfx-cnt">'+list.length+' setup · '+nf(nT,0)+' lệnh ngoài mẫu · <span>↑/↓ để đổi</span></div>'
    +'<div class="wfx-ls" id="wfx-ls" role="listbox" tabindex="0" aria-label="Setup">'
    +(list.length?list.map(r=>{const m=r.wf,on=r.rid===S.rid;return '<button type="button" class="wfx-i'+(on?' on':'')+'" role="option" aria-selected="'+on+'" tabindex="-1" data-rid="'+esc(r.rid)+'"><i class="rs-g g-'+(r.grade==='?'?'q':r.grade)+'">'+r.grade+'</i><span class="wfx-n">'+esc(pn(r.pattern))+'<small>'+esc(MKN[r.market]||r.market)+' · '+nf(m.n,0)+' lệnh · R TB '+f2(m.R)+'</small></span><b class="num '+sg(m.sum)+'">'+f2(m.sum,0)+'R</b></button>';}).join('')
      :'<p class="wf-note">Không có setup nào khớp bộ lọc. <button type="button" class="wf-clr" data-wfclr="1">Bỏ lọc</button></p>')
    +'</div></aside><div class="wfx-r" id="wfx-r">';
  if(cur){const ng=hasGal(cur.rid)?galN(cur.rid):0;
    h+='<div class="wfx-top"><button type="button" class="wfx-st" data-step="-1"'+(ci>0?'':' disabled')+' title="Setup trước">‹</button><span class="num wfx-pos">'+(ci+1)+' / '+list.length+'</span><button type="button" class="wfx-st" data-step="1"'+(ci<list.length-1?'':' disabled')+' title="Setup sau">›</button>'
      +'<div class="wfx-tt"><b>'+esc(pn(cur.pattern))+'</b><span>'+esc(MKN[cur.market]||cur.market)+' · hạng '+cur.grade+' · '+nf(cur.wf.n,0)+' lệnh · tổng <b class="'+sg(cur.wf.sum)+'">'+f2(cur.wf.sum,1)+'R</b></span></div>'
      +'<div class="seg wfx-tabs" role="tablist"><button type="button" role="tab" data-tab="yr" aria-pressed="'+(S.tab!=='img')+'">Theo năm</button><button type="button" role="tab" data-tab="img" aria-pressed="'+(S.tab==='img')+'"'+(ng?'':' disabled title="Chưa có ảnh lệnh cho setup này"')+'>Ảnh từng lệnh'+(ng?' · '+nf(ng,0):'')+'</button></div></div>'
      +(S.tab==='img'?'<div id="wfx-gal"><p class="wf-note">Đang tải ảnh…</p></div>':detail(cur));}
  else h+='<p class="wf-note">Chọn một setup bên trái.</p>';
  h+='</div></div><div class="tx-warn"><b>Cách đọc danh mục</b><ul class="tx-k"><li><b>Danh mục</b> = tổng R các lệnh vòng lặp đã chọn; lệnh chồng nhau <b>cộng thẳng</b> (chưa mô phỏng vốn, chưa giới hạn số lệnh mở).</li><li><b>Phí đã trừ</b> trong R; sụt giảm tính theo thứ tự giờ vào lệnh.</li></ul></div><p class="wf-note">Kết quả backtest mô phỏng trên dữ liệu quá khứ (đã trừ phí, chưa tính trượt giá và vốn — xem mục Mô phỏng vốn); chưa kiểm chứng bằng giao dịch thật; không phải khuyến nghị đầu tư.</p>';
  const ls0=$w('wfx-ls'),keepTop=ls0?ls0.scrollTop:0,hadFocus=!!(ls0&&ls0.contains(document.activeElement));
  galPark();box.innerHTML=h;
  {const hd=document.querySelector('header.top');box.style.setProperty('--hdr',(hd?hd.offsetHeight:0)+'px');}
  const ls=$w('wfx-ls');if(ls){ls.scrollTop=keepTop;const on=ls.querySelector('.wfx-i.on');if(on){const a1=ls.getBoundingClientRect(),b1=on.getBoundingClientRect();if(b1.top<a1.top||b1.bottom>a1.bottom)ls.scrollTop+=b1.top-a1.top-ls.clientHeight/2+b1.height/2;}if(hadFocus)ls.focus({preventScroll:true});}
  [['wf-g','g'],['wf-fam','fam'],['wf-mk','mk']].forEach(([id,k])=>{const e=$w(id);if(e)e.onchange=()=>{S[k]=e.value;S.rid=null;S.yr=null;if(k==='fam')S.pf=null;save();draw();};});
  {const e=$w('wfx-q');if(e){let t=0;e.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{S.q=e.value;S.rid=null;S.yr=null;draw();const e2=$w('wfx-q');if(e2){e2.focus();e2.setSelectionRange(e2.value.length,e2.value.length);}},250);};}}
  box.querySelectorAll('[data-wfclr]').forEach(b=>b.onclick=()=>{S.g='all';S.mk='all';S.q='';S.rid=null;save();draw();});
  box.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{S.pf=S.pf===b.dataset.pf?null:b.dataset.pf;S.fam=S.pf?(PFK[S.pf]||'all'):'all';S.g='all';S.mk='all';S.rid=null;S.yr=null;save();draw();xTop();});
  const pick=rid=>{if(!rid||rid===S.rid)return;S.rid=rid;S.yr=null;S.lim=100;draw();xTop();};
  const xTop=()=>{const r=$w('wfx-r'),hd=document.querySelector('header.top');if(!r)return;const top=r.getBoundingClientRect().top-(hd?hd.offsetHeight:0)-8;if(top<0||top>innerHeight*0.6)scrollBy({top:top,behavior:'auto'});};
  if(ls){ls.addEventListener('click',e=>{const b=e.target.closest('.wfx-i');if(b)pick(b.dataset.rid);});
    ls.addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp'&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?list.length-1:ci+(e.key==='ArrowDown'?1:-1);if(list[j])pick(list[j].rid);});}
  box.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const j=ci+(+b.dataset.step);if(list[j])pick(list[j].rid);});
  box.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(b.disabled)return;S.tab=b.dataset.tab;draw();xTop();});
  box.querySelectorAll('[data-pgal]').forEach(b=>b.onclick=e=>{e.preventDefault();S.tab='img';draw();xTop();});
  box.querySelectorAll('tr.wf-yrr').forEach(tr=>{const go=()=>{const y=+tr.dataset.yr;S.yr=S.yr===y?null:y;S.lim=100;S.yrJump=!!S.yr;draw();};
    tr.onclick=go;tr.onkeydown=e=>{if(e.key==='Enter')go();};});
  if(cur&&S.tab!=='img'&&S.yr)yrPanel(cur,S.yr);
  if(cur&&S.tab==='img'){const slot=$w('wfx-gal'),g=$w('gal-box');if(slot&&g){slot.innerHTML='';slot.appendChild(g);if(window.GLV&&GLV.draw)GLV.draw(cur.rid);}}}
function galPark(){const g=$w('gal-box'),rb=$w('rs-box');if(g&&rb&&g.parentElement!==rb.parentElement)rb.after(g);}
window.WFV=L&&L.rules?{init:draw}:{init(){}};
})();
