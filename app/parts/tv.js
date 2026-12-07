/* ============================================================
   BIỂU ĐỒ KIỂU TRADINGVIEW (bản 3.2, 29/10/2026)
   Thanh trên (mã, khung thời gian, kiểu biểu đồ, chỉ báo), thanh vẽ bên trái, chú giải có ẩn/sửa/xóa,
   ô phụ đồng bộ, thanh khoảng nhìn dưới, danh sách theo dõi bên phải. Mọi chỉ báo tính từ nến trong trang.
   ============================================================ */
const TVF=v=>v!=null&&isFinite(v);
const tvCol=c=>c&&String(c).startsWith('--')?css(c):c;
function tvSrc(s,k){const n=s.c.length,o=new Array(n);for(let i=0;i<n;i++){const O=s.o[i],H=s.h[i],L=s.l[i],C=s.c[i];
  o[i]=k==='open'?O:k==='high'?H:k==='low'?L:k==='hl2'?(H+L)/2:k==='hlc3'?(H+L+C)/3:k==='ohlc4'?(O+H+L+C)/4:C;}return o;}
function tvSma(v,n){const o=new Array(v.length).fill(null);let s=0,c=0;for(let i=0;i<v.length;i++){const x=v[i];if(!TVF(x)){s=0;c=0;continue;}s+=x;c++;if(c>n){s-=v[i-n];c=n;}if(c===n)o[i]=s/n;}return o;}
function tvEma(v,n,a){a=a||2/(n+1);const o=new Array(v.length).fill(null);let e=null,s=0,c=0;for(let i=0;i<v.length;i++){const x=v[i];if(!TVF(x)){e=null;s=0;c=0;continue;}
  if(e==null){s+=x;c++;if(c===n){e=s/n;o[i]=e;}}else{e=x*a+e*(1-a);o[i]=e;}}return o;}
const tvRma=(v,n)=>tvEma(v,n,1/n);
function tvWma(v,n){const o=new Array(v.length).fill(null),d=n*(n+1)/2;for(let i=n-1;i<v.length;i++){let s=0,ok=true;for(let j=0;j<n;j++){const x=v[i-j];if(!TVF(x)){ok=false;break;}s+=x*(n-j);}if(ok)o[i]=s/d;}return o;}
function tvHL(a,n,mx){const o=new Array(a.length).fill(null);for(let i=n-1;i<a.length;i++){let m=null;for(let j=i-n+1;j<=i;j++){const x=a[j];if(!TVF(x)){m=null;break;}if(m==null||(mx?x>m:x<m))m=x;}o[i]=m;}return o;}
function tvTR(s){const n=s.c.length,o=new Array(n);for(let i=0;i<n;i++)o[i]=i?Math.max(s.h[i]-s.l[i],Math.abs(s.h[i]-s.c[i-1]),Math.abs(s.l[i]-s.c[i-1])):s.h[i]-s.l[i];return o;}
function tvStd(v,mid,n){const o=new Array(v.length).fill(null);for(let i=n-1;i<v.length;i++){if(!TVF(mid[i]))continue;let q=0;for(let j=i-n+1;j<=i;j++)q+=(v[j]-mid[i])**2;o[i]=Math.sqrt(q/n);}return o;}
const tvMap=(a,b,f)=>a.map((x,i)=>TVF(x)&&(b==null||TVF(b[i]))?f(x,b?b[i]:null,i):null);

/* ---------- thư viện chỉ báo: p = [khóa, nhãn, mặc định, min, max, bước] ; out = [tên, kiểu, nét] ---------- */
const TVSRC=[['close','Đóng cửa'],['open','Mở cửa'],['high','Cao'],['low','Thấp'],['hl2','(H+L)/2'],['hlc3','(H+L+C)/3'],['ohlc4','(O+H+L+C)/4']];
const TVCAT=[['all','Tất cả'],['mine','Của bạn'],['ma','Trung bình động'],['band','Dải và kênh'],['trend','Xu hướng'],['osc','Dao động'],['vol','Khối lượng']];
const TVI={
  vol:{nm:'Khối lượng',sh:'KL',cat:'vol',pane:'ov',d:'Cột khối lượng ở đáy biểu đồ giá, kèm đường trung bình.',p:[['ma','MA khối lượng (0 = tắt)',20,0,400,1]],col:['--s4'],out:[['MA','line',1]],needV:1},
  ent:{nm:'Lệnh Entry của bạn (backtest)',sh:'Entry',cat:'mine',pane:'mark',d:'Điểm vào/ra của 7.540 lệnh backtest Hệ thống Entry trên nến ngày (mục Setup của tôi).',p:[],col:[],out:[]},
  sma:{nm:'Trung bình động đơn giản',sh:'SMA',cat:'ma',pane:'main',d:'Trung bình cộng N nến.',p:[['len','Độ dài',50,1,1000,1],['src','Nguồn','close']],col:['--s4'],out:[['SMA','line',1.5]],f:(s,p)=>[tvSma(tvSrc(s,p.src),p.len)]},
  ema:{nm:'Trung bình động hàm mũ',sh:'EMA',cat:'ma',pane:'main',d:'Trung bình có trọng số giảm dần theo hàm mũ.',p:[['len','Độ dài',20,1,1000,1],['src','Nguồn','close']],col:['--s1'],out:[['EMA','line',1.5]],f:(s,p)=>[tvEma(tvSrc(s,p.src),p.len)]},
  wma:{nm:'Trung bình động có trọng số',sh:'WMA',cat:'ma',pane:'main',d:'Trọng số tuyến tính, nến gần nặng hơn.',p:[['len','Độ dài',20,1,500,1],['src','Nguồn','close']],col:['--s7'],out:[['WMA','line',1.5]],f:(s,p)=>[tvWma(tvSrc(s,p.src),p.len)]},
  bb:{nm:'Dải Bollinger',sh:'BB',cat:'band',pane:'main',d:'SMA ± k độ lệch chuẩn.',p:[['len','Độ dài',20,2,500,1],['mult','Hệ số độ lệch chuẩn',2,.1,10,.1],['src','Nguồn','close']],col:['--s7','--s7','--s7'],out:[['Giữa','line',1,2],['Trên','line',1],['Dưới','line',1]],
    f:(s,p)=>{const v=tvSrc(s,p.src),m=tvSma(v,p.len),sd=tvStd(v,m,p.len);return [m,tvMap(m,sd,(a,b)=>a+p.mult*b),tvMap(m,sd,(a,b)=>a-p.mult*b)];}},
  kc:{nm:'Kênh Keltner',sh:'KC',cat:'band',pane:'main',d:'EMA ± k lần ATR.',p:[['len','Độ dài EMA',20,1,500,1],['mult','Hệ số ATR',2,.1,10,.1],['atr','Độ dài ATR',10,1,200,1]],col:['--s6','--s6','--s6'],out:[['Giữa','line',1,2],['Trên','line',1],['Dưới','line',1]],
    f:(s,p)=>{const m=tvEma(Array.from(s.c),p.len),a=tvRma(tvTR(s),p.atr);return [m,tvMap(m,a,(x,y)=>x+p.mult*y),tvMap(m,a,(x,y)=>x-p.mult*y)];}},
  dc:{nm:'Kênh Donchian',sh:'DC',cat:'band',pane:'main',d:'Đỉnh cao nhất và đáy thấp nhất N nến.',p:[['len','Độ dài',20,1,500,1]],col:['--s2','--s2','--s2'],out:[['Giữa','line',1,2],['Trên','line',1],['Dưới','line',1]],
    f:(s,p)=>{const u=tvHL(Array.from(s.h),p.len,1),l=tvHL(Array.from(s.l),p.len,0);return [tvMap(u,l,(a,b)=>(a+b)/2),u,l];}},
  st:{nm:'Supertrend',sh:'Supertrend',cat:'trend',pane:'main',d:'Đường dừng theo ATR, đổi màu khi đảo xu hướng.',p:[['len','Độ dài ATR',10,1,200,1],['mult','Hệ số',3,.1,20,.1]],col:['--up','--down'],out:[['Tăng','line',2],['Giảm','line',2]],
    f:(s,p)=>{const n=s.c.length,a=tvRma(tvTR(s),p.len),U=new Array(n).fill(null),Dn=new Array(n).fill(null);let fu=null,fd=null,tr=1;
      for(let i=0;i<n;i++){if(!TVF(a[i]))continue;const m=(s.h[i]+s.l[i])/2,bu=m-p.mult*a[i],bd=m+p.mult*a[i];const pu=fu,pd=fd;
        fu=pu!=null&&s.c[i-1]>pu?Math.max(bu,pu):bu;fd=pd!=null&&s.c[i-1]<pd?Math.min(bd,pd):bd;
        if(pu!=null){if(tr===-1&&s.c[i]>pd)tr=1;else if(tr===1&&s.c[i]<pu)tr=-1;}
        if(tr===1)U[i]=fu;else Dn[i]=fd;}return [U,Dn];}},
  psar:{nm:'Parabolic SAR',sh:'SAR',cat:'trend',pane:'main',d:'Điểm dừng và đảo chiều (Wilder).',p:[['step','Bước',.02,.001,.5,.001],['max','Tối đa',.2,.01,1,.01]],col:['--s4'],out:[['SAR','dots',1]],
    f:(s,p)=>{const n=s.c.length,o=new Array(n).fill(null);if(n<3)return [o];let up=s.c[1]>=s.c[0],sar=up?s.l[0]:s.h[0],ep=up?s.h[0]:s.l[0],af=p.step;
      for(let i=1;i<n;i++){sar=sar+af*(ep-sar);if(up){sar=Math.min(sar,s.l[i-1],i>1?s.l[i-2]:s.l[i-1]);if(s.l[i]<sar){up=false;sar=ep;ep=s.l[i];af=p.step;}else if(s.h[i]>ep){ep=s.h[i];af=Math.min(af+p.step,p.max);}}
        else{sar=Math.max(sar,s.h[i-1],i>1?s.h[i-2]:s.h[i-1]);if(s.h[i]>sar){up=true;sar=ep;ep=s.h[i];af=p.step;}else if(s.l[i]<ep){ep=s.l[i];af=Math.min(af+p.step,p.max);}}o[i]=sar;}return [o];}},
  rsi:{nm:'Chỉ số sức mạnh tương đối',sh:'RSI',cat:'osc',pane:'sub',d:'Wilder; vùng 70/30.',p:[['len','Độ dài',14,2,200,1],['src','Nguồn','close'],['ma','Đường trung bình RSI (0 = tắt)',0,0,200,1]],col:['--s6','--s4'],out:[['RSI','line',1.5],['MA','line',1]],lv:[70,50,30],rg:[0,100],dp:2,
    f:(s,p)=>{const r=rsi(tvSrc(s,p.src),p.len);return [r,p.ma>0?tvSma(r,p.ma):r.map(()=>null)];}},
  macd:{nm:'MACD',sh:'MACD',cat:'osc',pane:'sub',d:'EMA nhanh − EMA chậm, đường tín hiệu và cột chênh lệch.',p:[['fast','EMA nhanh',12,1,200,1],['slow','EMA chậm',26,2,400,1],['sig','Đường tín hiệu',9,1,100,1],['src','Nguồn','close']],col:['--s1','--s2','--up','--down'],out:[['MACD','line',1.5],['Tín hiệu','line',1.2],['Cột','hist',0]],dp:'p',
    f:(s,p)=>{const v=tvSrc(s,p.src),m=tvMap(tvEma(v,p.fast),tvEma(v,p.slow),(a,b)=>a-b),g=tvEma(m,p.sig);return [m,g,tvMap(m,g,(a,b)=>a-b)];}},
  stoch:{nm:'Stochastic',sh:'Stoch',cat:'osc',pane:'sub',d:'%K và %D; vùng 80/20.',p:[['k','%K độ dài',14,1,200,1],['smooth','%K làm mượt',3,1,50,1],['d','%D',3,1,50,1]],col:['--s1','--s2'],out:[['%K','line',1.5],['%D','line',1.2]],lv:[80,20],rg:[0,100],dp:2,
    f:(s,p)=>{const hh=tvHL(Array.from(s.h),p.k,1),ll=tvHL(Array.from(s.l),p.k,0),raw=s.c.map((c,i)=>TVF(hh[i])?(hh[i]===ll[i]?50:100*(c-ll[i])/(hh[i]-ll[i])):null),K=tvSma(raw,p.smooth);return [K,tvSma(K,p.d)];}},
  srsi:{nm:'Stochastic RSI',sh:'Stoch RSI',cat:'osc',pane:'sub',d:'Stochastic áp lên RSI.',p:[['rsi','RSI độ dài',14,2,200,1],['len','Stoch độ dài',14,1,200,1],['k','%K',3,1,50,1],['d','%D',3,1,50,1]],col:['--s1','--s2'],out:[['%K','line',1.5],['%D','line',1.2]],lv:[80,20],rg:[0,100],dp:2,
    f:(s,p)=>{const r=rsi(Array.from(s.c),p.rsi),hh=tvHL(r,p.len,1),ll=tvHL(r,p.len,0),raw=r.map((x,i)=>TVF(x)&&TVF(hh[i])?(hh[i]===ll[i]?50:100*(x-ll[i])/(hh[i]-ll[i])):null),K=tvSma(raw,p.k);return [K,tvSma(K,p.d)];}},
  atr:{nm:'Biên độ thực trung bình',sh:'ATR',cat:'osc',pane:'sub',d:'Trung bình Wilder của biên độ thực.',p:[['len','Độ dài',14,1,200,1]],col:['--s5'],out:[['ATR','line',1.5]],dp:'p',f:(s,p)=>[tvRma(tvTR(s),p.len)]},
  adx:{nm:'Chỉ báo định hướng (DMI, ADX)',sh:'DMI',cat:'trend',pane:'sub',d:'+DI, −DI và ADX (Wilder).',p:[['len','Độ dài',14,2,200,1]],col:['--up','--down','--s4'],out:[['+DI','line',1.2],['−DI','line',1.2],['ADX','line',1.8]],lv:[25],dp:2,
    f:(s,p)=>{const n=s.c.length,pd=new Array(n).fill(0),md=new Array(n).fill(0);for(let i=1;i<n;i++){const u=s.h[i]-s.h[i-1],d=s.l[i-1]-s.l[i];pd[i]=u>d&&u>0?u:0;md[i]=d>u&&d>0?d:0;}
      const a=tvRma(tvTR(s),p.len),P=tvMap(tvRma(pd,p.len),a,(x,y)=>y?100*x/y:0),M=tvMap(tvRma(md,p.len),a,(x,y)=>y?100*x/y:0),dx=tvMap(P,M,(x,y)=>x+y?100*Math.abs(x-y)/(x+y):0);return [P,M,tvRma(dx,p.len)];}},
  cci:{nm:'Commodity Channel Index',sh:'CCI',cat:'osc',pane:'sub',d:'Độ lệch giá điển hình so với trung bình; vùng ±100.',p:[['len','Độ dài',20,2,200,1]],col:['--s7'],out:[['CCI','line',1.5]],lv:[100,0,-100],dp:2,
    f:(s,p)=>{const tp=tvSrc(s,'hlc3'),m=tvSma(tp,p.len),o=new Array(tp.length).fill(null);for(let i=p.len-1;i<tp.length;i++){if(!TVF(m[i]))continue;let d=0;for(let j=i-p.len+1;j<=i;j++)d+=Math.abs(tp[j]-m[i]);d/=p.len;o[i]=d?(tp[i]-m[i])/(.015*d):0;}return [o];}},
  wr:{nm:'Williams %R',sh:'%R',cat:'osc',pane:'sub',d:'Vị trí giá đóng trong biên N nến; vùng −20/−80.',p:[['len','Độ dài',14,1,200,1]],col:['--s6'],out:[['%R','line',1.5]],lv:[-20,-80],rg:[-100,0],dp:2,
    f:(s,p)=>{const hh=tvHL(Array.from(s.h),p.len,1),ll=tvHL(Array.from(s.l),p.len,0);return [s.c.map((c,i)=>TVF(hh[i])?(hh[i]===ll[i]?-50:-100*(hh[i]-c)/(hh[i]-ll[i])):null)];}},
  mfi:{nm:'Money Flow Index',sh:'MFI',cat:'vol',pane:'sub',d:'RSI có trọng số khối lượng; vùng 80/20.',p:[['len','Độ dài',14,1,200,1]],col:['--s3'],out:[['MFI','line',1.5]],lv:[80,20],rg:[0,100],dp:2,needV:1,
    f:(s,p)=>{const tp=tvSrc(s,'hlc3'),n=tp.length,o=new Array(n).fill(null);for(let i=p.len;i<n;i++){let a=0,b=0;for(let j=i-p.len+1;j<=i;j++){const f=tp[j]*s.v[j];if(tp[j]>tp[j-1])a+=f;else if(tp[j]<tp[j-1])b+=f;}o[i]=b===0?100:100-100/(1+a/b);}return [o];}},
  obv:{nm:'On Balance Volume',sh:'OBV',cat:'vol',pane:'sub',d:'Khối lượng cộng dồn theo chiều giá.',p:[],col:['--s7'],out:[['OBV','line',1.5]],dp:'v',needV:1,
    f:s=>{const n=s.c.length,o=new Array(n);let a=0;for(let i=0;i<n;i++){if(i){if(s.c[i]>s.c[i-1])a+=s.v[i];else if(s.c[i]<s.c[i-1])a-=s.v[i];}o[i]=a;}return [o];}},
  roc:{nm:'Tốc độ thay đổi',sh:'ROC',cat:'osc',pane:'sub',d:'% thay đổi so với N nến trước.',p:[['len','Độ dài',12,1,500,1],['src','Nguồn','close']],col:['--s2'],out:[['ROC','line',1.5]],lv:[0],dp:2,
    f:(s,p)=>{const v=tvSrc(s,p.src);return [v.map((x,i)=>i>=p.len&&v[i-p.len]?100*(x/v[i-p.len]-1):null)];}},
};
const TV_DEF=()=>[{t:'vol'},{t:'ema',p:{len:20},c:['--s1']},{t:'ema',p:{len:50},c:['--s4']},{t:'ema',p:{len:200},c:['--s5']},{t:'ent'},{t:'rsi'},{t:'macd'}];
/* mức ngưỡng của từng chỉ báo (vạch 25 của ADX, 70/30 của RSI...): lưu theo từng chỉ báo đã thêm, sửa được giá trị, màu, kiểu nét */
const TVLV=v=>({v:+v,c:'--line-3',s:(v===50||v===0)?3:2,on:1});
const tvLvNorm=(x,d)=>Array.isArray(x&&x.lv)?x.lv.filter(L=>L&&isFinite(L.v)).map(L=>({v:+L.v,c:L.c||'--line-3',s:L.s==null?2:+L.s,on:L.on===0?0:1})):(d.lv||[]).map(TVLV);
function tvNorm(list){let k=0;return (Array.isArray(list)?list:[]).filter(x=>x&&TVI[x.t]).map(x=>{const d=TVI[x.t],p={};d.p.forEach(([a,,def])=>{p[a]=x.p&&x.p[a]!=null?x.p[a]:def;});
  return {id:'i'+(++k),t:x.t,p,c:d.col.map((c,j)=>x.c&&x.c[j]?x.c[j]:c),vis:x.vis===0?0:1,h:x.h||0,lv:tvLvNorm(x,d)};});}
const TV={legMin:store.get('tv-legmin',innerWidth<760?1:0),inds:tvNorm(store.get('tv-ind',null)||TV_DEF()),charts:[],main:null,ser:null,subs:[],s:null,u:null,sym:null,vals:{},rk:store.get('tv-rng','6m'),pct:0,auto:1,tab:store.get('tv-tab','wl')};
window.__TV=TV;/* để kiểm thử */
const tvSaveInd=()=>store.set('tv-ind',TV.inds.map(x=>({t:x.t,p:x.p,c:x.c,vis:x.vis,h:x.h,lv:x.lv})));
const tvLabel=x=>{const d=TVI[x.t],ps=d.p.filter(q=>q[0]!=='src'||x.p.src!=='close').map(q=>q[0]==='src'?(TVSRC.find(z=>z[0]===x.p.src)||[0,x.p.src])[1]:x.p[q[0]]).filter(v=>v!==0||d.p.length===1);return d.sh+(ps.length?' '+ps.join(' '):'');};

/* ---------- định dạng ---------- */
function tvVol(v){if(!TVF(v))return '–';const a=Math.abs(v);return a>=1e9?nf(v/1e9,2)+' tỷ':a>=1e6?nf(v/1e6,2)+' tr':a>=1e4?nf(v/1e3,1)+' N':nf(v,0);}
function tvFmt(x,j,v){const d=TVI[x.t];if(!TVF(v))return '–';if(d.dp==='v'||x.t==='vol')return tvVol(v);if(d.dp==='p'||d.pane==='main')return px(TV.u.k,v);return nf(v,d.dp==null?2:d.dp);}
const TVT=[['c','Nến'],['h','Nến rỗng'],['b','Thanh OHLC'],['ha','Heikin Ashi'],['l','Đường'],['a','Vùng'],['bl','Đường cơ sở']];
const TVICO={c:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 3v4M7 17v4M17 6v3M17 18v3"/><rect x="5" y="7" width="4" height="10" rx=".5" fill="currentColor"/><rect x="15" y="9" width="4" height="9" rx=".5"/></svg>',
  h:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 3v4M7 17v4M17 6v3M17 18v3"/><rect x="5" y="7" width="4" height="10" rx=".5"/><rect x="15" y="9" width="4" height="9" rx=".5"/></svg>',
  b:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 4v15M5 7h3M8 16h3M16 6v14M13 9h3M16 17h3"/></svg>',
  ha:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 4v16M17 4v16"/><rect x="5" y="8" width="4" height="8" fill="currentColor"/><rect x="15" y="6" width="4" height="7"/></svg>',
  l:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m3 17 5-6 4 3 5-7 4 4"/></svg>',
  a:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m3 15 5-6 4 3 5-7 4 4v12H3z" fill="currentColor" fill-opacity=".18"/></svg>',
  bl:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12h18" stroke-dasharray="2 2"/><path d="m3 15 4-6 4 5 4-8 6 9"/></svg>'};
const TVSVG={eye:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeoff:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6"/></svg>',
  gear:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  x:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'};

/* ---------- dữ liệu thời gian: chỉ số nến (có phần lẻ) <-> giây ---------- */
const tsec=t=>typeof t==='string'?Date.parse(t+'T00:00:00Z')/1000:t;
const TVX={T:[],s0:86400,s1:86400};
function tvSetT(s){const T=s.time.map(tsec),n=T.length;TVX.T=T;TVX.s0=n>1?T[1]-T[0]:86400;const d=[];for(let i=Math.max(1,n-31);i<n;i++)d.push(T[i]-T[i-1]);d.sort((a,b)=>a-b);TVX.s1=d.length?d[d.length>>1]:86400;}
function t2i(t){const T=TVX.T,n=T.length;if(!n)return 0;if(t<=T[0])return (t-T[0])/TVX.s0;if(t>=T[n-1])return n-1+(t-T[n-1])/TVX.s1;let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(T[m]<=t)lo=m;else hi=m;}return lo+(t-T[lo])/(T[hi]-T[lo]);}
function i2t(i){const T=TVX.T,n=T.length;if(!n)return 0;if(i<=0)return T[0]+i*TVX.s0;if(i>=n-1)return T[n-1]+(i-(n-1))*TVX.s1;const k=Math.floor(i);return T[k]+(i-k)*(T[k+1]-T[k]);}

/* ---------- vẽ biểu đồ ---------- */
function tvDestroy(){TV.charts.forEach(c=>{try{c.remove();}catch(e){}});TV.charts=[];TV.main=null;TV.ser=null;TV.subs=[];MK.chart=null;MK.series={};
  document.querySelectorAll('#ch-box .tv-sub').forEach(e=>e.remove());}
function tvHA(s){const n=s.c.length,o=new Float64Array(n),h=new Float64Array(n),l=new Float64Array(n),c=new Float64Array(n);for(let i=0;i<n;i++){c[i]=(s.o[i]+s.h[i]+s.l[i]+s.c[i])/4;o[i]=i?(o[i-1]+c[i-1])/2:(s.o[i]+s.c[i])/2;h[i]=Math.max(s.h[i],o[i],c[i]);l[i]=Math.min(s.l[i],o[i],c[i]);}
  return {time:s.time,o,h,l,c,v:s.v,daily:s.daily,live:s.live};}
function tvMainSeries(ch,s,pf){const up=css('--up'),dn=css('--down'),ty=MK.ty,ac=css('--accent-2');let ser,d;
  if(ty==='l'){ser=ch.addLineSeries({color:ac,lineWidth:2,priceFormat:pf});d=s.time.map((t,i)=>({time:t,value:s.c[i]}));}
  else if(ty==='a'){ser=ch.addAreaSeries({lineColor:ac,lineWidth:2,topColor:hexA(ac,.24),bottomColor:hexA(ac,0),priceFormat:pf});d=s.time.map((t,i)=>({time:t,value:s.c[i]}));}
  else if(ty==='bl'){const n=s.c.length,b=s.c[Math.max(0,n-130)];ser=ch.addBaselineSeries({baseValue:{type:'price',price:b},topLineColor:up,topFillColor1:hexA(up,.26),topFillColor2:hexA(up,.03),bottomLineColor:dn,bottomFillColor1:hexA(dn,.03),bottomFillColor2:hexA(dn,.26),lineWidth:2,priceFormat:pf});d=s.time.map((t,i)=>({time:t,value:s.c[i]}));}
  else if(ty==='b'){ser=ch.addBarSeries({upColor:up,downColor:dn,thinBars:false,priceFormat:pf});d=s.time.map((t,i)=>({time:t,open:s.o[i],high:s.h[i],low:s.l[i],close:s.c[i]}));}
  else{const hol=ty==='h';ser=ch.addCandlestickSeries({upColor:hol?'rgba(0,0,0,0)':up,downColor:dn,borderUpColor:up,borderDownColor:dn,wickUpColor:up,wickDownColor:dn,priceFormat:pf});d=s.time.map((t,i)=>({time:t,open:s.o[i],high:s.h[i],low:s.l[i],close:s.c[i]}));}
  ser.setData(d);return ser;}
const tvLD=(s,v,col)=>s.time.map((t,i)=>TVF(v[i])?(col?{time:t,value:v[i],color:col(v[i],i)}:{time:t,value:v[i]}):{time:t});
function tvRender(s,u,sym){tvDestroy();TV.s=s;TV.u=u;TV.sym=sym;tvSetT(s);const intr=!s.daily;
  MK.ind=MK.ind||{};MK.ind.ent=TV.inds.some(x=>x.t==='ent'&&x.vis)?1:0;
  const dprec=Math.min(decOf(s.c[s.c.length-1],YLD.has(u.k)),6),pf={type:'price',precision:dprec,minMove:Math.pow(10,-dprec)};TV.pf=pf;TV.dp=dprec;
  const hasV=s.v.some(x=>x>0),subs=TV.inds.filter(x=>TVI[x.t].pane==='sub'&&(!TVI[x.t].needV||hasV));
  const box=$('ch-box'),msg=$('ch-msg');
  subs.forEach(x=>{const el=document.createElement('div');el.className='tv-pane tv-sub';el.dataset.id=x.id;el.style.height=(x.h||tvSubH())+'px';
    el.innerHTML='<div class="tv-rs" title="Kéo để đổi chiều cao ô" aria-hidden="true"></div><div class="tv-pc"></div><div class="tv-leg"></div>';box.insertBefore(el,msg);});
  const tsOpt=last=>({borderColor:css('--line'),timeVisible:intr,secondsVisible:false,rightOffset:8,visible:last,minBarSpacing:.2});
  const psOpt={borderColor:css('--line'),minimumWidth:76,scaleMargins:{top:.08,bottom:.08}};
  const ch=TV.main=MK.chart=LW.createChart($('ch-main'),chartOpts({timeScale:tsOpt(!subs.length),rightPriceScale:Object.assign({},psOpt,{mode:TV.pct?2:MK.log?1:0,autoScale:true})}));TV.charts.push(ch);
  const hs=MK.ty==='ha'?tvHA(s):s;TV.hs=hs;const cs=TV.ser=MK.series.c=tvMainSeries(ch,hs,pf);
  /* chỉ báo trên biểu đồ giá */
  TV.vals={};TV.sers={};const cl=Array.from(s.c);
  for(const x of TV.inds){const d=TVI[x.t];if(d.pane==='sub'||d.pane==='mark')continue;
    if(x.t==='vol'){if(!hasV)continue;const up=css('--up'),dn=css('--down'),ua=hexA(up,.42),da=hexA(dn,.42);
      const vs=ch.addHistogramSeries({priceScaleId:'vol',priceFormat:{type:'volume'},lastValueVisible:false,priceLineVisible:false,visible:!!x.vis});ch.priceScale('vol').applyOptions({scaleMargins:{top:.8,bottom:0}});
      vs.setData(s.time.map((t,i)=>({time:t,value:s.v[i],color:s.c[i]>=s.o[i]?ua:da})));const sr=[vs];const vals=[Array.from(s.v)];
      if(x.p.ma>0){const m=tvSma(Array.from(s.v),x.p.ma);const ms=ch.addLineSeries({priceScaleId:'vol',color:tvCol(x.c[0]),lineWidth:1,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,visible:!!x.vis});ms.setData(tvLD(s,m));sr.push(ms);vals.push(m);}
      TV.sers[x.id]=sr;TV.vals[x.id]=vals;ch.priceScale('right').applyOptions({scaleMargins:{top:.08,bottom:.22}});continue;}
    const outs=d.f(s,x.p);TV.vals[x.id]=outs;TV.sers[x.id]=outs.map((v,j)=>{const o=d.out[j],col=tvCol(x.c[j]||x.c[0]);
      const ls=ch.addLineSeries({color:col,lineWidth:o[2]||1.5,lineStyle:o[3]||0,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,priceFormat:pf,visible:!!x.vis,
        lineVisible:o[1]!=='dots',pointMarkersVisible:o[1]==='dots',pointMarkersRadius:1.6});ls.setData(tvLD(s,v));return ls;});}
  /* tín hiệu đang chọn + đánh dấu */
  const up=css('--up'),dn=css('--down');const hsg=MK.hits||[];let selH=MK.sigSel!=null?hsg[MK.sigSel]:null;if(!selH)selH=hsg.find(h=>h.timeframe===MK.tf&&h.state!=='watch')||null;
  if(selH&&selH.state!=='watch'&&(selH.timeframe===MK.tf||(MK.tf==='1w'&&selH.timeframe==='1d'))){
    cs.createPriceLine({price:selH.trigger,color:up,lineWidth:1,lineStyle:2,axisLabelVisible:true,title:selH.side==='long'?'Vào':'Vào (bán)'});
    cs.createPriceLine({price:selH.stop,color:dn,lineWidth:1,lineStyle:2,axisLabelVisible:true,title:'Stop'});}
  const marks=[];for(const h of hsg){if(h.timeframe!==MK.tf)continue;const bt=new Date(h.bar_time).getTime()/1000;let tm;
    if(s.daily){tm=new Date(Math.floor((bt+(u.off||0))/86400)*86400e3).toISOString().slice(0,10);}else tm=bt+7*3600;
    if(s.time.includes(tm))marks.push({time:tm,position:h.side==='short'?'aboveBar':'belowBar',color:h.state==='triggered'?up:h.state==='alert'?dn:css('--warn'),shape:h.side==='short'?'arrowDown':'arrowUp',text:h.pattern});}
  /* bản 4.17: lệnh backtest đang soát (window.__rsMark do khối Nghiên cứu lặp đặt): đường vào/stop + mũi tên tín hiệu, vào, thoát */
  {const rm=window.__rsMark;if(rm&&rm.sym===sym&&s.daily){const dd=t=>typeof t==='string'?t:new Date(Math.floor((t+(u.off||0))/86400)*86400e3).toISOString().slice(0,10);
    cs.createPriceLine({price:rm.entry,color:css('--accent-2'),lineWidth:1,lineStyle:0,axisLabelVisible:true,title:'Vào (backtest)'});
    cs.createPriceLine({price:rm.stop,color:dn,lineWidth:1,lineStyle:0,axisLabelVisible:true,title:'Stop (backtest)'});
    [[rm.sig,'belowBar','arrowUp',css('--warn'),'Tín hiệu'],[rm.ent,'belowBar','arrowUp',css('--accent-2'),'Vào'],[rm.ex,'aboveBar','arrowDown',rm.R>=0?up:dn,'Thoát'+(rm.R!=null?' '+(rm.R>0?'+':'')+String(rm.R).replace('.',',')+'R':'')]].forEach(([t,pos,shape,color,text])=>{
      if(t==null)return;const tm=dd(t);if(s.time.includes(tm))marks.push({time:tm,position:pos,color,shape,text});});}}
  if(window.__v3marks)marks.push(...window.__v3marks(sym,u,s));marks.sort((a,b)=>a.time<b.time?-1:a.time>b.time?1:0);if(marks.length)cs.setMarkers(marks);
  /* ô phụ */
  subs.forEach((x,k)=>{const d=TVI[x.t],el=box.querySelector('.tv-sub[data-id="'+x.id+'"]'),last=k===subs.length-1;
    const co=chartOpts({timeScale:tsOpt(last),rightPriceScale:Object.assign({},psOpt,{scaleMargins:{top:.12,bottom:.1}})});co.layout=Object.assign({},co.layout,{attributionLogo:false});
    const c=LW.createChart(el.querySelector('.tv-pc'),co);TV.charts.push(c);
    const outs=d.f(s,x.p);TV.vals[x.id]=outs;const pfs=d.dp==='p'?{type:'price',precision:Math.min(dprec+1,6),minMove:Math.pow(10,-Math.min(dprec+1,6))}:d.dp==='v'?{type:'volume'}:{type:'price',precision:2,minMove:.01};
    const rg=d.rg?()=>({priceRange:{minValue:d.rg[0],maxValue:d.rg[1]}}):undefined;
    TV.sers[x.id]=outs.map((v,j)=>{const o=d.out[j];if(j>0&&!v.some(TVF))return null;if(o[1]==='hist'){const hu=tvCol(x.c[2]||'--up'),hd=tvCol(x.c[3]||'--down');const hsr=c.addHistogramSeries({priceLineVisible:false,lastValueVisible:false,priceFormat:pfs,visible:!!x.vis});
        hsr.setData(tvLD(s,v,(y,i)=>hexA(y>=0?hu:hd,i>0&&TVF(v[i-1])&&Math.abs(y)<Math.abs(v[i-1])?.32:.62)));return hsr;}
      const ls=c.addLineSeries({color:tvCol(x.c[j]),lineWidth:o[2]||1.5,priceLineVisible:false,lastValueVisible:j===0,crosshairMarkerVisible:j===0,priceFormat:pfs,visible:!!x.vis,autoscaleInfoProvider:rg});ls.setData(tvLD(s,v));
      if(j===0)(x.lv||[]).forEach(L=>{if(L.on)ls.createPriceLine({price:L.v,color:tvCol(L.c)||css('--line-3'),lineWidth:1,lineStyle:L.s,axisLabelVisible:true,title:String(L.v)});});return ls;});
    TV.sers[x.id]=TV.sers[x.id].filter(Boolean);TV.subs.push({x,c,el,ser:TV.sers[x.id][0]});});
  /* đồng bộ trục thời gian + con trỏ giữa các ô */
  TV.charts.forEach(c=>c.timeScale().subscribeVisibleLogicalRangeChange(r=>{if(!r)return;TV.charts.forEach(o=>{if(o!==c){const q=o.timeScale().getVisibleLogicalRange();if(!q||Math.abs(q.from-r.from)>1e-6||Math.abs(q.to-r.to)>1e-6)o.timeScale().setVisibleLogicalRange(r);}});drwSched();}));
  const idx=new Map(s.time.map((t,i)=>[t,i]));let xb=false;
  const panes=[[ch,cs,i=>hs.c[i]]].concat(TV.subs.map(p=>[p.c,p.ser,i=>{const v=TV.vals[p.x.id];for(const a of v)if(a&&TVF(a[i]))return a[i];return null;}]));
  panes.forEach(([c])=>c.subscribeCrosshairMove(p=>{if(xb)return;xb=true;try{const i=p&&p.time!=null?idx.get(p.time):undefined;
    panes.forEach(([o,sr,vf])=>{if(o===c)return;const v=i!=null?vf(i):null;if(v==null)o.clearCrosshairPosition();else o.setCrosshairPosition(v,p.time,sr);});
    tvLegend(i!=null?i:s.c.length-1);if(c===ch)drwSched();}finally{xb=false;}}));
  tvLegend(s.c.length-1);
  /* thước giá các ô thẳng hàng; vẽ lại hình vẽ khi đổi kích thước */
  requestAnimationFrame(()=>{let w=76;TV.charts.forEach(c=>{try{w=Math.max(w,c.priceScale('right').width());}catch(e){}});TV.charts.forEach(c=>c.applyOptions({rightPriceScale:{minimumWidth:Math.ceil(w)}}));drwSched();});
  ch.timeScale().subscribeSizeChange(drwSched);
  drwAttach(sym);
  tvRange();
  /* đầu thanh công cụ + thống kê + nguồn */
  const n=s.c.length,lc=s.c[n-1],pc=n>1?s.c[n-2]:lc,chg=YLD.has(u.k)?(lc-pc)*100:(lc/pc-1)*100;$('ch-px').textContent=px(u.k,lc);$('ch-ch').className='num '+cls(chg);
  $('ch-ch').textContent=(lc-pc>=0?'+':'−')+nf(Math.abs(lc-pc),dprec>4?4:dprec)+' ('+(YLD.has(u.k)?bp(chg):pct(chg))+')';
  const d1=s.daily&&MK.tf==='1d';const st=[];const k52=d1?Math.max(0,n-252):Math.max(0,n-100);const hi=Math.max(...s.h.slice(k52)),lo=Math.min(...s.l.slice(k52));
  st.push([d1?'Đỉnh 52 tuần':'Đỉnh 100 nến',px(u.k,hi)],[d1?'Cách đỉnh 52 tuần':'Cách đỉnh',pct((lc/hi-1)*100)],[d1?'Từ đáy 52 tuần':'Từ đáy 100 nến',pct((lc/lo-1)*100)]);
  const adr=[];for(let i=Math.max(1,n-20);i<n;i++)adr.push((s.h[i]/s.l[i]-1)*100);st.push(['ADR 20 nến',nf(adr.reduce((a,b)=>a+b,0)/Math.max(adr.length,1),2)+'%']);
  const rv2=rsi(cl,14);st.push(['RSI 14',nf(rv2[n-1],1)]);const e200=ema(cl,200);st.push(['So với EMA200',e200[n-1]?pct((lc/e200[n-1]-1)*100):'chưa đủ 200 nến']);
  $('ch-stats').innerHTML=st.map(([a,b])=>'<div><span>'+a+'</span><b class="num">'+b+'</b></div>').join('');
  const lastT=typeof s.time[n-1]==='string'?dmyy(s.time[n-1]):new Date(s.time[n-1]*1000).toISOString().slice(0,16).replace('T',' ')+' (giờ VN)',fT=typeof s.time[0]==='string'?dmyy(s.time[0]):new Date(s.time[0]*1000).toISOString().slice(0,10).split('-').reverse().join('/');
  $('ch-src').innerHTML='Nguồn '+esc(u.src)+' · '+nf(n,0)+' nến từ '+fT+' · nến cuối '+lastT+(s.live?' · <b>nến cuối đang chạy lúc lấy dữ liệu</b> (bộ lọc chỉ dùng nến đã đóng)':'')+' · lấy lúc '+(u.hist?(u.m==='vn'?'29/10/2026 ~09:00 (Entrade, phần nối 08–28/10; phần trước lấy từ file nến project)':'29/10/2026 ~13:00 (Binance, phần nối 08–29/10; phần trước lấy từ file nến project)'):esc({crypto:D.meta.fetched.binance,vn:D.meta.fetched.vn}[u.m]||D.meta.fetched.yahoo))+(u.m==='vn'?' · giá theo đơn vị nguồn (thường nghìn đồng)':'')+(u.m==='us'?' · giá đã điều chỉnh chia tách, chưa điều chỉnh cổ tức':'')+(u.hp?' · nến trước '+dmyy(u.hp)+' nối từ file nến lưu trữ MDB1 (đoạn trùng khớp giá đóng cửa; xem mục Dữ liệu)':(D.meta.history&&D.meta.history.note&&s.daily&&((u.m==='vn'&&s.time[0]<'2025-04-21')||(u.m==='crypto'&&s.time[0]<'2025-06-17')))?' · nến trước '+(u.m==='vn'?'21/04/2025':'17/06/2025')+' nối từ file nến project (đoạn trùng khớp giá đóng cửa; xem mục Dữ liệu)':'');
  $('tv-tz').textContent=intr?'giờ VN (UTC+7)':'nến ngày theo giờ sàn';
  const sg=(MK.hits||[]).length;$('tv-sgn').textContent=sg?String(sg):'';tvSymNews(sym,u);tvBars();}
function tvSubH(){return innerWidth<760?96:118;}

/* ---------- chú giải ---------- */
function tvLegend(i){const s=TV.hs,u=TV.u,x0=TV.s;if(!s)return;const n=s.c.length;if(i<0||i>=n)i=n-1;const prev=i>0?x0.c[i-1]:x0.o[i],ch=YLD.has(u.k)?(x0.c[i]-prev)*100:(x0.c[i]/prev-1)*100,fv=v=>px(u.k,v),line=['l','a','bl'].includes(MK.ty);
  const tl=typeof s.time[i]==='string'?dmyy(s.time[i]):new Date(s.time[i]*1000).toISOString().slice(0,16).replace('T',' ').split(' ').map((p,k)=>k?p:p.split('-').reverse().join('/')).join(' ');
  const TFL={'1h':'1 giờ','4h':'4 giờ','1d':'1 ngày','1w':'1 tuần','1M':'1 tháng'};const [lab]=rowLabel(TV.sym,u);
  let h='<div class="tvl-h"><span class="tvl-sym"><b>'+esc(lab)+'</b> · '+(TFL[MK.tf]||MK.tf)+' · '+esc(u.src)+'</span><span class="tvl-t">'+tl+'</span>'+
    (line?'<span>C <b>'+fv(s.c[i])+'</b></span>':'<span>O <b>'+fv(s.o[i])+'</b></span><span>H <b>'+fv(s.h[i])+'</b></span><span>L <b>'+fv(s.l[i])+'</b></span><span>C <b>'+fv(s.c[i])+'</b></span>')+
    '<span class="'+cls(ch)+'">'+(YLD.has(u.k)?bp(ch):pct(ch))+'</span></div>';
  const row=(x,vals,main)=>{const d=TVI[x.t],nm=x.t==='vol'?'Khối lượng'+(x.p.ma>0?' · MA '+x.p.ma:''):x.t==='ent'?'Lệnh Entry (backtest)':tvLabel(x);
    const vs=(vals||[]).map((a,j)=>{if(j>0&&!(a||[]).some(TVF))return '';if(x.t==='vol'&&j===0)return '<b style="color:'+(x0.c[i]>=x0.o[i]?css('--up'):css('--down'))+'">'+tvVol(a[i])+'</b>';const o=d.out[x.t==='vol'?0:j];if(!o)return '';
      const col=o[1]==='hist'?(TVF(a[i])&&a[i]<0?tvCol(x.c[3]||'--down'):tvCol(x.c[2]||'--up')):tvCol(x.c[j]||x.c[0]);return '<b style="color:'+col+'">'+tvFmt(x,j,a[i])+'</b>';}).join(' ');
    return '<div class="tvl-r'+(x.vis?'':' off')+'" data-id="'+x.id+'"><button type="button" class="tvl-n" data-a="set" title="Cài đặt '+esc(nm)+'">'+esc(nm)+'</button><span class="tvl-v num">'+(x.vis?vs:'')+'</span><span class="tvl-a">'+
      '<button type="button" data-a="vis" aria-label="'+(x.vis?'Ẩn':'Hiện')+' '+esc(nm)+'" title="'+(x.vis?'Ẩn':'Hiện')+'">'+(x.vis?TVSVG.eye:TVSVG.eyeoff)+'</button>'+(d.p.length?'<button type="button" data-a="set" aria-label="Cài đặt '+esc(nm)+'" title="Cài đặt">'+TVSVG.gear+'</button>':'')+
      '<button type="button" data-a="del" aria-label="Xóa '+esc(nm)+'" title="Xóa">'+TVSVG.x+'</button></span></div>';};
  const hasV=x0.v.some(v=>v>0);
  const mi=TV.inds.filter(x=>{const d=TVI[x.t];return d.pane!=='sub'&&(!d.needV||hasV);});
  h+=mi.map(x=>row(x,TV.vals[x.id])).join('');
  /* nút thu/mở danh sách chỉ báo kiểu TradingView: mở = mũi tên lên dưới danh sách; thu = mũi tên xuống + số chỉ báo */
  if(mi.length)h+='<button type="button" class="tvl-tg tvl-col" data-a="min" aria-expanded="'+!TV.legMin+'" title="'+(TV.legMin?'Hiện':'Thu gọn')+' danh sách chỉ báo">'+
    (TV.legMin?'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><span>'+mi.length+'</span>':'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>')+'</button>';
  $('ch-leg').innerHTML=h;$('ch-leg').classList.toggle('min',!!TV.legMin);
  TV.subs.forEach(p=>{p.el.querySelector('.tv-leg').innerHTML=row(p.x,TV.vals[p.x.id]);});}

/* ---------- khoảng nhìn ---------- */
const TVR=[['5d','5N',5,'5 ngày'],['1m','1T',30.44,'1 tháng'],['3m','3T',91.31,'3 tháng'],['6m','6T',182.6,'6 tháng'],['ytd','YTD',0,'Từ đầu năm'],['1y','1N',365.25,'1 năm'],['5y','5N',1826.2,'5 năm'],['all','Tất cả',0,'Toàn bộ lịch sử trong trang']];
function tvBars(){$('ch-rng').innerHTML=TVR.map(([k,l,,t])=>'<button type="button" data-r="'+k+'" aria-pressed="'+(TV.rk===k)+'" title="'+t+'">'+(k==='5d'?'5 ngày':l)+'</button>').join('');
  $('tv-pct').setAttribute('aria-pressed',String(!!TV.pct));$('ch-log').setAttribute('aria-pressed',String(!!MK.log));$('tv-auto').setAttribute('aria-pressed',String(!!TV.auto));
  const t=TVT.find(x=>x[0]===MK.ty)||TVT[0];$('tv-ty').innerHTML=TVICO[t[0]]+'<span>'+t[1]+'</span>';}
function tvRange(){const ch=TV.main,s=TV.s;if(!ch||!s)return;const n=s.c.length,T=TVX.T,ts=ch.timeScale();
  /* bản 4.42 (03/12/2026): giữ khung nhìn khi vẽ lại cùng dữ liệu (tvRe: tải xong lệnh Entry, thêm chỉ báo) — trước đây vẽ lại đưa về 6 tháng gần nhất,
     làm mất điểm vào lệnh backtest (vd. lệnh 2012 mở ra lại thấy nến cuối 02/12/2026). Điểm vào lệnh (MK.focus) giữ trong TV.foc tới khi đổi mã hoặc bấm khoảng nhìn. */
  if(TV.keep&&TV.keep.s===s&&TV.keep.r){const r=TV.keep.r;TV.keep=null;ts.setVisibleLogicalRange(r);return;}
  if(MK.focus&&s.daily){const rm=window.__rsMark,ex=rm&&rm.sym===TV.sym?rm.ex:null;
    TV.foc={sym:TV.sym,t:tsec(MK.focus),te:ex==null?null:typeof ex==='string'?tsec(ex.slice(0,10)):Math.floor(ex/86400)*86400};MK.focus=null;
    if(TV.foc.t<TVX.T[0]&&typeof tvToast==='function')tvToast('Trang chỉ có nến '+TV.sym+' từ '+new Date(TVX.T[0]*1000).toISOString().slice(0,10).split('-').reverse().join('/')+' — ngày vào lệnh nằm trước dữ liệu');}
  if(TV.foc&&(TV.foc.sym!==TV.sym||!s.daily))TV.foc=null;
  if(TV.foc){const i=Math.round(t2i(TV.foc.t)),j=TV.foc.te!=null?Math.round(t2i(TV.foc.te))+15:0,from=Math.max(-2,i-80);let to=Math.min(n+6,Math.max(i+60,j));if(to<from+20)to=Math.min(n+6,from+140);ts.setVisibleLogicalRange({from,to});return;}
  if(TV.rk==='all'){ts.fitContent();return;}const last=T[n-1];let from;
  if(TV.rk==='ytd'){const y=new Date(last*1000).getUTCFullYear();from=Date.UTC(y,0,1)/1000;}else from=last-(TVR.find(x=>x[0]===TV.rk)||TVR[3])[2]*86400;
  let lo=0,hi=n-1;while(lo<hi){const m=(lo+hi)>>1;if(T[m]>=from)hi=m;else lo=m+1;}let i=lo;const minB=MK.tf==='1M'?12:MK.tf==='1w'?20:20;if(n-1-i<minB)i=Math.max(0,n-1-minB);
  const span=n-1-i;ts.setVisibleLogicalRange({from:i-.5,to:n-1+Math.max(3,Math.round(span*.07))});}

/* ---------- hộp chỉ báo ---------- */
function tvDlg(cls2,title,inner){const w=document.createElement('div');w.className='tv-dlg '+cls2;w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',title);
  w.innerHTML='<div class="tv-dlg-box"><div class="tv-dlg-h"><b>'+title+'</b><button type="button" class="tv-x" data-x aria-label="Đóng">'+TVSVG.x+'</button></div>'+inner+'</div>';
  const close=()=>{w.remove();document.removeEventListener('keydown',k);};const k=e=>{if(e.key==='Escape'){e.preventDefault();close();}};
  w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-x]'))close();});document.addEventListener('keydown',k);document.body.append(w);w.close=close;return w;}
function tvIndOpen(){if(document.querySelector('.tv-dlg'))return;let cat='all',q='';
  const w=tvDlg('tv-ind','Chỉ báo','<div class="tv-dlg-s"><input class="inp" id="tvi-q" type="search" placeholder="Tìm chỉ báo (RSI, Bollinger, MACD…)" aria-label="Tìm chỉ báo" autocomplete="off"></div><div class="tv-dlg-b"><nav class="tv-cat" id="tvi-c" role="tablist" aria-label="Nhóm"></nav><div class="tv-il" id="tvi-l" role="list"></div></div><div class="tv-dlg-f"><span class="lbl">Đang dùng</span><div id="tvi-u" class="tv-used"></div></div>');
  const draw=()=>{w.querySelector('#tvi-c').innerHTML=TVCAT.map(([k,t])=>'<button type="button" role="tab" data-c="'+k+'" aria-selected="'+(k===cat)+'">'+t+'</button>').join('');
    const qq=q.toLowerCase();const ks=Object.keys(TVI).filter(k=>(cat==='all'||TVI[k].cat===cat)&&(!qq||(TVI[k].nm+' '+TVI[k].sh+' '+TVI[k].d).toLowerCase().includes(qq)));
    w.querySelector('#tvi-l').innerHTML=ks.map(k=>{const d=TVI[k],n=TV.inds.filter(x=>x.t===k).length;return '<button type="button" class="tv-ii" role="listitem" data-k="'+k+'"><span class="tv-ii-sh">'+esc(d.sh)+'</span><span class="tv-ii-t"><b>'+esc(d.nm)+'</b><small>'+esc(d.d)+'</small></span><span class="tv-ii-p">'+(d.pane==='sub'?'ô riêng':d.pane==='mark'?'đánh dấu':'trên giá')+(n?' · đang dùng '+n:'')+'</span></button>';}).join('')||'<p class="muted" style="padding:16px">Không có chỉ báo khớp.</p>';
    w.querySelector('#tvi-u').innerHTML=TV.inds.map(x=>'<span class="tv-chip">'+esc(x.t==='vol'?'Khối lượng':x.t==='ent'?'Lệnh Entry':tvLabel(x))+'<button type="button" data-del="'+x.id+'" aria-label="Xóa">'+TVSVG.x+'</button></span>').join('')||'<span class="muted">chưa có</span>';};
  draw();const inp=w.querySelector('#tvi-q');inp.focus();inp.addEventListener('input',()=>{q=inp.value.trim();draw();});
  w.addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(c){cat=c.dataset.c;draw();return;}const it=e.target.closest('[data-k]');if(it){tvAdd(it.dataset.k);draw();tvToast('Đã thêm '+TVI[it.dataset.k].nm);return;}
    const dl=e.target.closest('[data-del]');if(dl){tvDel(dl.dataset.del);draw();}});}
function tvAdd(t){const d=TVI[t];if(t==='vol'||t==='ent'){if(TV.inds.some(x=>x.t===t))return;}const p={};d.p.forEach(([k,,def])=>p[k]=def);
  let c=d.col.slice();if(d.pane==='main'&&c.length===1){const used=new Set(TV.inds.map(x=>x.c[0]));const pal=['--s1','--s4','--s5','--s3','--s6','--s7','--s2'];c=[pal.find(z=>!used.has(z))||c[0]];}
  TV.inds.push({id:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t,p,c,vis:1,h:0,lv:(d.lv||[]).map(TVLV)});tvSaveInd();tvRe();}
function tvDel(id){TV.inds=TV.inds.filter(x=>x.id!==id);tvSaveInd();tvRe();}
addEventListener('hashchange',()=>{if(!/^#\/thi-truong/.test(location.hash))TV.foc=null;});
function tvRe(){if(!TV.s||!TV.u)return;let r=null;try{r=TV.main&&TV.main.timeScale().getVisibleLogicalRange();}catch(e){}TV.keep=r?{s:TV.s,r:{from:r.from,to:r.to}}:null;try{tvRender(TV.s,TV.u,TV.sym);}finally{TV.keep=null;}}
function tvSetOpen(id){const x=TV.inds.find(z=>z.id===id);if(!x)return;const d=TVI[x.t];const toHex=c=>{const v=tvCol(c)||'#888888';return /^#[0-9a-f]{6}$/i.test(v)?v:'#888888';};
  const f=d.p.map(([k,l,def,mn,mx,st])=>k==='src'?'<label class="tv-f"><span>'+l+'</span><select class="inp" data-p="src">'+TVSRC.map(([a,b])=>'<option value="'+a+'"'+(x.p.src===a?' selected':'')+'>'+b+'</option>').join('')+'</select></label>'
    :'<label class="tv-f"><span>'+l+'</span><input class="inp num" type="number" data-p="'+k+'" value="'+x.p[k]+'" min="'+mn+'" max="'+mx+'" step="'+st+'"></label>').join('');
  const outs=(x.t==='vol'?[['MA']]:d.out).map((o,j)=>o[1]==='hist'?'':'<label class="tv-f tv-fc"><span>Màu '+esc(o[0])+'</span><input type="color" data-c="'+j+'" value="'+toHex(x.c[j]||x.c[0])+'"></label>').join('')+
    (d.out.some(o=>o[1]==='hist')?'<label class="tv-f tv-fc"><span>Cột dương</span><input type="color" data-c="2" value="'+toHex(x.c[2]||'--up')+'"></label><label class="tv-f tv-fc"><span>Cột âm</span><input type="color" data-c="3" value="'+toHex(x.c[3]||'--down')+'"></label>':'');
  const lvRow=L=>'<div class="tv-lvr"><input class="inp num" type="number" data-lvv step="any" value="'+L.v+'"><input type="color" data-lvc data-lvc0="'+esc(L.c)+'" value="'+toHex(L.c)+'">'+
    '<select class="inp" data-lvs>'+[[0,'Liền'],[2,'Đứt'],[1,'Chấm'],[3,'Đứt dài']].map(([v,t])=>'<option value="'+v+'"'+(+L.s===v?' selected':'')+'>'+t+'</option>').join('')+'</select>'+
    '<label class="tv-lvon"><input type="checkbox" data-lvon'+(L.on?' checked':'')+'><span>Hiện</span></label><button type="button" class="v3-btn" data-lvx aria-label="Xóa mức">✕</button></div>';
  const lvs='<div class="tv-fs"><div class="tv-sh">Mức ngưỡng</div><div id="tv-lvl">'+(x.lv||[]).map(lvRow).join('')+'</div>'+
    '<button type="button" class="v3-btn" data-lvadd>+ Thêm mức</button></div>';
  const w=tvDlg('tv-set','Cài đặt · '+esc(d.nm),'<div class="tv-dlg-p">'+(f?'<div class="tv-fs"><div class="tv-sh">Tham số</div>'+f+'</div>':'')+(outs?'<div class="tv-fs"><div class="tv-sh">Kiểu hiển thị</div>'+outs+'</div>':'')+lvs+'<p class="tv-note">'+esc(d.d)+'</p></div>'+
    '<div class="tv-dlg-f tv-dlg-act">'+(d.p.length?'<button type="button" class="v3-btn" data-def>Mặc định</button>':'')+'<button type="button" class="v3-btn" data-vis>'+(x.vis?'Ẩn':'Hiện')+'</button><button type="button" class="v3-btn" data-rm>Xóa</button><span class="grow"></span><button type="button" class="v3-btn" data-x>Hủy</button><button type="button" class="v3-btn pri" data-ok>Áp dụng</button></div>');
  w.addEventListener('click',e=>{if(e.target.closest('[data-vis]')){x.vis=x.vis?0:1;tvSaveInd();w.close();tvRe();return;}if(e.target.closest('[data-rm]')){w.close();tvDel(x.id);return;}
    const lx=e.target.closest('[data-lvx]');if(lx){lx.closest('.tv-lvr').remove();return;}
    if(e.target.closest('[data-lvadd]')){w.querySelector('#tv-lvl').insertAdjacentHTML('beforeend',lvRow(TVLV(0)));return;}
    if(e.target.closest('[data-def]')){d.p.forEach(([k,,def])=>{const el=w.querySelector('[data-p="'+k+'"]');if(el)el.value=def;});d.col.forEach((c,j)=>{const el=w.querySelector('[data-c="'+j+'"]');if(el)el.value=toHex(c);});
      w.querySelector('#tv-lvl').innerHTML=(d.lv||[]).map(v=>lvRow(TVLV(v))).join('');return;}
    if(e.target.closest('[data-ok]')){d.p.forEach(([k,,def,mn,mx])=>{const el=w.querySelector('[data-p="'+k+'"]');if(!el)return;if(k==='src')x.p.src=el.value;else{let v=parseFloat(String(el.value).replace(',','.'));if(!isFinite(v))v=def;x.p[k]=Math.min(mx,Math.max(mn,v));}});
      w.querySelectorAll('[data-c]').forEach(el=>{x.c[+el.dataset.c]=el.value;});
      x.lv=[...w.querySelectorAll('#tv-lvl .tv-lvr')].map(r=>{const ce=r.querySelector('[data-lvc]'),c0=ce.dataset.lvc0||'';
        return {v:parseFloat(String(r.querySelector('[data-lvv]').value).replace(',','.')),c:(c0&&ce.value===toHex(c0))?c0:ce.value,s:+r.querySelector('[data-lvs]').value,on:r.querySelector('[data-lvon]').checked?1:0};}).filter(L=>isFinite(L.v));
      tvSaveInd();w.close();tvRe();}});
  const first=w.querySelector('input,select');if(first)first.focus();}
function tvToast(t){let el=document.querySelector('.tv-toast');if(!el){el=document.createElement('div');el.className='tv-toast';el.setAttribute('role','status');document.body.append(el);}el.textContent=t;el.classList.add('on');clearTimeout(tvToast.t);tvToast.t=setTimeout(()=>el.classList.remove('on'),1600);}

/* ---------- tin theo mã (khung bên phải) ---------- */
function tvSymNews(sym,u){const items=newsItems(),out=[];const rev={};Object.keys(NXT).forEach(k=>NXT[k][2].forEach(id=>{(rev[marketKey(id)]=rev[marketKey(id)]||[]).push(k);(rev[id]=rev[id]||[]).push(k);}));
  const words=[sym];if(u.m==='crypto')words.push(sym.replace(/USDT$/,''),({BTCUSDT:'Bitcoin',ETHUSDT:'Ethereum',SOLUSDT:'Solana',XRPUSDT:'XRP',BNBUSDT:'BNB',DOGEUSDT:'Dogecoin'})[sym]||'');
  NXC.forEach(([w,id])=>{if(id===sym||marketKey(id)===sym)words.push(w.trim());});const nm=u.n&&u.m==='us'?String(u.n).split(/[ ,.]/)[0]:'';if(nm&&nm.length>3)words.push(nm);
  const re=words.filter(w=>w&&w.length>=2).map(w=>new RegExp('(^|[^A-Za-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^A-Za-z0-9])',w.length<=4?'':'i'));
  const tops=rev[sym]||(u.m==='vn'?['vn']:u.m==='crypto'?['crypto']:[]);
  items.forEach(i=>{const hit=re.some(r=>r.test(i.t)||r.test(i.vi||''));if(hit)out.push([i,1]);else if(tops.includes(i.r))out.push([i,0]);});
  const n1=out.filter(x=>x[1]).length;$('tv-nwn').textContent=out.length?String(out.length):'';
  $('tv-news').innerHTML=out.length?'<div class="tv-sh">'+(n1?n1+' tin nhắc tới mã này':'Không có tin nhắc trực tiếp tới mã này')+(out.length>n1?' · '+(out.length-n1)+' tin cùng chủ đề':'')+'</div><ul class="tv-nl">'+out.slice(0,40).map(([i,d])=>'<li'+(d?' class="hit"':'')+'><time class="num">'+vnTime(i.d)+'<br>'+vnDay(i.d)+'</time><div><a href="'+nxGq(i.t)+'" target="_blank" rel="noopener noreferrer">'+esc(i.vi||i.t)+'</a><span class="src">'+esc(i.s)+' · '+NXT[i.r][0]+(d?'':' · cùng chủ đề')+'</span></div></li>').join('')+'</ul><p class="tv-note">Tiêu đề Google News RSS lấy '+esc((D.news&&D.news.fetched_vn)||'')+'; khớp theo tên mã/công ty trong tiêu đề và theo chủ đề. <a class="lnk" href="#/tin">Mở Dòng tin →</a></p>'
    :'<p class="tv-note">Chưa có tin trong bộ tiêu đề hiện tại (lấy '+esc((D.news&&D.news.fetched_vn)||'')+') nhắc tới mã này. <a class="lnk" href="#/tin">Mở Dòng tin →</a></p>';}

/* ---------- khởi tạo điều khiển ---------- */
function tvSide(t){TV.tab=t;store.set('tv-tab',t);document.querySelectorAll('#tv-stabs [data-t]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===t)));document.querySelectorAll('#tv-side .tv-sp').forEach(p=>p.hidden=p.dataset.p!==t);}
function tvInit(){tvSide(TV.tab);drwBar();drwInit();tvBars();
  $('tv-stabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)tvSide(b.dataset.t);});
  $('ch-sigs').addEventListener('click',e=>{const b=e.target.closest('[data-hi]');if(!b)return;const h=MK.hits[+b.dataset.hi];MK.sigSel=+b.dataset.hi;if(h.timeframe!==MK.tf)go('#/thi-truong/'+encodeURIComponent(MK.sym)+'/'+h.timeframe);else drawChart();});
  $('ch-tf').addEventListener('click',e=>{const b=e.target.closest('[data-tf]');if(!b||b.disabled)return;MK.tf=b.dataset.tf;go('#/thi-truong/'+encodeURIComponent(MK.sym)+'/'+MK.tf);});
  $('ch-rng').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;TV.rk=b.dataset.r;TV.foc=null;store.set('tv-rng',TV.rk);tvBars();tvRange();});
  $('tv-goto').addEventListener('change',e=>{const v=e.target.value;if(!v||!TV.main)return;const i=Math.round(t2i(Date.parse(v+'T00:00:00Z')/1000));TV.main.timeScale().setVisibleLogicalRange({from:i-60,to:i+40});});
  const ps=()=>{if(TV.main)TV.main.priceScale('right').applyOptions({mode:TV.pct?2:MK.log?1:0,autoScale:!!TV.auto});tvBars();drwSched();};
  $('ch-log').addEventListener('click',()=>{MK.log=!MK.log;if(MK.log)TV.pct=0;store.set('log',MK.log?1:0);ps();});
  $('tv-pct').addEventListener('click',()=>{TV.pct=TV.pct?0:1;if(TV.pct)MK.log=false;ps();});
  $('tv-auto').addEventListener('click',()=>{TV.auto=TV.auto?0:1;ps();});
  $('tv-ty').addEventListener('click',e=>{e.stopPropagation();const m=$('tv-ty-m');const open=m.hidden;m.hidden=!open;$('tv-ty').setAttribute('aria-expanded',String(open));
    if(open){const r=$('tv-ty').getBoundingClientRect();m.style.left=Math.min(r.left,innerWidth-210)+'px';m.style.top=r.bottom+'px';}
    if(open)m.innerHTML=TVT.map(([k,t])=>'<button type="button" role="menuitemradio" data-ty="'+k+'" aria-checked="'+(MK.ty===k)+'">'+TVICO[k]+'<span>'+t+'</span></button>').join('');});
  $('tv-ty-m').addEventListener('click',e=>{const b=e.target.closest('[data-ty]');if(!b)return;MK.ty=b.dataset.ty;store.set('ty',MK.ty);$('tv-ty-m').hidden=true;$('tv-ty').setAttribute('aria-expanded','false');tvRe();});
  document.addEventListener('click',e=>{if(!e.target.closest('.tv-dd')){const m=$('tv-ty-m');if(m&&!m.hidden){m.hidden=true;$('tv-ty').setAttribute('aria-expanded','false');}}});
  $('tv-ind-b').addEventListener('click',tvIndOpen);$('tv-sym').addEventListener('click',()=>palOpen());$('tv-undo').addEventListener('click',drwUndo);
  $('ch-fs').addEventListener('click',()=>{const p=$('tv');if(document.fullscreenElement)document.exitFullscreen();else if(p.requestFullscreen)p.requestFullscreen().catch(()=>{});});
  document.addEventListener('fullscreenchange',()=>setTimeout(drwSched,60));
  /* bản 4.23: Shift+F bật/tắt toàn màn hình biểu đồ (Thị trường: khung biểu đồ; Tổng quan: khung biểu đồ chính) */
  document.addEventListener('keydown',e=>{if(!e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||(e.key!=='F'&&e.key!=='f'))return;const t=e.target,tg=(t&&t.tagName)||'';
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(tg)||(t&&t.isContentEditable))return;
    if(document.fullscreenElement){e.preventDefault();document.exitFullscreen().catch(()=>{});return;}
    const v=document.querySelector('.view:not([hidden])');let el=null;
    if(v&&v.id==='v-thi-truong')el=$('tv');else if(v&&v.id==='v-tong-quan'){const b=v.querySelector('.mc-box');el=b&&(b.closest('.pn')||b);}
    if(el&&el.requestFullscreen){e.preventDefault();if(!el.classList.contains('fs'))el.classList.add('fs');el.requestFullscreen().catch(()=>{});}});
  $('tv-shot').addEventListener('click',tvShot);
  $('ch-box').addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;if(a.dataset.a==='min'){TV.legMin=TV.legMin?0:1;store.set('tv-legmin',TV.legMin);tvLegend(TV.s.c.length-1);return;}const r=a.closest('[data-id]');if(!r)return;const x=TV.inds.find(z=>z.id===r.dataset.id);if(!x)return;
    if(a.dataset.a==='vis'){x.vis=x.vis?0:1;tvSaveInd();if(x.t==='ent'){tvRe();return;}(TV.sers[x.id]||[]).forEach(q=>q.applyOptions({visible:!!x.vis}));tvLegend(TV.s.c.length-1);}
    else if(a.dataset.a==='set')tvSetOpen(x.id);else if(a.dataset.a==='del')tvDel(x.id);});
  /* kéo đổi chiều cao ô phụ */
  $('ch-box').addEventListener('pointerdown',e=>{const rs=e.target.closest('.tv-rs');if(!rs)return;e.preventDefault();const el=rs.parentElement,x=TV.inds.find(z=>z.id===el.dataset.id),y0=e.clientY,h0=el.offsetHeight;rs.setPointerCapture(e.pointerId);
    const mv=ev=>{const h=Math.max(60,Math.min(420,h0-(ev.clientY-y0)));el.style.height=h+'px';};const upf=ev=>{rs.removeEventListener('pointermove',mv);rs.removeEventListener('pointerup',upf);if(x){x.h=el.offsetHeight;tvSaveInd();}drwSched();};
    rs.addEventListener('pointermove',mv);rs.addEventListener('pointerup',upf);});
  document.addEventListener('keydown',e=>{if($('v-thi-truong').hidden||document.querySelector('.tv-dlg,.v3-pal')||e.target.closest('input,select,textarea'))return;
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='f'||e.key==='F')){e.preventDefault();$('ch-fs').click();}});}
function tvShot(){if(!TV.main)return;const parts=TV.charts.map(c=>c.takeScreenshot());const W=Math.max(...parts.map(c=>c.width)),H=parts.reduce((a,c)=>a+c.height,0);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H+28*devicePixelRatio;const g=cv.getContext('2d');g.fillStyle=css('--surface');g.fillRect(0,0,cv.width,cv.height);let y=0;parts.forEach(c=>{g.drawImage(c,0,y);y+=c.height;});
  const fin=()=>{g.fillStyle=css('--muted');g.font=(11*devicePixelRatio)+'px '+css('--mono');g.fillText('Market Desk · '+TV.sym+' · '+MK.tf+' · '+$('ch-src').textContent.slice(0,140),8*devicePixelRatio,H+18*devicePixelRatio);
    const url=cv.toDataURL('image/png');
    /* bản 4.48: có kho ghi chú thì mở hộp lưu kèm nhận định (notes.js); không có thì giữ hộp xem ảnh cũ */
    if(window.__NT&&typeof __NT.shot==='function'){__NT.shot(url);return;}
    const w=tvDlg('tv-shotd','Ảnh biểu đồ','<div class="tv-dlg-p"><img src="'+url+'" alt="Ảnh biểu đồ '+esc(TV.sym)+'" style="max-width:100%;border-radius:8px;border:1px solid var(--line)"><p class="tv-note">Nhấn giữ hoặc nhấp chuột phải vào ảnh để lưu hoặc sao chép.</p></div>');};
  const ov=$('tv-ov');if(ov&&ov.childNodes.length&&!DRW.hide){const r=ov.getBoundingClientRect(),xml=new XMLSerializer().serializeToString(ov).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="'+r.width+'" height="'+r.height+'"');
    const im=new Image();im.onload=()=>{g.drawImage(im,0,0,r.width*devicePixelRatio,r.height*devicePixelRatio);fin();};im.onerror=fin;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);}else fin();}

/* ============================================================
   CÔNG CỤ VẼ: đường xu hướng, tia, đường ngang/dọc, kênh, Fibonacci, hộp, vị thế, đo, chữ
   Neo theo thời gian + giá (không phụ thuộc khung), lưu riêng từng mã trong trình duyệt.
   ============================================================ */
const DRT=[
  ['cursor','Con trỏ','Esc','<path d="M12 3v18M3 12h18" stroke-width="1.4"/>'],
  ['trend','Đường xu hướng','Alt+T','<path d="M5 19 19 5"/><circle cx="5" cy="19" r="1.8" fill="currentColor"/><circle cx="19" cy="5" r="1.8" fill="currentColor"/>'],
  ['ray','Tia','','<path d="M5 19 21 3"/><circle cx="5" cy="19" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>'],
  ['ext','Đường mở rộng','','<path d="M2 22 22 2"/><circle cx="8" cy="16" r="1.8" fill="currentColor"/><circle cx="16" cy="8" r="1.8" fill="currentColor"/>'],
  ['hline','Đường ngang','Alt+H','<path d="M2 12h20"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>'],
  ['hray','Tia ngang','Alt+J','<path d="M7 12h15"/><circle cx="7" cy="12" r="1.8" fill="currentColor"/>'],
  ['vline','Đường dọc','Alt+V','<path d="M12 2v20"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>'],
  ['chan','Kênh song song','','<path d="M3 15 15 3M9 21 21 9"/>'],
  ['fib','Fibonacci thoái lui','Alt+F','<path d="M3 4h18M3 9h14M3 13h18M3 17h12M3 21h18" stroke-width="1.3"/>'],
  ['rect','Hình chữ nhật','Alt+R','<rect x="4" y="6" width="16" height="12" rx="1"/>'],
  ['long','Vị thế mua','','<path d="M4 4h16v8H4z" fill="currentColor" fill-opacity=".18"/><path d="M4 12h16v8H4z"/><path d="M8 9l4-3 4 3" />'],
  ['short','Vị thế bán','','<path d="M4 12h16v8H4z" fill="currentColor" fill-opacity=".18"/><path d="M4 4h16v8H4z"/><path d="M8 15l4 3 4-3"/>'],
  ['measure','Đo giá và thời gian','Alt+M','<path d="M4 20 20 4M7 17l2 2M10 14l2 2M13 11l2 2M16 8l2 2"/>'],
  ['text','Chữ ghi chú','','<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'],
];
const DRX=[['magnet','Nam châm: bám giá O/H/L/C','<path d="M6 3v8a6 6 0 0 0 12 0V3h-4v8a2 2 0 0 1-4 0V3z"/>'],['lock','Khóa mọi hình vẽ','<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'],['hide','Ẩn mọi hình vẽ','<path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6"/>'],['clear','Xóa mọi hình vẽ của mã này','<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>']];
const NPTS={trend:2,ray:2,ext:2,hline:1,hray:1,vline:1,chan:3,fib:2,rect:2,long:2,short:2,measure:2,text:1};
const DRW={tool:'cursor',list:[],sel:null,sym:null,undo:[],tmp:null,magnet:store.get('tv-mag',0)?1:0,lock:0,hide:0,raf:0,drag:null,clr:0};
const DRC=['#c8a86b','#e7e4dd','#6f9fe0','#3fb393','#e8716a','#a291e8'];
const drwIco=p=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
function drwBar(){$('tv-draw').innerHTML=DRT.map(([k,t,hk,p])=>'<button type="button" class="tv-dt" data-tool="'+k+'" aria-pressed="'+(DRW.tool===k)+'" title="'+t+(hk?' ('+hk+')':'')+'" aria-label="'+t+'">'+drwIco(p)+'</button>'+(k==='cursor'||k==='vline'||k==='fib'||k==='short'?'<span class="tv-dsep" aria-hidden="true"></span>':'')).join('')+
  DRX.map(([k,t,p])=>'<button type="button" class="tv-dt'+(k==='clear'&&DRW.clr?' warn':'')+'" data-x="'+k+'" aria-pressed="'+(k==='magnet'?!!DRW.magnet:k==='lock'?!!DRW.lock:k==='hide'?!!DRW.hide:false)+'" title="'+(k==='clear'&&DRW.clr?'Bấm lần nữa để xóa hết':t)+'" aria-label="'+t+'">'+drwIco(p)+'</button>').join('');}
function drwTool(k){DRW.tool=k;DRW.tmp=null;$('tv-ov').classList.toggle('drawing',k!=='cursor');drwBar();drwRender();}
function drwAttach(sym){if(DRW.sym!==sym){DRW.sym=sym;DRW.list=(store.get('tv-draw-'+sym,[])||[]).filter(d=>d&&NPTS[d.type]&&Array.isArray(d.pts));DRW.undo=[];DRW.sel=null;}DRW.tmp=null;drwSched();}
const drwSave=()=>store.set('tv-draw-'+DRW.sym,DRW.list);
const drwPush=()=>{DRW.undo.push(JSON.stringify(DRW.list));if(DRW.undo.length>60)DRW.undo.shift();};
function drwUndo(){if(!DRW.undo.length){tvToast('Không còn gì để hoàn tác');return;}DRW.list=JSON.parse(DRW.undo.pop());DRW.sel=null;drwSave();drwSched();}
function drwSched(){if(DRW.raf)return;DRW.raf=requestAnimationFrame(()=>{DRW.raf=0;drwRender();});}
function drwGeom(){const ch=TV.main,ser=TV.ser,ov=$('tv-ov');if(!ch||!ser||!ov)return null;const pane=$('tv-p0');let W=0,H=pane.clientHeight;try{W=pane.clientWidth-ch.priceScale('right').width();}catch(e){}if(!(W>0))try{W=ch.timeScale().width();}catch(e){}
  if(TV.subs.length===0){try{H-=ch.timeScale().height();}catch(e){}}return {ch,ser,W,H,ts:ch.timeScale()};}
function drwXY(g,p){const x=g.ts.logicalToCoordinate(t2i(p.t)),y=g.ser.priceToCoordinate(p.p);return [x,y];}
function drwFrom(e,g,raw){const r=$('tv-ov').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let li=g.ts.coordinateToLogical(x);if(li==null)return null;if(!raw)li=Math.round(li);
  let p=g.ser.coordinateToPrice(y);if(p==null)return null;const s=TV.hs,n=s.c.length;
  if(DRW.magnet&&!raw&&li>=0&&li<n){let best=null,bd=1e9;[s.o[li],s.h[li],s.l[li],s.c[li]].forEach(v=>{const yy=g.ser.priceToCoordinate(v);if(yy!=null&&Math.abs(yy-y)<bd){bd=Math.abs(yy-y);best=v;}});if(best!=null&&bd<36)p=best;}
  return {t:i2t(li),p,x,y};}
const svgE=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function drwRender(){const ov=$('tv-ov');if(!ov)return;const g=drwGeom();if(!g||DRW.hide){ov.innerHTML='';drwFt();return;}const {W,H}=g;ov.setAttribute('viewBox','0 0 '+$('tv-p0').clientWidth+' '+$('tv-p0').clientHeight);
  const mono=css('--mono'),fg=css('--fg'),bgc=css('--surface'),up=css('--up'),dn=css('--down'),k=TV.u?TV.u.k:'';const fp=v=>px(k,v);
  let o='<defs><clipPath id="tvclip"><rect x="0" y="0" width="'+W+'" height="'+H+'"/></clipPath></defs><g clip-path="url(#tvclip)">';
  const lab=(x,y,t,col,anc)=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" font-family="'+svgE(mono)+'" font-size="11" text-anchor="'+(anc||'start')+'" paint-order="stroke" stroke="'+bgc+'" stroke-width="3" stroke-linejoin="round">'+svgE(t)+'</text>';
  const ln=(x1,y1,x2,y2,col,w,da)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+col+'" stroke-width="'+w+'"'+(da?' stroke-dasharray="'+da+'"':'')+'/>';
  const ext=(x1,y1,x2,y2,both)=>{const dx=x2-x1,dy=y2-y1;if(Math.abs(dx)<1e-6)return [x1,both?-1e4:y1,x2,dy>0?1e4:-1e4];const m=dy/dx,f=x=>y1+m*(x-x1);const xr=dx>=0?W+50:-50,xl=dx>=0?-50:W+50;return both?[xl,f(xl),xr,f(xr)]:[x1,y1,xr,f(xr)];};
  const all=DRW.list.concat(DRW.tmp?[DRW.tmp]:[]);
  for(const d of all){const col=d.c||DRC[0],w=d.w||1.5,P=d.pts.map(p=>drwXY(g,p));if(P.some(q=>q[0]==null||q[1]==null))continue;const sel=DRW.sel===d.id||d===DRW.tmp;
    let body='',hit='';const [x1,y1]=P[0],[x2,y2]=P[1]||P[0];
    if(d.type==='trend'||d.type==='ray'||d.type==='ext'){const L=d.type==='trend'?[x1,y1,x2,y2]:ext(x1,y1,x2,y2,d.type==='ext');body=ln(...L,col,w);hit=ln(...L,'transparent',12);
      if(d.type==='trend'&&sel){const ch=(d.pts[1].p/d.pts[0].p-1)*100;body+=lab(x2+6,y2-6,(ch>=0?'+':'−')+nf(Math.abs(ch),2)+'%',col);}}
    else if(d.type==='hline'){body=ln(0,y1,W,y1,col,w)+lab(W-6,y1-5,fp(d.pts[0].p),col,'end');hit=ln(0,y1,W,y1,'transparent',12);}
    else if(d.type==='hray'){body=ln(x1,y1,W,y1,col,w)+lab(W-6,y1-5,fp(d.pts[0].p),col,'end');hit=ln(x1,y1,W,y1,'transparent',12);}
    else if(d.type==='vline'){const t=d.pts[0].t,ds=new Date(t*1000).toISOString();body=ln(x1,0,x1,H,col,w)+lab(x1+5,H-8,ds.slice(8,10)+'/'+ds.slice(5,7)+'/'+ds.slice(0,4)+(TV.s&&!TV.s.daily?' '+ds.slice(11,16):''),col);hit=ln(x1,0,x1,H,'transparent',12);}
    else if(d.type==='chan'){const P3=P[2]||P[1],dy=P3[1]-(y1+(y2-y1)*((P3[0]-x1)/((x2-x1)||1)));
      body='<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'L'+x2+' '+(y2+dy)+'L'+x1+' '+(y1+dy)+'Z" fill="'+col+'" fill-opacity=".08" stroke="none"/>'+ln(x1,y1,x2,y2,col,w)+ln(x1,y1+dy,x2,y2+dy,col,w)+ln(x1,y1+dy/2,x2,y2+dy/2,col,1,'4 4');
      hit=ln(x1,y1,x2,y2,'transparent',12)+ln(x1,y1+dy,x2,y2+dy,'transparent',12);if(d.pts[2])P[2]=[(x1+x2)/2,(y1+y2)/2+dy];}
    else if(d.type==='fib'){const L=[0,.236,.382,.5,.618,.786,1],CC=['#8a867e','#e8716a','#d9a441','#3fb393','#47b48e','#6f9fe0','#8a867e'],xa=Math.min(x1,x2),xb=Math.max(x1,x2);
      const pr=l=>d.pts[1].p+(d.pts[0].p-d.pts[1].p)*l;let prevY=null;L.forEach((l,j)=>{const yy=g.ser.priceToCoordinate(pr(l));if(yy==null)return;if(prevY!=null)body+='<rect x="'+xa+'" y="'+Math.min(prevY,yy)+'" width="'+(xb-xa)+'" height="'+Math.abs(yy-prevY)+'" fill="'+CC[j]+'" fill-opacity=".07"/>';
        body+=ln(xa,yy,xb,yy,CC[j],1)+lab(xa+4,yy-4,String(l).replace('.',',')+' ('+fp(pr(l))+')',CC[j]);prevY=yy;});body+=ln(x1,y1,x2,y2,col,1,'3 3');hit='<rect x="'+xa+'" y="'+Math.min(y1,y2)+'" width="'+Math.max(4,xb-xa)+'" height="'+Math.max(4,Math.abs(y2-y1))+'" fill="transparent"/>';}
    else if(d.type==='rect'){const xa=Math.min(x1,x2),ya=Math.min(y1,y2),rw=Math.abs(x2-x1),rh=Math.abs(y2-y1);body='<rect x="'+xa+'" y="'+ya+'" width="'+rw+'" height="'+rh+'" fill="'+col+'" fill-opacity=".1" stroke="'+col+'" stroke-width="'+w+'"/>';hit='<rect x="'+xa+'" y="'+ya+'" width="'+Math.max(rw,6)+'" height="'+Math.max(rh,6)+'" fill="transparent" stroke="transparent" stroke-width="10"/>';}
    else if(d.type==='measure'){const xa=Math.min(x1,x2),ya=Math.min(y1,y2),rw=Math.abs(x2-x1),rh=Math.abs(y2-y1),a=d.pts[0].p,b=d.pts[1].p,ch=(b/a-1)*100,c2=ch>=0?up:dn,bars=Math.round(t2i(d.pts[1].t)-t2i(d.pts[0].t)),days=Math.round((d.pts[1].t-d.pts[0].t)/86400);
      body='<rect x="'+xa+'" y="'+ya+'" width="'+rw+'" height="'+rh+'" fill="'+c2+'" fill-opacity=".12"/>'+ln(x1,(y1+y2)/2,x2,(y1+y2)/2,c2,1,'3 3')+ln((x1+x2)/2,y1,(x1+x2)/2,y2,c2,1,'3 3')+
        '<g>'+lab((x1+x2)/2,(y2<y1?ya-8:ya+rh+16),(b-a>=0?'+':'−')+fp(Math.abs(b-a))+' ('+(ch>=0?'+':'−')+nf(Math.abs(ch),2)+'%) · '+bars+' nến'+(TV.s&&TV.s.daily?' · '+days+' ngày':''),c2,'middle')+'</g>';hit='<rect x="'+xa+'" y="'+ya+'" width="'+Math.max(rw,6)+'" height="'+Math.max(rh,6)+'" fill="transparent"/>';}
    else if(d.type==='long'||d.type==='short'){const e=d.pts[0].p,sp=d.pts[1].p,tp=d.tp!=null?d.tp:e+2*(e-sp),ye=y1,ys=g.ser.priceToCoordinate(sp),yt=g.ser.priceToCoordinate(tp),xa=Math.min(x1,x2),xb=Math.max(x1,x2)||x1+120,rw=Math.max(40,xb-xa);
      if(ys==null||yt==null)continue;const risk=Math.abs(e-sp),rew=Math.abs(tp-e),rr=risk?rew/risk:0;
      body='<rect x="'+xa+'" y="'+Math.min(ye,yt)+'" width="'+rw+'" height="'+Math.abs(yt-ye)+'" fill="'+up+'" fill-opacity=".16"/><rect x="'+xa+'" y="'+Math.min(ye,ys)+'" width="'+rw+'" height="'+Math.abs(ys-ye)+'" fill="'+dn+'" fill-opacity=".16"/>'+ln(xa,ye,xa+rw,ye,col,1.2)+
        lab(xa+4,yt+(yt<ye?-6:14),'Mục tiêu '+fp(tp)+' ('+(tp>=e?'+':'−')+nf(Math.abs(tp/e-1)*100,2)+'%)',up)+lab(xa+4,ys+(ys>ye?14:-6),'Stop '+fp(sp)+' ('+(sp>=e?'+':'−')+nf(Math.abs(sp/e-1)*100,2)+'%)',dn)+
        lab(xa+rw/2,ye-5,(d.type==='long'?'Mua ':'Bán ')+fp(e)+' · R:R '+nf(rr,2),fg,'middle');
      hit='<rect x="'+xa+'" y="'+Math.min(ys,yt)+'" width="'+rw+'" height="'+Math.abs(yt-ys)+'" fill="transparent"/>';P[2]=[xa+rw,yt];P[1]=[xa+rw,ys];P[0]=[xa,ye];}
    else if(d.type==='text'){const t=d.text||'';body='<text x="'+x1+'" y="'+y1+'" fill="'+col+'" font-family="'+svgE(css('--font'))+'" font-size="13" font-weight="600" paint-order="stroke" stroke="'+bgc+'" stroke-width="3.5" stroke-linejoin="round">'+svgE(t)+'</text>';
      hit='<rect x="'+(x1-4)+'" y="'+(y1-15)+'" width="'+(t.length*7.4+8)+'" height="20" fill="transparent"/>';}
    o+='<g class="tvd'+(sel?' sel':'')+'" data-d="'+d.id+'">'+body+(d===DRW.tmp?'':'<g class="tvhit">'+hit+'</g>')+'</g>';
    if(sel&&d!==DRW.tmp&&!d.lock&&!DRW.lock)P.forEach((q,j)=>{if(d.type==='hline'&&j>0)return;o+='<circle class="tvh" data-d="'+d.id+'" data-k="'+j+'" cx="'+q[0]+'" cy="'+q[1]+'" r="5" fill="'+bgc+'" stroke="'+col+'" stroke-width="1.6"/>';});}
  o+='</g>';ov.innerHTML=o;drwFt();}
function drwFt(){const ft=$('tv-ft');if(!ft)return;const d=DRW.list.find(x=>x.id===DRW.sel);if(!d||DRW.hide){ft.hidden=true;return;}ft.hidden=false;
  ft.innerHTML=DRC.map(c=>'<button type="button" class="sw" data-col="'+c+'" style="--c:'+c+'" aria-label="Màu '+c+'" aria-pressed="'+((d.c||DRC[0])===c)+'"></button>').join('')+'<span class="tv-sep"></span>'+
    [1,1.5,2.5].map(w=>'<button type="button" class="wd" data-w="'+w+'" aria-pressed="'+((d.w||1.5)===w)+'" aria-label="Nét '+w+'"><i style="height:'+w+'px"></i></button>').join('')+'<span class="tv-sep"></span>'+
    (d.type==='text'?'<button type="button" data-ed aria-label="Sửa chữ">Sửa</button>':'')+'<button type="button" data-lk aria-pressed="'+!!d.lock+'" title="Khóa hình này">'+(d.lock?'Đã khóa':'Khóa')+'</button><button type="button" data-rm title="Xóa (Delete)" aria-label="Xóa hình vẽ">'+TVSVG.x+'</button>';}
function drwNew(type,p){return {id:'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),type,pts:[{t:p.t,p:p.p}],c:type==='long'||type==='short'?css('--fg-2'):DRC[0],w:1.5};}
function drwText(d,cb){const g=drwGeom();if(!g)return;const [x,y]=drwXY(g,d.pts[0]);const inp=document.createElement('input');inp.className='tv-tin inp';inp.value=d.text||'';inp.placeholder='Ghi chú…';inp.style.left=Math.max(0,x)+'px';inp.style.top=Math.max(0,y-24)+'px';
  $('tv-p0').append(inp);inp.focus();let done=false;const fin=ok=>{if(done)return;done=true;const v=inp.value.trim();inp.remove();cb(ok&&v?v:null);};inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')fin(true);else if(e.key==='Escape')fin(false);});inp.addEventListener('blur',()=>fin(true));}
function drwFinish(d){if(d.type==='long'||d.type==='short'){const e=d.pts[0].p,sp=d.pts[1].p;if(d.type==='long'&&sp>e||d.type==='short'&&sp<e)d.pts[1].p=2*e-sp;d.tp=e+2*(e-d.pts[1].p);}
  if(d.type==='text'){drwText(d,v=>{if(v){drwPush();d.text=v;DRW.list.push(d);DRW.sel=d.id;drwSave();}DRW.tmp=null;drwTool('cursor');});return;}
  drwPush();DRW.list.push(d);DRW.sel=d.id;DRW.tmp=null;drwSave();drwTool('cursor');}
function drwInit(){const ov=$('tv-ov'),pane=$('tv-p0');let down=false;
  $('tv-draw').addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(b){drwTool(DRW.tool===b.dataset.tool&&b.dataset.tool!=='cursor'?'cursor':b.dataset.tool);return;}
    const x=e.target.closest('[data-x]');if(!x)return;const k=x.dataset.x;
    if(k==='magnet'){DRW.magnet=DRW.magnet?0:1;store.set('tv-mag',DRW.magnet);}else if(k==='lock')DRW.lock=DRW.lock?0:1;else if(k==='hide')DRW.hide=DRW.hide?0:1;
    else if(k==='clear'){if(!DRW.list.length){tvToast('Mã này chưa có hình vẽ');return;}if(!DRW.clr){DRW.clr=1;setTimeout(()=>{DRW.clr=0;drwBar();},2500);drwBar();tvToast('Bấm lần nữa để xóa '+DRW.list.length+' hình vẽ');return;}DRW.clr=0;drwPush();DRW.list=[];DRW.sel=null;drwSave();tvToast('Đã xóa (Ctrl+Z để hoàn tác)');}
    drwBar();drwSched();});
  /* vẽ mới */
  ov.addEventListener('pointerdown',e=>{if(DRW.tool==='cursor')return;const g=drwGeom();if(!g)return;const p=drwFrom(e,g);if(!p)return;e.preventDefault();ov.setPointerCapture(e.pointerId);down=true;const need=NPTS[DRW.tool];
    if(!DRW.tmp){const d=drwNew(DRW.tool,p);if(need===1){drwFinish(d);return;}d.pts.push({t:p.t,p:p.p});DRW.tmp=d;d._x=p.x;d._y=p.y;drwSched();return;}
    const d=DRW.tmp;d.pts[d.pts.length-1]={t:p.t,p:p.p};if(d.pts.length>=need){drwFinish(d);return;}d.pts.push({t:p.t,p:p.p});drwSched();});
  ov.addEventListener('pointermove',e=>{const d=DRW.tmp;if(!d)return;const g=drwGeom();if(!g)return;const p=drwFrom(e,g);if(!p)return;d.pts[d.pts.length-1]={t:p.t,p:p.p};drwSched();});
  ov.addEventListener('pointerup',e=>{if(!down)return;down=false;const d=DRW.tmp;if(!d)return;const need=NPTS[d.type];if(d.pts.length===2&&need===2&&Math.hypot(e.clientX-ov.getBoundingClientRect().left-d._x,e.clientY-ov.getBoundingClientRect().top-d._y)>6)drwFinish(d);});
  /* chọn, kéo, sửa */
  pane.addEventListener('pointerdown',e=>{if(DRW.tool!=='cursor')return;const h=e.target.closest('.tvh'),sh=e.target.closest('.tvd');
    if(!h&&!sh){if(DRW.sel&&!e.target.closest('.tv-ft,.tv-leg')){DRW.sel=null;drwSched();}if(!e.target.closest('.tv-ft,.tv-leg,.tv-tin')){/* trục giá bị kéo: vẽ lại liên tục */let on=true;const loop=()=>{drwRender();if(on)requestAnimationFrame(loop);};requestAnimationFrame(loop);addEventListener('pointerup',()=>{on=false;},{once:true});}return;}
    const id=(h||sh).dataset.d,d=DRW.list.find(x=>x.id===id);if(!d)return;e.preventDefault();e.stopPropagation();DRW.sel=id;const g=drwGeom();if(!g)return;
    if(d.lock||DRW.lock){drwSched();return;}const st=drwFrom(e,g,true);if(!st)return;drwPush();const orig=JSON.parse(JSON.stringify(d));const k=h?+h.dataset.k:-1;DRW.drag={d,orig,k,st,moved:false};pane.setPointerCapture(e.pointerId);drwSched();});
  pane.addEventListener('pointermove',e=>{const dr=DRW.drag;if(!dr)return;const g=drwGeom();if(!g)return;const p=drwFrom(e,g,dr.k<0);if(!p)return;dr.moved=true;const d=dr.d,o=dr.orig;
    if(dr.k>=0){if(d.type==='long'||d.type==='short'){if(dr.k===0){d.pts[0].p=p.p;d.pts[0].t=p.t;}else if(dr.k===1){d.pts[1].p=p.p;d.pts[1].t=p.t;}else{d.tp=p.p;d.pts[1].t=p.t;}}
      else if(d.type==='chan'&&dr.k===2){d.pts[2]={t:p.t,p:p.p};}else d.pts[dr.k]={t:p.t,p:p.p};}
    else{const di=t2i(p.t)-t2i(dr.st.t),dp=p.p-dr.st.p;d.pts=o.pts.map(q=>({t:i2t(t2i(q.t)+di),p:q.p+dp}));if(o.tp!=null)d.tp=o.tp+dp;}drwSched();});
  pane.addEventListener('pointerup',()=>{const dr=DRW.drag;if(!dr)return;DRW.drag=null;if(!dr.moved)DRW.undo.pop();else drwSave();drwSched();});
  pane.addEventListener('dblclick',e=>{const sh=e.target.closest('.tvd');if(!sh)return;const d=DRW.list.find(x=>x.id===sh.dataset.d);if(d&&d.type==='text')drwText(d,v=>{if(v){drwPush();d.text=v;drwSave();}drwSched();});});
  pane.addEventListener('wheel',drwSched,{passive:true});
  $('tv-ft').addEventListener('click',e=>{const d=DRW.list.find(x=>x.id===DRW.sel);if(!d)return;const c=e.target.closest('[data-col]'),w=e.target.closest('[data-w]');drwPush();
    if(c)d.c=c.dataset.col;else if(w)d.w=+w.dataset.w;else if(e.target.closest('[data-lk]'))d.lock=d.lock?0:1;else if(e.target.closest('[data-rm]')){DRW.list=DRW.list.filter(x=>x!==d);DRW.sel=null;}
    else if(e.target.closest('[data-ed]')){DRW.undo.pop();drwText(d,v=>{if(v){drwPush();d.text=v;drwSave();}drwSched();});return;}else{DRW.undo.pop();return;}drwSave();drwSched();});
  document.addEventListener('keydown',e=>{if($('v-thi-truong').hidden||document.querySelector('.tv-dlg,.v3-pal')||e.target.closest('input,select,textarea'))return;
    if(e.key==='Escape'){if(DRW.tmp||DRW.tool!=='cursor')drwTool('cursor');else if(DRW.sel){DRW.sel=null;drwSched();}return;}
    if((e.key==='Delete'||e.key==='Backspace')&&DRW.sel){e.preventDefault();drwPush();DRW.list=DRW.list.filter(x=>x.id!==DRW.sel);DRW.sel=null;drwSave();drwSched();return;}
    if((e.ctrlKey||e.metaKey)&&(e.key==='z'||e.key==='Z')){e.preventDefault();drwUndo();return;}
    if(e.altKey&&!e.ctrlKey&&!e.metaKey){const m={t:'trend',h:'hline',j:'hray',v:'vline',f:'fib',r:'rect',m:'measure'}[(e.code||'').replace('Key','').toLowerCase()];if(m){e.preventDefault();drwTool(m);}}});
  new ResizeObserver(drwSched).observe(pane);}

/* ============================================================
   DANH SÁCH CỦA TÔI · KÉO THẢ · NÚT CẬP NHẬT (bản 3.8, 01/11/2026)
   - Tab "★ Của tôi": nhiều danh sách tự tạo; thêm/bớt mã bằng nút ☆ trên thanh biểu đồ; kéo ⠿ để sắp xếp
     (bàn phím: Alt+↑/↓). Tab thị trường: chọn "Thứ tự của tôi" trong ô sắp xếp rồi kéo thả.
   - Lưu: trình duyệt (tức thì) + kho riêng của người xem trên claude.ai (db, đồng bộ giữa máy) khi có.
   - Nút "Cập nhật giá"/"Cập nhật tin": chạy tác vụ đám mây qua connector Claude Code Remote (fire_trigger);
     trang mới có sau khi tác vụ đăng lại (giá ~30–40 phút, tin ~10–15 phút).
   ============================================================ */
const MDU={srv:'Claude Code Remote',tool:'fire_trigger',ids:{price:'trig_01NQwnMCmraXigLjN26DeiCo',news:'trig_01Y1Ln5ghe7m7yf9znc9mLfX',steve:'trig_017Z5wZvjf9KH24PHQ5hNwv1'},
  eta:{price:'45–60 phút',news:'10–15 phút',steve:'10–40 phút (mỗi video 3–5 phút)'},cool:{price:60*60e3,news:20*60e3,steve:40*60e3}};
MKT.unshift(['cus','★ Của tôi']);MK.sort=store.get('mk-sort','mine');
let WS=null;const WSX={db:null,uid:null,t:0,busy:false,dirty:false,drag:null,edit:false};
function wsDefault(){return {v:1,at:0,cur:'l1',lists:[{id:'l1',name:'Quan trọng',syms:['VNINDEX','VN30','BTCUSDT','^GSPC','GC=F'].filter(s=>U[s])}],ord:{}};}
function wsOk(w){return w&&Array.isArray(w.lists)&&w.lists.length&&w.lists.every(l=>l&&l.id&&Array.isArray(l.syms));}
function wsLoad(){const w=store.get('wl',null);WS=wsOk(w)?w:wsDefault();if(!WS.ord)WS.ord={};if(!WS.lists.some(l=>l.id===WS.cur))WS.cur=WS.lists[0].id;}
function wsCur(){return WS.lists.find(l=>l.id===WS.cur)||WS.lists[0];}
function wsSave(){WS.at=Date.now();store.set('wl',WS);LIST.cus=wsCur().syms.filter(s=>U[s]);clearTimeout(WSX.t);WSX.t=setTimeout(wsPush,800);}
async function wsPush(){if(!WSX.db||!WSX.uid)return;if(WSX.busy){WSX.dirty=true;return;}WSX.busy=true;
  try{await WSX.db.doc('data/users/'+WSX.uid+'/watchlists').set({json:JSON.stringify(WS),at:WS.at});wsNote('');}
  catch(e){wsNote('Chưa lưu được lên claude.ai ('+(e&&e.code||'lỗi')+'); vẫn lưu trên trình duyệt này.');}
  WSX.busy=false;if(WSX.dirty){WSX.dirty=false;wsPush();}}
function wsNote(t){const n=document.getElementById('wl-note');if(n){n.textContent=t;n.hidden=!t;}}
async function wsSync(){if(!window.claude||!claude.use)return;
  try{const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
    const uid=await user.id();if(!uid)return;WSX.db=db;WSX.uid=uid;
    const snap=await db.doc('data/users/'+uid+'/watchlists').get();
    if(snap.exists){let w=null;try{w=JSON.parse(snap.data().json);}catch(e){}
      if(wsOk(w)&&(w.at||0)>(WS.at||0)){WS=w;if(!WS.ord)WS.ord={};store.set('wl',WS);LIST.cus=wsCur().syms.filter(s=>U[s]);drawList();wsStar();return;}}
    if(WS.at)wsPush();
  }catch(e){}}
wsLoad();

function wsRow(s,o){const u=U[s];if(!u)return '';const l=u.last||{},st=o.dot||sigState(u),[a,b0]=rowLabel(s,u),b=o.sub!=null?o.sub:b0;
  return '<button type="button" class="mk-r num wl-g'+(o.rm?' rm':'')+'" role="listitem" data-s="'+esc(s)+'" aria-current="'+(s===MK.sym)+'" title="Kéo ⠿ để sắp xếp (Alt+↑/↓)">'+
    '<span class="wl-h" aria-hidden="true">⠿</span>'+
    '<span class="nm">'+(st?'<span class="dot '+st+'" title="'+esc(o.dotT||STV[st])+'"></span>':'')+'<b>'+esc(a)+'</b><small>'+esc(b)+'</small></span>'+
    (l.spark&&l.spark.length>1?nxSpark(l.spark,48,16):'<span></span>')+'<span class="p">'+(l.c!=null?px(u.k,l.c):'–')+'</span><span class="c '+cls(l.ch1)+'">'+pct(l.ch1)+'</span>'+
    (o.rm?'<span class="wl-x" role="button" tabindex="-1" title="Bỏ '+esc(a)+' khỏi danh sách" aria-label="Bỏ '+esc(a)+'">×</span>':'')+'</button>';}
function wsOrdered(tab){const all=(tab==='coin'&&!MK.q&&CLD&&MK.cl!=='all'&&clSyms(MK.cl)?clSyms(MK.cl):LIST[tab]).slice(),ord=(WS.ord[tab]||[]).filter(s=>all.includes(s)),rest=all.filter(s=>!ord.includes(s));
  rest.sort((a,b)=>{const ia=U[a].idx?0:1,ib=U[b].idx?0:1;return ia-ib||a.localeCompare(b);});return ord.concat(rest);}
const _drawList0=drawList;
/* bản 4.2: lọc nhóm coin (Top KL 100, Top vốn hóa 100, Sideway D 20) trong tab Coin */
const CLD=D.coinlists||null;MK.cl=store.get('mk-cl','all');
function clSyms(k){if(!CLD)return null;const has=s=>!!U[s];return k==='stk'?(CLD.stocks||[]).filter(has):k==='vol'?CLD.top_vol.filter(has):k==='cap'?CLD.top_cap.filter(has):k==='side'?CLD.sideway.map(x=>x.s).filter(has):k==='uni'?CLD.all.filter(has):null;}
function clBar(on){let b=document.getElementById('cl-bar');if(!on||!CLD){if(b)b.hidden=true;return;}
  if(!b){b=document.createElement('div');b.id='cl-bar';b.className='cl-bar';b.setAttribute('role','group');b.setAttribute('aria-label','Nhóm coin');$('mk-rows').before(b);
    b.addEventListener('click',e=>{const x=e.target.closest('[data-cl]');if(!x||x.disabled)return;MK.cl=x.dataset.cl;store.set('mk-cl',MK.cl);drawList();});}
  const n=k=>(clSyms(k)||[]).length,capE=!CLD.top_cap.length;
  b.hidden=false;b.innerHTML=[['all','Tất cả',LIST.coin.length],['uni','KL + vốn hóa',n('uni')],['vol','Top KL 100',n('vol')],['cap','Top vốn hóa 100',n('cap')],['side','Sideway D',n('side')],['stk','CP Mỹ token hóa',n('stk')]].map(([k,t,c])=>
    '<button type="button" data-cl="'+k+'" aria-pressed="'+(MK.cl===k)+'"'+(k==='cap'&&capE?' disabled title="Chưa lấy được vốn hóa: '+esc(CLD.cap_err||'thiếu nguồn')+'"':'')+'>'+t+' <small>'+c+'</small></button>').join('')+
    (MK.cl==='side'?'<p class="cl-rule">'+esc(CLD.rule)+' Đã xét '+CLD.n_scanned+' coin: '+CLD.n_base+' có nền, '+(CLD.n_dry!=null?CLD.n_dry:CLD.n_base)+' có vol cạn.</p>':'');}
/* cổ phiếu Mỹ token hóa (Binance) không lẫn vào danh sách coin; xem ở nhóm "CP Mỹ token hóa" */
{const _bl=buildLists;buildLists=function(){_bl();LIST.coin=LIST.coin.filter(s=>!(U[s]&&U[s].tok));};}
{const _rl=rowLabel;rowLabel=function(sym,u){return u&&u.tok?[sym.replace(/B?USDT$/,''),'token hóa · Binance']:_rl(sym,u);};}
const _drawList=function(){if(MK.tab!=='coin'||MK.q||!CLD||MK.cl==='all'){clBar(MK.tab==='coin'&&!MK.q);return _drawList0();}
  clBar(true);
  if(MK.cl==='side'){const rows=$('mk-rows'),L=CLD.sideway.filter(x=>U[x.s]);rows.classList.remove('wl-on');
    rows.innerHTML=L.map(x=>wsRow(x.s,{sub:'nền '+x.n+' phiên · biên '+nf(x.range,0)+'% · vol '+nf(x.vr,2)+'×',dot:x.state==='alert'?'triggered':x.state==='watch'?'cl-w':'cl-b',
      dotT:x.state==='base'?'Nền đạt nhưng khối lượng chưa cạn (VMA20/VMA nền '+nf(x.vr,2)+'×)':x.state==='alert'?'Nến D gần nhất xanh, khối lượng nhích lên (VMA5/VMA20 '+nf(x.v5,2)+'×) — theo sát':'Đang trong nền, vol cạn (VMA20/VMA nền '+nf(x.vr,2)+'×), giá ở '+x.pos+'% biên nền'})).join('')||'<p class="wl-empty">Chưa có coin nào đạt điều kiện nền đi ngang.</p>';
    $('mk-cnt').textContent=L.length+' coin nền đi ngang D · xanh lá = nến xanh + vol nhích lên (theo sát) · xanh dương = vol cạn, chờ · xám = nền đạt, vol chưa cạn';
    $('mk-tabs').innerHTML=MKT.map(([k,t])=>'<button type="button" data-k="'+k+'" aria-pressed="'+(MK.tab===k)+'">'+t+' <small class="muted">'+LIST[k].length+'</small></button>').join('');return;}
  const full=LIST.coin;LIST.coin=clSyms(MK.cl)||full;try{_drawList0();}finally{LIST.coin=full;}
  if(MK.cl==='stk'){const c=$('mk-cnt');if(c)c.textContent=(clSyms('stk')||[]).length+' cổ phiếu/ETF Mỹ token hóa trên Binance (cặp USDT, giao dịch 24/7) · giá token có thể lệch giá cổ phiếu gốc';}};
drawList=function(){LIST.cus=wsCur().syms.filter(s=>U[s]);
  if(MK.tab==='coin'&&!MK.q&&CLD&&MK.cl==='side'){wsBar(false);wsHint(false);return _drawList();}
  const cus=!MK.q&&MK.tab==='cus',mine=!MK.q&&!cus&&MK.sort==='mine';wsBar(cus);wsHint(cus||mine);clBar(MK.tab==='coin'&&!MK.q);
  if(!cus&&!mine){_drawList();return;}
  const syms=cus?LIST.cus:wsOrdered(MK.tab),shown=cus?syms:syms.slice(0,600),rows=$('mk-rows');
  rows.innerHTML=shown.map(s=>wsRow(s,{rm:cus})).join('')+(cus&&!syms.length?'<p class="wl-empty">Danh sách trống. Mở một mã rồi bấm <b>☆</b> trên thanh biểu đồ để thêm; hoặc tạo danh sách mới ở trên.</p>':'');
  rows.classList.add('wl-on');
  $('mk-cnt').textContent=syms.length+' mã'+(cus?' · '+wsCur().name:'')+(syms.length>shown.length?' (hiện 600)':'')+' · kéo ⠿ để sắp xếp · giá đóng cửa D1 gần nhất';
  $('mk-tabs').innerHTML=MKT.map(([k,t])=>'<button type="button" data-k="'+k+'" aria-pressed="'+(MK.tab===k)+'">'+t+' <small class="muted">'+LIST[k].length+'</small></button>').join('');};
function wsHint(on){let h=document.getElementById('wl-hint');if(!on||store.get('wl-hint-off',0)){if(h)h.hidden=true;return;}
  if(!h){h=document.createElement('div');h.id='wl-hint';h.className='wl-hint';h.innerHTML='<span>Kéo <b>⠿</b> ở đầu dòng để đổi thứ tự mã. Bấm <b>☆</b> cạnh tên mã trên biểu đồ để thêm vào <b>★ Của tôi</b> (tạo được nhiều danh sách riêng).</span><button type="button" class="wl-bt">Đã hiểu</button>';
    $('mk-rows').before(h);h.querySelector('button').addEventListener('click',()=>{store.set('wl-hint-off',1);h.hidden=true;});}
  h.hidden=false;}
function wsBar(on){let b=document.getElementById('wl-bar');const rows=$('mk-rows');if(rows&&!on&&MK.sort!=='mine')rows.classList.remove('wl-on');
  if(!b){b=document.createElement('div');b.id='wl-bar';b.className='wl-bar';$('mk-rows').before(b);
    b.addEventListener('change',e=>{if(e.target.id==='wl-sel'){WS.cur=e.target.value;wsSave();drawList();wsStar();}});
    b.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;const act=a.dataset.a,L=wsCur();
      if(act==='new'||act==='ren'){WSX.edit=act;wsBar(true);const i=document.getElementById('wl-in');if(i){i.focus();i.select();}return;}
      if(act==='cancel'){WSX.edit=false;wsBar(true);return;}
      if(act==='del'){if(WS.lists.length<2){wsNote('Cần giữ ít nhất một danh sách.');return;}
        if(a.dataset.ok!=='1'){a.dataset.ok='1';a.textContent='Bấm lần nữa để xóa';setTimeout(()=>{if(a.isConnected){a.dataset.ok='';a.textContent='Xóa';}},3000);return;}
        WS.lists=WS.lists.filter(l=>l.id!==L.id);WS.cur=WS.lists[0].id;wsSave();drawList();wsStar();}});
    b.addEventListener('submit',e=>{e.preventDefault();const v=(document.getElementById('wl-in').value||'').trim().slice(0,40);if(!v){WSX.edit=false;wsBar(true);return;}
      if(WSX.edit==='new'){const id='l'+Date.now().toString(36);WS.lists.push({id,name:v,syms:[]});WS.cur=id;}else wsCur().name=v;
      WSX.edit=false;wsSave();drawList();wsStar();});}
  b.hidden=!on;if(!on)return;const L=wsCur();
  b.innerHTML=WSX.edit?'<form class="wl-form"><input class="inp" id="wl-in" maxlength="40" aria-label="Tên danh sách" placeholder="Tên danh sách" value="'+(WSX.edit==='ren'?esc(L.name):'')+'"><button class="wl-bt pri" type="submit">'+(WSX.edit==='new'?'Tạo':'Lưu')+'</button><button class="wl-bt" type="button" data-a="cancel">Hủy</button></form>':
    '<select class="inp" id="wl-sel" aria-label="Chọn danh sách">'+WS.lists.map(l=>'<option value="'+esc(l.id)+'"'+(l.id===L.id?' selected':'')+'>'+esc(l.name)+' ('+l.syms.filter(s=>U[s]).length+')</option>').join('')+'</select>'+
    '<button class="wl-bt" type="button" data-a="new" title="Tạo danh sách mới">+ Mới</button><button class="wl-bt" type="button" data-a="ren">Đổi tên</button><button class="wl-bt" type="button" data-a="del">Xóa</button>'+
    '<p class="wl-note" id="wl-note" hidden></p>';}

/* kéo thả bằng con trỏ (chuột, cảm ứng, bút) trên tay nắm ⠿ */
function wsOrderFromDom(){const syms=[...$('mk-rows').querySelectorAll('.mk-r[data-s]')].map(r=>r.dataset.s);
  if(MK.tab==='cus'){const L=wsCur(),miss=L.syms.filter(s=>!U[s]);L.syms=syms.concat(miss);}else{const prev=(WS.ord[MK.tab]||[]).filter(x=>!syms.includes(x));WS.ord[MK.tab]=syms.concat(prev);}wsSave();}
function wsDragInit(){const box=$('mk-rows');
  box.addEventListener('click',e=>{if(e.target.closest('.wl-h')){e.preventDefault();e.stopPropagation();return;}
    const x=e.target.closest('.wl-x');if(x){e.preventDefault();e.stopPropagation();const s=x.closest('[data-s]').dataset.s,L=wsCur();L.syms=L.syms.filter(k=>k!==s);wsSave();drawList();wsStar();}},true);
  box.addEventListener('pointerdown',e=>{const h=e.target.closest('.wl-h');if(!h||!box.classList.contains('wl-on'))return;const row=h.closest('.mk-r');
    e.preventDefault();h.setPointerCapture(e.pointerId);row.classList.add('wl-drag');WSX.drag={row,h,id:e.pointerId,moved:false};});
  box.addEventListener('pointermove',e=>{const d=WSX.drag;if(!d||e.pointerId!==d.id)return;e.preventDefault();
    const r=box.getBoundingClientRect();if(e.clientY<r.top+24)box.scrollTop-=12;else if(e.clientY>r.bottom-24)box.scrollTop+=12;
    const over=[...box.querySelectorAll('.mk-r[data-s]')].find(x=>{if(x===d.row)return false;const b=x.getBoundingClientRect();return e.clientY>=b.top&&e.clientY<b.bottom;});
    if(!over)return;const b=over.getBoundingClientRect();if(e.clientY<b.top+b.height/2)over.before(d.row);else over.after(d.row);d.moved=true;});
  const end=e=>{const d=WSX.drag;if(!d||e.pointerId!==d.id)return;WSX.drag=null;d.row.classList.remove('wl-drag');if(d.moved)wsOrderFromDom();};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  box.addEventListener('keydown',e=>{if(!e.altKey||(e.key!=='ArrowUp'&&e.key!=='ArrowDown')||!box.classList.contains('wl-on'))return;const row=e.target.closest('.mk-r');if(!row)return;
    e.preventDefault();const sib=e.key==='ArrowUp'?row.previousElementSibling:row.nextElementSibling;if(!sib||!sib.matches('.mk-r'))return;
    if(e.key==='ArrowUp')sib.before(row);else sib.after(row);row.focus();wsOrderFromDom();});}

/* nút ☆ trên thanh biểu đồ: thêm/bớt mã đang xem vào các danh sách */
function wsStar(){const b=document.getElementById('wl-star');if(!b||!MK.sym)return;const n=WS.lists.filter(l=>l.syms.includes(MK.sym)).length;
  b.textContent=n?'★':'☆';b.setAttribute('aria-pressed',String(!!n));b.title=n?'Đã có trong '+n+' danh sách · bấm để sửa':'Thêm vào danh sách của tôi';}
function wsStarInit(){const sym=$('tv-sym');if(!sym||document.getElementById('wl-star'))return;
  const w=document.createElement('div');w.className='tv-dd';w.innerHTML='<button type="button" class="tv-b tv-ico wl-star" id="wl-star" aria-haspopup="menu" aria-expanded="false" aria-pressed="false">☆</button><div class="tv-menu wl-menu" id="wl-menu" role="menu" hidden></div>';
  sym.after(w);const btn=w.firstChild,menu=w.lastChild;
  const draw=()=>{menu.innerHTML='<div class="wl-mh">Thêm '+esc(MK.sym)+' vào</div>'+WS.lists.map(l=>'<label class="wl-mi"><input type="checkbox" data-l="'+esc(l.id)+'"'+(l.syms.includes(MK.sym)?' checked':'')+'> '+esc(l.name)+' <small>'+l.syms.length+'</small></label>').join('')+'<button type="button" class="wl-mi wl-go">Mở tab ★ Của tôi →</button>';};
  const close=()=>{menu.hidden=true;btn.setAttribute('aria-expanded','false');};
  btn.addEventListener('click',e=>{e.stopPropagation();if(!menu.hidden){close();return;}
    if(WS.lists.length===1){const L=WS.lists[0];if(!L.syms.includes(MK.sym)){L.syms.push(MK.sym);wsSave();drawList();wsStar();wsToast('Đã thêm '+MK.sym+' vào "'+L.name+'"');return;}}
    draw();menu.hidden=false;btn.setAttribute('aria-expanded','true');});
  menu.addEventListener('change',e=>{const c=e.target.closest('[data-l]');if(!c)return;const L=WS.lists.find(l=>l.id===c.dataset.l);if(!L)return;
    if(c.checked){if(!L.syms.includes(MK.sym))L.syms.push(MK.sym);}else L.syms=L.syms.filter(s=>s!==MK.sym);wsSave();drawList();wsStar();draw();});
  menu.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('.wl-go')){close();MK.tab='cus';store.set('mk-tab','cus');MK.q='';$('mk-q').value='';tvSide('wl');drawList();}});
  document.addEventListener('click',e=>{if(!w.contains(e.target))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();btn.focus();}});wsStar();}
function wsToast(t){let n=document.getElementById('wl-toast');if(!n){n=document.createElement('div');n.id='wl-toast';n.className='wl-toast';n.setAttribute('role','status');document.body.appendChild(n);}
  n.textContent=t;n.classList.add('on');clearTimeout(n._t);n._t=setTimeout(()=>n.classList.remove('on'),2200);}

/* ---------- nút cập nhật (chạy tác vụ đám mây) ---------- */
function mduAge(kind){const f=D.meta&&D.meta.fetched||{};if(kind==='news')return String((D.news&&D.news.fetched_vn)||'').split(' (')[0];
  if(kind==='steve'){const e=((D.experts||{}).experts||[]).find(x=>x.id==='steve-le'),ps=((e&&e.posts)||[]).filter(x=>/^stevele-yt-/.test(x.id)).map(x=>x.date).sort();return ps.length?'video mới nhất trong trang đăng '+ps[ps.length-1].slice(8,10)+'/'+ps[ps.length-1].slice(5,7):'chưa có video nào';}
  return [['Coin',f.binance],['VN',f.vn],['Yahoo',f.yahoo]].filter(x=>x[1]).map(x=>x[0]+' '+x[1]).join(' · ');}
function mduBox(kind,label){const id='mdu-'+kind;return '<div class="mdu" id="'+id+'"><button type="button" class="wl-bt mdu-b" data-k="'+kind+'"><span aria-hidden="true">⟳</span> '+label+'</button><span class="mdu-s" aria-live="polite"></span></div>';}
function mduMsg(kind){const t=store.get('mdu-'+kind,0),age=Date.now()-t;return t&&age<MDU.cool[kind]?'Đã gửi lệnh lúc '+new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+' · bản mới sau khoảng '+MDU.eta[kind]+' (tải lại trang để xem)':'Dữ liệu: '+mduAge(kind);}
/* bản 4.38 (25/11/2026): nút ⟳ trên thanh trên mở menu hai lựa chọn — cập nhật tin tức hoặc cập nhật video Steve Le. */
/* trạng thái lượt chạy thật của từng tác vụ (list_triggers) — để biết lệnh đã chạy xong hay còn nằm chờ máy chủ */
const UDS={t:0,busy:false,map:{}};
function uddRunTxt(k){const r=UDS.map[k];if(r===undefined)return '';if(!r)return 'Chưa ghi nhận lượt chạy nào';
  const st=String(r.status||'').replace('ROUTINE_RUN_STATUS_',''),f=r.fired_at,fin=r.finished_at;
  if(!fin&&/PENDING|QUEUED/.test(st)){const h=(Date.now()-Date.parse(f))/36e5;
    return '⏳ Lượt '+mduHm(f)+' đang chờ máy chủ xếp lượt, chưa chạy'+(h>=1?' (đã chờ '+Math.floor(h)+' giờ — máy chủ đang quá tải hoặc tài khoản đang có phiên khác chạy; nhắn Claude trong chat để chạy trực tiếp)':'');}
  if(!fin)return '● Lượt '+mduHm(f)+' đang chạy';
  if(/FAIL|ERROR|CANCEL/.test(st))return '✕ Lượt '+mduHm(f)+' lỗi — bấm lại';
  return '✓ Lượt '+mduHm(f)+' xong lúc '+mduHm(fin);}
async function uddRuns(force){if(UDS.busy||(!force&&Date.now()-UDS.t<45e3))return;UDS.busy=true;
  try{const mcp=window.claude&&claude.use?await claude.use('mcp').catch(()=>null):null;if(!mcp)return;
    const res=await mcp.callTool(MDU.srv,'list_triggers',{limit:20});let pl=res&&res.payload;
    if(!pl){const t=((res&&res.content)||[]).map(c=>c.text||'').join('');try{pl=JSON.parse(t.slice(0,t.lastIndexOf('}')+1));}catch(e){pl=null;}}
    const d=(pl&&pl.data)||[];['price','news','steve'].forEach(k=>{const tr=d.find(x=>x.id===MDU.ids[k]);if(tr)UDS.map[k]=tr.last_run||null;});UDS.t=Date.now();}
  catch(e){}
  finally{UDS.busy=false;uddFill();}}
function uddFill(){[['price','udd-price'],['news','mdu-news'],['steve','udd-steve']].forEach(([k,id])=>{const r=document.getElementById(id);if(!r)return;
  r.querySelector('.mdu-s').textContent=mduMsg(k);
  let e=r.querySelector('.udd-run');if(!e){e=document.createElement('span');e.className='udd-run';r.appendChild(e);}
  const t=uddRunTxt(k);e.textContent=t;e.hidden=!t;e.className='udd-run'+(/^⏳|^✕/.test(t)?' warn':'');});}
function mduState(kind){const hb=document.getElementById('v3-upd');if((kind==='price'||kind==='news'||kind==='steve')&&hb){const a=mduMsg('news'),b=mduMsg('steve'),c=mduMsg('price');
    hb.title='Cập nhật giá và nến, tin tức, video Steve Le';hb.classList.toggle('run',a.startsWith('Đã gửi')||b.startsWith('Đã gửi')||c.startsWith('Đã gửi'));uddFill();}
  const box=document.getElementById('mdu-'+kind);if(!box)return;const s=box.querySelector('.mdu-s'),t=store.get('mdu-'+kind,0),age=Date.now()-t;
  s.textContent=t&&age<MDU.cool[kind]?'Đã gửi lệnh lúc '+new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+' · bản mới sau khoảng '+MDU.eta[kind]+' (tải lại trang để xem)':'Dữ liệu: '+mduAge(kind);}
async function mduFire(kind,btn){const s=btn.parentNode.querySelector('.mdu-s')||{set textContent(v){if(v)wsToast(v);}},t=store.get('mdu-'+kind,0);
  if(t&&Date.now()-t<MDU.cool[kind]&&btn.dataset.ok!=='1'){btn.dataset.ok='1';s.textContent='Vừa gửi lệnh lúc nãy, tác vụ có thể đang chạy. Bấm lần nữa để chạy thêm lượt.';setTimeout(()=>{btn.dataset.ok='';mduState(kind);},5000);return;}
  btn.dataset.ok='';btn.disabled=true;s.textContent='Đang gửi lệnh…';
  const mcp=window.claude&&claude.use?await claude.use('mcp').catch(()=>null):null;
  if(!mcp){btn.disabled=false;s.textContent='Nút này chỉ chạy khi mở trang trên claude.ai (đã đăng nhập). Lịch tự động vẫn chạy hằng ngày.';return;}
  try{await mcp.callTool(MDU.srv,MDU.tool,kind==='steve'?{trigger_id:MDU.ids[kind],text:'Bấm từ trang: '+mduAge('steve').split(' · ')[0]}:{trigger_id:MDU.ids[kind]});store.set('mdu-'+kind,Date.now());mduState(kind);if(kind==='steve')setTimeout(()=>mduRunCheck(true),8000);if(!btn.closest('.mdu'))wsToast(mduMsg(kind));}
  catch(e){const c=e&&e.code;s.textContent=c==='server_not_connected'?'Chưa có connector Claude Code Remote: thêm ở claude.ai › Settings › Connectors.':
    c==='needs_reauth'?'Kết nối Claude Code Remote hết hạn: kết nối lại ở claude.ai › Settings › Connectors.':
    c==='not_in_manifest'||c==='approval_required'||c==='consent_required'?'Cần cho phép trang dùng Claude Code Remote (hộp hỏi quyền của claude.ai). Bấm lại để được hỏi lần nữa.':
    c==='tool_error'?'Tác vụ không chạy được: '+String(e.message||'').slice(0,160):'Không gửi được lệnh ('+(c||'lỗi')+'). Thử lại sau ít phút.';}
  btn.disabled=false;}
window.mduBox=mduBox;window.mduState=mduState;
/* bản 4.29 (19/11/2026): thẻ Steve Le nổi bật ngay đầu mục Chuyên gia + trạng thái lượt chạy đọc thẳng trên trang (list_triggers),
   anh không phải mở phiên chạy trong danh sách chat của app (phiên đó chỉ là nhật ký). */
const MDR={t:0,busy:false,last:null,err:''};
function mduSteveInfo(){const e=((D.experts||{}).experts||[]).find(x=>x.id==='steve-le'),ps=((e&&e.posts)||[]).filter(x=>/^stevele-yt-/.test(x.id)).map(x=>x.date).sort();
  return {n:ps.length,last:ps.length?ps[ps.length-1]:''};}
const mduHm=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'});};
function mduRunText(){const r=MDR.last;if(MDR.err)return MDR.err;if(!r)return '';
  const st=String(r.status||'').replace('ROUTINE_RUN_STATUS_',''),f=r.fired_at,fin=r.finished_at,min=f&&fin?Math.round((Date.parse(fin)-Date.parse(f))/6e4):null;
  if(!fin||/RUNNING|PENDING|QUEUED|STARTED/.test(st))return '<b class="run">● Đang chạy</b> từ '+mduHm(f)+' · mỗi video 3–5 phút, xong trang tự đăng bản mới (tải lại để xem)';
  if(/FAIL|ERROR|CANCEL/.test(st))return '<b class="bad">Lượt '+mduHm(f)+' lỗi</b> · bấm lại; nếu lỗi tiếp, báo Claude';
  const built=Date.parse((D.experts&&D.experts.version)||'')||0;
  if(min!=null&&min<4)return '<b class="warn">Lượt '+mduHm(f)+' dừng sau '+(min||1)+' phút</b> · thường do máy tính tắt/ngủ hoặc Chrome chưa mở; mở Chrome trên máy rồi bấm lại';
  return '<b class="ok">Lượt '+mduHm(f)+' xong</b> lúc '+mduHm(fin)+(Date.parse(fin)>built+864e5?' · tải lại trang để xem bài mới':'');}
async function mduRunCheck(force){if(MDR.busy)return;const box=document.getElementById('mdu-steve-run');if(!box)return;
  if(!force&&Date.now()-MDR.t<45e3){box.innerHTML=mduRunText();return;}
  MDR.busy=true;try{const mcp=window.claude&&claude.use?await claude.use('mcp').catch(()=>null):null;
    if(!mcp){MDR.err='Trạng thái lượt chạy chỉ xem được khi mở trang trên claude.ai';return;}
    const res=await mcp.callTool(MDU.srv,'list_triggers',{recurring:false,limit:5});let pl=res&&res.payload;
    if(!pl){const t=((res&&res.content)||[]).map(c=>c.text||'').join('');try{pl=JSON.parse(t.slice(0,t.lastIndexOf('}')+1));}catch(e){pl=null;}}
    const tr=((pl&&pl.data)||[]).find(x=>x.id===MDU.ids.steve);MDR.last=tr&&tr.last_run||null;MDR.err=tr?'':'Chưa thấy tác vụ cập nhật Steve Le trong tài khoản';MDR.t=Date.now();}
  catch(e){const c=e&&e.code;MDR.err=c==='not_in_manifest'||c==='approval_required'||c==='consent_required'?'Cho phép trang dùng Claude Code Remote để xem trạng thái lượt chạy':'Chưa đọc được trạng thái ('+(c||'lỗi')+')';}
  finally{MDR.busy=false;const b=document.getElementById('mdu-steve-run');if(b)b.innerHTML=mduRunText();}
  if(MDR.last&&!MDR.last.finished_at&&!document.getElementById('v-chuyen-gia').hidden)setTimeout(()=>mduRunCheck(true),60e3);}
function mduSteve(el,on){if(!el)return;const I=mduSteveInfo();
  if(!el.firstChild){el.innerHTML='<div class="xx-sl-h"><span class="xx-sl-av" aria-hidden="true">SL</span><div><b>Steve Le · YouTube @realstevele</b><span id="xx-sl-n"></span></div></div>'
    +'<div class="mdu" id="mdu-steve"><button type="button" class="v3-btn pri mdu-b" data-k="steve"><span aria-hidden="true">⟳</span> Cập nhật video Steve Le</button><span class="mdu-s" aria-live="polite"></span></div>'
    +'<div class="xx-sl-run" id="mdu-steve-run" aria-live="polite"></div>'
    +'<ul class="tx-k xx-sl-hint"><li><b>Bấm một lần là đủ</b>: Claude mở Chrome trên máy anh, đọc chép lời video mới (bỏ livestream, mới nhất trước), viết vào mục này rồi tự đăng trang mới.</li><li>Cần <b>máy tính đang mở</b> và Chrome có <b>Claude in Chrome</b>.</li><li>Phiên “Market Desk · cập nhật video Steve Le” trong app chỉ là nhật ký chạy — không cần mở.</li></ul>';
    mduState('steve');
    (async()=>{try{const P=window.claude&&claude.use?await claude.use('permissions'):null;const s=P?await P.state('mcp'):'';if(s==='granted')mduRunCheck(true);
      else{const b=document.getElementById('mdu-steve-run');if(b)b.innerHTML='<button type="button" class="xx-sl-chk">Xem trạng thái lượt chạy gần nhất</button>';}}catch(e){}})();
    el.addEventListener('click',e=>{if(e.target.closest('.xx-sl-chk'))mduRunCheck(true);});}
  el.classList.toggle('on',!!on);
  const n=document.getElementById('xx-sl-n');if(n)n.textContent=I.n?I.n+' video đã viết · mới nhất đăng '+I.last.slice(8,10)+'/'+I.last.slice(5,7)+'/'+I.last.slice(0,4):'chưa có video nào';}
window.mduSteve=mduSteve;
function mduInit(){const cnt=$('mk-cnt');if(cnt&&!document.getElementById('mdu-price'))cnt.insertAdjacentHTML('afterend',mduBox('price','Cập nhật giá'));
  const q=document.getElementById('v3-q');
  if(q&&!document.getElementById('v3-upd')){
    q.insertAdjacentHTML('beforebegin','<div class="tv-dd udd"><button class="iconbtn v3-upd" id="v3-upd" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Cập nhật nội dung"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v5h-5"/></svg><span class="v3-qt">Cập nhật</span></button>'
      +'<div class="tv-menu udd-m" id="v3-upd-m" role="menu" hidden><div class="udd-h">Cập nhật dữ liệu (chạy trên đám mây)</div>'
      +'<div class="mdu udd-r udd-all" id="udd-all"><button type="button" class="mdu-b" role="menuitem" data-k="all"><span aria-hidden="true">⟳</span> Cập nhật tất cả (giá + nến + tin)</button><span class="mdu-s">Chạy cùng lúc hai tác vụ bên dưới; video Steve Le bấm riêng</span></div>'
      +'<div class="mdu udd-r" id="udd-price"><button type="button" class="mdu-b" role="menuitem" data-k="price"><span aria-hidden="true">⟳</span> Cập nhật giá và nến (tất cả mã)</button><span class="mdu-s" aria-live="polite"></span></div>'
      +'<div class="mdu udd-r" id="mdu-news"><button type="button" class="mdu-b" role="menuitem" data-k="news"><span aria-hidden="true">⟳</span> Cập nhật tin tức</button><span class="mdu-s" aria-live="polite"></span></div>'
      +'<div class="mdu udd-r" id="udd-steve"><button type="button" class="mdu-b" role="menuitem" data-k="steve"><span aria-hidden="true">⟳</span> Cập nhật video Steve Le</button><span class="mdu-s" aria-live="polite"></span></div>'
      +'<p class="udd-f">Giá và nến: toàn bộ coin, cổ phiếu Mỹ, cổ phiếu VN, FX/vàng (khoảng 45–60 phút, xong tải lại trang). Mỗi lệnh chạy một phiên riêng trong app Claude — chỉ là nhật ký, không cần mở. Video Steve Le cần máy tính đang mở và Chrome có Claude in Chrome.</p></div></div>');
    const w=document.querySelector('.udd'),btn=document.getElementById('v3-upd'),m=document.getElementById('v3-upd-m');
    const close=()=>{m.hidden=true;btn.setAttribute('aria-expanded','false');};
    btn.addEventListener('click',e=>{e.stopPropagation();if(!m.hidden){close();return;}
      uddFill();uddRuns(false);m.hidden=false;btn.setAttribute('aria-expanded','true');
      const r=btn.getBoundingClientRect();m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';m.style.top=r.bottom+'px';});
    document.addEventListener('click',e=>{if(!w.contains(e.target)&&!m.hidden)close();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden){close();btn.focus();}});
  }
  document.addEventListener('click',e=>{const b=e.target.closest('.mdu-b');if(!b)return;if(b.dataset.k==='all'){['#udd-price','#mdu-news'].forEach(q=>{const x=document.querySelector(q+' .mdu-b');if(x)mduFire(x.dataset.k,x);});return;}mduFire(b.dataset.k,b);});mduState('price');mduState('news');}

/* gắn vào luồng sẵn có */
const _tvInit=tvInit;tvInit=function(){_tvInit();wsDragInit();wsStarInit();};
const _fromRoute=MK.fromRoute;MK.fromRoute=function(p){const keep=MK.tab==='cus';_fromRoute.call(this,p);
  if(keep&&MK.tab!=='cus'&&wsCur().syms.includes(MK.sym)){MK.tab='cus';drawList();const r=document.querySelector('.mk-r[aria-current="true"]');if(r)scrollInBox(r);}wsStar();};
(function(){const sel=document.getElementById('mk-sort');if(sel&&!sel.querySelector('[value="mine"]'))sel.insertAdjacentHTML('beforeend','<option value="mine">Tự sắp xếp (kéo ⠿)</option>');if(sel){sel.value=MK.sort;sel.addEventListener('change',()=>store.set('mk-sort',sel.value));}})();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mduInit);else setTimeout(mduInit,0);
wsSync();

/* ---------- thu/mở cột danh sách bên phải (bản 4.0): biểu đồ chiếm cả bề ngang ---------- */
function tvSideBtn(){const fs=$('ch-fs');if(!fs||document.getElementById('tv-sidebtn'))return;
  fs.insertAdjacentHTML('beforebegin','<button type="button" class="tv-b tv-ico" id="tv-sidebtn" aria-controls="tv-side"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg></button>');
  const b=$('tv-sidebtn'),tv=$('tv');
  const set=on=>{tv.classList.toggle('tv-noside',!!on);b.setAttribute('aria-pressed',String(!!on));b.title=(on?'Mở':'Thu')+' cột danh sách mã (phím B)';b.setAttribute('aria-label',b.title);store.set('tv-noside',on?1:0);};
  set(store.get('tv-noside',0));
  b.addEventListener('click',()=>set(!tv.classList.contains('tv-noside')));
  document.addEventListener('keydown',e=>{if((e.key==='b'||e.key==='B')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!$('v-thi-truong').hidden){e.preventDefault();set(!tv.classList.contains('tv-noside'));}});}
{const _ti=tvInit;tvInit=function(){_ti();tvSideBtn();};}

/* ---------- dự phòng nến (bản 4.1): trình xem không tải được file data/bars_*.txt (vd ứng dụng Claude trên iPhone báo HTTP 403)
   → dùng gói ~1 năm gần nhất nhúng trong trang (#bars-recent, webapp/recent_pack.py) và ghi rõ dưới biểu đồ ---------- */
{const _tr=tvRender;tvRender=function(s,u,sym){_tr(s,u,sym);const el=$('ch-src');const R=window.__mdRecent;if(el&&u&&R&&R.mk.has(u.m))el.insertAdjacentHTML('beforeend',' · <b class="down">chỉ có khoảng 1 năm gần nhất: trình xem này không tải được file lịch sử dài ('+esc(R.err)+'); mở trên máy tính hoặc trình duyệt để xem đủ</b>');};}
