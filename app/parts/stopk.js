/* ---- Đặt stop (bản 4.34 nới ×1,5 / ×2; bản 4.35 thêm 2× / 3× ATR và đáy/đỉnh swing; mdscan.stopk): cùng lệnh, rủi ro 1R, kiểm chứng ngoài mẫu ---- */
(function(){
const K=D.stopk;const $k=id=>document.getElementById(id);
const S={fam:'all',mk:'all',rid:null,fo:null,all:false};
try{const v=JSON.parse(localStorage.getItem('md2-sk')||'null');if(v)Object.assign(S,v,{rid:null});}catch(e){}
const save=()=>{try{localStorage.setItem('md2-sk',JSON.stringify({fam:S.fam,mk:S.mk}));}catch(e){}};
const FAM={my:['Setup của tôi',f=>f==='Setup của tôi'],nh:['Nhật Hoài',f=>f==='Nhật Hoài'],kv:['Key Volume',f=>f==='Key Volume'],cl:['Kinh điển + mdscan',f=>f==='Kiểu kinh điển + mdscan']};
const MKN={vn:'VN',us:'Mỹ',crypto:'Coin',fx:'FX, vàng',crypto4h:'Coin H4',crypto1h:'Coin H1',fx4h:'FX H4',fx1h:'FX H1',fx15:'FX M15',fx5:'FX M5'};
const MGN={T2R:'chốt 2R',T3R:'chốt 3R',M20:'thoát MA20',E21:'thoát EMA21',H3E:'hòa vốn 1R · 1/2 ở 3R · EMA21',SMA10:'thoát SMA10',H10:'giữ 10 phiên'};
const mg=m=>{const [b,v]=String(m||'').split('@');return (MGN[b]||b)+(v&&v!=='B'?' · '+v:'');};
const pn=p=>(window.RSV&&RSV.name?RSV.name(p):p);
const sg=v=>v==null?'':v>0?'up':v<0?'down':'';
const f2=(v,d)=>v==null?'–':(v>0?'+':v<0?'−':'')+nf(Math.abs(v),d==null?2:d);
const ci=c=>c?'<small>'+f2(c[0])+' … '+f2(c[1])+'</small>':'';
const verdict=(d,c)=>!c||d==null?'':c[0]>0?'<i class="sk-v up">tốt hơn rõ</i>':c[1]<0?'<i class="sk-v down">tệ hơn rõ</i>':'<i class="sk-v">chưa khác biệt rõ</i>';
const KS=()=>(K.meta&&K.meta.ks)||['gốc','×1,5','×2'];
function chips(id,items,cur){return '<div class="seg" id="'+id+'" role="group">'+items.map(([k,t])=>'<button type="button" data-k="'+k+'" aria-pressed="'+(cur===k)+'">'+t+'</button>').join('')+'</div>';}
/* bản 4.35 (chủ dự án 23/11: "kiểu kinh điển + mdscan là gì, bấm không thấy chi tiết"): bấm tên nhóm để xem nhóm gồm những setup nào */
const FAMD={'Tất cả':'Mọi quy tắc của 4 nhóm bên dưới, mọi thị trường và khung.',
  'Setup của tôi':'<b>Setup riêng của bạn</b> trong hệ thống Entry: MMR, T0, TA, P2, B, P3… — khung D, stop gốc theo quy tắc từng setup.',
  'Nhật Hoài':'Học từ kênh <b>Nhật Hoài Trader</b> (Bob Volman trên EMA21): bản 1 (NH_) và bản 2 sát lời giảng (NH2_) — BB, DD, SB, RB, FB, ARB.',
  'Key Volume':'Học từ kênh <b>FX Dream Trading</b>: hồi về vùng nến khối lượng lớn, đảo vai trò, quét thanh khoản rồi về order block. Chỉ FX, vàng, coin.',
  'Kiểu kinh điển + mdscan':'<ul class="tx-k"><li><b>Mẫu hình của bộ lọc mdscan</b>: Minervini VCP, Power Play; Qullamaggie Breakout, Episodic Pivot.</li><li><b>7 kiểu vào lệnh kinh điển</b> (Backtest Lab): vượt đỉnh 55 phiên, đỉnh 52 tuần, nến hẹp NR7, lùi về EMA20, nhảy giá có khối lượng, RSI(2) quá bán, 3 phiên giảm.</li><li>Kèm <b>2 biến thể bắt đáy</b> có stop theo MA200 của bạn (RSI2Q, DIP3Q).</li></ul>'};
const FKEY={'Setup của tôi':'my','Nhật Hoài':'nh','Key Volume':'kv','Kiểu kinh điển + mdscan':'cl'};
function famInfo(fam){const rs=(K.rules||[]).filter(r=>fam==='Tất cả'||r.fam===fam),by={};
  rs.forEach(r=>{const b=by[r.pattern]||(by[r.pattern]={mk:new Set(),n:0});b.mk.add(MKN[r.market]||r.market);b.n+=(((r.k['gốc']||{}).test)||{}).n||0;});
  const li=Object.entries(by).sort((a,b)=>b[1].n-a[1].n).map(([p,b])=>'<li><b>'+esc(pn(p))+'</b> <code>'+esc(p)+'</code> · '+esc([...b.mk].join(', '))+' · '+nf(b.n,0)+' lệnh TEST</li>').join('');
  return '<div class="sk-fi">'+(String(FAMD[fam]||'').startsWith('<ul')?FAMD[fam]:'<p>'+(FAMD[fam]||'')+'</p>')+(fam==='Tất cả'?'':'<ul>'+li+'</ul><p><a href="#/backtest" data-skfl="'+(FKEY[fam]||'all')+'">Lọc bảng quy tắc bên dưới theo nhóm này ↓</a></p>')+'</div>';}
function famTable(){const ks=KS();let h='<div class="rs-tw"><table class="wf-t sk-t"><thead><tr><th>Nhóm setup</th><th>Stop</th><th class="r sk-hide">Rủi ro so gốc<small>trung vị</small></th><th class="r">Lệnh TEST</th><th class="r">R/lệnh</th><th class="r">Thắng</th><th class="r">Chạm stop</th><th class="r sk-hide">Giữ TB<small>nến</small></th><th class="r">ΔR so gốc · TEST<small>cùng lệnh, dải 95%</small></th><th class="r sk-hide">ΔR toàn kỳ</th><th class="r sk-hide">Nhóm con tốt hơn</th></tr></thead><tbody>';
  K.families.forEach(f=>{ks.forEach((k,i)=>{const v=f.k[k];if(!v)return;const t=v.test||{};
    h+='<tr'+(i===0?' class="sk-f0"':'')+'>'+(i===0?'<th scope="row" rowspan="'+ks.length+'"><button type="button" class="sk-fb" data-skf="'+esc(f.fam)+'" aria-expanded="'+(S.fo===f.fam)+'">'+esc(f.fam)+' <span aria-hidden="true">'+(S.fo===f.fam?'▾':'▸')+'</span></button></th>':'')+'<td class="sk-k">'+esc(k)+'</td><td class="r sk-hide">'+(i&&v.risk_x?'×'+nf(v.risk_x,2)+(v.tighter?'<small>'+nf(v.tighter,0)+'% lệnh hẹp hơn</small>':''):'×1')+'</td><td class="r">'+nf(t.n||0,0)+'</td><td class="r '+sg(t.R)+'">'+f2(t.R,3)+'</td><td class="r">'+(t.n?nf(t.win,1)+'%':'–')+'</td><td class="r">'+(t.n?nf(t.stop,1)+'%':'–')+'</td><td class="r sk-hide">'+(t.n?nf(t.bars,1):'–')+'</td>'
      +'<td class="r '+(i?sg(v.dR_test):'')+'">'+(i?f2(v.dR_test,3)+ci(v.dR_test_ci)+verdict(v.dR_test,v.dR_test_ci):'–')+'</td><td class="r sk-hide '+(i?sg(v.dR_all):'')+'">'+(i?f2(v.dR_all,3)+ci(v.dR_all_ci):'–')+'</td><td class="r sk-hide">'+(i&&v.better_groups?v.better_groups[0]+'/'+v.better_groups[1]:'–')+'</td></tr>';});if(S.fo===f.fam)h+='<tr class="sk-fir"><td colspan="13">'+famInfo(f.fam)+'</td></tr>';});
  return h+'</tbody></table></div>';}
function verifyBox(){const v=K.verify,w=K.walk_forward||[];const pk=Object.entries(v.picks||{}).map(([k,n])=>esc(k)+': '+n).join(' · ');
  let h='<div class="sk-ver"><div class="sk-vc"><h3>Kiểm chứng 1 · chọn trên TRAIN + VALID, đo TEST</h3><ul class="tx-k"><li>Mỗi nhóm chọn stop tốt nhất <b>chỉ bằng dữ liệu trước 2024</b> (phải hơn gốc ≥ 0,02R, ≥ 30 lệnh).</li><li>Rồi mới đo trên <b>TEST (2024 → nay)</b>.</li></ul><div class="tx-chips">'+Object.entries(v.picks||{}).map(([k,n])=>'<span><b>'+esc(k)+'</b> '+n+' nhóm</span>').join('')+'</div>'
    +'<p class="sk-big">'+v.groups_changed+' nhóm chọn stop khác gốc · TEST tốt hơn gốc ở <b>'+v.groups_better_test+'</b> nhóm · gộp '+nf(v.test_trades,0)+' lệnh TEST: ΔR <b class="'+sg(v.test_dR)+'">'+f2(v.test_dR,3)+'</b>'+(v.test_dR_ci?' <span>(95%: '+f2(v.test_dR_ci[0])+' … '+f2(v.test_dR_ci[1])+')</span>':'')+verdict(v.test_dR,v.test_dR_ci)+'</p>'
    +(v.by_fam&&v.by_fam.length?'<ul class="sk-bf">'+v.by_fam.map(b=>'<li>'+esc(b.fam)+': '+nf(b.n,0)+' lệnh, ΔR <b class="'+sg(b.dR)+'">'+f2(b.dR,3)+'</b>'+(b.ci?' ('+f2(b.ci[0])+' … '+f2(b.ci[1])+')':'')+'</li>').join('')+'</ul>':'')+'</div>';
  h+='<div class="sk-vc"><h3>Kiểm chứng 2 · walk-forward theo năm</h3><ul class="tx-k"><li>Mỗi năm chọn stop <b>chỉ bằng các năm trước</b>, áp cho năm đó.</li><li>So với <b>luôn dùng stop gốc</b> trên đúng các lệnh ấy.</li></ul>'
    +'<div class="rs-tw"><table class="wf-t sk-wt"><thead><tr><th>Nhóm</th><th class="r">Lệnh ngoài mẫu</th><th class="r">R/lệnh gốc</th><th class="r">R/lệnh chọn theo quá khứ</th><th class="r">ΔR<small>dải 95%</small></th><th class="r sk-hide">Lệnh dùng stop khác gốc</th></tr></thead><tbody>'
    +w.map(x=>'<tr><th scope="row">'+esc(x.fam)+'</th><td class="r">'+nf(x.n,0)+'</td><td class="r '+sg(x.R_base)+'">'+f2(x.R_base,3)+'</td><td class="r '+sg(x.R_wf)+'">'+f2(x.R_wf,3)+'</td><td class="r '+sg(x.dR)+'">'+f2(x.dR,3)+ci(x.ci)+verdict(x.dR,x.ci)+'</td><td class="r sk-hide">'+nf(x.share_widened,1)+'%</td></tr>').join('')+'</tbody></table></div></div></div>';
  return h;}
function pipeBox(){const P=K.pipeline||[];if(!P.length)return '';
  return '<details class="sk-pipe"><summary>Chạy lại cả quy trình ở từng mức stop (TRAIN/VALID/TEST + vòng lặp walk-forward)</summary><div class="rs-tw"><table class="wf-t"><thead><tr><th>Stop</th><th>Hạng nghiên cứu A/B/C/?</th><th>Hạng vòng lặp A/B/C/?</th><th class="r">Danh mục: lệnh</th><th class="r">R/lệnh</th><th class="r">Tổng R</th><th class="r">Sụt giảm</th></tr></thead><tbody>'
    +P.map(p=>{const g=p.grades||{},l=p.loop_grades||{},a=(p.portfolio||[]).find(x=>x.name==='Tất cả quy tắc')||{};
      return '<tr><td class="sk-k">'+esc(p.k)+'</td><td>'+[g.A||0,g.B||0,g.C||0,g['?']||0].join(' / ')+'</td><td>'+[l.A||0,l.B||0,l.C||0,l['?']||0].join(' / ')+'</td><td class="r">'+nf(a.n||0,0)+'</td><td class="r '+sg(a.R)+'">'+f2(a.R,3)+'</td><td class="r '+sg(a.sum)+'">'+f2(a.sum,0)+'R</td><td class="r">'+(a.dd!=null?nf(a.dd,0)+'R':'–')+'</td></tr>';}).join('')
    +'</tbody></table></div><ul class="tx-k"><li>Mỗi mức = <b>một lần chạy riêng toàn bộ quy trình</b> (cùng nến, cùng tín hiệu).</li><li>Cách quản lý lệnh và bộ lọc được chọn lại ở từng mức → <b>danh sách hạng A có thể khác nhau</b>.</li></ul></details>';}
/* bản 4.35: thiên lệch chọn mã CK VN — cùng lệnh, 3 cách chọn universe */
function survBox(){const S2=K.surv;if(!S2||!S2.runs)return '';const r1=S2.runs['w1.0'];if(!r1)return '';const U=Object.keys(r1.universes);
  const P=(S2.paired||{}).by_universe||{};const lab=u=>u.split(' (')[0];
  let h='<details class="sk-pipe" id="sk-surv"><summary>Thiên lệch chọn mã CK Việt Nam: universe "hôm nay" so với "đúng thời điểm"</summary><dl class="tx-def"><dt>A · hiện tại</dt><dd>400 mã thanh khoản nhất <b>250 phiên cuối</b> — trang đang dùng, chọn bằng thông tin tương lai</dd><dt>B · đúng thời điểm</dt><dd>mỗi năm chọn 400 mã thanh khoản nhất của <b>250 phiên trước năm đó</b></dd><dt>C · mọi mã</dt><dd>gồm cả mã kém thanh khoản</dd></dl><div class="tx-chips"><span><b>'+nf(S2.meta.n_symbols,0)+'</b> mã VN ≥ 400 nến</span><span><b>'+nf(S2.meta.ended_early,0)+'</b> mã đã dừng giao dịch có trong dữ liệu</span><span>chạy '+esc(S2.meta.at)+'</span></div>'
    +'<div class="rs-tw"><table class="wf-t"><thead><tr><th>Universe</th><th>Nhóm</th><th class="r">Lệnh</th><th class="r">R/lệnh toàn kỳ</th><th class="r">R TEST</th><th class="r">ΔR ×2 so gốc · TEST</th></tr></thead><tbody>';
  U.forEach((u,ui)=>{const key='ABC'[ui];Object.entries(r1.universes[u]).forEach(([f,x],i)=>{const p=(P[key]||{})[f]||{};
    h+='<tr>'+(i===0?'<th scope="row" rowspan="'+Object.keys(r1.universes[u]).length+'">'+esc(lab(u))+'</th>':'')+'<td>'+esc(f)+'</td><td class="r">'+nf(x.all.n,0)+'</td><td class="r '+sg(x.all.R)+'">'+f2(x.all.R,3)+'</td><td class="r '+sg(x.test.R)+'">'+f2(x.test.R,3)+'</td><td class="r '+sg(p.dR_test)+'">'+f2(p.dR_test,3)+'</td></tr>';});});
  return h+'</tbody></table></div><ul class="tx-k"><li><b>So dòng A với B</b>: chọn mã theo thanh khoản hôm nay làm R/lệnh CK VN <b class="down">đẹp hơn thực tế</b>.</li><li><b>Cột ΔR ×2 gần như không đổi</b> giữa A và B → kết luận về chỗ đặt stop vẫn đứng.</li><li>CK Mỹ và coin có cùng loại thiên lệch nhưng <b>chưa đo được</b> (không có nến mã đã hủy niêm yết).</li><li><b>CHƯA KIỂM CHỨNG</b>: số mã VN hủy niêm yết trước khi kho lịch sử bắt đầu.</li></ul></details>';}
function rules(){return (K.rules||[]).filter(r=>(S.fam==='all'||FAM[S.fam][1](r.fam))&&(S.mk==='all'||r.market===S.mk)&&((r.k['gốc']||{}).test||{}).n);}
function detail(r){const ks=KS(),per=[['train','TRAIN'],['valid','VALID'],['test','TEST']];
  let h='<div class="wf-det"><div class="wf-dh"><b>'+esc(pn(r.pattern))+'</b><span>'+esc(MKN[r.market]||r.market)+' · '+esc(mg(r.mgmt))+' · hạng nghiên cứu '+r.grade+'</span></div>'
    +'<table class="wf-yr"><thead><tr><th>Giai đoạn</th>'+ks.map(k=>'<th class="r">'+esc(k)+': lệnh · R · thắng · chạm stop</th>').join('')+'</tr></thead><tbody>'
    +per.map(([p,lab])=>'<tr><td>'+lab+'</td>'+ks.map(k=>{const s=(r.k[k]||{})[p]||{};return '<td class="r '+sg(s.R)+'">'+(s.n?nf(s.n,0)+' · '+f2(s.R)+' · '+nf(s.win,0)+'% · '+nf(s.stop,0)+'%':'–')+'</td>';}).join('')+'</tr>').join('')
    +'</tbody></table>';
  const sv=ks.slice(1).map(k=>{const v=r.k[k]||{};return esc(k)+': '+(v.saved||0)+' lệnh thua ở stop gốc thành thắng, '+(v.hurt||0)+' lệnh thắng ở gốc thành không thắng';}).join(' · ');
  h+='<p class="sk-sv">'+sv+'. Mức chọn trên TRAIN + VALID: <b>'+esc(r.k_pick)+'</b>'+(r.pick_test_dR!=null?' → TEST ΔR '+f2(r.pick_test_dR,3):'')+'.</p>';
  if(r.wf_plan&&r.wf_plan.length)h+='<p class="sk-sv">Walk-forward (mức chọn mỗi năm chỉ bằng dữ liệu trước đó): '+r.wf_plan.map(([y,k])=>y+' '+esc(k)).join(' · ')+'.</p>';
  h+='<p class="sk-sv"><a href="#/backtest" data-skgal="'+esc(r.rid)+'">Xem ảnh lệnh của quy tắc này trong Kho ảnh entry (có vạch stop khác) ↓</a></p>';
  return h+'</div>';}
function draw(){const box=$k('sk-box');if(!box)return;box.hidden=false;const ks=KS();
  const all=K.families.find(f=>f.fam==='Tất cả')||K.families[0],w0=(K.walk_forward||[]).find(x=>x.fam==='Tất cả')||{};
  const best=ks.slice(1).map(k=>[k,all.k[k]]).filter(z=>z[1]);
  let h='<div class="rs-h"><div><span class="eb">Đặt stop · kiểm chứng</span><h2>Stop đặt thế nào <em>thì tốt hơn?</em></h2>'
    +'<p class="tx-lead">Cùng tín hiệu, cùng giá vào, cùng lệnh — <b>chỉ đổi chỗ đặt stop</b>, rồi so từng cặp lệnh: <b>ΔR = R(stop khác) − R(stop gốc)</b>. Dương = stop khác tốt hơn.</p>'
    +'<dl class="tx-def"><dt>×1,5 · ×2</dt><dd>giá vào + k × (stop gốc − giá vào)</dd><dt>2×ATR · 3×ATR</dt><dd>giá vào − 2 (hoặc 3) × ATR14 của nến tín hiệu</dd><dt>Swing</dt><dd>đáy swing gần nhất đã xác nhận − 0,1 ATR (lệnh bán: đỉnh); không có swing thì giữ stop gốc</dd></dl>'
    +'<ul class="tx-k"><li><b>Rủi ro mỗi lệnh luôn 1R</b> — stop rộng thì khối lượng nhỏ lại.</li><li><b>Mục tiêu tính theo R mới</b> (giữ tỷ lệ R:R); R đã trừ phí.</li><li>Cột <b>"rủi ro so gốc"</b> = khoảng cách stop mới / stop gốc.</li></ul>'
    +'<details class="tx-more"><summary>Dữ liệu dùng · chạy '+esc(K.meta.at)+'</summary>'+(window.txData?txData(K.meta.data):esc(K.meta.data||''))+'</details></div>'
    +'<div class="wf-sum">'+best.map(([k,v])=>'<div><span>ΔR TEST '+esc(k)+'</span><b class="'+sg(v.dR_test)+'">'+f2(v.dR_test,3)+'</b></div>').join('')+'<div><span>Walk-forward ΔR</span><b class="'+sg(w0.dR)+'">'+f2(w0.dR,3)+'</b></div></div></div>';
  h+='<div class="sk-pad">'+famTable()+'</div>'+verifyBox()+'<div class="sk-pad">'+pipeBox()+survBox()+'</div>';
  const mks=[...new Set((K.rules||[]).map(r=>r.market))];
  h+='<div class="wf-bar">'+chips('sk-fam',[['all','Mọi nhóm']].concat(Object.entries(FAM).map(([k,v])=>[k,v[0]])),S.fam)+chips('sk-mk',[['all','Mọi thị trường']].concat(mks.map(m=>[m,MKN[m]||m])),S.mk)+'</div>';
  const a=rules();
  h+='<div class="rs-tw"><table class="wf-t sk-rt"><thead><tr><th>Hạng</th><th>TT</th><th>Setup · cách quản lý đang dùng</th><th class="r">Lệnh TEST</th>'+ks.map(k=>'<th class="r">R TEST '+esc(k)+'</th>').join('')+'<th class="r sk-hide">Chạm stop<small>'+ks.map(esc).join(' → ')+'</small></th><th class="r">Chọn trên TRAIN+VALID</th></tr></thead><tbody>';
  if(!a.length)h+='<tr><td colspan="'+(5+ks.length)+'" class="fin-na">Không có quy tắc nào khớp bộ lọc.</td></tr>';
  // bản 4.35: bảng dài (≈ 160 quy tắc) -> hiện 25 dòng đầu, nút "Hiện tất cả"
  const NSHOW=25,aa=S.all||S.rid?a:a.slice(0,NSHOW);
  aa.forEach(r=>{const t=k=>((r.k[k]||{}).test)||{};const b=t('gốc');
    h+='<tr class="wf-r'+(S.rid===r.rid?' on':'')+'" data-rid="'+esc(r.rid)+'" tabindex="0"><td><i class="rs-g g-'+(r.grade==='?'?'q':r.grade)+'">'+r.grade+'</i></td><td class="wf-mk">'+esc(MKN[r.market]||r.market)+'</td><th scope="row">'+esc(pn(r.pattern))+'<small>'+esc(mg(r.mgmt))+'</small></th><td class="r">'+nf(b.n||0,0)+'</td>'
      +ks.map(k=>{const s=t(k);return '<td class="r '+sg(s.R)+(k!=='gốc'&&s.R!=null&&b.R!=null&&s.R>b.R?' sk-better':'')+'">'+(s.n?f2(s.R):'–')+'</td>';}).join('')
      +'<td class="r sk-hide">'+ks.map(k=>t(k).n?nf(t(k).stop,0)+'%':'–').join(' → ')+'</td><td class="r"><b>'+esc(r.k_pick)+'</b></td></tr>';
    if(S.rid===r.rid)h+='<tr class="wf-dr"><td colspan="'+(5+ks.length)+'">'+detail(r)+'</td></tr>';});
  h+='</tbody></table></div>'+(a.length>NSHOW&&!S.all&&!S.rid?'<p class="wf-note"><button type="button" class="wf-clr" data-skall="1">Hiện tất cả '+a.length+' quy tắc (đang hiện '+NSHOW+')</button></p>':'')+'<p class="wf-note">Bấm một dòng để xem 3 giai đoạn và mở ảnh lệnh · <b>ô xanh</b> = R TEST cao hơn stop gốc.</p>'
    +'<div class="tx-warn"><b>Đọc trước khi tin</b><ul class="tx-k"><li><b>Một phần ΔR là do phí</b>: stop rộng → phí quy ra R nhỏ đi (stop hẹp thì ngược lại).</li><li><b>Giữ lệnh lâu hơn</b> → nhiều lệnh mở cùng lúc; bảng chưa giới hạn vốn.</li><li><b>1R giả định chia được khối lượng</b> — lô 100 cổ phiếu VN, hợp đồng có thể không cho phép.</li><li><b>Chưa tính trượt giá</b> khi chạm stop.</li><li>RSI2Q / DIP3Q thoát theo MA200 — không đổi theo stop.</li></ul></div>'
    +'<p class="wf-note">Kết quả backtest mô phỏng trên dữ liệu quá khứ; chưa kiểm chứng bằng giao dịch thật; không phải khuyến nghị đầu tư.</p>';
  box.innerHTML=h;
  [['sk-fam','fam'],['sk-mk','mk']].forEach(([id,k])=>box.querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>{S[k]=b.dataset.k;S.rid=null;save();draw();}));
  box.querySelectorAll('[data-skall]').forEach(b=>b.onclick=()=>{S.all=true;draw();});
  box.querySelectorAll('[data-skf]').forEach(b=>b.onclick=()=>{S.fo=S.fo===b.dataset.skf?null:b.dataset.skf;draw();const o=box.querySelector('[data-skf="'+CSS.escape(b.dataset.skf)+'"]');if(o)o.focus();});
  box.querySelectorAll('[data-skfl]').forEach(a=>a.onclick=e=>{e.preventDefault();S.fam=a.dataset.skfl;S.rid=null;save();draw();const t=box.querySelector('.sk-rt');if(t)t.scrollIntoView({block:'start'});});
  box.querySelectorAll('tr.wf-r').forEach(tr=>{const go=()=>{S.rid=S.rid===tr.dataset.rid?null:tr.dataset.rid;draw();const o=box.querySelector('tr.wf-r.on');if(o)o.scrollIntoView({block:'nearest'});};tr.onclick=go;tr.onkeydown=e=>{if(e.key==='Enter')go();};});
  box.querySelectorAll('[data-skgal]').forEach(a=>a.onclick=e=>{e.preventDefault();if(window.GLV&&GLV.show)GLV.show(a.dataset.skgal);});}
window.SKV=K&&K.families?{init:draw}:{init(){}};
})();
