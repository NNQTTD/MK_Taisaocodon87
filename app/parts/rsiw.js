/* ---- Cảnh báo RSI (bản 4.29, 19/11/2026): danh sách theo dõi cổ phiếu VN + 14 coin, RSI 14 ngày/tuần trên nến đã đóng ---- */
(function(){
const R=D.rsiw;const $r=id=>document.getElementById(id);
const LV={2:['Đặc biệt chú ý','l2'],1:['Theo dõi','l1'],0:['Bình thường','l0']};
const GS={nh:'NH',ck:'CK',hc:'HC',vn30:'VN30',rieng:'Riêng',vt:'Viettel',vh:'Vốn hóa',coin:'Chọn',coinvh:'Vốn hóa',usvh:'Top vốn hóa'};
/* bản 4.40 (27/11/2026): thêm CK Mỹ (100 mã vốn hóa lớn nhất), coin đủ 100, VN đủ 100 (nhóm "Vốn hóa lớn (bổ sung)") */
const MKS=[['vn','Cổ phiếu VN','cổ phiếu','Entrade'],['crypto','Coin','coin','Binance'],['us','CK Mỹ','cổ phiếu Mỹ','Yahoo']].filter(m=>R&&(m[0]==='vn'||R.rows.some(r=>r.m===m[0])));
const MKN=k=>(MKS.find(m=>m[0]===k)||[k,k,k,''])
const fmu=v=>v==null?'–':nf(v,v>=100?0:v>=10?1:2);            // tỷ USD
const S={mk:'vn',g:'all',only:'alert',sort:'lv',dir:1,more:0};
try{const v=JSON.parse(localStorage.getItem('md2-rsiw')||'null');if(v)Object.assign(S,v);}catch(e){}
const save=()=>{try{localStorage.setItem('md2-rsiw',JSON.stringify({mk:S.mk,g:S.g,only:S.only,more:S.more}));}catch(e){}};
/* bản 4.30 (19/11/2026, chủ dự án: "nhiều con số, khó đọc"): bảng gọn — gom theo mức (không lặp nhãn mỗi dòng), thêm vốn hóa + số CP,
   cột phụ (5 phiên, phiên trước, ngày bắt đầu < 35, số tuần, nến đang chạy) ẩn sau nút "Thêm cột" */
const fmc=v=>v==null?'–':nf(v/1000,v>=100000?0:1);          // nghìn tỷ đồng (đơn vị ghi ở tiêu đề cột)
const fsh=v=>v==null?'–':nf(v,v>=100?0:1);                    // triệu cổ phiếu
const dm=s=>s?s.slice(8,10)+'/'+s.slice(5,7):'–';
const dmy3=s=>s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'–';
const rv=v=>v==null?'–':nf(v,1);
const rc=v=>v==null?'':v<28?'r2':v<35?'r1':v>70?'r7':'';
const sym=r=>r.m==='crypto'?r.s.replace(/USDT$/,''):r.s;
function gauge(v){if(v==null)return '<span class="rw-g na"></span>';return '<span class="rw-g"><i class="'+rc(v)+'" style="width:'+Math.max(2,Math.min(100,v))+'%"></i><u style="left:28%"></u><u style="left:35%"></u></span>';}
function rows(){let a=R.rows.filter(r=>r.m===S.mk&&(S.g==='all'||r.g.includes(S.g))&&(S.only==='all'||r.lv>0));
  const k=S.sort,d=S.dir;const val=r=>k==='lv'?[-r.lv,r.rd==null?999:r.rd]:k==='s'?r.s:r[k]==null?(d>0?1e9:-1e9):r[k];
  a.sort((x,y)=>{const p=val(x),q=val(y);if(Array.isArray(p))return p[0]-q[0]||p[1]-q[1];return (p<q?-1:p>q?1:0)*d;});return a;}
function cnt(m,g){const a=R.rows.filter(r=>r.m===m&&(!g||g==='all'||r.g.includes(g)));return [a.filter(r=>r.lv===2).length,a.filter(r=>r.lv===1).length,a.length];}
function seg(id,items,cur){return '<div class="seg" id="'+id+'" role="group">'+items.map(([k,t])=>'<button type="button" data-k="'+k+'" aria-pressed="'+(cur===k)+'">'+t+'</button>').join('')+'</div>';}
function lastDay(m){let d='';R.rows.forEach(r=>{if(r.m===m&&r.d>d)d=r.d;});return d;}
function draw(){const el=$r('rw');if(!el)return;
  const [a2,a1,n]=cnt(S.mk,S.g);
  const gr=R.groups.filter(g=>g.m===S.mk);
  const mkc=m=>{const c=cnt(m);return c[0]+c[1];};
  if(!MKS.some(m=>m[0]===S.mk))S.mk='vn';
  let h='<div class="rw-bar">'+seg('rw-mk',MKS.map(m=>[m[0],m[1]+' · '+mkc(m[0])]),S.mk);
  if(gr.length>1)h+=seg('rw-g',[['all','Tất cả']].concat(gr.map(g=>{const c=cnt(S.mk,g.id);return [g.id,esc(g.name)+(c[0]+c[1]?' <b class="'+(c[0]?'l2':'l1')+'">'+(c[0]+c[1])+'</b>':'')];})),S.g);
  h+=seg('rw-only',[['alert','Chỉ mã có cảnh báo'],['all','Cả danh sách']],S.only)
    +'<span class="rw-tools">'+(S.sort!=='lv'?'<button type="button" class="rw-btn" id="rw-lv">↺ Gom theo mức</button>':'')
    +'<button type="button" class="rw-btn" id="rw-more" aria-pressed="'+(!!S.more)+'">'+(S.more?'Bớt cột':'Thêm cột')+'</button></span></div>';
  const ld=lastDay(S.mk);
  h+='<div class="rw-sum"><div class="rw-k l2"><span>Đặc biệt chú ý</span><b>'+a2+'</b><small>RSI D &lt; '+R.th.d2+' hoặc RSI W &lt; '+R.th.w+'</small></div>'
    +'<div class="rw-k l1"><span>Theo dõi</span><b>'+a1+'</b><small>RSI D &lt; '+R.th.d1+'</small></div>'
    +'<div class="rw-k"><span>Trong danh sách</span><b>'+n+'</b><small>'+MKN(S.mk)[2]+' có đủ dữ liệu</small></div>'
    +'<div class="rw-k rw-d"><span>Nến D đã đóng gần nhất</span><b>'+dmy3(ld)+'</b><small>'+MKN(S.mk)[3]+' · lấy '+esc((R.fetched||{})[S.mk]||'–')+'</small></div></div>';
  const a=rows();const vn=S.mk==='vn',more=!!S.more,gcol=gr.length>1,mcu=!vn&&R.rows.some(r=>r.m===S.mk&&r.mcu!=null);
  const th=(k,t,c,tip)=>'<th'+(c?' class="'+c+'"':'')+(tip?' title="'+tip+'"':'')+(k?' data-s="'+k+'" aria-sort="'+(S.sort===k?(S.dir>0?'ascending':'descending'):'none')+'"':'')+'>'+t+(S.sort===k?(S.dir>0?' ↑':' ↓'):'')+'</th>';
  const ncol=5+(gcol?1:0)+(vn?2:mcu?1:0)+(more?5:0);
  h+='<div class="rw-tw"><table class="rw-t'+(more?' more':'')+'"><thead><tr>'+th('s','Mã','rw-nh')+(gcol?th('','Nhóm','rw-gc'):'')+th('c','Giá','r')+th('ch1','% ngày','r rw-c1')
    +(vn?th('mc','Vốn hóa<small>nghìn tỷ</small>','r rw-mc','số CP lưu hành × giá đóng cửa, nghìn tỷ đồng')+th('sh','Số CP<small>triệu</small>','r rw-sh','triệu cổ phiếu lưu hành'):'')
    +(mcu?th('mcu','Vốn hóa<small>tỷ USD</small>','r rw-mcu','vốn hóa USD lúc tải danh sách (Yahoo Finance)'):'')
    +th('rd','RSI D','rw-rc')+th('rw','RSI W','rw-rc')
    +(more?th('ch5','% 5 phiên','r rw-x')+th('rdp','Phiên trước','r rw-x')+th('since','D &lt; 35 từ','rw-x')+th('wn','Tuần &lt; 35','r rw-x')+th('','Nến đang chạy','rw-x'):'')+'</tr></thead><tbody>';
  if(!a.length)h+='<tr class="rw-empty"><td colspan="'+ncol+'">'+(S.only==='alert'?'Không mã nào dưới ngưỡng trong nhóm này (nến đã đóng '+dmy3(ld)+'). Bấm “Cả danh sách” để xem RSI mọi mã.':'Chưa có dữ liệu.')+'</td></tr>';
  const SEC={2:'RSI D &lt; '+R.th.d2+' hoặc RSI W &lt; '+R.th.w,1:'RSI D &lt; '+R.th.d1,0:'chưa chạm ngưỡng'};
  let lvPrev=null;
  a.forEach(r=>{const L=LV[r.lv];
    if(S.sort==='lv'&&r.lv!==lvPrev){lvPrev=r.lv;const nn=a.filter(x=>x.lv===r.lv).length;
      h+='<tr class="rw-sec '+L[1]+'"><td colspan="'+ncol+'"><b>'+L[0]+'</b><span>'+nn+' mã · '+SEC[r.lv]+'</span></td></tr>';}
    const live=(r.rdl!=null?'D '+rv(r.rdl):'')+(r.rwl!=null?(r.rdl!=null?' · ':'')+'W '+rv(r.rwl):'');
    h+='<tr class="'+L[1]+'" tabindex="0" data-s="'+esc(r.s)+'" title="'+esc(L[0]+(r.why.length?' · '+r.why.join(', '):''))+'">'
      +'<td class="rw-n"><i class="rw-dot '+L[1]+'" aria-hidden="true"></i><b>'+esc(sym(r))+'</b><small>'+esc(r.n||'')+'</small></td>'
      +(gcol?'<td class="rw-gc">'+r.g.map(g=>GS[g]||g).join(' · ')+'</td>':'')
      +'<td class="r rw-px">'+nf(r.c,r.c>=1000?0:r.c>=1?2:5)+'</td><td class="r rw-c1 '+cls(r.ch1)+'">'+pct(r.ch1)+'</td>'
      +(vn?'<td class="r rw-mc">'+fmc(r.mc)+'</td><td class="r rw-sh">'+fsh(r.sh)+'</td>':'')+(mcu?'<td class="r rw-mcu">'+fmu(r.mcu)+'</td>':'')
      +'<td class="rw-rc"><b class="'+rc(r.rd)+'">'+rv(r.rd)+'</b>'+gauge(r.rd)+'</td>'
      +'<td class="rw-rc"><b class="'+rc(r.rw)+'">'+rv(r.rw)+'</b>'+gauge(r.rw)+'</td>'
      +(more?'<td class="r rw-x '+cls(r.ch5)+'">'+pct(r.ch5)+'</td><td class="r rw-x">'+rv(r.rdp)+'</td><td class="rw-x">'+(r.since?dm(r.since):'–')+'</td><td class="r rw-x">'+(r.wn||'–')+'</td><td class="rw-x">'+(live||'–')+'</td>':'')
      +'</tr>';});
  h+='</tbody></table></div>';
  h+='<div class="rw-foot"><details><summary>Cách chọn mã và cách tính</summary><ul>'+gr.map(g=>'<li><b>'+esc(g.name)+'</b> ('+g.n+' mã): '+esc(g.rule)+'</li>').join('')
    +'</ul><p>'+esc(R.note)+'</p>'+(R.mc_note?'<p>'+esc(R.mc_note)+'</p>':'')+(R.missing.length?'<p>Không có dữ liệu nến đủ dài cho: '+esc(R.missing.join(', '))+'.</p>':'')+'</details>'
    +'<p class="rw-disc">Lọc tự động theo quy tắc xấp xỉ, chưa backtest; không phải khuyến nghị đầu tư.</p></div>';
  el.innerHTML=h;
  el.querySelectorAll('#rw-mk button').forEach(b=>b.onclick=()=>{S.mk=b.dataset.k;S.g='all';save();draw();});
  el.querySelectorAll('#rw-g button').forEach(b=>b.onclick=()=>{S.g=b.dataset.k;save();draw();});
  el.querySelectorAll('#rw-only button').forEach(b=>b.onclick=()=>{S.only=b.dataset.k;save();draw();});
  const bm=$r('rw-more');if(bm)bm.onclick=()=>{S.more=S.more?0:1;save();draw();};
  const bl=$r('rw-lv');if(bl)bl.onclick=()=>{S.sort='lv';S.dir=1;draw();};
  el.querySelectorAll('th[data-s]').forEach(t=>t.onclick=()=>{const k=t.dataset.s;if(S.sort===k)S.dir=-S.dir;else{S.sort=k;S.dir=k==='rd'||k==='rw'||k==='rdp'||k==='ch1'||k==='ch5'||k==='since'?1:-1;if(k==='lv'||k==='s')S.dir=1;}draw();});
  const go=s=>{location.hash='#/thi-truong/'+encodeURIComponent(s);};
  el.querySelectorAll('tbody tr[data-s]').forEach(tr=>{tr.onclick=()=>go(tr.dataset.s);tr.onkeydown=e=>{if(e.key==='Enter')go(tr.dataset.s);};});
  const gc=$r('rw-gchips');if(gc)gc.innerHTML=MKS.map(m=>{const g=R.groups.filter(x=>x.m===m[0]);return '<span><b>'+m[1]+'</b> '+((R.tot||{})[m[0]]||g.reduce((s,x)=>s+x.n,0))+' mã · '+g.length+' nhóm</span>';}).join('');
  const st=$r('rw-stats');if(st){st.innerHTML=MKS.map(m=>[m[1],cnt(m[0])]).map(([t,x])=>'<div class="v3-stat"><span>'+t+'</span><b class="num"><em class="l2">'+x[0]+'</em> · <em class="l1">'+x[1]+'</em></b></div>').join('');}
}
function chips(m){const a=R.rows.filter(r=>r.m===m&&r.lv>0);if(!a.length)return '<span class="rw-none">không mã nào dưới ngưỡng</span>';
  const max=14;return a.slice(0,max).map(r=>'<a class="rw-chip '+LV[r.lv][1]+'" href="#/thi-truong/'+encodeURIComponent(r.s)+'" title="'+esc(LV[r.lv][0]+' · '+r.why.join(', ')+' · RSI D '+rv(r.rd)+' · RSI W '+rv(r.rw))+'"><b>'+esc(sym(r))+'</b>'+rv(r.rd)+(r.why.includes('W<35')?'<small>W '+rv(r.rw)+'</small>':'')+'</a>').join('')+(a.length>max?'<a class="rw-chip more" href="#/canh-bao">+'+(a.length-max)+'</a>':'');}
function ov(){const el=$r('rw-ovb');if(!el)return;const box=$r('rw-ov');if(box)box.hidden=false;
  el.innerHTML=MKS.map(([m,t])=>{const c=cnt(m);return '<div class="rw-ovr"><div class="rw-ovh"><b>'+t+'</b><span><em class="l2">'+c[0]+'</em> đặc biệt · <em class="l1">'+c[1]+'</em> theo dõi · '+c[2]+' mã · nến '+dmy3(lastDay(m))+'</span></div><div class="rw-chips">'+chips(m)+'</div></div>';}).join('');}
function badge(){const b=$r('nav-rsi');if(!b)return;const n2=R.rows.filter(r=>r.lv===2).length,n1=R.rows.filter(r=>r.lv===1).length;b.textContent=n2+n1||'';b.hidden=!(n2+n1);b.className=n2?'l2':'';b.title=n2+' đặc biệt chú ý · '+n1+' theo dõi';}
window.RWV=R?{init:draw,ov,badge,rows:()=>R.rows}:{init(){const el=$r('rw');if(el)el.innerHTML='<p class="rw-none" style="padding:16px">Bản dựng này chưa có dữ liệu Cảnh báo RSI.</p>';},ov(){},badge(){},rows:()=>[]};
try{window.RWV.badge();window.RWV.ov();}catch(e){}
})();
