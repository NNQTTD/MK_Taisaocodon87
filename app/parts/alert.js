/* bản 4.39 (25/11/2026): Cảnh báo bất thường trong Điểm nhấn.
   Dữ liệu: D.brief.alerts (viết tay có nguồn, mỗi thẻ có ngày riêng). Không có thì dùng bộ quy tắc từ chuỗi giá (ghi rõ ngày chuỗi). */
const AL_LV={danger:['Nguy cơ cao','!'],warn:['Cảnh báo','▲'],watch:['Theo dõi','●']};
const AL_K={FACT:['Sự kiện','f'],INFERENCE:['Suy luận','i'],NEN:['Kiến thức nền','n'],DOICHIEU:['Cần đối chiếu','d']};
function alRules(){
  const out=[],T=(id,fn)=>{if(!S[id]||S[id].c.length<3)return;const L=last(id),v=chgVal(id,1);const r=fn(L.v,v);if(r)out.push(Object.assign({id:'r-'+id,ids:[id],asof:dmy(L.d)+' (chuỗi giá trong trang)',chips:[{n:INFO[id].name,v:px(id,L.v),c:(isY(id)?bp(v):pct(v))}],rows:{},rule:true},r));};
  T('^VIX',(x)=>x>=30?{lvl:'danger',name:'VIX — chỉ số biến động',tag:'Hoảng loạn',head:'VIX '+x.toFixed(2)+' — trên 30'}:x>=25?{lvl:'warn',name:'VIX — chỉ số biến động',tag:'Căng thẳng',head:'VIX '+x.toFixed(2)+' — vùng căng thẳng (≥25)'}:null);
  T('^TNX',(x)=>x>=4.8?{lvl:'warn',name:'Lợi suất UST 10 năm',tag:'Gần 5%',head:'Lợi suất 10 năm '+x.toFixed(2)+'% — quanh mốc 5%'}:null);
  [['^GSPC','S&P 500'],['^NDX','Nasdaq 100'],['^N225','Nikkei 225'],['^KS11','KOSPI'],['^HSI','Hang Seng'],['000001.SS','Thượng Hải'],['^GDAXI','DAX'],['^FTSE','FTSE 100']].forEach(([id,n])=>T(id,(x,v)=>Math.abs(v)>=2.5?{lvl:Math.abs(v)>=4?'danger':'warn',name:n,tag:v<0?'Giảm mạnh':'Tăng mạnh',head:n+' '+pct(v)+' trong một phiên'}:null));
  [['BZ=F','Dầu Brent'],['CL=F','Dầu WTI'],['NG=F','Khí tự nhiên']].forEach(([id,n])=>T(id,(x,v)=>Math.abs(v)>=3?{lvl:'warn',name:n,tag:v<0?'Giảm mạnh':'Tăng mạnh',head:n+' '+pct(v)+' trong một phiên'}:null));
  return out;}
function alGauge(g){if(!g||!g.bands)return '';const R=g.max-g.min,pc=x=>Math.max(0,Math.min(100,(x-g.min)/R*100));
  return '<div class="al-gauge" role="img" aria-label="Thang mức: '+esc(g.bands.map(b=>b.t+' '+b.from+'–'+b.to).join(', '))+'; hiện tại '+g.val+'"><div class="al-gb">'+g.bands.map(b=>'<i class="g-'+b.c+'" style="flex:'+(b.to-b.from)+'"><em>'+esc(b.t)+'</em></i>').join('')+'<s style="left:'+pc(g.val).toFixed(1)+'%"><b class="num">'+String(g.val).replace('.',',')+'</b></s></div><div class="al-gs num">'+g.bands.map(b=>'<span style="flex:'+(b.to-b.from)+'">'+String(b.from).replace('.',',')+'</span>').join('')+'<span class="e">'+String(g.max).replace('.',',')+'</span></div>'+(g.note?'<p class="al-gn">'+esc(g.note)+'</p>':'')+'</div>';}
function alList(a,cls){return a&&a.length?'<ul class="al-ls '+(cls||'')+'">'+a.map(x=>'<li><span class="al-k k-'+((AL_K[x.k]||AL_K.FACT)[1])+'">'+esc((AL_K[x.k]||AL_K.FACT)[0])+'</span><span>'+esc(x.t)+'</span></li>').join('')+'</ul>':'';}
function alChips(a,n){return (a.chips||[]).slice(0,n==null?99:n).map(c=>{const t=String(c.c||'');const k=/^[−-]/.test(t)?'down':/^\+/.test(t)?'up':'';return '<span class="al-chip"><i>'+esc(c.n)+'</i>'+(c.v?'<b class="num">'+esc(c.v)+'</b>':'')+(t?'<u class="num '+k+'">'+esc(t)+'</u>':'')+'</span>';}).join('');}
function alBody(a){
  const ex=(a.experts||[]).map(e=>'<li class="t-'+esc(e.tone||'neu')+'"><b>'+esc(e.who)+'</b><em>'+esc(e.stance||'')+'</em><p>'+esc(e.view)+'</p></li>').join('');
  const src=(a.src||[]).map(s=>'<a href="'+esc(s.u)+'" target="_blank" rel="noopener noreferrer">'+esc(s.t)+'</a> <small>'+esc(s.d||'')+'</small>').join(' · ');
  return '<div class="al-chips big">'+alChips(a)+'</div>'+alGauge(a.gauge)+(a.why&&a.why.length?'<h4>Vì sao</h4>'+alList(a.why):'')+(ex?'<h4>Chuyên gia nói gì</h4><ul class="al-ex">'+ex+'</ul>':'')+(a.gap?'<p class="al-gap">'+esc(a.gap)+'</p>':'')+
   (a.risk&&a.risk.length?'<h4>Rủi ro và kịch bản</h4>'+alList(a.risk,'risk'):'')+(a.watch?'<p class="al-w"><b>Theo dõi:</b> '+esc(a.watch)+'</p>':'')+
   (src?'<p class="al-src"><b>Nguồn:</b> '+src+'</p>':(a.rule?'<p class="al-src">Cảnh báo tự động theo ngưỡng trên chuỗi giá của trang; chưa có tin kèm theo.</p>':''));}
function alCard(a){const lv=AL_LV[a.lvl]||AL_LV.watch;
  return '<button type="button" class="al-c lv-'+esc(a.lvl)+'" data-al="'+esc(a.id)+'" aria-haspopup="dialog" title="Bấm để xem chi tiết"><span class="al-ic" aria-hidden="true">'+lv[1]+'</span><span class="al-hd"><span class="al-nm">'+esc(a.name)+'</span><span class="al-tg">'+esc(a.tag||lv[0])+'</span></span><span class="al-h">'+esc(a.head)+'</span><span class="al-chips">'+alChips(a,2)+'</span><span class="al-ft2"><span class="num">'+esc(a.asof||'')+'</span><span class="al-more">Chi tiết ›</span></span></button>';}
let _mdl=null,_mdlOpener=null;
function mdModal(title,tag,lvl,html,opener){
  if(!_mdl){_mdl=document.createElement('div');_mdl.className='md-modal';_mdl.hidden=true;
    _mdl.innerHTML='<div class="md-dlg" role="dialog" aria-modal="true" aria-labelledby="md-mt"><div class="md-mh"><div><span class="md-tg"></span><h3 id="md-mt"></h3></div><button type="button" class="md-x" aria-label="Đóng (Esc)" title="Đóng (Esc)">✕</button></div><div class="md-mb"></div></div>';
    document.body.appendChild(_mdl);
    _mdl.addEventListener('mousedown',e=>{if(e.target===_mdl)mdModalClose();});
    _mdl.querySelector('.md-x').addEventListener('click',mdModalClose);
    document.addEventListener('keydown',e=>{if(_mdl.hidden)return;if(e.key==='Escape'){e.preventDefault();mdModalClose();}else if(e.key==='Tab'){const f=[..._mdl.querySelectorAll('button,a[href]')];if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}});}
  _mdlOpener=opener||document.activeElement;
  _mdl.className='md-modal lv-'+(lvl||'watch');_mdl.querySelector('#md-mt').textContent=title;_mdl.querySelector('.md-tg').textContent=tag||'';_mdl.querySelector('.md-mb').innerHTML=html;_mdl.querySelector('.md-mb').scrollTop=0;
  _mdl.hidden=false;document.documentElement.classList.add('md-lock');_mdl.querySelector('.md-x').focus();}
function mdModalClose(){if(!_mdl||_mdl.hidden)return;_mdl.hidden=true;document.documentElement.classList.remove('md-lock');if(_mdlOpener&&_mdlOpener.focus)try{_mdlOpener.focus();}catch(e){}}
function alOpen(id,op){const a=(window._alA||[]).find(x=>x.id===id);if(!a)return;mdModal(a.name+' · '+(a.asof||''),(AL_LV[a.lvl]||AL_LV.watch)[0]+' — '+(a.tag||''),a.lvl,'<p class="al-lead">'+esc(a.head)+'</p>'+alBody(a),op);}
function mdAlertsHTML(){
  let A=(D.brief&&D.brief.alerts)||[];const manual=A.length>0;if(!manual)A=alRules();window._alA=A;
  if(!A.length)return '<section class="al-box al-ok" aria-label="Cảnh báo bất thường"><div class="al-bh"><b>Cảnh báo bất thường</b></div><p class="al-none">Chưa có biến động vượt ngưỡng trong chuỗi giá của trang.</p></section>';
  const ord={danger:0,warn:1,watch:2},B=A.slice().sort((x,y)=>(ord[x.lvl]??3)-(ord[y.lvl]??3));
  const nd=B.filter(a=>a.lvl==='danger').length,nw=B.filter(a=>a.lvl==='warn').length,nt=B.length-nd-nw;
  return '<section class="al-box" aria-label="Cảnh báo bất thường"><div class="al-bh"><b>Cảnh báo bất thường</b><span class="al-sum">'+(nd?'<i class="d">'+nd+' nguy cơ cao</i>':'')+(nw?'<i class="w">'+nw+' cảnh báo</i>':'')+(nt?'<i class="t">'+nt+' theo dõi</i>':'')+'</span></div>'+
   (manual?'':'<p class="al-note">Không có thẻ viết tay: đang dùng quy tắc ngưỡng trên chuỗi giá (ngày ghi trên từng thẻ).</p>')+
   '<div class="al-grid">'+B.map(alCard).join('')+'</div>'+
   '<p class="al-ft">Bấm thẻ để đọc chi tiết. Mỗi thẻ ghi ngày số liệu riêng — có thể lệch ngày với bảng chỉ số bên dưới. Mức VIX/lợi suất trên thang là quy ước thị trường. Lọc tự động theo quy tắc xấp xỉ; không phải khuyến nghị đầu tư.</p></section>';}
function mdAlertsPost(){
  const A=window._alA||[],br=document.getElementById('v-tong-quan');if(!br)return;
  const rk={danger:2,warn:1,watch:0};
  A.forEach(a=>{(a.ids||[]).forEach(id=>{const r=br.querySelector('.bx-r[data-id="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]');if(!r)return;
    if(!r.classList.contains('al-r')||rk[a.lvl]>(rk[r.dataset.alv]??-1)){r.classList.add('al-r','al-'+a.lvl);r.dataset.alv=a.lvl;
      const old=r.querySelector('.bx-note');if(old)old.remove();const t=(a.rows||{})[id];
      if(t){const n=document.createElement('div');n.className='bx-note';n.innerHTML='<i>'+(AL_LV[a.lvl]||AL_LV.watch)[1]+'</i><span>'+esc(t)+'</span><a href="#al-'+esc(a.id)+'" data-al-go="'+esc(a.id)+'">Chi tiết ↑</a>';r.appendChild(n);}}});});
  br.querySelectorAll('[data-al-go]').forEach(x=>x.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();alOpen(x.dataset.alGo,x);}));
  br.querySelectorAll('.al-c[data-al]').forEach(x=>x.addEventListener('click',()=>alOpen(x.dataset.al,x)));
  br.querySelectorAll('details.bx-card').forEach(d=>{const sm=d.querySelector('summary');if(!sm)return;sm.addEventListener('click',e=>{e.preventDefault();const t=(d.querySelector('summary b')||{}).textContent||'Tin chính';mdModal(t,'Điểm nhấn','watch','<ul class="al-ls plain">'+[...d.querySelectorAll('.bx-facts li')].map(l=>'<li><span>'+l.innerHTML+'</span></li>').join('')+'</ul>',sm);});});
}
