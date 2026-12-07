/* ---------- sơ đồ kỹ thuật cho từng mẫu hình ---------- */
function rnd(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function closes(n,anchors,noise,seed){const r=rnd(seed),c=[];for(let i=0;i<n;i++){let k=0;while(k<anchors.length-2&&anchors[k+1][0]<=i)k++;const [x0,y0]=anchors[k],[x1,y1]=anchors[Math.min(k+1,anchors.length-1)];
  const f=x1===x0?0:Math.min(1,Math.max(0,(i-x0)/(x1-x0)));c.push(y0+(y1-y0)*f+(r()-.5)*noise);}return c;}
function candles(sp){const r=rnd(sp.seed+7),c=closes(sp.n,sp.a,sp.noise==null?2.2:sp.noise,sp.seed),out=[];
  for(let i=0;i<sp.n;i++){const o=i?c[i-1]:c[i]-.6,cl=c[i],w1=.4+r()*1.1,w2=.4+r()*1.1;out.push({o,c:cl,h:Math.max(o,cl)+w1,l:Math.min(o,cl)-w2});}
  for(const [i,v] of Object.entries(sp.ov||{}))out[+i]=Object.assign({},out[+i],v);return out;}
function emaArr(v,n){const a=2/(n+1),o=[];let e=v[0];for(const x of v){e=x*a+e*(1-a);o.push(e);}return o;}
const SPECS={
 MM_TT:{n:60,seed:3,a:[[0,20],[14,34],[22,29],[38,54],[46,49],[59,72]],ma:[[10,'MA50'],[22,'MA150'],[36,'MA200']],dims:[{v:[57,20.5,72],t:'≥ 30% từ đáy',rl:1}],note:'Giá > MA50 > MA150 > MA200, MA200 dốc lên; cách đáy 52 tuần ≥ 30%'},
 MM_VCP:{n:56,seed:5,noise:.7,a:[[0,44],[10,72],[12,74],[18,55.5],[24,70],[29,59.5],[34,68],[38,62.6],[42,66.6],[45,64.6],[48,66.2],[51,66.4],[53,72],[55,75]],
   lv:[[67.4,42,55,'trig','Pivot'],[63.8,44,55,'stop','Stop']],dims:[{v:[15,74,55.5],t:'25%',top:1},{v:[26.5,70,59.5],t:'15%',top:1},{v:[36,68,62.6],t:'8%',top:1},{v:[43.5,66.6,64.6],t:'3%',top:1}],
   vol:i=>i<12?1:i<19?1.25:i<30?.85:i<39?.6:i<52?.32:i===53?1.9:1.1,note:'Mỗi nhịp điều chỉnh nông hơn nhịp trước, khối lượng cạn dần'},
 MM_PP:{n:50,seed:9,a:[[0,25],[14,26],[28,62],[30,60],[33,54],[37,58],[41,55.5],[44,59],[46,66],[49,70]],lv:[[62.5,28,49,'trig','Đỉnh cờ'],[53.5,30,49,'stop','Stop']],
   dims:[{v:[13,26,62],t:'+100% trong ≤ 8 tuần',top:1},{v:[38,62,54],t:'≤ 25%',bottom:1},{h:[29,44,67],t:'3–6 tuần'}]},
 QM_BO:{n:60,seed:11,noise:1.4,a:[[0,30],[12,31],[28,58],[31,53],[34,57],[37,52],[40,56],[43,53.5],[46,56.5],[49,55],[52,57],[54,56.6],[56,61],[59,64]],
   ma:[[8,'MA10'],[16,'MA20']],lv:[[58.6,28,59,'trig','Đỉnh nền'],[55.6,53,59,'stop','Stop']],
   dims:[{v:[11,31,58],t:'cột đầu ≥ 30%',top:1},{h:[30,54,47],t:'nền 2 tuần – 2 tháng',below:1}],note:'Nền đáy cao dần bám MA10/20; stop ở đáy ngày phá vỡ'},
 QM_EP:{n:50,seed:13,noise:1,a:[[0,30],[40,31],[41,44],[45,47],[49,49]],ov:{41:{o:40,c:44,h:45.2,l:39.2}},lv:[[45.2,41,49,'trig','Đỉnh ngày EP'],[39.2,41,49,'stop','Đáy ngày']],
   dims:[{v:[39,31,40],t:'Gap ≥ 10%',l:1}],vol:i=>i===41?6:i>41?2:1,note:'Tin bất ngờ, khối lượng gấp nhiều lần'},
 QM_PARA:{n:48,seed:17,noise:1,a:[[0,20],[30,24],[34,30],[37,40],[40,55],[43,74],[45,88],[46,80],[47,72]],ov:{46:{o:89,c:80,h:90,l:79}},ma:[[10,'MA10']],
   lv:[[79,44,47,'stop','Short khi gãy đáy']],dims:[{v:[31,24,88],t:'+50–100% trong vài ngày',l:1}],note:'Cảnh báo: không mua đuổi; chỉ short khi gãy vùng mở cửa'},
 VB_BB:{n:40,seed:19,noise:.9,a:[[0,42],[16,60],[19,57],[20,57.3],[25,57.4],[26,60.5],[30,63.5],[39,67]],
   ov:{20:{o:57,c:57.5,h:58.2,l:56.6},21:{o:57.5,c:57.1,h:58.3,l:56.7},22:{o:57.1,c:57.7,h:58.2,l:56.6},23:{o:57.7,c:57.2,h:58.3,l:56.8},24:{o:57.2,c:57.8,h:58.2,l:56.7},25:{o:57.8,c:57.5,h:58.3,l:56.8}},
   ma:[[8,'EMA20']],box:[20,25,56.6,58.3],lv:[[58.3,20,31,'trig','Vào: phá khối'],[56.6,20,31,'stop','Stop']],note:'Khối nến hẹp sát EMA20 cuối nhịp hồi'},
 VB_DD:{n:40,seed:23,noise:.9,a:[[0,42],[16,60],[21,54.5],[22,54.2],[24,54.2],[25,56.2],[29,60],[39,66]],ov:{22:{o:54.3,c:54.5,h:55.3,l:53.7},23:{o:54.5,c:54.3,h:55.4,l:53.75}},
   ma:[[8,'EMA20']],brk:[22,23,'2 doji'],lv:[[55.4,21,31,'trig','Vào: phá đỉnh doji'],[53.7,21,31,'stop','Stop']]},
 VB_SB:{n:40,seed:29,noise:.8,a:[[0,42],[15,60],[18,53.8],[19,55.8],[22,52.8],[25,54.4],[26,57],[30,61],[39,66]],ma:[[8,'EMA20']],tags:[[19,'lần 1'],[26,'lần 2']],
   lv:[[56.2,22,33,'trig','Vào ở lần 2'],[52.3,18,33,'stop','Stop']],note:'Lần phá đầu thất bại, vào ở lần thứ hai'},
 VB_RB:{n:48,seed:31,noise:1,a:[[0,40],[4,55],[7,60],[11,51],[15,59.6],[19,52],[23,59.7],[27,54],[31,59],[33,58.2],[35,59.3],[37,59],[39,63],[42,67],[47,70]],ma:[[12,'EMA20']],
   lv:[[60.4,4,44,'bar','Rào'],[50.2,4,38,'stop','Đáy range']],touch:[[7,60.4],[15,60.4],[23,60.4],[35,60.4]],dims:[{h:[31,37,62.6],t:'ép sát rào'}]},
 VB_IRB:{n:50,seed:37,noise:.8,a:[[0,50],[5,58],[10,47],[16,59],[22,48],[28,54],[30,55],[32,52],[34,55],[36,53],[38,55],[40,53.5],[42,55],[44,58],[48,61]],
   lv:[[59.8,4,48,'bar','Biên range'],[46.6,4,48,'bar',''],[55.8,29,47,'trig','Đường tín hiệu']],touch:[[30,55.8],[34,55.8],[38,55.8],[42,55.8]],note:'Các đỉnh bằng nhau trong range tạo đường tín hiệu'},
 OWN_FLAG:{n:56,seed:41,noise:.8,a:[[0,30],[6,31],[12,52],[14,48],[17,51.5],[20,47.6],[24,51.6],[28,48.5],[32,51.7],[36,49],[40,51.7],[44,49.8],[47,51.6],[49,51],[51,56],[55,62]],ma:[[10,'EMA20']],
   lv:[[52.6,12,52,'trig','Trần L'],[46.9,13,52,'stop','Stop']],touch:[[24,52.6],[32,52.6],[40,52.6]],
   dims:[{h:[7,12,58.5],t:'N đầu'},{h:[13,49,58.5],t:'cờ dài 4–8 × N, test trần ≥ 2 lần'},{v:[31,52.6,46.9],t:'sâu ≤ 0,382 nhịp đầu',bottom:1}]},
 OWN_EMA200:{n:80,seed:43,noise:1,a:[[0,40],[20,43],[22,42],[34,70],[38,64],[44,60],[50,56],[56,52],[60,48.5],[61,49],[64,53],[68,58],[79,66]],ov:{61:{o:48.6,c:49.4,h:50.2,l:44.2}},ma:[[60,'EMA200 (H4)']],
   lv:[[50.2,59,70,'trig','Vào: phá đỉnh nến'],[43.6,59,70,'stop','Stop']],dims:[{v:[20,43,70],t:'cột đầu ≥ 25% trong ≤ 30 nến',top:1}],tags:[[61,'spring',1]]},
};
function drawSpec(id){const sp=SPECS[id];if(!sp)return null;const W=360,H=sp.vol?190:170,L=6,R=W-104,T=14,B=sp.vol?150:156;const cs=candles(sp);
  let lo=Infinity,hi=-Infinity;for(const k of cs){lo=Math.min(lo,k.l);hi=Math.max(hi,k.h);}for(const l of sp.lv||[]){lo=Math.min(lo,l[0]);hi=Math.max(hi,l[0]);}
  for(const d of sp.dims||[]){if(d.h){lo=Math.min(lo,d.h[2]);hi=Math.max(hi,d.h[2]);}}const pad=(hi-lo)*.07;lo-=pad;hi+=pad;
  const X=i=>L+(i+.5)*(R-L)/sp.n,Y=p=>T+(hi-p)/(hi-lo)*(B-T),bw=Math.max(1.6,(R-L)/sp.n*.62),RL=[];
  const svg=S('svg',{viewBox:`0 0 ${W} ${H}`,class:'pt-svg',role:'img','aria-label':'Sơ đồ minh họa '+id});
  const grid=S('g',{class:'pt-grid'});for(let k=0;k<=4;k++){const y=T+k*(B-T)/4;grid.append(S('line',{x1:L,x2:R,y1:y,y2:y}));}svg.append(grid);
  for(const [n,lab] of sp.ma||[]){const e=emaArr(cs.map(k=>k.c),n);const g=S('g',{class:'pt-ma'});g.append(S('polyline',{points:e.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')}));svg.append(g);RL.push({y:Y(e[e.length-1]),t:lab,k:'ma'});}
  if(sp.box){const [a,b,l,h]=sp.box;svg.append(S('rect',{class:'pt-box',x:X(a)-bw,y:Y(h)-2,width:X(b)-X(a)+2*bw,height:Y(l)-Y(h)+4}));}
  const cg=S('g',{class:'pt-c'});cs.forEach((k,i)=>{const up=k.c>=k.o,x=X(i);cg.append(S('line',{x1:x,x2:x,y1:Y(k.h),y2:Y(k.l)}));const y0=Y(Math.max(k.o,k.c)),hgt=Math.max(1,Math.abs(Y(k.o)-Y(k.c)));cg.append(S('rect',{x:x-bw/2,y:y0,width:bw,height:hgt,class:up?'up':'dn'}));});svg.append(cg);
  if(sp.vol){const vg=S('g',{class:'pt-v'});const mx=Math.max(...cs.map((_,i)=>sp.vol(i)));cs.forEach((_,i)=>{const h=sp.vol(i)/mx*26;vg.append(S('rect',{x:X(i)-bw/2,y:H-6-h,width:bw,height:h}));});svg.append(vg);}
  for(const [p,a,b,kind,lab] of sp.lv||[]){const g=S('g',{class:'pt-lv pt-lv-'+kind});g.append(S('line',{x1:X(a),x2:Math.max(X(b),R),y1:Y(p),y2:Y(p)}));svg.append(g);if(lab)RL.push({y:Y(p),t:lab,k:kind});}
  for(const [i,p] of sp.touch||[])svg.append(S('circle',{class:'pt-touch',cx:X(i),cy:Y(p),r:2.6}));
  const dim=S('g',{class:'pt-dim'});
  for(const d of sp.dims||[]){if(d.v){const [i,a,b]=d.v,x=X(i),ya=Y(a),yb=Y(b);dim.append(S('line',{x1:x,x2:x,y1:ya,y2:yb}),S('line',{x1:x-3,x2:x+3,y1:ya,y2:ya}),S('line',{x1:x-3,x2:x+3,y1:yb,y2:yb}));
      if(d.rl)RL.push({y:(ya+yb)/2,t:d.t,k:'dim'});else if(d.top)dim.append(S('text',{x,y:Math.min(ya,yb)-5,'text-anchor':'middle'},d.t));
      else if(d.bottom)dim.append(S('text',{x,y:Math.max(ya,yb)+11,'text-anchor':'middle'},d.t));else if(d.l)dim.append(S('text',{x:x-5,y:(ya+yb)/2+3,'text-anchor':'end'},d.t));
      else dim.append(S('text',{x:x+5,y:(ya+yb)/2+3},d.t));}
    else if(d.h){const [a,b,p]=d.h,y=Y(p);dim.append(S('line',{x1:X(a),x2:X(b),y1:y,y2:y}),S('line',{x1:X(a),x2:X(a),y1:y-3,y2:y+3}),S('line',{x1:X(b),x2:X(b),y1:y-3,y2:y+3}));
      dim.append(S('text',{x:(X(a)+X(b))/2,y:d.below?y+11:y-4,'text-anchor':'middle'},d.t));}}
  if(sp.brk){const [a,b,t]=sp.brk;const y=Y(Math.min(cs[a].l,cs[b].l))+5;dim.append(S('path',{d:`M${X(a)-3} ${y}V${y+3}H${X(b)+3}V${y}`,fill:'none'}),S('text',{x:(X(a)+X(b))/2,y:y+13,'text-anchor':'middle'},t));}
  for(const [i,t,below] of sp.tags||[])dim.append(S('text',{x:X(i),y:below?Y(cs[i].l)+11:Y(cs[i].h)-5,'text-anchor':'middle'},t));
  svg.append(dim);
  RL.sort((a,b)=>a.y-b.y);for(let k=1;k<RL.length;k++)if(RL[k].y-RL[k-1].y<11)RL[k].y=RL[k-1].y+11;
  for(let k=RL.length-1;k>=0;k--){const max=(k===RL.length-1?B+4:RL[k+1].y-11);if(RL[k].y>max)RL[k].y=max;}
  const rg=S('g',{class:'pt-rl'});for(const r of RL)rg.append(S('text',{x:R+5,y:r.y+3.2,class:'pt-rl-'+r.k},r.t));svg.append(rg);
  return svg;}
