/* dự phòng nến (bản 4.1, chạy trước mọi mã khác): khi tải file data/bars_<thị trường>_<n>.txt thất bại (vd ứng dụng Claude
   trên iPhone trả HTTP 403 cho file phụ của artifact) thì trả gói ~1 năm gần nhất nhúng trong trang
   (<script id="bars-recent-<thị trường>-<n>">, tạo bởi webapp/recent_pack.py). Biểu đồ ghi rõ khi dùng gói này. */
window.__mdRecent={mk:new Set(),err:''};
{const _f=window.fetch.bind(window);
  window.fetch=async function(u,o){const m=typeof u==='string'&&u.match(/(?:^|\/)data\/bars_([a-z]+)_(\d+)\.txt$/);if(!m)return _f(u,o);
    const id='bars-recent-'+m[1]+'-'+m[2];let r=null,err='';
    let ex=null;try{r=await _f(u,o);if(r.ok)return r;err='HTTP '+r.status;}catch(e){ex=e;err=String(e&&e.message||e);}
    if(document.readyState==='loading')await new Promise(ok=>document.addEventListener('DOMContentLoaded',ok,{once:true}));/* gói nằm cuối trang */
    const el=document.getElementById(id);if(!el&&ex)throw ex;
    if(!el)return r;const R=window.__mdRecent;R.mk.add(m[1]);R.err=err;
    return new Response(el.textContent,{status:200,headers:{'content-type':'text/plain'}});};}
/* BacktestCore (Backtest Lab v5, Project code/backtest_lab_v5.html) */
(function(root){
'use strict';
function ema(values,n){const out=Array(values.length).fill(null);if(n<2||n>values.length)return out;let sum=0;for(let i=0;i<values.length;i++){if(i<n)sum+=values[i];if(i===n-1)out[i]=sum/n;else if(i>=n)out[i]=values[i]*2/(n+1)+out[i-1]*(1-2/(n+1));}return out;}
function validate(candles){if(!Array.isArray(candles)||candles.length<2)throw Error('Cần ít nhất 2 nến.');let t=-1;for(const c of candles){if(![c.time,c.open,c.high,c.low,c.close,c.volume].every(Number.isFinite)||!Number.isInteger(c.time)||c.time<=t||Math.min(c.open,c.high,c.low,c.close)<=0||c.volume<0||c.high<Math.max(c.open,c.close)||c.low>Math.min(c.open,c.close)||c.high<c.low)throw Error('Dữ liệu có nến lỗi, trùng hoặc không đúng thứ tự.');t=c.time;}return candles;}
function decode(buffer){const d=new DataView(buffer);if(buffer.byteLength<16)throw Error('File thiếu header MDB1.');if(String.fromCharCode(...new Uint8Array(buffer,0,4))!=='MDB1')throw Error('Không phải định dạng MDB1.');const n=d.getUint32(4,true),scale=d.getUint32(8,true),minutes=d.getUint32(12,true);if(!n||n>1000000||!scale||![15,60,240,1440].includes(minutes)||buffer.byteLength!==16+n*24)throw Error('Header hoặc kích thước MDB1 không hợp lệ.');const candles=[];for(let i=0;i<n;i++){const p=16+i*24;candles.push({time:d.getUint32(p,true),open:d.getInt32(p+4,true)/scale,high:d.getInt32(p+8,true)/scale,low:d.getInt32(p+12,true)/scale,close:d.getInt32(p+16,true)/scale,volume:d.getFloat32(p+20,true)});}return {candles:validate(candles),minutes,scale};}
function demo(){let seed=789001,price=100;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},candles=[];for(let i=0;i<900;i++){const open=price,drift=Math.sin(i/38)*0.14+0.018,close=Math.max(1,open+drift+(rand()-.49)*1.1);candles.push({time:Date.UTC(2024,0,1)/1000+i*3600,open,close,high:Math.max(open,close)+rand()*.5,low:Math.min(open,close)-rand()*.5,volume:200+Math.round(rand()*1200)});price=close;}return {id:'demo',name:'DEMO · H1',symbol:'DEMO',minutes:60,candles,synthetic:true,source:'Chuỗi giả lập tạo bằng mã, không phải thị trường',filename:null};}
function run(candles,p){validate(candles);const {fast,slow,capital,costBps}=p;if(!Number.isInteger(fast)||!Number.isInteger(slow)||fast<2||slow<=fast||slow>1000||!Number.isFinite(capital)||capital<=0||!Number.isFinite(costBps)||costBps<0||costBps>100)throw Error('Kiểm tra EMA nhanh < EMA chậm (2–1.000), vốn > 0, chi phí 0–100 bps.');const start=Number.isFinite(p.start)?p.start:-Infinity,end=Number.isFinite(p.end)?p.end:Infinity;if(start>end)throw Error('Ngày bắt đầu phải trước ngày kết thúc.');const close=candles.map(c=>c.close),ef=ema(close,fast),es=ema(close,slow),indices=[];for(let i=0;i<candles.length;i++)if(candles[i].time>=start&&candles[i].time<=end)indices.push(i);if(indices.length<2||indices.at(-1)<slow+1)throw Error('Chưa đủ nến cho khoảng chọn và EMA chậm.');const fee=costBps/10000,trades=[],equity=[],drawdown=[];let cash=capital,qty=0,entry=null,peak=capital,maxDD=0,exposed=0,totalFees=0;const first=indices[0],last=indices.at(-1);function exit(i,price,reason){const gross=qty*price,exitFee=gross*fee,proceeds=gross-exitFee,pnl=proceeds-entry.capital;cash=proceeds;totalFees+=exitFee;trades.push({entryTime:entry.time,exitTime:candles[i].time,entryPrice:entry.price,exitPrice:price,qty,pnl,returnPct:pnl/entry.capital*100,fees:entry.fee+exitFee,bars:i-entry.index,reason});qty=0;entry=null;}
for(const i of indices){const c=candles[i];if(i>=2&&i-1>=first&&es[i-2]!==null){const buy=ef[i-2]<=es[i-2]&&ef[i-1]>es[i-1],sell=ef[i-2]>=es[i-2]&&ef[i-1]<es[i-1];if(qty&&sell)exit(i,c.open,'EMA cắt xuống');else if(!qty&&buy){const budget=cash;qty=budget/(c.open*(1+fee));const entryFee=qty*c.open*fee;entry={time:c.time,price:c.open,capital:budget,fee:entryFee,index:i};totalFees+=entryFee;cash=0;}}
if(qty)exposed++;if(i===last&&qty)exit(i,c.close,'Đóng cuối kỳ');const value=cash+qty*c.close*(1-fee);if(!Number.isFinite(value)||value<=0)throw Error('Vốn vượt giới hạn tính toán. Kiểm tra dữ liệu và đơn vị giá.');peak=Math.max(peak,value);const dd=(value/peak-1)*100;maxDD=Math.min(maxDD,dd);equity.push({time:c.time,value});drawdown.push({time:c.time,value:dd});}
const wins=trades.filter(t=>t.pnl>0),losses=trades.filter(t=>t.pnl<0),grossWin=wins.reduce((a,t)=>a+t.pnl,0),grossLoss=-losses.reduce((a,t)=>a+t.pnl,0);return {params:{...p},fast:ef,slow:es,trades,equity,drawdown,net:cash-capital,returnPct:(cash/capital-1)*100,final:cash,maxDD,winRate:trades.length?wins.length/trades.length*100:null,wins:wins.length,losses:losses.length,flat:trades.length-wins.length-losses.length,profitFactor:grossLoss?grossWin/grossLoss:(grossWin?Infinity:null),totalFees,exposure:exposed/indices.length*100,bars:indices.length};}
const api={ema,validate,decode,demo,run};if(typeof module!=='undefined')module.exports=api;else root.BacktestCore=api;
})(globalThis);
/* ReplayEngine (Backtest Lab v5 / Project code/replay_engine.js) */
(function(root){
'use strict';
/*
 * ReplayEngine: mô phỏng giao dịch từng nến (kiểu TradingView Replay).
 * Quy tắc:
 *  - Chỉ nến 0..cursor đã "lộ". Lệnh đặt tại nến cursor được khớp ở GIÁ MỞ CỬA nến cursor+1.
 *  - SL/TP kiểm bằng high/low của nến mới. Nếu cùng một nến chạm cả SL và TP, tính SL trước (bảo thủ),
 *    vì D1 không cho biết thứ tự giá trong phiên. Nến gap qua SL/TP thì khớp ở giá mở cửa.
 *  - Chi phí feeBps mỗi chiều, tính trên giá trị khớp. Không đòn bẩy, không phí vay khi bán khống.
 *  - Tua lùi về nến j: mọi lệnh/chỉnh SL-TP đặt tại nến >= j bị xoá, mô phỏng được dựng lại từ đầu.
 */
function create(candles,o){
  if(!Array.isArray(candles)||candles.length<2)throw Error('Cần ít nhất 2 nến.');
  const n=candles.length;
  const opt=Object.assign({capital:10000,feeBps:2,allowShort:false,qtyStep:0,startIndex:0},o||{});
  if(!Number.isInteger(opt.startIndex)||opt.startIndex<0||opt.startIndex>=n)throw Error('startIndex ngoài phạm vi.');
  if(!(opt.capital>0)||!(opt.feeBps>=0)||opt.feeBps>1000||!(opt.qtyStep>=0))throw Error('Thiết lập vốn, chi phí hoặc bước khối lượng không hợp lệ.');
  const fee=opt.feeBps/10000;
  let S;
  function fresh(){S={cursor:opt.startIndex,cash:opt.capital,pos:null,pending:null,trades:[],marks:[],log:[],
    eq:[{time:candles[opt.startIndex].time,value:opt.capital}],peak:opt.capital,maxDD:0,fees:0,exposed:0,bars:1,notes:[]};}
  fresh();
  const equityAt=p=>S.cash+(S.pos?S.pos.side*S.pos.qty*p:0);
  function mark(type,i,side,price,text){S.marks.push({time:candles[i].time,type,side,price,text});}
  function closePos(price,i,reason){
    const p=S.pos;let pnl,exitFee;
    if(p.side>0){const gross=p.qty*price;exitFee=gross*fee;S.cash+=gross-exitFee;pnl=gross-exitFee-(p.qty*p.entryPrice+p.entryFee);}
    else{const gross=p.qty*price;exitFee=gross*fee;S.cash-=gross+exitFee;pnl=(p.qty*p.entryPrice-p.entryFee)-(gross+exitFee);}
    S.fees+=exitFee;
    S.trades.push({side:p.side>0?'long':'short',entryTime:p.entryTime,exitTime:candles[i].time,entryPrice:p.entryPrice,exitPrice:price,qty:p.qty,
      pnl,returnPct:pnl/(p.qty*p.entryPrice)*100,fees:p.entryFee+exitFee,bars:i-p.entryIndex,reason});
    mark('exit',i,p.side>0?'long':'short',price,reason);
    S.pos=null;
  }
  function openPos(side,price,i,pct,sl,tp){
    const eq=equityAt(price),budget=eq*pct/100;let q=budget/(price*(1+fee));
    if(opt.qtyStep>0)q=Math.floor(q/opt.qtyStep+1e-9)*opt.qtyStep;
    if(!(q>0)||!Number.isFinite(q)){S.notes.push({time:candles[i].time,text:'Lệnh bị bỏ: vốn không đủ cho khối lượng tối thiểu.'});return false;}
    const f=q*price*fee;
    if(side>0)S.cash-=q*price+f;else S.cash+=q*price-f;
    S.fees+=f;
    S.pos={side,qty:q,entryPrice:price,entryTime:candles[i].time,entryIndex:i,entryFee:f,sl:sl??null,tp:tp??null};
    mark('entry',i,side>0?'long':'short',price,side>0?'Mua':'Bán khống');
    return true;
  }
  function checkStops(i){
    const p=S.pos,b=candles[i];if(!p)return;
    if(p.side>0){
      if(p.sl!=null&&b.open<=p.sl)return closePos(b.open,i,'SL (gap mở cửa)');
      if(p.tp!=null&&b.open>=p.tp)return closePos(b.open,i,'TP (gap mở cửa)');
      if(p.sl!=null&&b.low<=p.sl)return closePos(p.sl,i,'SL');
      if(p.tp!=null&&b.high>=p.tp)return closePos(p.tp,i,'TP');
    }else{
      if(p.sl!=null&&b.open>=p.sl)return closePos(b.open,i,'SL (gap mở cửa)');
      if(p.tp!=null&&b.open<=p.tp)return closePos(b.open,i,'TP (gap mở cửa)');
      if(p.sl!=null&&b.high>=p.sl)return closePos(p.sl,i,'SL');
      if(p.tp!=null&&b.low<=p.tp)return closePos(p.tp,i,'TP');
    }
  }
  function advance(){
    const i=S.cursor+1;if(i>=n)return {ok:false,events:0};
    const b=candles[i],before=S.marks.length;
    const od=S.pending;S.pending=null;
    if(od){
      if(od.kind==='close'){if(S.pos)closePos(b.open,i,'Đóng theo lệnh');}
      else{
        const side=od.side==='long'?1:-1;
        if(S.pos&&S.pos.side===side)S.notes.push({time:b.time,text:'Lệnh bị bỏ: đã có vị thế cùng chiều.'});
        else{if(S.pos)closePos(b.open,i,'Đảo chiều');openPos(side,b.open,i,od.pct,od.sl,od.tp);}
      }
    }
    checkStops(i);
    S.cursor=i;
    const v=equityAt(b.close);
    S.eq.push({time:b.time,value:v});
    if(S.pos)S.exposed++;S.bars++;
    if(v>S.peak)S.peak=v;const dd=(v/S.peak-1)*100;if(dd<S.maxDD)S.maxDD=dd;
    return {ok:true,events:S.marks.length-before};
  }
  function apply(a){
    if(a.kind==='order')S.pending={kind:a.side==='close'?'close':'open',side:a.side,pct:a.pct,sl:a.sl,tp:a.tp};
    else if(a.kind==='cancel')S.pending=null;
    else if(a.kind==='stops'){
      if(S.pos){S.pos.sl=a.sl;S.pos.tp=a.tp;}
      else if(S.pending&&S.pending.kind==='open'){S.pending.sl=a.sl;S.pending.tp=a.tp;}
    }
  }
  function record(a){a.at=S.cursor;S.log.push(a);apply(a);}
  function validStops(side,ref,sl,tp){
    if(sl!=null&&!(sl>0))return 'SL phải là giá dương.';
    if(tp!=null&&!(tp>0))return 'TP phải là giá dương.';
    if(side==='long'){if(sl!=null&&sl>=ref)return 'SL của lệnh mua phải thấp hơn giá hiện tại.';if(tp!=null&&tp<=ref)return 'TP của lệnh mua phải cao hơn giá hiện tại.';}
    else{if(sl!=null&&sl<=ref)return 'SL của lệnh bán khống phải cao hơn giá hiện tại.';if(tp!=null&&tp>=ref)return 'TP của lệnh bán khống phải thấp hơn giá hiện tại.';}
    return null;
  }
  const api={
    get cursor(){return S.cursor},get length(){return n},get options(){return {...opt}},
    advance,
    order(spec){
      if(S.cursor>=n-1)return {ok:false,msg:'Đã hết dữ liệu, không còn nến sau để khớp lệnh.'};
      const side=spec.side;
      if(side!=='long'&&side!=='short'&&side!=='close')return {ok:false,msg:'Lệnh không hợp lệ.'};
      if(side==='close'){if(!S.pos)return {ok:false,msg:'Chưa có vị thế để đóng.'};record({kind:'order',side});return {ok:true,msg:'Sẽ đóng vị thế ở giá mở cửa nến kế tiếp.'};}
      if(side==='short'&&!opt.allowShort)return {ok:false,msg:'Bán khống đang tắt. Bật trong thiết lập rồi đặt lại phiên.'};
      const pct=Number(spec.pct);if(!(pct>0&&pct<=100))return {ok:false,msg:'Tỷ lệ vốn phải trong khoảng 0–100%.'};
      const sl=spec.sl==null||spec.sl===''?null:Number(spec.sl),tp=spec.tp==null||spec.tp===''?null:Number(spec.tp);
      const err=validStops(side,candles[S.cursor].close,sl,tp);if(err)return {ok:false,msg:err};
      record({kind:'order',side,pct,sl,tp});
      return {ok:true,msg:(side==='long'?'Lệnh mua':'Lệnh bán khống')+' sẽ khớp ở giá mở cửa nến kế tiếp.'};
    },
    cancel(){if(!S.pending)return {ok:false,msg:'Không có lệnh chờ.'};record({kind:'cancel'});return {ok:true,msg:'Đã huỷ lệnh chờ.'};},
    setStops(sl,tp){
      sl=sl==null||sl===''?null:Number(sl);tp=tp==null||tp===''?null:Number(tp);
      const side=S.pos?(S.pos.side>0?'long':'short'):(S.pending&&S.pending.kind==='open'?S.pending.side:null);
      if(!side)return {ok:false,msg:'Chưa có vị thế hoặc lệnh chờ để gắn SL/TP.'};
      const err=validStops(side,candles[S.cursor].close,sl,tp);if(err)return {ok:false,msg:err};
      record({kind:'stops',sl,tp});return {ok:true,msg:'Đã cập nhật SL/TP.'};
    },
    // chỉ dùng ở nến cuối: đóng ngay ở giá đóng cửa để chốt kết quả
    closeAtLastClose(){
      if(S.cursor!==n-1)return {ok:false,msg:'Chỉ dùng được ở nến cuối của dữ liệu.'};
      if(!S.pos)return {ok:false,msg:'Chưa có vị thế.'};
      closePos(candles[n-1].close,n-1,'Đóng cuối dữ liệu');
      S.eq[S.eq.length-1]={time:candles[n-1].time,value:equityAt(candles[n-1].close)};
      return {ok:true,msg:'Đã đóng ở giá đóng cửa nến cuối.'};
    },
    rewindTo(target){
      if(!Number.isInteger(target)||target<opt.startIndex||target>S.cursor)return {ok:false,msg:'Điểm tua lùi không hợp lệ.'};
      const keep=S.log.filter(a=>a.at<target);
      fresh();
      const byAt=new Map();for(const a of keep){(byAt.get(a.at)||byAt.set(a.at,[]).get(a.at)).push(a);}
      for(let c=opt.startIndex;c<target;c++){
        for(const a of byAt.get(c)||[]){S.log.push(a);apply(a);}
        advance();
      }
      return {ok:true,msg:'Đã tua lùi. Lệnh đặt từ nến này trở đi đã bị huỷ.'};
    },
    reset(){fresh();},
    get state(){
      const last=candles[S.cursor];
      const equity=equityAt(last.close);
      const t=S.trades,wins=t.filter(x=>x.pnl>0),loss=t.filter(x=>x.pnl<0);
      const gw=wins.reduce((a,x)=>a+x.pnl,0),gl=-loss.reduce((a,x)=>a+x.pnl,0);
      return {cursor:S.cursor,time:last.time,close:last.close,cash:S.cash,equity,capital:opt.capital,
        unrealized:S.pos?S.pos.side*S.pos.qty*(last.close-S.pos.entryPrice):0,
        pos:S.pos?{...S.pos}:null,pending:S.pending?{...S.pending}:null,trades:t.slice(),marks:S.marks.slice(),notes:S.notes.slice(),
        eq:S.eq,fees:S.fees,maxDD:S.maxDD,exposure:S.bars?S.exposed/S.bars*100:0,
        stats:{count:t.length,wins:wins.length,losses:loss.length,winRate:t.length?wins.length/t.length*100:null,
          profitFactor:gl?gw/gl:(gw?Infinity:null),net:equity-opt.capital,returnPct:(equity/opt.capital-1)*100,
          realized:t.reduce((a,x)=>a+x.pnl,0)}};
    }
  };
  return api;
}
const out={create};
if(typeof module!=='undefined')module.exports=out;else root.ReplayEngine=out;
})(typeof self!=='undefined'?self:this);
