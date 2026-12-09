/* ---------- PHÒNG THỬ · thư viện chiến lược (bản 4.24, 13/11/2026) ----------
   Ba nhóm, đều chạy trên nến đã đóng (tín hiệu ở nến i, vào lệnh từ nến i+1 — không nhìn trước):
   ★ Setup của tôi: tín hiệu thật của entry-system (mdscan/mysetups.py, có cổng MA20/MA50) xuất sẵn trong khối #rs-mysig,
     chỉ có ở khung D cho các mã trong vòng nghiên cứu; giá vào và stop đúng như bộ dò.
   Quy tắc phòng nghiên cứu: 7 quy tắc của mdscan/lab.py (cùng công thức, cùng cổng xu hướng, stop đáy nến tín hiệu − 0,10 ATR).
   Kinh điển: EMA/SMA giao cắt, MACD, RSI, Bollinger, Donchian (Turtle), Supertrend, MA20+MACD+RSI (rút gọn).
   Cách thoát: theo quy tắc của chiến lược, hoặc chốt 2R/3R (giữ tối đa 60 nến như vòng nghiên cứu). */
const SL=(function(){
  const nan=NaN,isN=Number.isFinite;
  const sma=(a,n)=>{const o=new Array(a.length).fill(nan);let s=0;for(let i=0;i<a.length;i++){s+=a[i];if(i>=n)s-=a[i-n];if(i>=n-1)o[i]=s/n;}return o;};
  const ema=(a,n)=>{const o=new Array(a.length).fill(nan);if(a.length<n)return o;let s=0;for(let i=0;i<n;i++)s+=a[i];o[n-1]=s/n;const k=2/(n+1);for(let i=n;i<a.length;i++)o[i]=a[i]*k+o[i-1]*(1-k);return o;};
  const rsi=(c,n)=>{const o=new Array(c.length).fill(nan);if(c.length<=n)return o;let g=0,l=0;for(let i=1;i<=n;i++){const d=c[i]-c[i-1];if(d>0)g+=d;else l-=d;}g/=n;l/=n;o[n]=l===0?100:100-100/(1+g/l);
    for(let i=n+1;i<c.length;i++){const d=c[i]-c[i-1];g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n;o[i]=l===0?100:100-100/(1+g/l);}return o;};
  const atr=(h,l,c,n)=>{const N=c.length,tr=new Array(N).fill(nan),o=new Array(N).fill(nan);for(let i=1;i<N;i++)tr[i]=Math.max(h[i]-l[i],Math.abs(h[i]-c[i-1]),Math.abs(l[i]-c[i-1]));
    if(N<=n)return o;let s=0;for(let i=1;i<=n;i++)s+=tr[i];o[n]=s/n;for(let i=n+1;i<N;i++)o[i]=(o[i-1]*(n-1)+tr[i])/n;return o;};
  const shift=(a,k)=>a.map((_,i)=>i-k>=0?a[i-k]:nan);
  const rollMax=(a,n)=>a.map((_,i)=>{if(i<n-1)return nan;let m=-Infinity;for(let j=i-n+1;j<=i;j++)m=Math.max(m,a[j]);return m;});
  const rollMin=(a,n)=>a.map((_,i)=>{if(i<n-1)return nan;let m=Infinity;for(let j=i-n+1;j<=i;j++)m=Math.min(m,a[j]);return m;});
  const cross=(a,b,i)=>i>0&&a[i-1]<=b[i-1]&&a[i]>b[i];
  function base(K){if(K._b)return K._b;const o=K.map(x=>x.open),h=K.map(x=>x.high),l=K.map(x=>x.low),c=K.map(x=>x.close),v=K.map(x=>x.volume||0);
    const s20=sma(c,20),s50=sma(c,50),s200=sma(c,200),e20=ema(c,20),e50=ema(c,50),e200=ema(c,200),a=atr(h,l,c,14);
    const s20p=shift(s20,5),s50p=shift(s50,5),trend=c.map((_,i)=>s20[i]>s20p[i]&&s50[i]>s50p[i]);
    const e20p=shift(e20,5),bad=c.map((_,i)=>(e20[i]<e20p[i]&&e20[i]<e50[i])||(s20[i]<s20p[i]&&s20[i]<s50[i])),lo200=c.map((_,i)=>Math.min(e200[i],s200[i]));
    K._b={o,h,l,c,v,s20,s50,s200,e20,e50,e200,a,trend,bad,lo200};return K._b;}
  /* mỗi chiến lược trả {sig:[i…] hoặc mảng bool, mode:'next'|'stop', trig, stop:fn(i)|mảng, exit:mảng bool, lines} */
  const LABSTOP=B=>i=>B.l[i]-0.10*B.a[i];
  const lab={
    LAB_PB20:{n:'Hồi về EMA20 trong xu hướng tăng',f:B=>{const {o,l,c,s50,s200,e20,trend}=B;return {sig:c.map((_,i)=>{if(i<5)return false;let k=0;for(let j=i-5;j<i;j++)if(l[j]>e20[j])k++;return c[i]>s50[i]&&s50[i]>s200[i]&&trend[i]&&k>=4&&l[i]<=e20[i]*1.01&&c[i]>e20[i]&&c[i]>o[i];}),lines:[['EMA20',e20,'--s1'],['SMA50',s50,'--s4'],['SMA200',s200,'--s5']]};}},
    LAB_HI52:{n:'Đỉnh 52 tuần kèm khối lượng lớn',f:B=>{const {c,v,s200}=B,mx=rollMax(c,252),v50=sma(v,50);return {sig:c.map((_,i)=>c[i]>=mx[i]&&v[i]>=1.5*v50[i]&&c[i]>s200[i]),lines:[['SMA200',s200,'--s5']]};}},
    LAB_DON55:{n:'Vượt đỉnh 55 phiên (Donchian 55)',f:B=>{const {h,c,s200}=B,pm=shift(rollMax(h,55),1);return {sig:c.map((_,i)=>c[i]>pm[i]&&c[i]>s200[i]),lines:[['Đỉnh 55',pm,'--s2'],['SMA200',s200,'--s5']]};}},
    LAB_NR7:{n:'NR7 trong xu hướng tăng, mua khi vượt đỉnh nến',f:B=>{const {h,l,c,s50,s200,a,trend}=B,rg=h.map((x,i)=>x-l[i]),mn=rollMin(rg,7);
      return {sig:c.map((_,i)=>rg[i]<=mn[i]&&c[i]>s50[i]&&s50[i]>s200[i]&&trend[i]&&rg[i]>0),mode:'stop',trig:h.map((x,i)=>x+0.02*a[i]),lines:[['SMA50',s50,'--s4'],['SMA200',s200,'--s5']]};}},
    LAB_GAP:{n:'Nhảy giá mạnh kèm khối lượng gấp đôi',f:B=>{const {o,h,l,c,v,a}=B,v50=sma(v,50);return {sig:c.map((_,i)=>i>0&&o[i]>h[i-1]+a[i]&&v[i]>=2*v50[i]&&c[i]>=l[i]+2/3*(h[i]-l[i])&&h[i]>l[i]),lines:[]};}},
    LAB_RSI2:{n:'RSI(2) < 10 trong xu hướng tăng',f:B=>{const {c,s200,trend}=B,r2=rsi(c,2);return {sig:c.map((_,i)=>c[i]>s200[i]&&trend[i]&&r2[i]<10),lines:[['SMA200',s200,'--s5']]};}},
    /* bản 4.26: bắt đáy theo quy tắc của chủ dự án — trên CẢ EMA200 và SMA200, không vào khi MA20 dốc xuống đã cắt dưới MA50;
       thoát lỗ ở giá đóng: đóng dưới MA200 quá 0,5 ATR, hoặc 2 nến liền đóng dưới MA200 (mdscan/lab.py LAB_RSI2Q/DIP3Q, Q05) */
    LAB_RSI2Q:{n:'RSI(2) < 10 trên EMA200 & SMA200 · stop MA200 (quy tắc của bạn)',q:0.5,f:B=>{const {c,e200,s200,bad,lo200}=B,r2=rsi(c,2);
      return {sig:c.map((_,i)=>c[i]>s200[i]&&c[i]>e200[i]&&!bad[i]&&r2[i]<10),stop:c.map((_,i)=>lo200[i]-0.5*B.a[i]),lines:[['EMA200',e200,'--s6'],['SMA200',s200,'--s5']]};}},
    LAB_DIP3Q:{n:'3 phiên giảm trên EMA200 & SMA200 · stop MA200 (quy tắc của bạn)',q:0.5,f:B=>{const {c,e200,s200,bad,lo200}=B;
      return {sig:c.map((_,i)=>i>=3&&c[i]<c[i-1]&&c[i-1]<c[i-2]&&c[i-2]<c[i-3]&&c[i]>s200[i]&&c[i]>e200[i]&&!bad[i]),stop:c.map((_,i)=>lo200[i]-0.5*B.a[i]),lines:[['EMA200',e200,'--s6'],['SMA200',s200,'--s5']]};}},
    LAB_DIP3:{n:'Ba phiên giảm liên tiếp trong xu hướng tăng',f:B=>{const {c,s50,s200,trend}=B;return {sig:c.map((_,i)=>i>=3&&c[i]<c[i-1]&&c[i-1]<c[i-2]&&c[i-2]<c[i-3]&&c[i]>s200[i]&&c[i]>0.97*s50[i]&&trend[i]),lines:[['SMA50',s50,'--s4'],['SMA200',s200,'--s5']]};}}};
  const classic={
    EMAX:{n:'EMA giao cắt',d:'Mua khi EMA nhanh cắt lên EMA chậm; bán khi cắt xuống (tham số chỉnh ở ô bên cạnh).',p:true,f:(B,P)=>{const f=ema(B.c,P.fast),s=ema(B.c,P.slow);return {sig:B.c.map((_,i)=>cross(f,s,i)),exit:B.c.map((_,i)=>cross(s,f,i)),lines:[['EMA'+P.fast,f,'--s1'],['EMA'+P.slow,s,'--s4']]};}},
    GOLD:{n:'Golden cross SMA50/200',d:'Mua khi SMA50 cắt lên SMA200; bán khi cắt xuống.',f:B=>({sig:B.c.map((_,i)=>cross(B.s50,B.s200,i)),exit:B.c.map((_,i)=>cross(B.s200,B.s50,i)),lines:[['SMA50',B.s50,'--s4'],['SMA200',B.s200,'--s5']]})},
    MACD:{n:'MACD cắt lên dưới 0',d:'MACD(12,26,9) cắt lên đường tín hiệu khi còn dưới 0; bán khi cắt xuống.',f:B=>{const e26=ema(B.c,26),e12=ema(B.c,12),mm=e12.map((x,i)=>x-e26[i]),s=ema(mm.map(x=>isN(x)?x:0),9).map((x,i)=>isN(mm[i])&&i>=34?x:nan);
      return {sig:B.c.map((_,i)=>cross(mm,s,i)&&mm[i]<0),exit:B.c.map((_,i)=>cross(s,mm,i)),lines:[]};}},
    RSI14:{n:'RSI(14) quá bán',d:'Mua khi RSI(14) cắt lên 30; bán khi RSI > 70.',f:B=>{const r=rsi(B.c,14),t30=r.map(()=>30),t70=r.map(()=>70);return {sig:B.c.map((_,i)=>cross(r,t30,i)),exit:B.c.map((_,i)=>r[i]>70),lines:[]};}},
    BB:{n:'Bollinger hồi về giữa',d:'Mua khi đóng dưới dải Bollinger dưới (20, 2) mà vẫn trên SMA200; bán khi đóng trên SMA20.',f:B=>{const {c,s20,s200}=B,sd=c.map((_,i)=>{if(i<19)return nan;let m=s20[i],q=0;for(let j=i-19;j<=i;j++)q+=(c[j]-m)**2;return Math.sqrt(q/20);}),lo=s20.map((m,i)=>m-2*sd[i]);
      return {sig:c.map((_,i)=>c[i]<lo[i]&&c[i]>s200[i]),exit:c.map((_,i)=>c[i]>s20[i]),lines:[['BB dưới',lo,'--s2'],['SMA20',s20,'--s1'],['SMA200',s200,'--s5']]};}},
    TURTLE:{n:'Turtle (Donchian 20/10)',d:'Mua khi đóng vượt đỉnh 20 nến trước; bán khi đóng dưới đáy 10 nến trước.',f:B=>{const {h,l,c}=B,up=shift(rollMax(h,20),1),dn=shift(rollMin(l,10),1);return {sig:c.map((_,i)=>c[i]>up[i]),exit:c.map((_,i)=>c[i]<dn[i]),lines:[['Đỉnh 20',up,'--s3'],['Đáy 10',dn,'--s2']]};}},
    ST:{n:'Supertrend (10, 3)',d:'Mua khi Supertrend(ATR 10, hệ số 3) đổi sang tăng; bán khi đổi sang giảm.',f:B=>{const {h,l,c}=B,a=atr(h,l,c,10),N=c.length,st=new Array(N).fill(nan),dir=new Array(N).fill(0);let fu=nan,fl=nan;
      for(let i=1;i<N;i++){if(!isN(a[i]))continue;const m=(h[i]+l[i])/2,bu=m+3*a[i],bl=m-3*a[i];fu=!isN(fu)||bu<fu||c[i-1]>fu?bu:fu;fl=!isN(fl)||bl>fl||c[i-1]<fl?bl:fl;
        dir[i]=dir[i-1]===0?(c[i]>fu?1:-1):dir[i-1]===1?(c[i]<fl?-1:1):(c[i]>fu?1:-1);st[i]=dir[i]===1?fl:fu;}
      return {sig:c.map((_,i)=>i>0&&dir[i]===1&&dir[i-1]===-1),exit:c.map((_,i)=>i>0&&dir[i]===-1&&dir[i-1]===1),lines:[['Supertrend',st,'--s6']]};}},
    MA20MR:{xc:1,n:'MA20 + MACD + RSI (rút gọn)',d:'Theo skill setup-ma20-macd-rsi nhưng CHƯA xét phân kỳ MACD (bản đầy đủ là ★ MMR): mua khi đóng vượt MA20, RSI(14) > 50, MACD > đường tín hiệu; bán khi nến đầu đóng dưới MA20 và nến thứ hai không đóng lại trên MA20.',f:B=>{const {c,s20}=B,r=rsi(c,14),e12=ema(c,12),e26=ema(c,26),mm=e12.map((x,i)=>x-e26[i]),s=ema(mm.map(x=>isN(x)?x:0),9);
      return {sig:c.map((_,i)=>cross(c,s20,i)&&r[i]>50&&mm[i]>s[i]&&i>=34),exit:c.map((_,i)=>i>=1&&c[i]<s20[i]&&c[i-1]<s20[i-1]),lines:[['MA20',s20,'--s1']]};}}};
  const MYN={MY_MMR:'MMR · MA20 + MACD + RSI',MY_MMR_SELL:'MMR bán (MA20 + MACD + RSI)',MY_T0:'T0',MY_TA:'TA',MY_P2:'P2',MY_B:'B · nền',MY_P3:'P3 · retest EMA200',MY_P3W:'P3W',MY_FLG:'Cờ nén'};
  let MY=null,myP=null,myG=0;
  /* bản 4.55: lượt nghiên cứu từ máy nhà (home.js) đọc tín hiệu ★ từ kho của artifact; đổi nguồn thì myReset() */
  function myLoad(){if(MY)return Promise.resolve(MY);if(!myP){const g=myG,R=D.research;myP=(async()=>{let v;
    try{if(R&&R.home)v=R.mysig_url?await window.HMX.load(R.mysig_url):{};else{const el=document.getElementById('rs-mysig');v=el?await gunzipB64(el.textContent):{};}}catch(e){v={};}
    if(g===myG)MY=v;return v;})();}return myP;}
  function myReset(){myG++;MY=null;myP=null;}
  /* danh sách chiến lược cho một mã: [{id,g,name,…}] */
  function list(k,daily){const out=[];if(MY&&daily)Object.keys(MY).sort().forEach(p=>{const a=(MY[p]||{})[k];if(a&&a.length)out.push({id:p,g:'★ Setup của tôi',name:(MYN[p]||p.slice(3))+' ('+a.length+' tín hiệu)',my:1,side:/_SELL$/.test(p)?-1:1});});
    Object.entries(lab).forEach(([id,s])=>out.push({id,g:'Quy tắc phòng nghiên cứu (stop đáy nến − 0,1 ATR)',name:s.n,lab:1}));
    Object.entries(classic).forEach(([id,s])=>out.push({id,g:'Kinh điển',name:s.n}));return out;}
  function desc(id){if(MYN[id])return 'Tín hiệu thật của bộ dò entry-system (có cổng MA20/MA50 dốc lên cho P3, P3W, T0, TA). Giá vào và stop đúng như bộ dò; chỉ có ở khung D, cho mã trong vòng nghiên cứu.';
    if(lab[id]&&lab[id].q)return 'Quy tắc bắt đáy của bạn (13/11/2026): mua khi giá đóng trên cả EMA200 và SMA200 và '+(id==='LAB_RSI2Q'?'RSI(2) < 10':'3 phiên giảm liên tiếp')+'; không vào khi EMA20 (hoặc SMA20) dốc xuống và đã cắt xuống dưới EMA50 (SMA50). Thoát lỗ ở giá đóng: một nến đóng dưới MA200 quá 0,5 ATR, hoặc nến thứ hai liền vẫn đóng dưới MA200. 1R = giá vào − (MA200 − 0,5 ATR); chốt 2R (hoặc 3R), tối đa 60 nến. "Quá xa" = 0,5 ATR là mức chọn trên dữ liệu trước 2022.';
    if(lab[id])return lab[id].n+'. Quy tắc của mdscan/lab.py, cùng công thức với vòng nghiên cứu ở mục Backtest (có cổng MA20, MA50 dốc lên ở PB20, NR7, RSI2, DIP3). Stop = đáy nến tín hiệu − 0,10 ATR(14), chốt 2R mặc định. Chỉ mua.';
    const c=classic[id];return (c&&c.d||'')+' Chỉ mua. Chọn "Chốt 2R/3R" để thay bằng stop đáy nến − 0,10 ATR và mục tiêu R.';}
  function gen(K,s,P,k){const B=base(K);
    if(s.my){const arr=((MY||{})[s.id]||{})[k]||[],idx=new Map(K.map((x,i)=>[Math.floor(x.time/86400),i]));const sig=new Array(K.length).fill(false),fx=new Array(K.length).fill(nan),st=new Array(K.length).fill(nan);
      arr.forEach(([t,e,p])=>{const i=idx.get(Math.floor(t/86400));if(i!=null){sig[i]=true;fx[i]=e;st[i]=p;}});const mmr=/^MY_MMR/.test(s.id);return {sig,mode:'fixed',trig:fx,stop:st,lines:mmr?[['MA20',B.s20,'--s1']]:[['SMA50',B.s50,'--s4'],['SMA200',B.s200,'--s5']],side:s.side,m20:mmr};}
    const d=(lab[s.id]||classic[s.id]).f(B,P);d.mode=d.mode||'next';d.q=(lab[s.id]||{}).q||0;d.xc=(classic[s.id]||{}).xc||0;if(!d.stop)d.stop=K.map((_,i)=>B.l[i]-0.10*B.a[i]);d.side=1;
    if(lab[s.id]){const ok=K.map((_,i)=>i>=200&&isN(B.a[i])&&isN(B.s200[i]));let last=-1e9;d.sig=d.sig.map((x,i)=>{if(!(x&&ok[i])||i-last<10)return false;last=i;return true;});}  /* nghỉ 10 nến như mdscan (BT.COOLDOWN) */else d.sig=d.sig.map((x,i)=>x&&i>=1);return d;}
  /* mô phỏng: một vị thế, dùng toàn bộ vốn, phí mỗi chiều; stop trước mục tiêu khi cùng nến chạm cả hai */
  function run(K,s,opt){const d=gen(K,s,opt,opt.k),N=K.length,B=base(K),fee=(opt.costBps||0)/1e4,R=opt.exit==='2R'?2:opt.exit==='3R'?3:0,useStop=R>0||s.my||s.lab||opt.stop;
    const m20=d.m20&&!R,rule=!R&&d.exit,maxH=m20?250:R||s.my||s.lab?60:Infinity,first=K.findIndex(x=>x.time>=opt.start),lastI=(()=>{let j=N-1;while(j>0&&K[j].time>opt.end)j--;return j;})();
    if(first<0||lastI<=first)throw Error('Khoảng ngày không có nến.');
    let cash=opt.capital,pos=null,pend=null,pendX=false,peak=cash,maxDD=0,exposed=0,totalFees=0;const trades=[],equity=[],drawdown=[],signals=[];
    const close=(i,px,why)=>{const g=pos.side*(px/pos.e-1),val=pos.cap*(1+g),f=val*fee;totalFees+=f;cash=val-f;
      trades.push({side:pos.side>0?'long':'short',entryTime:K[pos.j].time,entryPrice:pos.e,exitTime:K[i].time,exitPrice:px,pnl:cash-pos.cap0,returnPct:(cash/pos.cap0-1)*100,bars:i-pos.j,reason:why,R:pos.risk?pos.side*(px-pos.e)/pos.risk:null});pos=null;pendX=false;};
    for(let i=first;i<=lastI;i++){const {o,h,l,c}=B;
      if(pos&&pendX)close(i,o[i],'Tín hiệu thoát');
      if(!pos&&pend){const side=d.side;let e=null;
        if(pend.mode==='next'){if(i===pend.s+1)e=o[i];}
        else if(pend.mode==='stop'){if(side>0&&h[i]>=pend.t)e=Math.max(o[i],pend.t);}
        else{if(l[i]<=pend.t&&h[i]>=pend.t)e=pend.t;else if(i===pend.s+1&&(side>0?o[i]>=pend.t:o[i]<=pend.t))e=o[i];}
        if(e!=null){const st=useStop||d.q?pend.st:null,risk=st!=null?side*(e-st):0;
          if(useStop&&(!(risk>0)||risk/e*100>20)){pend=null;}
          else{const f=cash*fee;totalFees+=f;pos={side,e,j:i,cap0:cash,cap:cash-f,stop:d.q?null:st,risk,tg:risk>0&&!m20&&(R||s.my||s.lab)?e+side*(R||2)*risk:null,bprev:false,m20n:0};cash=0;pend=null;}}
        else if(i>pend.s+(pend.mode==='next'?1:5))pend=null;}
      if(pos){const S=pos.side;
        if(pos.stop!=null&&i>pos.j&&S*(pos.stop-o[i])>=0)close(i,o[i],'Stop (mở cửa vượt stop)');
        else if(pos.stop!=null&&(S>0?l[i]<=pos.stop:h[i]>=pos.stop))close(i,pos.stop,'Stop');
        else if(pos.tg!=null&&i>pos.j&&S*(o[i]-pos.tg)>=0)close(i,o[i],'Mục tiêu (mở cửa vượt)');
        else if(pos.tg!=null&&(S>0?h[i]>=pos.tg:l[i]<=pos.tg))close(i,pos.tg,'Mục tiêu '+(R||2)+'R');
        else if(m20&&(pos.m20n=S*(c[i]-B.s20[i])<0?pos.m20n+1:0)>=2)close(i,c[i],'Thoát: 2 nến liền đóng '+(S>0?'dưới':'trên')+' MA20');
        else if(d.xc&&d.exit[i]&&i>pos.j)close(i,c[i],'Thoát: 2 nến liền đóng dưới MA20');
        else if(d.q&&c[i]<B.lo200[i]&&c[i]<B.lo200[i]-d.q*B.a[i])close(i,c[i],'Stop: đóng dưới MA200 quá '+String(d.q).replace('.',',')+' ATR');
        else if(d.q&&c[i]<B.lo200[i]&&pos.bprev)close(i,c[i],'Stop: 2 nến liền đóng dưới MA200');
        else if(i-pos.j>=maxH)close(i,c[i],'Hết '+maxH+' nến');
        if(pos&&d.q)pos.bprev=c[i]<B.lo200[i];}
      if(d.sig[i])signals.push(i);
      if(pos&&rule&&d.exit[i]&&!d.xc)pendX=true;
      if(!pos&&!pend&&d.sig[i]&&(d.side>0||opt.allowShort||s.my))pend={s:i,mode:d.mode,t:d.mode==='next'?null:d.trig[i],st:d.stop[i]};
      if(pos)exposed++;
      if(i===lastI&&pos)close(i,c[i],'Đóng cuối kỳ');
      const val=pos?pos.cap*(1+pos.side*(c[i]/pos.e-1)):cash;peak=Math.max(peak,val);const dd=(val/peak-1)*100;maxDD=Math.min(maxDD,dd);equity.push({time:K[i].time,value:val});drawdown.push({time:K[i].time,value:dd});}
    const wins=trades.filter(t=>t.pnl>0),loss=trades.filter(t=>t.pnl<0),gw=wins.reduce((a,t)=>a+t.pnl,0),gl=-loss.reduce((a,t)=>a+t.pnl,0),rs=trades.filter(t=>t.R!=null);
    return {trades,equity,drawdown,signals,lines:d.lines||[],net:cash-opt.capital,returnPct:(cash/opt.capital-1)*100,maxDD,winRate:trades.length?wins.length/trades.length*100:null,
      profitFactor:gl?gw/gl:(gw?Infinity:null),totalFees,exposure:exposed/Math.max(1,lastI-first+1)*100,avgR:rs.length?rs.reduce((a,t)=>a+t.R,0)/rs.length:null};}
  /* tín hiệu (chỉ chỉ số nến) để hiện khi tua — chỉ phụ thuộc nến tới chính nó */
  function signalsOf(K,s,P,k){const d=gen(K,s,P,k);const out=[];d.sig.forEach((x,i)=>{if(x)out.push(i);});return out;}
  return {list,desc,run,signalsOf,myLoad,myReset,classic,lab};
})();

/* ---------- giao diện tab Chiến lược ---------- */
function btPrep(){const c=LB.cand;if(!c)return;const key=LB.u.k+'|'+LB.tf+'|'+c.length;
  if(LB.btKey!==key||!$('bt-from').value){LB.btKey=key;$('bt-from').value=new Date(c[Math.max(0,c.length-(c.daily?2600:c.length))].time*1000).toISOString().slice(0,10);$('bt-to').value=new Date(c[c.length-1].time*1000).toISOString().slice(0,10);}
  const L=SL.list(LB.u.k,!!c.daily),sel=$('bt-strat'),cur=sel.value||store.get('bt-strat','EMAX');const gs=[...new Set(L.map(x=>x.g))];
  sel.innerHTML=gs.map(g=>'<optgroup label="'+esc(g)+'">'+L.filter(x=>x.g===g).map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('')+'</optgroup>').join('');
  sel.value=L.some(x=>x.id===cur)?cur:'EMAX';btDesc();
  $('lab-tabs').querySelector('[data-t="bt"]').textContent='Chiến lược ('+L.length+')';
  const nMy=L.filter(x=>x.my).length;
  $('bt-data').textContent=rowLabel(LB.sym,LB.u)[0]+' · '+({'1h':'H1','4h':'H4','1d':'D'}[LB.tf]||LB.tf)+' · '+nf(c.length,0)+' nến từ '+new Date(c[0].time*1000).toISOString().slice(0,10)+(c.live?' · nến cuối đang chạy, lệnh mở đóng ở giá đóng nến đó':'')+(c.daily?(nMy?' · '+nMy+' setup ★ có tín hiệu ở mã này':' · mã này chưa có tín hiệu setup ★ (chỉ có cho mã trong vòng nghiên cứu)'):' · setup ★ chỉ có ở khung D')
  +(window.__mdRecent&&window.__mdRecent.mk.has(LB.u.m)?' · trình xem này không tải được file nến đầy đủ nên chỉ có gói rút gọn; mở trên máy tính để thử trên toàn bộ lịch sử':'');}
function btDesc(){const id=$('bt-strat').value;$('bt-desc').textContent=SL.desc(id);$('bt-pp').hidden=id!=='EMAX';}
function btOpt(){return {fast:+$('bt-fast').value||20,slow:+$('bt-slow').value||50,capital:+$('bt-cap').value||10000,costBps:+$('bt-cost').value||0,exit:$('bt-exit').value,
  start:Date.parse($('bt-from').value+'T00:00:00Z')/1000,end:Date.parse($('bt-to').value+'T23:59:59Z')/1000,k:LB.u.k,allowShort:$('lab-short').checked};}
function btStrat(id){return SL.list(LB.u.k,!!LB.cand.daily).find(x=>x.id===id);}
function btRun(){const c=LB.cand;if(!c){$('bt-msg').textContent='Chưa có nến. Chọn mã ở trên.';return;}btPrep();const s=btStrat($('bt-strat').value);store.set('bt-strat',s.id);
  const p=btOpt();if(s.id==='EMAX'&&!(p.fast>=2&&p.slow>p.fast)){$('bt-msg').textContent='EMA nhanh phải nhỏ hơn EMA chậm.';return;}
  let r;try{r=SL.run(c,s,p);}catch(err){$('bt-msg').textContent=err.message;return;}$('bt-msg').textContent=r.trades.length?'':'Không có lệnh nào trong khoảng đã chọn.';LB.bt=r;
  $('bt-kpi').innerHTML=[['Lợi nhuận ròng',f2(r.net,0)],['Lợi nhuận %',f2(r.returnPct)+'%'],['Sụt giảm tối đa',f2(r.maxDD,1)+'%'],['Tỷ lệ thắng',r.winRate==null?'–':nf(r.winRate,1)+'%'],['Số lệnh',r.trades.length],['Hệ số lợi nhuận',r.profitFactor==null?'–':r.profitFactor===Infinity?'∞':nf(r.profitFactor,2)],['R trung bình',r.avgR==null?'–':f2(r.avgR)+'R'],['Thời gian có vị thế',nf(r.exposure,1)+'%']].map(([a,b])=>'<div><span>'+a+'</span><b class="num">'+b+'</b></div>').join('');
  LB.btC.forEach(x=>x.remove());LB.btC=[];if(!LW)return;const intr=!c.daily,up=css('--up'),dn=css('--down');
  const ch=LW.createChart($('bt-chart'),chartOpts({timeScale:{borderColor:css('--line'),timeVisible:intr,rightOffset:6}}));LB.btC.push(ch);
  const p2=Math.min(decOf(c[c.length-1].close,YLD.has(LB.u.k)),6),cs=ch.addCandlestickSeries({upColor:up,downColor:dn,borderUpColor:up,borderDownColor:dn,wickUpColor:up,wickDownColor:dn,priceFormat:{type:'price',precision:p2,minMove:Math.pow(10,-p2)}});cs.setData(c);
  r.lines.forEach(([n,v,t])=>{const sr=ch.addLineSeries({color:css(t),lineWidth:1.5,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,title:n});sr.setData(c.map((x,i)=>Number.isFinite(v[i])?{time:x.time,value:v[i]}:{time:x.time}));});
  const mk=[];r.trades.forEach(t=>{const L=t.side==='long';mk.push({time:t.entryTime,position:L?'belowBar':'aboveBar',color:css('--accent'),shape:L?'arrowUp':'arrowDown',text:L?'Mua':'Bán'});mk.push({time:t.exitTime,position:L?'aboveBar':'belowBar',color:t.pnl>=0?up:dn,shape:'circle',text:t.R!=null?(t.R>=0?'+':'')+nf(t.R,1)+'R':f2(t.returnPct,1)+'%'});});mk.sort((a,b)=>a.time-b.time);cs.setMarkers(mk);
  ch.timeScale().setVisibleRange({from:r.equity[0].time,to:r.equity[r.equity.length-1].time});
  const eq=LW.createChart($('bt-eq'),chartOpts({timeScale:{borderColor:css('--line'),timeVisible:intr}}));LB.btC.push(eq);
  const es=eq.addAreaSeries({lineColor:css('--accent'),lineWidth:2,topColor:hexA(css('--accent'),.22),bottomColor:hexA(css('--accent'),0),priceFormat:{type:'price',precision:0,minMove:1}});es.setData(r.equity);
  const ds=eq.addHistogramSeries({priceScaleId:'dd',color:hexA(css('--down'),.45),priceFormat:{type:'custom',formatter:v=>nf(v,1)+'%'}});eq.priceScale('dd').applyOptions({scaleMargins:{top:.72,bottom:0}});ds.setData(r.drawdown);eq.timeScale().fitContent();
  const f=t=>c.daily?dmyy(new Date(t*1000).toISOString().slice(0,10)):new Date(t*1000).toISOString().slice(0,16).replace('T',' ');
  $('bt-trades').innerHTML=r.trades.length?'<table class="v3-tbl num"><thead><tr><th>Chiều</th><th>Vào</th><th class="r">Giá vào</th><th>Ra</th><th class="r">Giá ra</th><th class="r">Lãi/lỗ</th><th class="r">%</th><th class="r">R</th><th class="r">Số nến</th><th>Lý do</th></tr></thead><tbody>'+r.trades.slice().reverse().map(t=>'<tr><td class="'+(t.side==='long'?'up':'down')+'">'+(t.side==='long'?'Mua':'Bán')+'</td><td>'+f(t.entryTime)+'</td><td class="r">'+labFmt(t.entryPrice)+'</td><td>'+f(t.exitTime)+'</td><td class="r">'+labFmt(t.exitPrice)+'</td><td class="r '+cls(t.pnl)+'">'+f2(t.pnl,0)+'</td><td class="r '+cls(t.returnPct)+'">'+f2(t.returnPct)+'%</td><td class="r">'+(t.R==null?'–':f2(t.R))+'</td><td class="r">'+t.bars+'</td><td>'+esc(t.reason)+'</td></tr>').join('')+'</tbody></table>':'<div class="v3-empty">Không có lệnh trong khoảng đã chọn.</div>';}
/* So sánh mọi chiến lược trên mã/khung/khoảng ngày đang chọn */
function btAll(){const c=LB.cand;if(!c)return;btPrep();const p=btOpt(),L=SL.list(LB.u.k,!!c.daily),rows=[];
  L.forEach(s=>{try{const r=SL.run(c,s,p);rows.push({s,r});}catch(e){}});rows.sort((a,b)=>(b.r.trades.length?1:0)-(a.r.trades.length?1:0)||b.r.returnPct-a.r.returnPct);
  const bh=(()=>{const i0=c.findIndex(x=>x.time>=p.start);let j=c.length-1;while(j>0&&c[j].time>p.end)j--;return i0>=0?(c[j].close/c[i0].open-1)*100:null;})();
  $('bt-cmp').innerHTML='<div class="pn-h"><h2>So sánh '+rows.length+' chiến lược<span class="sub">cùng mã, khung, khoảng ngày, phí; cách thoát: '+esc($('bt-exit').selectedOptions[0].textContent)+' · mua và giữ: '+(bh==null?'–':f2(bh)+'%')+'</span></h2><button type="button" class="v3-btn" id="bt-cmp-x">Ẩn</button></div>'+
    '<div class="tbl-wrap" style="max-height:460px;overflow:auto"><table class="v3-tbl num bt-cmpt"><thead><tr><th>Chiến lược</th><th class="r">Lợi nhuận</th><th class="r">Số lệnh</th><th class="r">Thắng</th><th class="r">R TB</th><th class="r">Hệ số LN</th><th class="r">Sụt tối đa</th></tr></thead><tbody>'+
    rows.map(({s,r})=>'<tr class="click" data-id="'+s.id+'"><td>'+(s.my?'★ ':'')+esc(s.name)+'</td><td class="r '+cls(r.returnPct)+'">'+f2(r.returnPct)+'%</td><td class="r">'+r.trades.length+'</td><td class="r">'+(r.winRate==null?'–':nf(r.winRate,0)+'%')+'</td><td class="r '+cls(r.avgR||0)+'">'+(r.avgR==null?'–':f2(r.avgR))+'</td><td class="r">'+(r.profitFactor==null?'–':r.profitFactor===Infinity?'∞':nf(r.profitFactor,2))+'</td><td class="r down">'+f2(r.maxDD,1)+'%</td></tr>').join('')+'</tbody></table></div>'+
    '<div class="pn-f">Một mã, một khoảng ngày: kết quả dao động mạnh theo mẫu, không dùng để chọn chiến lược. Kết luận có thống kê trên hàng trăm mã nằm ở Backtest › Nghiên cứu lặp.</div>';
  $('bt-cmp').hidden=false;$('bt-cmp-x').onclick=()=>{$('bt-cmp').hidden=true;};
  $('bt-cmp').querySelectorAll('tr[data-id]').forEach(tr=>tr.addEventListener('click',()=>{$('bt-strat').value=tr.dataset.id;btDesc();btRun();$('bt-kpi').scrollIntoView({behavior:'smooth',block:'start'});}));}
/* tín hiệu chiến lược khi tua (chỉ hiện tín hiệu ở nến ≤ nến hiện tại) */
function labSigCalc(){const id=$('lab-sig').value;LB.sigI=null;if(!id||!LB.cand)return;const s=btStrat(id);if(!s)return;try{LB.sigI=SL.signalsOf(LB.cand,s,btOpt(),LB.u.k);}catch(e){LB.sigI=null;}}
function labSigFill(){const sel=$('lab-sig');if(!sel||!LB.cand)return;const cur=sel.value;const L=SL.list(LB.u.k,!!LB.cand.daily),gs=[...new Set(L.map(x=>x.g))];
  sel.innerHTML='<option value="">Không hiện tín hiệu</option>'+gs.map(g=>'<optgroup label="'+esc(g)+'">'+L.filter(x=>x.g===g).map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('')+'</optgroup>').join('');
  sel.value=L.some(x=>x.id===cur)?cur:'';labSigCalc();}
function initStrat(){$('bt-strat').addEventListener('change',btDesc);$('bt-cmpall').addEventListener('click',btAll);
  $('lab-sig').addEventListener('change',()=>{labSigCalc();labRender();});
  SL.myLoad().then(()=>{if(LB.cand){labSigFill();if(LB.tab==='bt')btPrep();}});}
