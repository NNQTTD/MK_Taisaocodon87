/* ============================================================
   TIN TỨC (bản 3.3): Tiêu điểm → Theo chủ đề → Dòng tin theo buổi + khung đọc.
   Gọn mắt: dòng tin chỉ có giờ, tiêu đề tiếng Việt, nguồn · chủ đề; tiêu đề gốc và giá liên quan nằm trong khung đọc.
   Dữ liệu: D.news (tiêu đề Google News RSS, bản dịch của Claude), D.brief.top (đoạn viết tay có nguồn, còn hạn 3 ngày).
   ============================================================ */
const NF={top:'all',src:'*',when:'all',q:'',sel:null,inited:0};
const nfKey=i=>i.d+'|'+i.t;
const nfDirect=i=>[...new Set(NXC.filter(([w])=>i.t.includes(w)).map(x=>x[1]))];
const nfRel=i=>{const d=nfDirect(i);return d.length?d.concat(NXT[i.r][2]).filter((x,k,a)=>a.indexOf(x)===k).slice(0,4):NXT[i.r][2].slice(0,3);};
const nfVN=iso=>new Date(Date.parse(iso+':00Z')+7*3600e3);
const nfDayVN=iso=>nfVN(iso).toISOString().slice(0,10);
/* tách phần nguồn ở cuối đoạn viết tay "(… lấy …)" thành dòng nhỏ riêng */
function nfPara(p){const m=String(p).match(/^(.*?)\s*\(([^()]*)\)\.?\s*$/);return m&&/lấy|nguồn|RSS|viết/i.test(m[2])?'<p class="nf-hero-p">'+esc(m[1])+'</p><p class="nf-hero-s">'+esc(m[2])+'</p>':'<p class="nf-hero-p">'+esc(p)+'</p>';}
const NFDOW=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
const NFBLK=[[0,'Rạng sáng','00–06 giờ'],[6,'Buổi sáng','06–12 giờ'],[12,'Buổi chiều','12–18 giờ'],[18,'Buổi tối','18–24 giờ']];
const nfBlk=iso=>{const d=nfVN(iso),h=d.getUTCHours();return NFBLK[Math.floor(h/6)];};
const nfAgo=(iso,ref)=>{const m=Math.round((ref-Date.parse(iso+':00Z'))/6e4);return m<60?m+' phút trước':m<1440?Math.round(m/60)+' giờ trước':Math.round(m/1440)+' ngày trước';};
function drawNews(){const items=newsItems(),box=$('news');if(!box)return;
  if(!items.length){box.innerHTML='<p class="v3-empty">Chưa có tin.</p>';['nf-hero','nf-tc','nf-read'].forEach(id=>{const e=$(id);if(e)e.innerHTML='';});return;}
  const ref=Date.parse(items[0].d+':00Z');
  if(!NF.inited){NF.inited=1;
    $('nf-topics').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;NF.top=b.dataset.r===NF.top&&b.dataset.r!=='all'?'all':b.dataset.r;drawNews();});
    $('nf-tc').addEventListener('click',e=>{if(e.target.closest('a'))return;const c=e.target.closest('[data-r]');if(!c)return;NF.top=c.dataset.r;drawNews();$('nf-bar').scrollIntoView({block:'start',behavior:smooth()});});
    $('nf-hero').addEventListener('click',e=>{const kk=e.target.closest('[data-k]');if(kk){NF.sel=kk.dataset.k;nfMark();nfRead(true);if(innerWidth>=1100)$('nf-read').scrollIntoView({block:'nearest',behavior:smooth()});return;}const c=e.target.closest('[data-r]');if(c&&!e.target.closest('a')){NF.top=c.dataset.r;drawNews();$('nf-bar').scrollIntoView({block:'start',behavior:smooth()});}});
    $('nf-src').addEventListener('change',e=>{NF.src=e.target.value;drawNews();});
    $('nf-when').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;NF.when=b.dataset.w;drawNews();});
    let qt=0;$('nf-q').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>{NF.q=e.target.value.trim();drawNews();},150);});
    box.addEventListener('click',e=>{if(e.target.closest('a'))return;const r=e.target.closest('[data-k]');if(!r)return;NF.sel=r.dataset.k;nfMark();nfRead(true);});
    box.addEventListener('keydown',e=>{const r=e.target.closest('[data-k]');if(!r)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();NF.sel=r.dataset.k;nfMark();nfRead(true);}
      else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const all=[...box.querySelectorAll('[data-k]')],j=all.indexOf(r)+(e.key==='ArrowDown'?1:-1);if(all[j]){all[j].focus();NF.sel=all[j].dataset.k;nfMark();nfRead(false);}}});
    $('nf-read').addEventListener('click',e=>{if(e.target.closest('[data-close]')){$('nf-read').classList.remove('sheet-on');return;}const r=e.target.closest('[data-k]');if(r){NF.sel=r.dataset.k;nfMark();nfRead(false);}});}
  /* đếm theo chủ đề */
  const cnt={};items.forEach(i=>{cnt[i.r]=(cnt[i.r]||0)+1;});const keys=Object.keys(NXT).filter(k=>cnt[k]).sort((a,b)=>cnt[b]-cnt[a]);
  /* Tiêu điểm: chủ đề nhiều tin nhất; đoạn viết tay (còn hạn) nếu có */
  const lk=keys[0],lead=items.filter(i=>i.r===lk),TS=(D.brief||{}).top,sc={};lead.forEach(i=>{sc[i.s]=(sc[i.s]||0)+1;});
  const srcs=Object.entries(sc).sort((a,b)=>b[1]-a[1]);
  $('nf-hero').innerHTML='<div class="nf-hero-m"><div class="nf-eb"><span class="nx-tg" style="--c:var('+NXT[lk][1]+')"><i></i>'+NXT[lk][0]+'</span><span>Tiêu điểm · '+lead.length+' tin · '+srcs.length+' nguồn</span></div>'+
    '<h2>'+esc(TS&&TS.h?TS.h:(lead[0].vi||lead[0].t))+'</h2>'+(TS&&TS.p?nfPara(TS.p):'')+
    '<ul class="nf-hero-l">'+lead.slice(TS&&TS.h?0:1,TS&&TS.h?3:4).map(i=>'<li data-k="'+esc(nfKey(i))+'"><time class="num">'+vnTime(i.d)+'</time><span>'+esc(i.vi||i.t)+' <small>'+esc(i.s)+'</small></span></li>').join('')+'</ul>'+
    '<div class="nf-hero-f"><span class="nf-srcs">'+srcs.slice(0,6).map(([s,n])=>'<span>'+esc(s)+(n>1?' <b>×'+n+'</b>':'')+'</span>').join('')+'</span><button type="button" class="v3-btn" data-r="'+lk+'">Xem '+lead.length+' tin '+NXT[lk][0]+' →</button></div></div>'+
    '<div class="nf-hero-q"><div class="nf-lbl">Giá liên quan</div>'+[...new Set(NXT[lk][2].concat(['^NDX','GC=F']))].slice(0,4).map(nxChip).join('')+'</div>';
  /* Theo chủ đề */
  $('nf-tc').innerHTML=keys.map(k=>{const its=items.filter(i=>i.r===k),f=its[0];return '<article class="nf-card" data-r="'+k+'" style="--c:var('+NXT[k][1]+')" tabindex="0" role="button" aria-label="Lọc chủ đề '+NXT[k][0]+'">'+
    '<div class="nf-card-h"><span class="nm"><i></i>'+NXT[k][0]+'</span><b class="num">'+its.length+'</b></div><p>'+esc(f.vi||f.t)+'</p><div class="nf-card-f"><span class="num">'+vnTime(f.d)+'</span>'+(NXT[k][2][0]?nxTChip(NXT[k][2][0]):'')+'</div></article>';}).join('');
  /* thanh lọc */
  const last=ref,qq=NF.q.toLowerCase(),inWhen=i=>NF.when==='all'||Date.parse(i.d+':00Z')>=last-(+NF.when)*3600e3;
  const base=items.filter(i=>inWhen(i)&&(!qq||(i.t+' '+(i.vi||'')+' '+i.s).toLowerCase().includes(qq)));
  const f=base.filter(i=>(NF.top==='all'||i.r===NF.top)&&(NF.src==='*'||i.s===NF.src));
  const tc={};base.filter(i=>NF.src==='*'||i.s===NF.src).forEach(i=>{tc[i.r]=(tc[i.r]||0)+1;});
  $('nf-topics').innerHTML='<button type="button" data-r="all" aria-pressed="'+(NF.top==='all')+'">Tất cả <b class="num">'+Object.values(tc).reduce((a,b)=>a+b,0)+'</b></button>'+
    keys.map(k=>'<button type="button" data-r="'+k+'" aria-pressed="'+(NF.top===k)+'" style="--c:var('+NXT[k][1]+')"><i></i>'+NXT[k][0]+' <b class="num">'+(tc[k]||0)+'</b></button>').join('');
  const so={};base.filter(i=>NF.top==='all'||i.r===NF.top).forEach(i=>{so[i.s]=(so[i.s]||0)+1;});const sl=Object.keys(so).sort((a,b)=>so[b]-so[a]||a.localeCompare(b));if(NF.src!=='*'&&!sl.includes(NF.src))sl.unshift(NF.src);
  $('nf-src').innerHTML='<option value="*">Mọi nguồn</option>'+sl.map(s=>'<option value="'+esc(s)+'"'+(NF.src===s?' selected':'')+'>'+esc(s)+' ('+(so[s]||0)+')</option>').join('');
  $('nf-when').innerHTML=[['all','Tất cả'],['6','6 giờ'],['12','12 giờ'],['24','24 giờ']].map(([k,t])=>'<button type="button" data-w="'+k+'" aria-pressed="'+(NF.when===k)+'">'+t+'</button>').join('');
  $('news-sub').textContent=f.length+' / '+items.length+' tin · mới nhất '+vnTime(items[0].d)+' '+vnDay(items[0].d)+' · lấy '+((D.news&&D.news.fetched_vn)||'');
  /* dòng tin theo buổi */
  if(!f.length)box.innerHTML='<p class="v3-empty">Không có tin khớp bộ lọc.</p>';
  else{let g=null,h='';f.forEach(i=>{const dv=nfDayVN(i.d),b=nfBlk(i.d),gk=dv+b[0];if(gk!==g){if(g)h+='</ul>';g=gk;const dd=new Date(dv+'T00:00:00Z');h+='<div class="nf-blk"><b>'+b[1]+'</b><span>'+NFDOW[dd.getUTCDay()]+' '+dmy(dv)+' · '+b[2]+'</span></div><ul class="nf-ul">';}
      const dir=nfDirect(i);
      h+='<li class="nf-r" tabindex="0" data-k="'+esc(nfKey(i))+'" aria-selected="'+(NF.sel===nfKey(i))+'" style="--c:var('+NXT[i.r][1]+')"><time class="num" datetime="'+esc(i.d)+'Z">'+vnTime(i.d)+'</time>'+
        '<div class="nf-t"><b>'+esc(i.vi||i.t)+'</b><span class="nf-m"><i></i>'+esc(i.s)+'<span class="sep">·</span>'+NXT[i.r][0]+'</span></div>'+(dir.length?'<span class="nf-c">'+dir.slice(0,1).map(nxTChip).join('')+'</span>':'')+'</li>';});
    box.innerHTML=h+'</ul>';}
  if(!NF.sel||!f.some(i=>nfKey(i)===NF.sel))NF.sel=f.length?nfKey(f[0]):null;nfMark();nfRead(false);}
function nfMark(){document.querySelectorAll('#news [data-k]').forEach(r=>r.setAttribute('aria-selected',String(r.dataset.k===NF.sel)));}
function nfRead(user){const items=newsItems(),i=items.find(x=>nfKey(x)===NF.sel),el=$('nf-read');if(!i){el.innerHTML='<p class="v3-empty">Chọn một tin để đọc.</p>';return;}
  const dv=nfDayVN(i.d),rel=nfRel(i),same=items.filter(x=>x.r===i.r&&nfKey(x)!==NF.sel).slice(0,5);
  el.innerHTML='<button type="button" class="nf-x" data-close aria-label="Đóng">'+TVSVG.x+'</button><div class="nf-rh"><span class="nx-tg" style="--c:var('+NXT[i.r][1]+')"><i></i>'+NXT[i.r][0]+'</span><span class="num">'+vnTime(i.d)+' · '+dmyy(dv)+' giờ VN</span></div>'+
    '<h2 class="nf-rt">'+esc(i.vi||i.t)+'</h2><div class="nf-rs"><span>Nguồn <b>'+esc(i.s)+'</b></span><a class="v3-btn" href="'+esc(i.u||nxGq(i.t))+'" target="_blank" rel="noopener noreferrer">Đọc bài gốc ↗</a></div>'+
    (i.vi?'<p class="nf-ro"><span class="nf-lbl">Tiêu đề gốc</span>'+esc(i.t)+'</p>':'')+
    '<div class="nf-lbl">Giá liên quan</div><div class="nf-mc">'+rel.map(nxChip).join('')+'</div>'+
    (same.length?'<div class="nf-lbl">Cùng chủ đề</div><ul class="nf-same">'+same.map(x=>'<li data-k="'+esc(nfKey(x))+'" tabindex="0"><time class="num">'+vnTime(x.d)+'</time><span>'+esc(x.vi||x.t)+'<small>'+esc(x.s)+'</small></span></li>').join('')+'</ul>':'')+
    '<p class="tv-note">'+(i.u?'Tiêu đề và link bài do Claude thu từ trang tin ('+esc((D.news&&D.news.fetched_vn)||'')+')':'Chỉ có tiêu đề (Google News RSS, lấy '+esc((D.news&&D.news.fetched_vn)||'')+')')+'; bản dịch của Claude, chưa đọc nội dung bài. Giá ghi ngày của giá, không phải phản ứng với riêng tin này.</p>';
  if(user&&innerWidth<1100)el.classList.add('sheet-on');}

/* ---- Bản 3.6: khung đọc bài chuyên gia ngay trong trang ----
   Bấm tiêu đề bài (Tổng quan › Chuyên gia · Vĩ mô, mục Chuyên gia) hoặc nút "Đọc toàn bộ": mở khung đọc có đủ
   tóm tắt tiếng Việt, phân tích của Claude kèm nguồn, bản tiếng Anh, giá từ ngày đăng; link bài gốc chỉ để kiểm tra. */
const XR={ids:[],i:-1,back:null,open:false};
function xrFind(id){const E=D.experts||{experts:[]};for(const e of E.experts)for(const p of (e.posts||[]))if(p.id===id)return {e,p};return null;}
function xrOpen(id,ids){const f=xrFind(id);if(!f)return;if(!document.getElementById('xr'))xrInit();
  XR.ids=ids&&ids.length?ids:[id];XR.i=XR.ids.indexOf(id);if(!XR.open){XR.back=document.activeElement;XR.open=true;}
  const {e,p}=f,t=p.topic||XT[p.id]||'other',T=XTN[t]||XTN.other,cf=XCONF[p.confidence]||[p.confidence,'--muted'],day=p.date.slice(0,10),hm=p.date.length>10?p.date.slice(11,16):'';
  const w=e.name.split(' ').filter(Boolean),av=(w[0][0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase();
  const pf=p.via||(e.platform==='facebook'?'Facebook':e.platform==='web'?'Trang tin':'X · @'+e.handle),since=T[2].map(x=>xSince(x,day)).join('');
  const tg=(n,c)=>'<span class="nx-tg" style="--c:var('+c+')"><i></i>'+esc(n)+'</span>',notes=[p.conf_note,p.date_note,p.url_note].filter(Boolean);
  $('xr-body').innerHTML=
    '<div class="xr-who"><span class="xp-av" style="--c:var('+T[1]+')" aria-hidden="true">'+esc(av)+'</span><span><b>'+esc(e.name)+'</b><small>'+esc(e.role||'')+'</small></span></div>'+
    '<div class="xr-m"><time class="num" datetime="'+esc(p.date)+'">'+dmy(day)+(hm?' '+hm:'')+'</time>'+tg(T[0],T[1])+tg(cf[0],cf[1])+'<span class="nx-tg">'+esc(pf)+'</span></div>'+
    '<h2 class="xr-t" id="xr-t">'+esc(p.title_vi)+'</h2>'+(p.title_en?'<p class="xr-en" lang="en">'+esc(p.title_en)+'</p>':'')+
    '<section class="xr-s"><h3>Nội dung</h3>'+(p.summary_vi||[]).map(s=>'<p>'+esc(s)+'</p>').join('')+'</section>'+
    (since?'<div class="xr-since"><span>Từ ngày đăng đến nay</span>'+since+'</div>':'')+(e.bias?'<p class="xr-bias">Lưu ý về tác giả: '+esc(e.bias)+'</p>':'')+
    '<section class="xr-s"><h3>Phân tích của Claude</h3><ul class="xr-an">'+(p.analysis||[]).map(a=>{const g=XTAG[a.tag]||[a.tag,'--muted'];
      return '<li>'+tg(g[0],g[1])+'<p>'+esc(a.vi)+'</p>'+((a.src||[]).length?'<div class="xr-src">'+a.src.map(s=>'<a href="'+esc(s.u)+'" target="_blank" rel="noopener noreferrer">'+esc(s.t)+(s.d?' · truy cập '+dmy(s.d):'')+' ↗</a>').join('')+'</div>':'')+'</li>';}).join('')+'</ul></section>'+
    ((p.full_vi||[]).length?'<section class="xr-s xr-full"><h3>Nội dung đầy đủ theo từng phần <small>'+p.full_vi.length+' phần</small></h3>'+p.full_vi.map(c=>'<div class="xr-ch"><h4>'+(c.t?'<a href="'+esc(p.url+(/[?]/.test(p.url)?'&':'?')+'t='+(c.t.split(':').reduce((x,y)=>x*60+ +y,0))+'s')+'" target="_blank" rel="noopener noreferrer" class="num">'+esc(c.t)+'</a> ':'')+esc(c.h)+'</h4>'+(c.p||[]).map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>').join('')+'</section>':'')+
    ((p.summary_en||[]).length?'<details class="xr-s"><summary>Bản tiếng Anh</summary>'+p.summary_en.map(s=>'<p lang="en">'+esc(s)+'</p>').join('')+'</details>':'')+
    '<p class="xr-note">'+notes.map(esc).join('. ')+(notes.length?'. ':'')+'Tóm tắt do Claude diễn đạt lại từ bài gốc, không chép nguyên văn. Không phải khuyến nghị đầu tư.</p>';
  const go=$('xr-src');go.href=p.url;go.textContent='Mở bài gốc'+(p.via?' · '+p.via:'')+' ↗';
  $('xr-prev').disabled=XR.i<=0;$('xr-next').disabled=XR.i<0||XR.i>=XR.ids.length-1;$('xr-pos').textContent=XR.ids.length>1?(XR.i+1)+' / '+XR.ids.length:'';
  $('xr').hidden=false;document.documentElement.classList.add('xr-on');$('xr-sc').scrollTop=0;$('xr-x').focus({preventScroll:true});}
function xrClose(){const bg=document.getElementById('xr');if(!bg||bg.hidden)return;bg.hidden=true;document.documentElement.classList.remove('xr-on');XR.open=false;
  if(XR.back&&XR.back.isConnected&&XR.back.focus)XR.back.focus({preventScroll:true});}
function xrInit(){const d=document.createElement('div');d.className='xr-bg';d.id='xr';d.hidden=true;
  d.innerHTML='<div class="xr" role="dialog" aria-modal="true" aria-labelledby="xr-t"><div class="xr-top"><span class="xr-eb">Chuyên gia</span><span class="xr-pos num" id="xr-pos"></span><button type="button" class="xr-x" id="xr-x" aria-label="Đóng (Esc)">×</button></div>'+
    '<div class="xr-sc" id="xr-sc"><div id="xr-body"></div></div>'+
    '<div class="xr-bot"><button type="button" class="xr-nav" id="xr-prev" aria-label="Bài trước">← Trước</button><a class="xr-go" id="xr-src" href="#" target="_blank" rel="noopener noreferrer">Mở bài gốc ↗</a><button type="button" class="xr-nav" id="xr-next" aria-label="Bài sau">Sau →</button></div></div>';
  document.body.appendChild(d);
  d.addEventListener('click',ev=>{if(ev.target===d)xrClose();});
  $('xr-x').addEventListener('click',xrClose);
  $('xr-prev').addEventListener('click',()=>{if(XR.i>0)xrOpen(XR.ids[XR.i-1],XR.ids);});
  $('xr-next').addEventListener('click',()=>{if(XR.i<XR.ids.length-1)xrOpen(XR.ids[XR.i+1],XR.ids);});
  document.addEventListener('keydown',ev=>{if(d.hidden)return;
    if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();xrClose();return;}
    if((ev.key==='ArrowRight'||ev.key==='ArrowLeft')&&!ev.target.closest('input,textarea,select')){ev.preventDefault();ev.stopPropagation();$(ev.key==='ArrowRight'?'xr-next':'xr-prev').click();return;}
    if(ev.key==='Tab'){const f=[...d.querySelectorAll('button:not([disabled]),a[href],summary')].filter(x=>x.offsetParent!==null);if(!f.length)return;
      const a=f[0],z=f[f.length-1];if(ev.shiftKey&&document.activeElement===a){ev.preventDefault();z.focus();}else if(!ev.shiftKey&&document.activeElement===z){ev.preventDefault();a.focus();}}},true);}
document.addEventListener('click',ev=>{if(ev.target.closest('a[href]:not([data-xr])'))return;const a=ev.target.closest('[data-xr]');if(!a)return;ev.preventDefault();
  const box=a.closest('#exp,#xp')||document,ids=[...new Set([...box.querySelectorAll('[data-xr]')].map(x=>x.dataset.xr))];xrOpen(a.dataset.xr,ids);});
