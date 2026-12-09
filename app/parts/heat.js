/* ============================================================
   Bản đồ thị trường (bản 4.4 Việt Nam; bản 4.6 thêm Mỹ và vốn hóa, 05/11/2026)
   - Treemap vuông hóa 2 cấp (ngành → mã) cho ~1.350 cổ phiếu HOSE/HNX/UPCoM (D.heat, tính sẵn khi dựng trang).
   - Màu: % thay đổi theo kỳ (1N/1T/1Th/3Th/YTD/1N), RSI, cách MA50/MA200, cách đỉnh 52 tuần, KL so TB20.
     Kỳ 1 ngày theo quy ước bảng điện: trần tím, sàn xanh lam, không giao dịch xám kẻ sọc.
   - Cỡ ô: GTGD TB 20 phiên / GTGD phiên / căn GTGD / bằng nhau (chưa có vốn hóa: thiếu số cổ phiếu lưu hành).
   - Bấm đầu ngành để phóng to; bấm ô để xem thẻ chi tiết (mở biểu đồ, thêm vào ★ Của tôi). Dạng "Bảng ngành" để so ngành.
   ============================================================ */
(function(){
/* bản 4.6: hai bản đồ riêng — Việt Nam (D.heat) và Mỹ (D.heat_us) — mỗi thị trường dùng ngành, sàn, đơn vị, ngưỡng thanh khoản của mình */
const HS={};if(D.heat)HS.vn=D.heat;if(D.heat_us)HS.us=D.heat_us;
if(!HS.vn&&!HS.us){window.HMV={init(){const m=document.getElementById('hmv-map');if(m)m.innerHTML='<p class="hmv-empty">Bản dựng này chưa có dữ liệu bản đồ (cần collect.py --vn-all).</p>';},route(){},redraw(){},rows:[]};return;}
const MKC={vn:{name:'Việt Nam',eb:'Bản đồ thị trường · cổ phiếu Việt Nam',h:'Dòng tiền <em>theo ngành</em>',
    lead:'Mọi cổ phiếu HOSE, HNX, UPCoM gom theo ngành; ô càng lớn giao dịch càng nhiều (hoặc vốn hóa càng lớn). Bấm đầu ngành để phóng to, bấm ô để xem chi tiết, tài chính và mở biểu đồ.',
    unit:'tỷ',liq:[1,10],liqL:['≥ 1 tỷ/phiên','≥ 10 tỷ/phiên'],mv:[5,'5 tỷ'],px:c=>nf(c*1000,0),
    exf:[['all','Tất cả sàn'],['HOSE','HOSE'],['HNX','HNX'],['UPCOM','UPCoM']]},
  us:{name:'Mỹ',eb:'Bản đồ thị trường · cổ phiếu Mỹ',h:'Phố Wall <em>theo ngành</em>',
    lead:'Cổ phiếu Mỹ trong dữ liệu của trang gom theo ngành Morningstar; ô theo vốn hóa (mặc định) hoặc giá trị giao dịch. Bấm ô để xem chi tiết, tài chính và mở biểu đồ.',
    unit:'tr USD',liq:[10,100],liqL:['≥ 10 triệu USD/phiên','≥ 100 triệu USD/phiên'],mv:[50,'50 triệu USD'],px:c=>'$'+nf(c,2),
    exf:[['all','Tất cả sàn'],['NASDAQ','NASDAQ'],['NYSE','NYSE'],['AMEX','AMEX']]}};
const RB={};for(const mk in HS){const h=HS[mk],c={};h.cols.forEach((k,i)=>c[k]=i);RB[mk]=h.rows.map(r=>{const o={mk};for(const k in c)o[k]=r[c[k]];o.secn=h.sectors[o.sec];o.exn=h.ex[o.ex]||'';return o;});}
let H,ROWS,BY,MC;
/* cổ phiếu ngoài danh sách theo dõi (cờ x) không lẫn vào tab VN của Thị trường; vẫn tìm được và mở biểu đồ */
{const _bl=buildLists;buildLists=function(){_bl();if(LIST.vn)LIST.vn=LIST.vn.filter(s=>!(U[s]&&U[s].x));};}
const PER=[['d1','1 ngày',3],['w1','1 tuần',7],['m1','1 tháng',15],['m3','3 tháng',25],['ytd','Từ đầu năm',40],['y1','1 năm',50]];
const COL=[['chg','% thay đổi'],['rsi','RSI 14'],['ma50','Cách MA50'],['ma200','Cách MA200'],['hi52','Cách đỉnh 52 tuần'],['vr','KL so với TB 20 phiên']];
const SIZE=[['mc','Vốn hóa'],['v20','GTGD TB 20 phiên'],['val','GTGD phiên gần nhất'],['sqrt','Căn GTGD (dễ đọc)'],['eq','Bằng nhau']];
const fltList=()=>[['liq1','Thanh khoản '+MC.liqL[0]],['liq10','Thanh khoản '+MC.liqL[1]],['all','Tất cả cổ phiếu'],st.mk==='vn'?['vn30','Rổ VN30']:null,['mine','★ Danh sách của tôi'],
  ['sig','Có tín hiệu mẫu hình'],['hi52','Vượt đỉnh 52 tuần'],['vol','KL đột biến (≥ 2× TB20)'],['up','Xu hướng tăng (giá > MA50 > MA200)']].filter(Boolean);
const FLAG=[[1,'Vượt đỉnh 52 tuần'],[2,'KL đột biến'],[4,'Xu hướng tăng'],[8,'Có tín hiệu mẫu hình'],[16,'VN30']];
const SS=['watchlist FireAnt của bạn','gán tay (mã lớn)','suy từ tên công ty','chưa xếp được','phân loại Morningstar trên Yahoo Finance'];
/* bản 4.23 (12/11/2026): mặc định chỉ 8 nhóm ngành chính của CK VN; Xây dựng + Vật liệu xây dựng gộp thành "Đầu tư công" */
const MAINSEC={'Ngân hàng':'Ngân hàng','Chứng khoán':'Chứng khoán','Bất động sản':'Bất động sản','Thép':'Thép','Dầu khí':'Dầu khí','Bán lẻ & thương mại':'Bán lẻ',
  'Xây dựng':'Đầu tư công','Vật liệu xây dựng':'Đầu tư công','Hóa chất & phân bón':'Phân bón, hóa chất'};
const secOf=o=>st.sec==='main'&&st.mk==='vn'?(MAINSEC[o.secn]||null):o.secn;
const st=Object.assign({mk:'vn',per:'d1',col:'chg',sizes:{vn:'v20',us:'mc'},flt:'liq1',ex:'all',view:'map',zoom:null,q:'',sec:'main'},store.get('hm',{}));st.zoom=null;st.q='';
if(!st.sizes)st.sizes={vn:st.size||'v20',us:'mc'};
const save=()=>store.set('hm',{mk:st.mk,per:st.per,col:st.col,sizes:st.sizes,flt:st.flt,ex:st.ex,view:st.view,sec:st.sec});
function setMk(mk){st.mk=HS[mk]?mk:(HS.vn?'vn':'us');H=HS[st.mk];MC=MKC[st.mk];ROWS=RB[st.mk];BY={};ROWS.forEach(o=>BY[o.s]=o);
  st.size=st.sizes[st.mk]||'v20';if(st.flt==='vn30'&&st.mk!=='vn')st.flt='liq1';if(!MC.exf.some(x=>x[0]===st.ex))st.ex='all';}
setMk(st.mk);
const $h=id=>document.getElementById(id);
const nfx=(v,d)=>v==null||isNaN(v)?'–':nf(v,d);
const sgn=(v,d=2)=>v==null||isNaN(v)?'–':(v>0?'+':v<0?'−':'')+nf(Math.abs(v),d)+'%';
const vnd=c=>MC.px(c);
const ty=v=>v==null?'–':v>=100?nf(v,0):v>=10?nf(v,1):nf(v,2);
/* số tiền theo đơn vị thị trường: VN tỷ đồng; Mỹ triệu USD, từ 1.000 triệu đổi sang tỷ USD */
const mny=v=>v==null||isNaN(v)?'–':st.mk==='us'?(Math.abs(v)>=1000?nf(v/1000,Math.abs(v)>=1e5?0:1)+' tỷ USD':ty(v)+' triệu USD'):ty(v)+' tỷ';
const dmy=s=>s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';
let inited=false,lastW=0,cardSym=null,pinned=false,lay=[];

/* ---------- màu: nội suy liên tục giữa 7 nấc --h-3…--h3 của hệ thiết kế ---------- */
let PAL=null;
function hex2(c){c=c.trim();if(c.startsWith('rgb')){const m=c.match(/[\d.]+/g).map(Number);return m.slice(0,3);}
  if(c[0]==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16));}return [52,52,59];}
function readPal(){const cs=getComputedStyle(document.documentElement),g=k=>hex2(cs.getPropertyValue(k)||'#34343b');
  const dark=document.documentElement.dataset.theme!=='light';
  PAL={stops:['--h-3','--h-2','--h-1','--h0','--h1','--h2','--h3'].map(g),acc:g('--accent'),ceil:dark?[150,92,214]:[138,79,196],floor:dark?[56,151,196]:[38,134,176],na:g('--surface-3'),dark};}
const mix=(a,b,t)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t));
function divColor(t){t=Math.max(-1,Math.min(1,t));const x=(t+1)*3,i=Math.min(5,Math.floor(x));return mix(PAL.stops[i],PAL.stops[i+1],x-i);}
function seqColor(t){t=Math.max(0,Math.min(1,t));return mix(PAL.stops[3],PAL.acc,t);}
const rgb=c=>'rgb('+c.join(',')+')';
const ink=c=>(0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255>0.58?'#121316':'#ffffff';

/* giá trị tô màu của một mã theo lựa chọn hiện tại: {t ∈ [-1,1] hoặc [0,1], kind:'div'|'seq'|'na'|'ceil'|'floor', txt} */
function metric(o){const per=PER.find(p=>p[0]===st.per);
  switch(st.col){
    case 'chg':{const v=o[st.per];if(st.per==='d1'){if(o.stale>0||v==null)return {kind:'na',txt:st.mk==='us'?'thiếu nến':'không GD'};if(o.lim===1)return {kind:'ceil',t:1,txt:sgn(v)};if(o.lim===-1)return {kind:'floor',t:-1,txt:sgn(v)};}
      return v==null?{kind:'na',txt:'–'}:{kind:'div',t:v/per[2],txt:sgn(v)};}
    case 'rsi':return o.rsi==null?{kind:'na',txt:'–'}:{kind:'div',t:(o.rsi-50)/20,txt:'RSI '+nf(o.rsi,0)};
    case 'ma50':return o.ma50==null?{kind:'na',txt:'–'}:{kind:'div',t:o.ma50/10,txt:sgn(o.ma50,1)};
    case 'ma200':return o.ma200==null?{kind:'na',txt:'–'}:{kind:'div',t:o.ma200/20,txt:sgn(o.ma200,1)};
    case 'hi52':return o.hi52==null?{kind:'na',txt:'–'}:{kind:'div',t:(o.hi52+20)/20,txt:sgn(o.hi52,1)};
    case 'vr':return o.vr==null?{kind:'na',txt:'không GD'}:{kind:'seq',t:Math.log2(Math.max(o.vr,.25))/2,txt:nf(o.vr,o.vr>=10?0:1)+'×'};}
  return {kind:'na',txt:''};}
function paint(m){if(m.kind==='na')return PAL.na;if(m.kind==='ceil')return PAL.ceil;if(m.kind==='floor')return PAL.floor;return m.kind==='seq'?seqColor(m.t):divColor(m.t);}
function sizeOf(o){if(st.size==='mc')return Math.max(o.mc||0,0)+0.0005;const v=st.size==='val'?o.val:o.v20;if(st.size==='eq')return 1;if(st.size==='sqrt')return Math.sqrt(Math.max(o.v20||0,0))+0.02;return Math.max(v||0,0)+0.0005;}

/* ---------- lọc ---------- */
function mineSet(){try{return new Set(wsCur().syms);}catch(e){return new Set();}}
function pick(){const mine=st.flt==='mine'?mineSet():null;
  return ROWS.filter(o=>{if(st.ex!=='all'&&o.exn!==st.ex)return false;if(!secOf(o))return false;if(st.size==='mc'&&!(o.mc>0))return false;
    switch(st.flt){case 'liq1':return o.v20>=MC.liq[0];case 'liq10':return o.v20>=MC.liq[1];case 'vn30':return o.f&16;case 'mine':return mine.has(o.s);
      case 'sig':return o.f&8;case 'hi52':return o.f&1;case 'vol':return o.f&2;case 'up':return o.f&4;}return true;});}

/* ---------- treemap vuông hóa (Bruls, Huizing, van Wijk 2000), tổng chạy O(n) mỗi hàng ---------- */
function squarify(items,x,y,w,h){const out=[];const tot=items.reduce((a,b)=>a+b.v,0);if(!tot||w<=0||h<=0)return out;const sc=w*h/tot;let i=0;const n=items.length;
  while(i<n){const sh=Math.min(w,h);let j=i,sum=0,mx=0,mn=Infinity,best=Infinity;
    while(j<n){const a=items[j].v*sc,s2=sum+a,mx2=Math.max(mx,a),mn2=Math.min(mn,a),wr=Math.max(sh*sh*mx2/(s2*s2),s2*s2/(sh*sh*mn2));if(wr>best)break;best=wr;sum=s2;mx=mx2;mn=mn2;j++;}
    if(j===i){j=i+1;sum=items[i].v*sc;}
    if(w>=h){const cw=sum/h;let yy=y;for(let k=i;k<j;k++){const hh=items[k].v*sc/cw;out.push({o:items[k],x,y:yy,w:cw,h:hh});yy+=hh;}x+=cw;w-=cw;}
    else{const rh=sum/w;let xx=x;for(let k=i;k<j;k++){const ww=items[k].v*sc/rh;out.push({o:items[k],x:xx,y,w:ww,h:rh});xx+=ww;}y+=rh;h-=rh;}
    i=j;}
  return out;}

/* ---------- tổng hợp ngành ---------- */
function wavg(list,k){let s=0,w=0;list.forEach(o=>{const v=o[k];if(v==null)return;const ww=Math.max(o.v20||0,0.01);s+=v*ww;w+=ww;});return w?s/w:null;}
function groups(list){const g={};list.forEach(o=>{const k=secOf(o);(g[k]=g[k]||[]).push(o);});
  return Object.entries(g).map(([name,items])=>{const tr=items.filter(o=>o.stale===0&&o.d1!=null);
    return {name,items,v:items.reduce((a,o)=>a+sizeOf(o),0),up:tr.filter(o=>o.d1>0).length,dn:tr.filter(o=>o.d1<0).length,fl:tr.filter(o=>o.d1===0).length,
      ceil:tr.filter(o=>o.lim===1).length,floor:tr.filter(o=>o.lim===-1).length,na:items.length-tr.length,val:items.reduce((a,o)=>a+(o.val||0),0),
      v20:items.reduce((a,o)=>a+(o.v20||0),0),mc:items.reduce((a,o)=>a+(o.mc||0),0),chg:{d1:wavg(tr,'d1'),w1:wavg(items,'w1'),m1:wavg(items,'m1'),m3:wavg(items,'m3'),ytd:wavg(items,'ytd'),y1:wavg(items,'y1')},
      a50:items.filter(o=>o.ma50!=null).length?items.filter(o=>o.ma50>0).length/items.filter(o=>o.ma50!=null).length*100:null,
      a200:items.filter(o=>o.ma200!=null).length?items.filter(o=>o.ma200>0).length/items.filter(o=>o.ma200!=null).length*100:null,
      vr:(()=>{const t=items.filter(o=>o.vr!=null);return t.length?t.reduce((a,o)=>a+o.vr*o.v20,0)/Math.max(t.reduce((a,o)=>a+o.v20,0),1e-9):null;})()};});}

/* ---------- khung trang ---------- */
const seg=(id,arr,cur,lab)=>'<div class="seg hmv-seg" id="'+id+'" role="group" aria-label="'+lab+'">'+arr.map(([k,t])=>'<button type="button" data-k="'+k+'" aria-pressed="'+(cur===k)+'">'+t+'</button>').join('')+'</div>';
const sel=(id,arr,cur,lab)=>'<label class="hmv-sel"><span>'+lab+'</span><select class="inp" id="'+id+'" aria-label="'+lab+'">'+arr.map(([k,t])=>'<option value="'+k+'"'+(cur===k?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
function barHtml(){const mks=Object.keys(HS);
  return (mks.length>1?seg('hmv-mk',mks.map(k=>[k,MKC[k].name]),st.mk,'Thị trường'):'')+seg('hmv-view',[['map','Bản đồ'],['tbl','Bảng ngành']].concat(window.FTV?[['fin','Tài chính 300']]:[],window.IVV?[['ins','Nhận định']]:[],window.FLV?[['flow','Dòng tiền']]:[]),st.view,'Cách xem')+(st.mk==='vn'?seg('hmv-sec',[['main','8 ngành chính'],['all','Mọi ngành']],st.sec,'Ngành'):'')+seg('hmv-per',PER.map(p=>[p[0],p[1]]),st.per,'Kỳ so sánh')+
      sel('hmv-col',COL,st.col,'Màu')+sel('hmv-size',SIZE,st.size,'Cỡ ô')+sel('hmv-flt',fltList(),st.flt,'Lọc')+seg('hmv-ex',MC.exf,st.ex,'Sàn')+
      '<label class="hmv-q"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input class="inp" id="hmv-q" placeholder="Tìm mã trên bản đồ" autocomplete="off" spellcheck="false" aria-label="Tìm mã trên bản đồ"></label>';}
function setHead(){const v=$h('v-ban-do');if(!v)return;const eb=v.querySelector('.v3-hd .eb'),h1=v.querySelector('.v3-hd h1'),p=v.querySelector('.v3-hd p');if(eb)eb.textContent=MC.eb;if(h1)h1.innerHTML=MC.h;if(p)p.textContent=MC.lead;}
function switchMk(k){if(k===st.mk)return;setMk(k);st.zoom=null;st.q='';save();hideCard(true);$h('hmv-bar').innerHTML=barHtml();setHead();draw();}
function frame(){const box=$h('hmv');if(!box)return;
  box.innerHTML='<div class="hmv-bar" id="hmv-bar">'+barHtml()+'</div>'+
    '<div class="hmv-sum" id="hmv-sum"></div><div class="hmv-crumb" id="hmv-crumb" hidden></div>'+
    '<div class="hmv-body" id="hmv-body"><div class="hmv-map" id="hmv-map"></div><div class="hmv-side" id="hmv-side"></div></div><div class="hmv-tbl" id="hmv-tbl" hidden></div><div class="hmv-fin" id="hmv-fin" hidden></div><div class="hmv-ins" id="hmv-ins" hidden></div><div class="hmv-flow" id="hmv-flow" hidden></div>'+
    '<div class="hmv-foot"><div class="hmv-leg" id="hmv-leg"></div><div class="hmv-src" id="hmv-src"></div></div>';
  box.addEventListener('click',onClick);box.addEventListener('change',onChange);setHead();
  box.addEventListener('input',e=>{if(e.target.id!=='hmv-q')return;st.q=e.target.value.trim().toUpperCase();mark();});
  box.addEventListener('keydown',e=>{if(e.target.id==='hmv-q'&&e.key==='Enter'){const o=BY[st.q]||ROWS.find(x=>x.s.startsWith(st.q));if(o){if(st.view!=='map')setView('map');const L=lay.find(l=>l.o===o);showCard(o,L?cellRect(L):null,true);}}});
  const map=$h('hmv-map');map.addEventListener('mousemove',onMove);map.addEventListener('mouseleave',()=>{if(!pinned)hideCard();});
  document.addEventListener('keydown',e=>{if($h('v-ban-do').hidden)return;if(e.key==='Escape'){if(pinned){e.preventDefault();hideCard(true);return;}if(st.zoom){e.preventDefault();zoom(null);}}});
  document.addEventListener('click',e=>{if(pinned&&!e.target.closest('#hmv-card,.hmv-t,[data-hs],#hmv-q'))hideCard(true);});
  new MutationObserver(()=>{if(inited&&!$h('v-ban-do').hidden){readPal();draw();}}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(!$h('v-ban-do').hidden&&$h('hmv-map').clientWidth!==lastW)draw();},150);});}
function setView(v){st.view=v;save();$h('hmv-view').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===v)));draw();}
function onChange(e){const t=e.target;if(t.id==='hmv-col'){st.col=t.value;}else if(t.id==='hmv-size'){st.size=t.value;st.sizes[st.mk]=t.value;}else if(t.id==='hmv-flt'){st.flt=t.value;}else return;save();hideCard(true);draw();}
function onClick(e){const b=e.target.closest('.hmv-seg button');
  if(b){const g=b.parentElement.id,k=b.dataset.k;if(g==='hmv-mk'){switchMk(k);return;}if(g==='hmv-view'){setView(k);return;}if(g==='hmv-per'){st.per=k;if(st.col!=='chg')st.col='chg';}if(g==='hmv-ex')st.ex=k;if(g==='hmv-sec'){st.sec=k;st.zoom=null;}
    b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save();hideCard(true);draw();return;}
  const hd=e.target.closest('.hmv-gh');if(hd){zoom(st.zoom?null:hd.dataset.g);return;}
  const back=e.target.closest('[data-hm-back]');if(back){zoom(null);return;}
  const tr=e.target.closest('tr[data-g]');if(tr){st.view='map';save();$h('hmv-view').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.k==='map')));zoom(tr.dataset.g);return;}
  const sy=e.target.closest('[data-hs]');if(sy){const o=BY[sy.dataset.hs];if(o){if(st.view!=='map')setView('map');const L=lay.find(l=>l.o===o);showCard(o,L?cellRect(L):sy.getBoundingClientRect(),true);}return;}
  const t=e.target.closest('.hmv-t');if(t){const L=lay[+t.dataset.i];if(L)showCard(L.o,t.getBoundingClientRect(),true);}}
function zoom(g){st.zoom=g;hideCard(true);draw();const m=$h('hmv-map');if(m&&m.getBoundingClientRect().top<60)m.scrollIntoView({block:'start',behavior:'smooth'});}

/* ---------- vẽ ---------- */
function draw(){if(!PAL)readPal();const list=pick();
  $h('hmv-per').classList.toggle('dim',st.col!=='chg');
  summary(list);legend();source(list);
  if((st.view==='fin'&&!window.FTV)||(st.view==='ins'&&!window.IVV)||(st.view==='flow'&&!window.FLV))st.view='map';
  const v=st.view,isMap=v==='map';$h('hmv-body').hidden=!isMap;$h('hmv-tbl').hidden=v!=='tbl';$h('hmv-fin').hidden=v!=='fin';$h('hmv-ins').hidden=v!=='ins';$h('hmv-flow').hidden=v!=='flow';$h('hmv-crumb').hidden=!(isMap&&st.zoom);
  const txt=v==='ins'||v==='flow';$h('hmv-bar').classList.toggle('ft-mode',v==='fin'||txt);$h('hmv-bar').classList.toggle('iv-mode',txt);$h('hmv-leg').hidden=v==='fin'||txt;$h('hmv-sum').hidden=txt;
  /* bản 4.7: "Tài chính 300" — 300 mã vốn hóa lớn nhất (cả thị trường), lọc sàn theo nút Sàn; bảng vẽ trong fin.js (FTV) */
  if(isMap){const wide=$h('hmv-body').clientWidth>=1000||innerWidth>=1100;$h('hmv-body').classList.toggle('split',wide);$h('hmv-side').hidden=!wide;drawMap(list);if(wide)drawSide(list);}else if(v==='tbl')drawTable(list);else if(v==='fin')FTV.draw($h('hmv-fin'),st.mk,ROWS,st.ex,mny);else if(v==='flow')FLV.draw($h('hmv-flow'),st.mk,ROWS);else IVV.draw($h('hmv-ins'),st.mk,ROWS,mny);}
function summary(list){const tr=list.filter(o=>o.stale===0&&o.d1!=null),up=tr.filter(o=>o.d1>0).length,dn=tr.filter(o=>o.d1<0).length,fl=tr.length-up-dn,na=list.length-tr.length,
    ce=tr.filter(o=>o.lim===1).length,fo=tr.filter(o=>o.lim===-1).length,val=list.reduce((a,o)=>a+(o.val||0),0),n=Math.max(list.length,1);
  $h('hmv-sum').innerHTML='<div class="hmv-k"><span>Phiên</span><b class="num">'+dmy(H.day)+(H.live?' <i class="hmv-live">đang giao dịch</i>':'')+'</b></div>'+
    '<div class="hmv-k"><span>Trên bản đồ</span><b class="num">'+nf(list.length,0)+' mã</b></div>'+
    '<div class="hmv-k up"><span>Tăng</span><b class="num">'+up+(ce?' <small>· '+ce+' trần</small>':'')+'</b></div>'+
    '<div class="hmv-k down"><span>Giảm</span><b class="num">'+dn+(fo?' <small>· '+fo+' sàn</small>':'')+'</b></div>'+
    '<div class="hmv-k"><span>Đứng giá</span><b class="num">'+fl+'</b></div>'+(na?'<div class="hmv-k"><span>'+(st.mk==='us'?'Thiếu nến phiên này':'Không giao dịch')+'</span><b class="num">'+na+'</b></div>':'')+
    '<div class="hmv-k"><span>GTGD phiên</span><b class="num">'+mny(val)+'</b></div>'+
    (list.some(o=>o.mc)?'<div class="hmv-k"><span>Vốn hóa</span><b class="num">'+mny(list.reduce((a,o)=>a+(o.mc||0),0))+'</b></div>':'')+
    '<div class="hmv-br" aria-hidden="true"><i class="ce" style="width:'+(ce/n*100)+'%"></i><i class="up" style="width:'+((up-ce)/n*100)+'%"></i><i class="fl" style="width:'+(fl/n*100)+'%"></i><i class="na" style="width:'+(na/n*100)+'%"></i><i class="dn" style="width:'+((dn-fo)/n*100)+'%"></i><i class="fo" style="width:'+(fo/n*100)+'%"></i></div>';
  const s=$h('hm-stats');if(s)s.innerHTML='<span class="up">▲ '+up+'</span> <span class="down">▼ '+dn+'</span> <span class="muted">■ '+fl+'</span>';}
function legend(){let html='';
  if(st.col==='vr'){html='<span class="hmv-scale"><span class="hmv-gr" style="background:linear-gradient(90deg,'+rgb(seqColor(0))+','+rgb(seqColor(.5))+','+rgb(seqColor(1))+')"></span><span class="hmv-lt num"><span>≤ 1×</span><span>2×</span><span>≥ 4×</span></span></span>';}
  else{const lab={chg:()=>{const p=PER.find(x=>x[0]===st.per)[2];return ['−'+p+'%','0','+'+p+'%'];},rsi:()=>['30','50','70'],ma50:()=>['−10%','0','+10%'],ma200:()=>['−20%','0','+20%'],hi52:()=>['≤ −40%','−20%','tại đỉnh']}[st.col]();
    html='<span class="hmv-scale"><span class="hmv-gr" style="background:linear-gradient(90deg,'+[-1,-.66,-.33,0,.33,.66,1].map(t=>rgb(divColor(t))).join(',')+')"></span><span class="hmv-lt num">'+lab.map(x=>'<span>'+x+'</span>').join('')+'</span></span>';}
  if(st.col==='chg'&&st.per==='d1')html+=(st.mk==='vn'?'<span class="hmv-sw"><i style="background:'+rgb(PAL.ceil)+'"></i>Trần</span><span class="hmv-sw"><i style="background:'+rgb(PAL.floor)+'"></i>Sàn</span>':'')+'<span class="hmv-sw"><i class="na"></i>'+(st.mk==='us'?'Thiếu nến phiên này (nguồn chưa trả)':'Không giao dịch')+'</span>';
  html+='<span class="hmv-sz">Cỡ ô: '+SIZE.find(x=>x[0]===st.size)[1].toLowerCase()+'</span>';
  if(st.size==='mc'){const miss=ROWS.filter(o=>!(o.mc>0)).length;if(miss)html+='<span class="hmv-tiny">Cỡ ô theo vốn hóa: '+miss+' mã chưa có số cổ phiếu lưu hành'+(st.mk==='vn'?' (mã CafeF không có hoặc chưa tới lượt cập nhật)':'')+' nên không hiện — chọn Cỡ ô GTGD để xem đủ.</span>';}
  $h('hmv-leg').innerHTML=html;}
function source(list){const vn=st.mk==='vn',mcs=(H.mc_src||[]).join('; ');
  // bản 4.35: ghi chú nguồn dài -> 1 dòng chính + khối "Cách tính & nguồn" gập lại
  $h('hmv-src').innerHTML='<span>Phiên <b>'+dmy(H.day)+'</b>'+(H.live?' · <b class="down">chưa đóng cửa</b>, giá còn thay đổi':'')+' · lấy '+esc(H.fetched_vn)+' (giờ VN)</span>'
    +'<details class="tx-more"><summary>Cách tính &amp; nguồn</summary><dl class="tx-def"><dt>Nguồn giá</dt><dd>'+esc(H.src)+'</dd>'
    +'<dt>GTGD</dt><dd>giá đóng cửa × khối lượng (xấp xỉ, '+(vn?'tỷ đồng':'triệu USD')+')</dd>'
    +'<dt>Vốn hóa</dt><dd>số cổ phiếu lưu hành × giá đóng gần nhất ('+(vn?'tỷ đồng':'triệu USD')+'); có cho '+(H.n_mc||0)+'/'+ROWS.length+' mã · nguồn: '+esc(mcs||'chưa có')+' — <b>CHƯA KIỂM CHỨNG</b> với số đăng ký tại sở</dd>'
    +(vn?'<dt>Trần / sàn</dt><dd>ước tính từ giá đóng phiên trước theo biên độ từng sàn — có thể sai khi có sự kiện quyền (<b>CHƯA KIỂM CHỨNG</b>)</dd>':'')
    +'<dt>Ngành</dt><dd>'+esc(H.sec_note)+'</dd><dt>Danh sách mã</dt><dd>'+esc(H.uni_note||'DNSE')+'</dd></dl></details>'
    +'<span class="hmv-dis">Lọc tự động, không phải khuyến nghị đầu tư.</span>';}

function drawMap(list){const box=$h('hmv-map');const W=box.clientWidth;lastW=W;if(!W)return;const narrow=W<700;
  let gl=groups(list).sort((a,b)=>b.v-a.v);let crumb='';
  if(st.zoom){const g=gl.find(x=>x.name===st.zoom);if(!g){st.zoom=null;}else{gl=[g];crumb='<button type="button" class="hmv-back" data-hm-back>← Toàn thị trường</button><b>'+esc(g.name)+'</b><span class="num">'+g.items.length+' mã · ▲ '+g.up+' ▼ '+g.dn+' · GTGD '+mny(g.val)+(g.mc?' · vốn hóa '+mny(g.mc):'')+' · 1 ngày '+sgn(g.chg.d1)+'</span><span class="hmv-hint">Esc để quay lại</span>';}}
  $h('hmv-crumb').innerHTML=crumb;$h('hmv-crumb').hidden=!st.zoom;
  /* bản 4.12: bản đồ gọn hơn — không chiếm hết màn hình (trước: tối thiểu 560px, tới innerHeight-130) */
  /* bản 4.23: bản đồ chiếm nửa trái màn hình, cao vừa một màn hình cùng bảng ngành bên phải */
  const Hh=narrow?Math.round(Math.max(360,W*(st.zoom?1.0:1.15))):Math.round(Math.max(360,Math.min(innerHeight-330,W*.78,560)));box.style.height=Hh+'px';
  if(!list.length){box.innerHTML='<p class="hmv-empty">Không có mã nào khớp bộ lọc'+(st.flt==='mine'?' (danh sách ★ đang chọn chưa có cổ phiếu '+(st.mk==='vn'?'VN':'Mỹ')+')':'')+'.</p>';lay=[];return;}
  const GAP=3,HD=narrow?16:18;let html='',tiny=0;lay=[];
  squarify(gl.map(g=>({v:g.v,g})),0,0,W,Hh).forEach(B=>{const g=B.o.g,x=B.x+(B.x>0?GAP/2:0),y=B.y+(B.y>0?GAP/2:0),w=B.w-(B.x>0?GAP/2:0)-(B.x+B.w<W-0.5?GAP/2:0),h=B.h-(B.y>0?GAP/2:0)-(B.y+B.h<Hh-0.5?GAP/2:0);
    if(w<2||h<2)return;const hasHd=w>64&&h>HD*2.2;
    if(hasHd){const c=g.chg[st.per];
      html+='<button type="button" class="hmv-gh" data-g="'+esc(g.name)+'" style="left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px;width:'+w.toFixed(1)+'px;height:'+HD+'px" title="'+(st.zoom?'Quay lại toàn thị trường':'Phóng to ngành '+esc(g.name))+'">'+
        '<span class="n">'+esc(g.name)+'</span><span class="c num '+cls(c)+'">'+sgn(c)+'</span>'+(w>200?'<span class="b num"><i class="up">▲'+g.up+'</i> <i class="down">▼'+g.dn+'</i></span>':'')+'<span class="z" aria-hidden="true">'+(st.zoom?'⤡':'⤢')+'</span></button>';}
    const items=g.items.map(o=>({v:sizeOf(o),o})).sort((a,b)=>b.v-a.v);
    squarify(items,x,y+(hasHd?HD:0),w,h-(hasHd?HD:0)).forEach(t=>{const o=t.o.o,m=metric(o),bg=paint(m),i=lay.length;lay.push({o,x:t.x,y:t.y,w:t.w,h:t.h});
      const cw=Math.max(t.w-1,0),ch=Math.max(t.h-1,0);if(cw<1.5||ch<1.5){tiny++;return;}
      const fs=Math.max(8,Math.min(st.zoom?22:17,cw/3,ch/2.6));let lab='';
      if(cw>=22&&ch>=13){lab='<b style="font-size:'+fs.toFixed(1)+'px">'+o.s+'</b>';
        if(ch>fs*2.25&&cw>=30)lab+='<span style="font-size:'+Math.max(8,fs*.6).toFixed(1)+'px">'+m.txt+'</span>';
        if(ch>fs*3.3&&cw>=58)lab+='<span class="p" style="font-size:'+Math.max(8,fs*.5).toFixed(1)+'px">'+vnd(o.c)+'</span>';}
      html+='<div class="hmv-t'+(m.kind==='na'?' na':'')+'" data-i="'+i+'" style="left:'+t.x.toFixed(1)+'px;top:'+t.y.toFixed(1)+'px;width:'+cw.toFixed(1)+'px;height:'+ch.toFixed(1)+'px;background:'+rgb(bg)+';color:'+ink(bg)+'">'+lab+'</div>';});});
  box.innerHTML=html;mark();
  const lg=$h('hmv-leg'),old=lg&&lg.querySelector('.tny');if(old)old.remove();
  if(tiny&&lg)lg.insertAdjacentHTML('beforeend','<span class="hmv-tiny tny">'+tiny+' mã giao dịch quá ít nên ô nhỏ hơn 1 điểm ảnh — bấm đầu ngành để phóng to hoặc chọn Cỡ ô: căn GTGD</span>');}
/* bảng ngành gọn cạnh bản đồ: bấm dòng để phóng to ngành */
function drawSide(list){const gl=groups(list).sort((a,b)=>b.v20-a.v20),tot=gl.reduce((a,g)=>a+g.v20,0)||1;
  const cell=v=>{const t=v==null?0:Math.max(-1,Math.min(1,v/5));return '<td class="num" style="background:'+(v==null?'transparent':rgb(divColor(t)))+';color:'+(v==null?'var(--muted)':ink(divColor(t)))+'">'+sgn(v,1)+'</td>';};
  $h('hmv-side').innerHTML='<table class="hmv-st"><thead><tr><th scope="col">Ngành</th><th scope="col" class="num">1 ngày</th><th scope="col" class="num">1 tuần</th><th scope="col" class="num">1 tháng</th><th scope="col" class="num">3 tháng</th><th scope="col" class="num">▲/▼</th><th scope="col" class="num">% GTGD</th></tr></thead><tbody>'+
    gl.map(g=>'<tr data-g="'+esc(g.name)+'"'+(st.zoom===g.name?' class="on"':'')+' tabindex="0" title="Bấm để phóng to ngành trên bản đồ"><th scope="row">'+esc(g.name)+'<small>'+g.items.length+' mã</small></th>'+cell(g.chg.d1)+cell(g.chg.w1)+cell(g.chg.m1)+cell(g.chg.m3)+
      '<td class="num"><i class="up">'+g.up+'</i>/<i class="down">'+g.dn+'</i></td><td class="num">'+nf(g.v20/tot*100,0)+'%</td></tr>').join('')+'</tbody></table>'+
    '<p class="hmv-st-n">Thay đổi giá bình quân theo GTGD 20 phiên của các mã trong ngành; % GTGD = phần thanh khoản của ngành trên bản đồ.'+(st.sec==='main'&&st.mk==='vn'?' Đang xem 8 ngành chính (Đầu tư công = xây dựng + vật liệu xây dựng); chọn "Mọi ngành" để xem đủ.':'')+'</p>';}
function cellRect(L){const r=$h('hmv-map').getBoundingClientRect();return {left:r.left+L.x,top:r.top+L.y,right:r.left+L.x+L.w,bottom:r.top+L.y+L.h,width:L.w,height:L.h};}
function mark(){const box=$h('hmv-map');if(!box)return;box.querySelectorAll('.hmv-t.hit').forEach(x=>x.classList.remove('hit'));box.classList.toggle('dimmed',!!st.q);
  if(!st.q)return;lay.forEach((L,i)=>{if(L.o.s.startsWith(st.q)){const el=box.querySelector('[data-i="'+i+'"]');if(el)el.classList.add('hit');}});}

/* ---------- bảng ngành ---------- */
let TS={k:'val',d:-1};
function drawTable(list){const gl=groups(list),tot=gl.reduce((a,g)=>a+g.val,0)||1;
  const key={name:g=>g.name,n:g=>g.items.length,br:g=>(g.up-g.dn)/Math.max(g.items.length,1),d1:g=>g.chg.d1,w1:g=>g.chg.w1,m1:g=>g.chg.m1,m3:g=>g.chg.m3,ytd:g=>g.chg.ytd,y1:g=>g.chg.y1,val:g=>g.val,mc:g=>g.mc,vr:g=>g.vr,a50:g=>g.a50,a200:g=>g.a200}[TS.k];const hasMc=list.some(o=>o.mc),totMc=list.reduce((a,o)=>a+(o.mc||0),0)||1;
  gl.sort((a,b)=>{const x=key(a),y=key(b);if(typeof x==='string')return x.localeCompare(y)*TS.d;return ((x??-1e9)-(y??-1e9))*TS.d;});
  const cell=(v,p)=>{if(v==null)return '<td class="num">–</td>';const c=divColor(v/p);return '<td class="num hc" style="background:'+rgb(c)+';color:'+ink(c)+'">'+sgn(v)+'</td>';};
  const th=(k,t,tip)=>'<th scope="col" data-ts="'+k+'"'+(tip?' title="'+tip+'"':'')+' aria-sort="'+(TS.k===k?(TS.d>0?'ascending':'descending'):'none')+'">'+t+(TS.k===k?(TS.d>0?' ▲':' ▼'):'')+'</th>';
  const lead=g=>g.items.slice().sort((a,b)=>(b.val||0)-(a.val||0)).slice(0,3).map(o=>'<button type="button" class="hmv-sym" data-hs="'+o.s+'">'+o.s+' <span class="'+cls(o.d1)+'">'+sgn(o.d1,1)+'</span></button>').join('');
  $h('hmv-tbl').innerHTML='<div class="tbl-wrap"><table class="v3-tbl num hmv-table"><thead><tr>'+th('name','Ngành')+th('n','Số mã')+th('br','Tăng / giảm')+
    PER.map(p=>th(p[0],p[1])).join('')+(hasMc?th('mc','Vốn hóa','% = tỷ trọng trong tổng các mã có số cổ phiếu'):'')+th('val','GTGD phiên','% = tỷ trọng trong toàn bộ mã đang lọc')+th('vr','KL/TB20','khối lượng phiên so với trung bình 20 phiên, gia quyền theo GTGD')+th('a50','> MA50','% số mã có giá trên MA50')+th('a200','> MA200','% số mã có giá trên MA200')+'<th scope="col">Dẫn dắt (GTGD lớn nhất)</th></tr></thead><tbody>'+
    gl.map(g=>{const n=g.items.length;return '<tr data-g="'+esc(g.name)+'" title="Bấm để xem ngành trên bản đồ"><th scope="row">'+esc(g.name)+'</th><td class="num">'+n+'</td>'+
      '<td class="br"><span class="hmv-mb" aria-hidden="true"><i class="up" style="width:'+(g.up/n*100)+'%"></i><i class="fl" style="width:'+((g.fl+g.na)/n*100)+'%"></i><i class="dn" style="width:'+(g.dn/n*100)+'%"></i></span><span class="num"><i class="up">'+g.up+'</i> / <i class="down">'+g.dn+'</i></span></td>'+
      PER.map(p=>cell(g.chg[p[0]],p[2])).join('')+(hasMc?'<td class="num">'+(g.mc?mny(g.mc)+' <small class="muted">'+nf(g.mc/totMc*100,1)+'%</small>':'–')+'</td>':'')+'<td class="num">'+mny(g.val)+' <small class="muted">'+nf(g.val/tot*100,1)+'%</small></td><td class="num">'+(g.vr==null?'–':nf(g.vr,2)+'×')+'</td>'+
      '<td class="num">'+(g.a50==null?'–':nf(g.a50,0)+'%')+'</td><td class="num">'+(g.a200==null?'–':nf(g.a200,0)+'%')+'</td><td class="ld"><div>'+lead(g)+'</div></td></tr>';}).join('')+'</tbody></table></div>'+
    movers(list);
  $h('hmv-tbl').querySelectorAll('th[data-ts]').forEach(t=>t.addEventListener('click',()=>{const k=t.dataset.ts;TS=TS.k===k?{k,d:-TS.d}:{k,d:k==='name'?1:-1};drawTable(pick());}));}
function movers(list){const liq=list.filter(o=>o.stale===0&&o.v20>=MC.mv[0]),k=st.per,
    up=liq.filter(o=>o[k]!=null).sort((a,b)=>b[k]-a[k]).slice(0,8),dn=liq.filter(o=>o[k]!=null).sort((a,b)=>a[k]-b[k]).slice(0,8),
    big=list.filter(o=>o.stale===0).sort((a,b)=>(b.val||0)-(a.val||0)).slice(0,8),hi=list.filter(o=>o.f&1).sort((a,b)=>(b.val||0)-(a.val||0)).slice(0,8);
  const per=PER.find(p=>p[0]===k)[1].toLowerCase();
  const li=(arr,f)=>arr.length?arr.map(o=>'<li><button type="button" class="hmv-sym" data-hs="'+o.s+'"><b>'+o.s+'</b><span class="muted">'+esc(o.secn)+'</span>'+f(o)+'</button></li>').join(''):'<li class="muted">Không có mã nào.</li>';
  return '<div class="hmv-mv"><section><h3>Tăng mạnh nhất · '+per+'</h3><p>GTGD TB20 ≥ '+MC.mv[1]+'</p><ol>'+li(up,o=>'<span class="num up">'+sgn(o[k])+'</span>')+'</ol></section>'+
    '<section><h3>Giảm mạnh nhất · '+per+'</h3><p>GTGD TB20 ≥ '+MC.mv[1]+'</p><ol>'+li(dn,o=>'<span class="num down">'+sgn(o[k])+'</span>')+'</ol></section>'+
    '<section><h3>Tâm điểm dòng tiền</h3><p>GTGD phiên lớn nhất</p><ol>'+li(big,o=>'<span class="num">'+mny(o.val)+' <i class="'+cls(o.d1)+'">'+sgn(o.d1,1)+'</i></span>')+'</ol></section>'+
    '<section><h3>Vượt đỉnh 52 tuần</h3><p>nến D đã đóng · xếp theo GTGD</p><ol>'+li(hi,o=>'<span class="num up">'+sgn(o.d1,1)+'</span>')+'</ol></section></div>';}

/* ---------- thẻ chi tiết ---------- */
function onMove(e){if(pinned||matchMedia('(hover:none)').matches)return;const t=e.target.closest('.hmv-t');if(!t){hideCard();return;}const L=lay[+t.dataset.i];if(!L)return;if(cardSym!==L.o.s)showCard(L.o,null,false);placeCard(e.clientX,e.clientY);}
function spark(c){if(!c||c.length<2)return '';const W=220,Hs=44,mn=Math.min(...c),mx=Math.max(...c),r=mx-mn||1;const p=c.map((v,i)=>(i/(c.length-1)*W).toFixed(1)+','+(Hs-2-(v-mn)/r*(Hs-4)).toFixed(1)).join(' ');
  const up=c[c.length-1]>=c[0];return '<svg class="hmv-sp" viewBox="0 0 '+W+' '+Hs+'" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+p+'" fill="none" stroke="var('+(up?'--up':'--down')+')" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';}
function showCard(o,rect,pin){let c=$h('hmv-card');if(!c)return;cardSym=o.s;pinned=!!pin;const u=U[o.s]||{},m=metric(o),inList=(()=>{try{return WS.lists.some(l=>l.syms.includes(o.s));}catch(e){return false;}})();
  const row=(k,v,cl)=>'<div><span>'+k+'</span><b class="num '+(cl||'')+'">'+v+'</b></div>';
  const lim=o.lim===1?' <em class="hmv-tag ceil">trần</em>':o.lim===-1?' <em class="hmv-tag floor">sàn</em>':'';
  c.innerHTML='<div class="hmv-ch"><div><b>'+o.s+'</b><span>'+esc(o.exn==='UPCOM'?'UPCoM':o.exn)+' · '+esc(o.secn)+'</span></div>'+(pinned?'<button type="button" class="hmv-x" aria-label="Đóng">×</button>':'')+'</div>'+
    '<p class="hmv-nm">'+esc(u.n&&u.n!==o.s?u.n:'')+'</p>'+
    '<div class="hmv-px"><b class="num">'+vnd(o.c)+'</b><span class="num '+cls(o.d1)+'">'+(o.stale>0?'không giao dịch phiên '+dmy(H.day):sgn(o.d1))+'</span>'+lim+'</div>'+
    spark(u.last&&u.last.spark)+
    '<div class="hmv-g">'+row('1 tuần',sgn(o.w1),cls(o.w1))+row('1 tháng',sgn(o.m1),cls(o.m1))+row('3 tháng',sgn(o.m3),cls(o.m3))+row('Từ đầu năm',sgn(o.ytd),cls(o.ytd))+row('1 năm',sgn(o.y1),cls(o.y1))+
      row('Vốn hóa',o.mc?mny(o.mc):'–')+row('GTGD phiên',mny(o.val))+row('GTGD TB20',mny(o.v20))+row('KL / TB20',o.vr==null?'–':nf(o.vr,2)+'×')+row('RSI 14',nfx(o.rsi,0))+row('So MA50',sgn(o.ma50,1),cls(o.ma50))+row('So MA200',sgn(o.ma200,1),cls(o.ma200))+row('Cách đỉnh 52T',sgn(o.hi52,1))+'</div>'+
    (FLAG.some(([b])=>o.f&b)?'<div class="hmv-tags">'+FLAG.filter(([b])=>o.f&b).map(([b,t])=>'<em class="hmv-tag f'+b+'">'+t+'</em>').join('')+'</div>':'')+
    (o.stale>0?'<p class="hmv-note">Phiên giao dịch gần nhất của mã: cách '+o.stale+' ngày.</p>':'')+
    '<p class="hmv-note">Ngành: '+esc(o.secn)+' ('+SS[o.ss]+').</p><div class="hmv-fin" id="hmv-fin"></div>'+
    (pinned?'<div class="hmv-act"><a class="v3-btn pri" href="#/thi-truong/'+encodeURIComponent(o.s)+'">Biểu đồ & tài chính</a><button type="button" class="v3-btn" data-wl="'+o.s+'">'+(inList?'★ Đã có trong danh sách':'☆ Thêm vào '+esc(wsCur().name))+'</button></div>':'<p class="hmv-note hmv-k2">Bấm ô để ghim thẻ, mở biểu đồ hoặc thêm vào ★.</p>');
  c.hidden=false;c.classList.toggle('pin',pinned);
  if(window.FINV)FINV.loadLite().then(L=>{const r=L&&L[o.s],el=document.getElementById('hmv-fin');if(!r||!el||cardSym!==o.s)return;const it=(r.an.items||[])[0];
    el.innerHTML='<div class="hmv-tags">'+(r.an.tags||[]).filter(t=>['cfq','lev','growth','loss','stage'].includes(t[0])).map(t=>'<em class="hmv-tag">'+esc(t[1])+'</em>').join('')+'</div>'+(it?'<p class="hmv-note hmv-fi lv-'+it[0]+'">'+esc(it[1])+'</p>':'');if(!pinned)placeCard(lastXY[0],lastXY[1]);});
  if(pinned){const x=c.querySelector('.hmv-x');if(x)x.addEventListener('click',()=>hideCard(true));
    const w=c.querySelector('[data-wl]');if(w)w.addEventListener('click',()=>{const L=wsCur();if(!L.syms.includes(o.s)){L.syms.push(o.s);wsSave();wsToast('Đã thêm '+o.s+' vào "'+L.name+'"');}showCard(o,rect,true);});
    if(matchMedia('(max-width:700px)').matches){c.classList.add('sheet');c.style.left=c.style.top='';}
    else{c.classList.remove('sheet');const r=rect||{left:innerWidth/2,top:innerHeight/2,right:innerWidth/2,bottom:innerHeight/2};placeCard(r.right+8,r.top);}}
  else c.classList.remove('sheet');}
let lastXY=[0,0];function placeCard(x,y){lastXY=[x,y];const c=$h('hmv-card');if(!c||c.classList.contains('sheet'))return;const w=c.offsetWidth,h=c.offsetHeight;
  let L=x+16,T=y+14;if(L+w>innerWidth-8)L=Math.max(8,x-w-16);if(T+h>innerHeight-8)T=Math.max(8,innerHeight-h-8);c.style.left=L+'px';c.style.top=T+'px';}
function hideCard(force){if(pinned&&!force)return;const c=$h('hmv-card');if(c){c.hidden=true;c.classList.remove('pin','sheet');}cardSym=null;pinned=false;}

window.HMV={init(){if(inited)return;inited=true;readPal();frame();draw();},route(p){const k=p&&p[0];if(k&&HS[k]&&k!==st.mk){if(inited)switchMk(k);else setMk(k);}
    const vw={'nhan-dinh':'ins','tai-chinh':'fin','bang-nganh':'tbl','ban-do':'map','dong-tien':'flow'}[p&&p[1]];if(vw&&vw!==st.view){if(inited)setView(vw);else{st.view=vw;save();}}if(inited)requestAnimationFrame(()=>{if($h('hmv-map').clientWidth!==lastW||!lay.length)draw();});},redraw(){if(inited){readPal();draw();}},rows:RB.vn||[],rowsOf:mk=>RB[mk]||[]};
})();
