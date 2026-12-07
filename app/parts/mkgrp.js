/* ---- Bản 4.41 (02/12/2026): danh sách mã ở mục Thị trường theo nhóm ngành ----
   Chủ dự án: "list cổ phiếu VN, hay Mỹ, cần list theo ngành, nhóm ngành; list cổ phiếu VN theo list tôi đã gửi và tôi làm watch list ở FireAnt".
   - Tab Việt Nam: 17 watchlist FireAnt của anh (D.mkgrp.vn, đúng thứ tự trên FireAnt; mã ở nhiều danh sách thì hiện ở mỗi danh sách),
     mã còn lại của tab gom vào "Ngoài watchlist FireAnt" (ghi ngành theo Bản đồ).
   - Tab Mỹ: ngành -> nhóm ngành (Morningstar trên Yahoo, D.mkgrp.us); ngành và nhóm ngành xếp theo tổng vốn hóa, mã theo vốn hóa.
   Kiểu sắp xếp mới "Theo nhóm ngành" (mặc định); thanh chip chọn một nhóm; bấm tiêu đề nhóm để thu/mở. Tìm mã, kéo ⠿, A→Z giữ như cũ. */
(function(){
const G=D.mkgrp||{};if(!G.vn&&!G.us)return;
const GTABS={vn:1,my:1};
const sel=document.getElementById('mk-sort');
if(sel&&!sel.querySelector('[value="grp"]'))sel.insertAdjacentHTML('afterbegin','<option value="grp">Theo nhóm ngành</option>');
if(!store.get('mk-sort-grp-v1',0)){MK.sort='grp';store.set('mk-sort','grp');store.set('mk-sort-grp-v1',1);}
if(sel)sel.value=MK.sort;
MK.gp=store.get('mk-gp',{});const FOLD=store.get('mk-gfold',{});
const MCU={};(D.heat_us&&D.heat_us.rows||[]).forEach(r=>{MCU[r[0]]=r[D.heat_us.cols.indexOf('mc')];});
const SECVN={};if(D.heat&&D.heat.rows){const ci=D.heat.cols.indexOf('sec');D.heat.rows.forEach(r=>{SECVN[r[0]]=D.heat.sectors[r[ci]];});}
/* nhóm: [{id, name, syms, sub?: [[tên nhóm ngành, syms]]}] */
function groups(tab){const have=new Set(LIST[tab]||[]),out=[];
  if(tab==='vn'&&G.vn){const seen=new Set();
    G.vn.lists.forEach(([nm,syms],i)=>{const s=syms.filter(x=>U[x]);s.forEach(x=>seen.add(x));if(s.length)out.push({id:'fa'+i,name:nm,syms:s});});
    const rest=[...have].filter(s=>!seen.has(s));
    if(rest.length){rest.sort((a,b)=>{const ia=U[a].idx?0:1,ib=U[b].idx?0:1;return ia-ib||(SECVN[a]||'~').localeCompare(SECVN[b]||'~')||a.localeCompare(b);});
      out.push({id:'other',name:'Ngoài watchlist FireAnt',syms:rest,note:s=>SECVN[s]||(U[s].idx?'chỉ số':'')});}}
  if(tab==='my'&&G.us){const by={};const mc=s=>MCU[s]||0;
    [...have].forEach(s=>{const m=G.us.map[s];const k=m?m[0]:-1;(by[k]=by[k]||[]).push(s);});
    Object.keys(by).map(Number).sort((a,b)=>(a<0)-(b<0)||by[b].reduce((t,s)=>t+mc(s),0)-by[a].reduce((t,s)=>t+mc(s),0)).forEach(k=>{
      const syms=by[k];if(k<0){syms.sort();out.push({id:'us-x',name:'Chưa có ngành (ETF, mã mới)',syms});return;}
      const ib={};syms.forEach(s=>{const i=G.us.map[s][1];(ib[i]=ib[i]||[]).push(s);});
      const sub=Object.keys(ib).map(i=>[G.us.ind[i],ib[i].sort((a,b)=>mc(b)-mc(a))]).sort((a,b)=>b[1].reduce((t,s)=>t+mc(s),0)-a[1].reduce((t,s)=>t+mc(s),0));
      out.push({id:'us'+k,name:G.us.sec[k],syms:sub.flatMap(x=>x[1]),sub});});}
  return out;}
const avg=syms=>{const v=syms.map(s=>U[s]&&U[s].last&&U[s].last.ch1).filter(x=>x!=null&&!isNaN(x));return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;};
function row(s,sub){const u=U[s];if(!u)return '';const l=u.last||{},st=sigState(u),[a,b0]=rowLabel(s,u),b=sub!=null?sub:b0;
  return '<button type="button" class="mk-r num" role="listitem" data-s="'+esc(s)+'" aria-current="'+(s===MK.sym)+'"><span class="nm">'+(st?'<span class="dot '+st+'" title="'+STV[st]+'"></span>':'')+'<b>'+esc(a)+'</b><small>'+esc(b)+'</small></span>'+(l.spark&&l.spark.length>1?nxSpark(l.spark,48,16):'<span></span>')+'<span class="p">'+(l.c!=null?px(u.k,l.c):'–')+'</span><span class="c '+cls(l.ch1)+'">'+pct(l.ch1)+'</span></button>';}
function head(g,tab,open){const a=avg(g.syms),fk=tab+':'+g.id;
  return '<button type="button" class="mk-gh" data-gf="'+esc(fk)+'" aria-expanded="'+open+'"><i aria-hidden="true">'+(open?'▾':'▸')+'</i><b>'+esc(g.name)+'</b><small>'+g.syms.length+' mã</small>'+(a!=null?'<em class="'+cls(a)+'" title="% ngày trung bình của nhóm">TB '+pct(a)+'</em>':'')+'</button>';}
function bar(tab,gs){let b=document.getElementById('gp-bar');
  if(!b){b=document.createElement('div');b.id='gp-bar';b.className='cl-bar gp-bar';b.setAttribute('role','group');b.setAttribute('aria-label','Chọn nhóm');$('mk-rows').before(b);
    b.addEventListener('click',e=>{const x=e.target.closest('[data-gp]');if(!x)return;MK.gp[MK.tab]=x.dataset.gp;store.set('mk-gp',MK.gp);drawList();$('mk-rows').scrollTop=0;});}
  if(!gs){b.hidden=true;return;}
  const cur=MK.gp[tab]||'all';b.hidden=false;
  b.innerHTML='<button type="button" data-gp="all" aria-pressed="'+(cur==='all')+'">Tất cả nhóm <small>'+gs.length+'</small></button>'+gs.map(g=>'<button type="button" data-gp="'+esc(g.id)+'" aria-pressed="'+(cur===g.id)+'">'+esc(g.name)+' <small>'+g.syms.length+'</small></button>').join('');}
const _prev=drawList;
drawList=function(){const tab=MK.tab;
  if(MK.q||MK.sort!=='grp'||!GTABS[tab]||!(tab==='vn'?G.vn:G.us)){bar(tab,null);
    if(MK.sort==='grp'){MK.sort='sym';try{_prev();}finally{MK.sort='grp';}return;}return _prev();}
  ['wl-bar','wl-hint','cl-bar'].forEach(id=>{const e=document.getElementById(id);if(e)e.hidden=true;});
  const rows=$('mk-rows');rows.classList.remove('wl-on');
  const gs=groups(tab);let cur=MK.gp[tab]||'all';if(cur!=='all'&&!gs.some(g=>g.id===cur))cur='all';bar(tab,gs);
  const show=cur==='all'?gs:gs.filter(g=>g.id===cur);let h='',n=0;
  show.forEach(g=>{const fk=tab+':'+g.id,open=cur!=='all'||!FOLD[fk];h+=head(g,tab,open);if(!open)return;
    if(g.sub)g.sub.forEach(([nm,syms])=>{h+='<div class="mk-gs">'+esc(nm)+' <small>'+syms.length+'</small></div>'+syms.map(s=>row(s)).join('');n+=syms.length;});
    else{h+=g.syms.map(s=>row(s,g.note?g.note(s):null)).join('');n+=g.syms.length;}});
  rows.innerHTML=h||'<p class="wl-empty">Chưa có dữ liệu nhóm.</p>';
  const uniq=new Set(show.flatMap(g=>g.syms)).size,src=tab==='vn'?G.vn.src:G.us.src;
  $('mk-cnt').textContent=uniq+' mã · '+show.length+' nhóm'+(tab==='vn'&&cur==='all'?' (mã thuộc nhiều nhóm hiện ở mỗi nhóm)':'')+' · '+src+' · giá đóng cửa D1 gần nhất';
  $('mk-tabs').innerHTML=MKT.map(([k,t])=>'<button type="button" data-k="'+k+'" aria-pressed="'+(MK.tab===k)+'">'+t+' <small class="muted">'+LIST[k].length+'</small></button>').join('');};
$('mk-rows').addEventListener('click',e=>{const h=e.target.closest('[data-gf]');if(!h)return;const k=h.dataset.gf;FOLD[k]=!FOLD[k];store.set('mk-gfold',FOLD);drawList();});
})();
