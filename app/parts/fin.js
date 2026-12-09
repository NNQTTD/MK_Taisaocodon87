/* ============================================================
   Doanh nghiệp & tài chính (bản 4.9, 06/11/2026 — bố cục thẻ; bản đầu 4.5, 05/11/2026) — hiện dưới biểu đồ khi mở cổ phiếu Mỹ hoặc cổ phiếu Việt Nam.
   Dữ liệu: data/fin_<us|vn>.txt (đầy đủ, tải khi cần) + khối #fin-lite trong trang (nhận định + phân loại, dự phòng khi
   trình xem không tải được file phụ). Nguồn: Yahoo Finance (Mỹ) và CafeF (Việt Nam, cả 3 sàn — bản 4.7, 06/11/2026; mã HOSE
   có cả Yahoo thì kèm kết quả đối chiếu r.chk); nhận định tính sẵn trong webapp/fundamentals.py.
   Nút "Claude tóm tắt": gọi capability sample (tốn lượt dùng Claude của người xem, hỏi đồng ý lần đầu).
   ============================================================ */
(function(){
const FM=(D.meta&&D.meta.fin)||null;const VI=D.finvi||{s:{},i:{}};
const FIN={file:{},lite:null,cur:null,ai:null,busy:null};
const $f=id=>document.getElementById(id);
function isStock(u){return u&&((u.m==='us'&&!u.etf&&!u.idx)||(u.m==='vn'&&!u.idx));}
async function loadLite(){if(FIN.lite)return FIN.lite;const el=$f('fin-lite');if(!el)return (FIN.lite={});try{FIN.lite=await gunzipB64(el.textContent);}catch(e){FIN.lite={};}return FIN.lite;}
function loadFile(m){if(FIN.file[m])return FIN.file[m];FIN.file[m]=(async()=>{const r=await mdFetch('data/fin_'+m+'.txt');if(!r.ok)throw new Error('HTTP '+(r.mdDiag||r.status));return gunzipB64(await r.text());})();
  FIN.file[m].catch(()=>{delete FIN.file[m];});return FIN.file[m];}
/* ---------- định dạng ---------- */
function money(v,cur,dec){if(v==null||isNaN(v))return '–';let x=v/1e9,lab=cur==='VND'?'tỷ':'tỷ '+(cur||'USD');if(cur!=='VND'&&Math.abs(x)<1){x=v/1e6;lab='triệu '+(cur||'USD');}
  const d=dec!=null?dec:Math.abs(x)>=100?0:Math.abs(x)>=10?1:2;return (x<0?'−':'')+nf(Math.abs(x),d)+' '+lab;}
/* một bảng/biểu đồ dùng một đơn vị: VND -> tỷ đồng; USD -> tỷ USD, hoặc triệu USD nếu mọi số < 1 tỷ */
const scaleOf=(cur,vals)=>cur==='VND'?[1e9,'tỷ đồng']:(vals.some(v=>v!=null&&Math.abs(v)>=1e9)?[1e9,'tỷ '+(cur||'USD')]:[1e6,'triệu '+(cur||'USD')]);
const mon=(v,dv)=>{if(v==null||isNaN(v))return '–';const x=v/dv;if(x!==0&&Math.abs(x)<0.005)return '≈0';const d=Math.abs(x)>=100?0:Math.abs(x)>=10?1:2;return (x<0?'−':'')+nf(Math.abs(x),d);};
const pc=(v,d=1)=>v==null||isNaN(v)?'–':(v<0?'−':'')+nf(Math.abs(v),d)+'%';
const rx=(v,d=2)=>v==null||isNaN(v)?'–':(v<0?'−':'')+nf(Math.abs(v),d)+'×';
const viS=s=>(VI.s&&VI.s[s])||s||'';const viI=s=>(VI.i&&VI.i[s])||s||'';
const col=(t,k)=>(t&&t[k])||(t&&t.d?t.d.map(()=>null):[]);
const lastv=a=>{for(let i=(a||[]).length-1;i>=0;i--)if(a[i]!=null)return a[i];return null;};
const qlab=d=>{const m=+d.slice(5,7);return 'Q'+Math.ceil(m/3)+'/'+d.slice(2,4);};
const TAGTIP={vn30:'Thuộc rổ VN30 (danh sách 29/10/2026 trong build_v2.py).',size:'Quy mô theo vốn hóa (Mỹ: Yahoo; Việt Nam: CafeF, Yahoo nếu CafeF không có). Mỹ: siêu lớn ≥ 200 tỷ USD, lớn ≥ 10 tỷ, vừa ≥ 2 tỷ, nhỏ ≥ 0,3 tỷ. Việt Nam: lớn ≥ 10.000 tỷ đồng, vừa ≥ 1.000 tỷ (quy ước thường dùng).',
  super:'Siêu nhóm ngành của Morningstar: Chu kỳ (nguyên vật liệu, tiêu dùng không thiết yếu, tài chính, bất động sản), Phòng thủ (tiêu dùng thiết yếu, y tế, tiện ích), Nhạy cảm (truyền thông, năng lượng, công nghiệp, công nghệ).',
  fin:'Ngân hàng, chứng khoán, bảo hiểm…: đánh giá bằng lợi nhuận, vốn, ROE; dòng tiền kinh doanh không mang cùng ý nghĩa.',growth:'Doanh thu tăng bình quân ≥ 15%/năm trong 3 năm và đang có lãi.',
  value:'P/E dưới 12 và P/B dưới 1,5 (Mỹ: Yahoo; Việt Nam: CafeF).',div:'Tỷ suất cổ tức ≥ 4% (Mỹ: Yahoo; Việt Nam: VNDirect).',loss:'Lợi nhuận ròng năm gần nhất âm.',
  cfq:'Tốt: dòng tiền kinh doanh dương mọi năm và cộng dồn ≥ 80% lợi nhuận ròng. Yếu: dương không quá nửa số năm hoặc < 50% lợi nhuận.',
  lev:'Nợ vay/vốn chủ sở hữu: thấp < 0,5; vừa 0,5–1,5; cao > 1,5.',stage:'Giai đoạn vòng đời theo dấu ba dòng tiền (Dickinson 2011), lấy giai đoạn gặp nhiều nhất trong các năm có số liệu.'};

/* ---------- biểu đồ SVG nhỏ ---------- */
function barsSvg(labels,series,cur){const W=520,Hh=190,P={l:46,r:8,t:12,b:24};const all=series.flatMap(s=>s.v).filter(v=>v!=null);if(!all.length)return '<p class="fin-na">Không có số liệu.</p>';const [dv,ul]=scaleOf(cur,all);
  let mx=Math.max(0,...all),mn=Math.min(0,...all);if(mx===mn)mx=mn+1;const y=v=>P.t+(mx-v)/(mx-mn)*(Hh-P.t-P.b);const gw=(W-P.l-P.r)/labels.length,bw=Math.min(26,(gw-10)/series.length);
  let g='';const ticks=4;for(let i=0;i<=ticks;i++){const v=mn+(mx-mn)*i/ticks;g+='<line x1="'+P.l+'" x2="'+(W-P.r)+'" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'" class="fg"/><text x="'+(P.l-6)+'" y="'+(y(v)+3.5).toFixed(1)+'" text-anchor="end">'+mon(v,dv)+'</text>';}
  g+='<line x1="'+P.l+'" x2="'+(W-P.r)+'" y1="'+y(0).toFixed(1)+'" y2="'+y(0).toFixed(1)+'" class="f0"/>';
  labels.forEach((lb,i)=>{const x0=P.l+gw*i+(gw-bw*series.length)/2;series.forEach((s,j)=>{const v=s.v[i];if(v==null)return;const a=y(Math.max(v,0)),b=y(Math.min(v,0));
      g+='<rect x="'+(x0+j*bw+1).toFixed(1)+'" y="'+a.toFixed(1)+'" width="'+(bw-2).toFixed(1)+'" height="'+Math.max(1,b-a).toFixed(1)+'" rx="2" fill="var('+s.c+')"'+(v<0?' opacity=".75"':'')+'><title>'+esc(s.n+' '+lb+': '+money(v,cur))+'</title></rect>';});
    g+='<text x="'+(P.l+gw*i+gw/2).toFixed(1)+'" y="'+(Hh-6)+'" text-anchor="middle">'+esc(lb)+'</text>';});
  return '<svg class="fin-svg" viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="'+esc(series.map(s=>s.n).join(', '))+'">'+g+'</svg><div class="fin-leg">'+series.map(s=>'<span><i style="background:var('+s.c+')"></i>'+esc(s.n)+'</span>').join('')+'<span class="u">'+ul+'</span></div>';}
function waterfall(steps,cur,end){const W=520,rowH=24,P={l:150,r:70};const [dv]=scaleOf(cur,steps.map(s=>s[1]));const vals=[];let acc=0;steps.forEach(s=>{vals.push([acc,acc+s[1]]);acc+=s[1];});
  const ext=[0,...vals.flat(),end??acc];const mx=Math.max(...ext),mn=Math.min(...ext),sc=v=>P.l+(v-mn)/((mx-mn)||1)*(W-P.l-P.r);let g='';
  g+='<line x1="'+sc(0).toFixed(1)+'" x2="'+sc(0).toFixed(1)+'" y1="0" y2="'+(rowH*(steps.length+1))+'" class="f0"/>';
  steps.forEach((s,i)=>{const [a,b]=vals[i],x=sc(Math.min(a,b)),w=Math.max(1.5,Math.abs(sc(b)-sc(a))),yy=i*rowH+4;
    g+='<text x="'+(P.l-8)+'" y="'+(yy+12)+'" text-anchor="end" class="wl">'+esc(s[0])+'</text><rect x="'+x.toFixed(1)+'" y="'+yy+'" width="'+w.toFixed(1)+'" height="'+(rowH-8)+'" rx="2" fill="var('+(s[1]>=0?'--up':'--down')+')"><title>'+esc(s[0]+': '+money(s[1],cur))+'</title></rect>'+
      '<text x="'+(Math.max(sc(a),sc(b))+6).toFixed(1)+'" y="'+(yy+12)+'" class="wv">'+mon(s[1],dv)+'</text>';});
  const yy=steps.length*rowH+4,e=end??acc;g+='<text x="'+(P.l-8)+'" y="'+(yy+12)+'" text-anchor="end" class="wl wb">Tiền tăng/giảm</text><rect x="'+sc(Math.min(0,e)).toFixed(1)+'" y="'+yy+'" width="'+Math.max(1.5,Math.abs(sc(e)-sc(0))).toFixed(1)+'" height="'+(rowH-8)+'" rx="2" fill="var(--accent)"/><text x="'+(Math.max(sc(0),sc(e))+6).toFixed(1)+'" y="'+(yy+12)+'" class="wv wb">'+mon(e,dv)+'</text>';
  return '<svg class="fin-svg" viewBox="0 0 '+W+' '+((steps.length+1)*rowH+8)+'" role="img" aria-label="Dòng tiền năm gần nhất">'+g+'</svg>';}

/* ---------- bảng ---------- */
function tbl(head,rows,cur,fs){const [dv,u]=scaleOf(cur,rows.filter(r=>!r[3]).flatMap(r=>r[1]||[]));
  /* bản 4.8: ô bù từ VNDirect (r.fill) có dấu ᵛ */
  return '<div class="tbl-wrap"><table class="v3-tbl num fin-tbl"><thead><tr><th scope="col">'+u+'</th>'+head.map(h=>'<th scope="col" class="r">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+
    rows.filter(r=>r[1]&&r[1].some(v=>v!=null&&v!==0)).map(([lab,vals,cls,fmt,key])=>'<tr class="'+(cls||'')+'"><th scope="row">'+lab+'</th>'+vals.map((v,j)=>{const f=fs&&key&&fs.has(head[j]+'|'+key);return '<td class="r'+(v!=null&&v<0?' neg':'')+(f?' fl':'')+'"'+(f?' title="CafeF thiếu số này — bù từ VNDirect"':'')+'>'+(fmt?fmt(v):mon(v,dv))+(f?'<sup>ᵛ</sup>':'')+'</td>';}).join('')+'</tr>').join('')+'</tbody></table></div>';}

/* ---------- vẽ ---------- */
function hide(){const s=$f('fin');if(s)s.hidden=true;}
/* bản 4.9 (06/11/2026): bố cục gọn kiểu thẻ — phần đầu 2 dòng; thẻ Tổng quan · Kết quả KD · Cân đối · Dòng tiền · Hồ sơ;
   Năm/Quý; một biểu đồ đổi kiểu; nguồn 1 dòng + chi tiết thu gọn. Trạng thái thẻ nhớ trong trình duyệt (localStorage, có try/catch). */
const UI=(()=>{try{return JSON.parse(localStorage.getItem('md2-fin-ui')||'{}')||{};}catch(e){return {};}})();
const saveUI=()=>{try{localStorage.setItem('md2-fin-ui',JSON.stringify(UI));}catch(e){}};
async function show(sym){const sec=$f('fin');if(!sec)return;const u=U[sym];FIN.cur=sym;
  if(!FM||!isStock(u)){sec.hidden=true;return;}
  sec.hidden=false;const m=u.m;
  const lite=(await loadLite())[sym];
  if(!lite){sec.innerHTML=head(sym,u,null)+'<p class="fin-na">Chưa có dữ liệu tài chính cho mã này'+(m==='vn'?' (CafeF không có hồ sơ/báo cáo, hoặc mã mới niêm yết/chưa tới lượt cập nhật — mỗi ngày làm mới một phần danh sách)':' (Yahoo không có hồ sơ; ETF và chỉ số không có báo cáo tài chính)')+'.</p>';return;}
  if(lite.light){sec.innerHTML=head(sym,u,lite)+'<p class="fin-na">Báo cáo tài chính chỉ lấy cho nhóm trọng tâm: 300 mã vốn hóa lớn nhất và danh sách theo dõi của bạn. Mã này đã có chỉ số và số cổ phiếu lưu hành từ CafeF (lấy '+esc((lite.at||'').split('-').reverse().join('/'))+'). CHƯA KIỂM CHỨNG.</p>'+(m==='vn'&&$f('vnx-lite')?'<div id="fin-vx"></div>':'');vxStock(sym);return;}
  sec.innerHTML=head(sym,u,lite)+'<div id="fin-body"><p class="fin-na">Đang tải báo cáo tài chính…</p></div>';
  let rec=null;try{rec=(await loadFile(m))[sym];}catch(e){}
  if(FIN.cur!==sym)return;
  $f('fin-body').innerHTML=body(sym,u,rec||lite,!!rec);bindUI($f('fin-body'));bindAi(sym,rec||lite);vxStock(sym);}
function hrOf(sym,u){return window.HMV&&HMV.rowsOf?(HMV.rowsOf(u.m).find(o=>o.s===sym)||null):null;}
function head(sym,u,r){const i=(r&&r.info)||{},an=(r&&r.an)||{},cur=an.cur||(u.m==='vn'?'VND':'USD');
  const hr=hrOf(sym,u),vn=u.m==='vn';const mcv=hr&&hr.mc?hr.mc*(vn?1e9:1e6):i.mcap;
  const kv=[['Vốn hóa',mcv?money(mcv,vn?'VND':(i.pcur||cur)):'–'],['P/E',i.pe?nf(i.pe,1):'–'],['P/B',i.pb?nf(i.pb,2):'–'],['Cổ tức',i.dy!=null?nf(i.dy,2)+'%':'–'],vn&&i.shout?['CP lưu hành',nf(i.shout/1e6,i.shout>=1e8?0:1)+' tr']:null,
    hr?['GTGD 20 phiên',vn?nf(hr.v20,hr.v20>=10?0:1)+' tỷ':nf(hr.v20,0)+' tr USD']:null,
    ['Sàn',hr&&hr.exn?(hr.exn==='UPCOM'?'UPCoM':hr.exn):(u.ex||i.exch||'–')],['Ngành',vn&&hr?esc(hr.secn):(i.sector?esc(viS(i.sector)):'–')]].filter(Boolean);
  const extra=vn&&hr&&(hr.f&16)?[['vn30','Rổ VN30']]:[];
  return '<div class="fin-h"><div class="fin-id"><span class="eb">Doanh nghiệp & tài chính</span><h2>'+esc(sym)+' <em>'+esc(i.name||u.n||'')+'</em></h2></div>'+
    ((an.tags&&an.tags.length)||extra.length?'<div class="fin-tags" aria-label="Phân loại">'+extra.concat(an.tags||[]).map(([k,t])=>'<em class="fin-tag t-'+k+'" title="'+esc(TAGTIP[k]||'')+'">'+esc(t)+'</em>').join('')+'</div>':'')+'</div>'+
    '<div class="fin-kv">'+kv.map(([k,v])=>'<div><span>'+k+'</span><b title="'+v+'">'+v+'</b></div>').join('')+'</div>';}
function profile(sym,u,r){const i=r.info||{},hr=hrOf(sym,u),vn=u.m==='vn';
  const kv=[['Thị trường',vn?'Việt Nam':'Mỹ'],['Sàn',hr&&hr.exn?(hr.exn==='UPCOM'?'UPCoM':hr.exn):(u.ex||i.exch||'–')],vn&&hr?['Nhóm ngành VN',esc(hr.secn)]:null,vn&&i.cat?['Ngành CafeF',esc(i.cat)]:null,
    (!vn||i.sector)?['Ngành Morningstar',i.sector?esc(viS(i.sector))+' › '+esc(viI(i.industry)):'–']:null,vn&&i.shout?['Số CP lưu hành',nf(i.shout,0)]:null,vn&&i.shlisted?['CP niêm yết',nf(i.shlisted,0)]:null,
    i.eps_ttm?['EPS 4 quý',nf(i.eps_ttm,0)+(vn?' đ':'')]:null,i.bvps?['Giá trị sổ sách/CP',nf(i.bvps,0)+(vn?' đ':'')]:null,i.emp?['Nhân sự',nf(i.emp,0)]:null,(i.city||i.country)?['Trụ sở',esc([i.city,i.country].filter(Boolean).join(', '))]:null,
    i.web?['Website','<a class="lnk" href="'+esc(i.web)+'" target="_blank" rel="noopener noreferrer">'+esc(i.web.replace(/^https?:\/\//,'').replace(/\/$/,''))+' ↗</a>']:null].filter(Boolean);
  return '<div class="fin-prof">'+kv.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>';}
function bindUI(root){if(!root)return;root.addEventListener('click',e=>{const t=e.target.closest('[data-fint],[data-finp],[data-finc],[data-finmore]');if(!t)return;
  if(t.dataset.fint){UI.tab=t.dataset.fint;}else if(t.dataset.finp){UI.per=t.dataset.finp;}else if(t.dataset.finc){UI.chart=t.dataset.finc;}else{UI.more=!UI.more;}
  saveUI();applyUI(root);});applyUI(root);}
function applyUI(root){const tab=UI.tab||'ov',per=UI.per||'y',ch=UI.chart||'rev';
  root.querySelectorAll('[data-fint]').forEach(b=>b.setAttribute('aria-selected',b.dataset.fint===tab));
  root.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==tab);
  root.querySelectorAll('[data-finp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.finp===per));
  root.querySelectorAll('[data-per]').forEach(p=>p.hidden=p.dataset.per!==per);
  const pr=root.querySelector('.fin-per');if(pr)pr.hidden=!['is','bs','cf'].includes(tab);
  const cv=root.querySelector('[data-chart="'+ch+'"]')?ch:'rev';
  root.querySelectorAll('[data-finc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.finc===cv));
  root.querySelectorAll('[data-chart]').forEach(p=>p.hidden=p.dataset.chart!==cv);
  root.querySelectorAll('.fin-verdict li.x').forEach(li=>li.hidden=!UI.more);const mb=root.querySelector('[data-finmore]');if(mb)mb.textContent=UI.more?'Thu gọn':'Thêm '+mb.dataset.n+' nhận định';}
function body(sym,u,r,full){const an=r.an||{},cur=an.cur,i=r.info||{},a=r.a||{d:[]},q=r.q||{d:[]},M=an.m||{},yrs=(a.d||[]).map(d=>d.slice(0,4));
  const ico={good:'✓',warn:'!',bad:'✕',info:'•'},items=an.items||[],SHOW=4;
  const verdict='<section class="fin-card fin-verdict"><h3>'+(an.fin?'Đánh giá nhanh (doanh nghiệp tài chính)':'Có tiền thật từ kinh doanh không?')+'</h3><ul>'+
    items.map(([lv,t],j)=>'<li class="lv-'+lv+(j>=SHOW?' x':'')+'"'+(j>=SHOW?' hidden':'')+'><i aria-hidden="true">'+ico[lv]+'</i><span>'+esc(t)+'</span></li>').join('')+'</ul>'+
    (items.length>SHOW?'<button type="button" class="fin-more" data-finmore="1" data-n="'+(items.length-SHOW)+'">Thêm '+(items.length-SHOW)+' nhận định</button>':'')+'</section>';
  const about='<section class="fin-card fin-about"><h3>Doanh nghiệp làm gì</h3><div id="fin-ai"></div>'+
    (i.summary?'<details'+(FIN.aiOpen?'':' open')+' class="fin-sum"><summary>'+(r.src==='cafef'?'Giới thiệu (CafeF)':'Mô tả gốc (tiếng Anh, Yahoo Finance)')+'</summary><p>'+esc(i.summary)+'</p></details>':'<p class="fin-na">Nguồn không có mô tả doanh nghiệp.</p>')+'</section>';
  const tabs=[['ov','Tổng quan'],['is','Kết quả KD'],['bs','Cân đối'],['cf','Dòng tiền'],['pf','Hồ sơ']].concat(u.m==='vn'&&$f('vnx-lite')?[['vx','Khối ngoại & cổ tức']]:[]);
  const vxp=u.m==='vn'&&$f('vnx-lite')?'<div data-pane="vx" hidden><div id="fin-vx"><p class="fin-na">Đang tải…</p></div></div>':'';
  const bar='<div class="fin-bar"><div class="fin-tabs" role="tablist" aria-label="Phần báo cáo">'+tabs.map(([k,t])=>'<button type="button" role="tab" data-fint="'+k+'">'+t+'</button>').join('')+'</div>'+
    '<div class="seg fin-per" role="group" aria-label="Kỳ báo cáo"><button type="button" data-finp="y">Năm</button><button type="button" data-finp="q">Quý</button></div></div>';
  const pf='<div data-pane="pf" hidden><div class="fin-grid">'+about+'<section class="fin-card"><h3>Hồ sơ và phân loại</h3>'+profile(sym,u,r)+'</section></div></div>';
  if(!full){return bar+'<div data-pane="ov">'+verdict+'</div>'+pf+vxp+'<p class="fin-na">Không tải được bảng số liệu chi tiết (file data/fin_'+u.m+'.txt). Phần nhận định ở trên lấy từ bản tóm tắt nhúng trong trang.</p>'+src(sym,u,r);}
  const rev=col(a,'rev'),ni=col(a,'ni'),ocf=col(a,'ocf'),fcf=col(a,'fcf'),capex=col(a,'capex'),T=r.ttm||{},eq=col(a,'eq');
  const FS=new Set((r.fill||[]).map(x=>x[0]+'|'+x[1]));
  const k=(l,v,sub,cls)=>'<div class="fin-k"><span>'+l+'</span><b class="num '+(cls||'')+'">'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>';
  const kpi='<div class="fin-kpi">'+k('Doanh thu '+(yrs.at(-1)||''),money(lastv(rev),cur),M.rev_yoy!=null?'so năm trước '+pc(M.rev_yoy):'')+
    k('Lợi nhuận ròng',money(lastv(ni),cur),(M.nm!=null?'biên '+pc(M.nm):'')+(M.ni_yoy!=null?' · '+(M.ni_yoy>0?'+':'')+pc(M.ni_yoy):''),lastv(ni)<0?'down':'')+
    (an.fin?k('ROE',pc(M.roe),M.roa!=null?'ROA '+pc(M.roa,2):''):k('Dòng tiền KD',money(lastv(ocf),cur),M.ocf_ni!=null?'cộng dồn '+rx(M.ocf_ni)+' lợi nhuận':'',lastv(ocf)<0?'down':'up'))+
    (an.fin?k('Thu nhập lãi thuần',money(lastv(col(a,'nii')),cur),''):k('Tiền tự do',money(lastv(fcf),cur),M.fcf_margin!=null?pc(M.fcf_margin)+' doanh thu':'',lastv(fcf)<0?'down':'up'))+
    (an.fin?k('Vốn chủ',money(lastv(eq),cur),''):k('Nợ vay / vốn chủ',rx(M.de),M.nd!=null?(M.nd>0?'nợ ròng '+money(M.nd,cur):'tiền ròng '+money(-M.nd,cur)):''))+
    (T.rev?k('Doanh thu 12 tháng',money(T.rev[1],cur),'tới '+T.rev[0].slice(5,7)+'/'+T.rev[0].slice(0,4)):'')+'</div>';
  /* biểu đồ: một khung, đổi kiểu */
  const charts=[['rev','Doanh thu & lợi nhuận',barsSvg(yrs,[{n:'Doanh thu',c:'--s1',v:rev},{n:'Lợi nhuận ròng',c:'--accent',v:ni}],cur)]];
  if(!an.fin)charts.push(['cash','Lãi có ra tiền không?',barsSvg(yrs,[{n:'Lợi nhuận ròng',c:'--accent',v:ni},{n:'Dòng tiền kinh doanh',c:'--up',v:ocf},{n:'Tiền tự do',c:'--s7',v:fcf}],cur)+
    '<p class="fin-note">Cột xanh (tiền kinh doanh) thấp hơn cột vàng (lợi nhuận) nhiều năm liền là dấu hiệu lãi chưa thu được tiền.</p>']);
  else charts.push(['cash','Thu nhập lãi & lợi nhuận',barsSvg(yrs,[{n:'Thu nhập lãi thuần',c:'--s7',v:col(a,'nii')},{n:'Lợi nhuận ròng',c:'--accent',v:ni}],cur)]);
  const yl=yrs.length-1;const at=k2=>{const v=col(a,k2)[yl];return v==null?null:v;};
  if(!an.fin&&at('ocf')!=null&&at('cfi')!=null&&at('cff')!=null){const st=[['Kinh doanh',at('ocf')]];const cx=at('capex')||0;if(cx)st.push(['Mua TSCĐ',cx]);
    const mna=at('mna')||0,inv=at('invest')||0;if(mna)st.push(['Mua bán công ty',mna]);if(inv)st.push(['Đầu tư tài chính',inv]);const oi=at('cfi')-cx-mna-inv;if(Math.abs(oi)>Math.abs(at('ocf'))*0.01)st.push(['Đầu tư khác',oi]);
    let dn=at('dbtnet');if(dn==null&&(at('dbtin')!=null||at('dbtout')!=null))dn=(at('dbtin')||0)+(at('dbtout')||0);dn=dn||0;const dv=at('div')||0,by=at('buy')||0,is=at('iss')||0;
    if(dn)st.push(['Vay ròng',dn]);if(dv)st.push(['Cổ tức',dv]);if(by)st.push(['Mua lại cổ phiếu',by]);if(is)st.push(['Phát hành cổ phiếu',is]);const of=at('cff')-dn-dv-by-is;if(Math.abs(of)>Math.abs(at('ocf'))*0.01)st.push(['Tài chính khác',of]);
    const dc=at('dcash');charts.push(['wf','Tiền đi đâu năm '+yrs[yl],waterfall(st,cur,dc!=null?dc:null)+'<p class="fin-note">Từ trên xuống: tiền tạo ra từ kinh doanh, chi đầu tư, vay/trả nợ, cổ tức, mua lại/phát hành cổ phiếu; thanh cuối là tiền tăng/giảm trong năm ('+scaleOf(cur,st.map(x=>x[1]))[1]+').</p>']);}
  const chart='<section class="fin-card fin-chart"><div class="seg fin-cseg" role="group" aria-label="Kiểu biểu đồ">'+charts.map(([c,t])=>'<button type="button" data-finc="'+c+'">'+t+'</button>').join('')+'</div>'+
    charts.map(([c,t,svg])=>'<div data-chart="'+c+'"'+(c==='rev'?'':' hidden')+'><h3 class="sr">'+t+'</h3>'+svg+'</div>').join('')+'</section>';
  const ov='<div data-pane="ov">'+kpi+'<div class="fin-grid">'+verdict+chart+'</div></div>';
  /* bảng theo kỳ */
  const qd=(q.d||[]).map(qlab),hasQ=qd.length>0;
  const nq='<p class="fin-na">Không có số liệu theo quý cho phần này'+(r.src==='cafef'?' (CafeF chỉ có dòng tiền theo năm — số quý là lũy kế)':'')+'.</p>';
  const isY=tbl(yrs,[['Doanh thu',rev,'',null,'rev'],an.fin?['Thu nhập lãi thuần',a.nii]:['Lợi nhuận gộp',a.gp],['Lợi nhuận hoạt động',a.oi],['Lợi nhuận ròng (cổ đông công ty mẹ)',ni,'tot',null,'ni'],
    ['Biên lợi nhuận gộp',an.fin?null:(a.gp||[]).map((v,j)=>v!=null&&rev[j]?v/rev[j]*100:null),'rt',v=>pc(v)],['Biên lợi nhuận ròng',ni.map((v,j)=>v!=null&&rev[j]?v/rev[j]*100:null),'rt',v=>pc(v)],
    ['Tăng trưởng doanh thu',rev.map((v,j)=>j&&v!=null&&rev[j-1]>0?(v/rev[j-1]-1)*100:null),'rt',v=>pc(v)],[r.src==='cafef'?'EPS cơ bản (đồng)':'EPS pha loãng',a.eps,'rt',v=>v==null?'–':nf(v,cur==='VND'?0:2)]],cur,FS);
  const qrev=q.rev||[],qni=q.ni||[];
  const isQ=hasQ?tbl(qd,[['Doanh thu',qrev],an.fin?['Thu nhập lãi thuần',q.nii]:['Lợi nhuận gộp',q.gp],['Lợi nhuận hoạt động',q.oi],['Lợi nhuận ròng',qni,'tot'],
    ['Biên lợi nhuận ròng',qni.map((v,j)=>v!=null&&qrev[j]?v/qrev[j]*100:null),'rt',v=>pc(v)]],cur):nq;
  const bsY=tbl(yrs,[['Tổng tài sản',a.ta,'',null,'ta'],['Nợ phải trả',a.tl],['Vốn chủ sở hữu',eq,'tot',null,'eq'],an.fin?null:['Nợ vay',a.debt,'',null,'debt'],an.fin?null:['Tiền và đầu tư ngắn hạn',a.cashsti||a.cash],
    an.fin?null:['Phải thu',a.ar||a.rcv],an.fin?null:['Hàng tồn kho',a.inv],['ROE',ni.map((v,j)=>v!=null&&eq[j]>0?v/eq[j]*100:null),'rt',v=>pc(v)],an.fin?null:['Nợ vay / vốn chủ',(a.debt||[]).map((v,j)=>v!=null&&eq[j]>0?v/eq[j]:null),'rt',v=>rx(v)]].filter(Boolean),cur,FS);
  const bsQ=hasQ&&(q.ta||q.eq||q.cash||q.debt)?tbl(qd,[['Tổng tài sản',q.ta],['Vốn chủ sở hữu',q.eq,'tot'],['Tiền',q.cash],['Nợ vay',q.debt]],cur):nq;
  const dad=a.dad||a.da;
  const cfY=tbl(yrs,[['Lợi nhuận ròng',ni,'',null,'ni'],['Khấu hao',dad],['Thay đổi vốn lưu động',col(a,'wc')],['Dòng tiền kinh doanh',ocf,'tot',null,'ocf'],['Mua tài sản cố định',capex,'',null,'capex'],['Tiền tự do (FCF)',fcf,'tot2',null,'fcf'],
    ['Mua bán công ty',a.mna],['Đầu tư tài chính ròng',a.invest],['Dòng tiền đầu tư',col(a,'cfi'),'tot',null,'cfi'],['Vay ròng',a.dbtnet||((a.dbtin||a.dbtout)?a.d.map((_,j)=>((a.dbtin||[])[j]||0)+((a.dbtout||[])[j]||0)):null)],
    ['Cổ tức đã trả',a.div],['Mua lại cổ phiếu',a.buy],['Phát hành cổ phiếu',a.iss],['Dòng tiền tài chính',col(a,'cff'),'tot',null,'cff'],['Tiền tăng/giảm',a.dcash,'tot2'],
    ['Dòng tiền KD / lợi nhuận',ocf.map((v,j)=>v!=null&&ni[j]>0?v/ni[j]:null),'rt',v=>rx(v)],['FCF / doanh thu',fcf.map((v,j)=>v!=null&&rev[j]?v/rev[j]*100:null),'rt',v=>pc(v)]],cur,FS);
  const cfQ=hasQ&&(q.ocf||q.fcf)?tbl(qd,[['Dòng tiền kinh doanh',q.ocf,'tot'],['Tiền tự do',q.fcf]],cur):nq;
  const pane=(id,y,qq)=>'<div data-pane="'+id+'" hidden><div data-per="y">'+y+'</div><div data-per="q" hidden>'+qq+'</div></div>';
  return bar+ov+pane('is',isY,isQ)+pane('bs',bsY,bsQ)+pane('cf',cfY,cfQ)+pf+vxp+src(sym,u,r);}
function src(sym,u,r){const ys=r.y||sym,at=esc((r.at||'').split('-').reverse().join('/')),dd=x=>esc((x||'').split('-').reverse().join('/'));
  const box=(line,more)=>'<details class="fin-src"><summary>'+line+' <span class="fin-src-m">Chi tiết nguồn</span></summary>'+more+'</details>';
  if(r.src==='cafef'){const c=r.chk,c2=r.chk2,fl=(r.fill||[]).length;
    const ln='Nguồn: CafeF (số chuẩn) — lấy '+at+(c2&&c2.n?' · VNDirect khớp '+c2.ok+'/'+c2.n:'')+(c&&c.n?' · Yahoo khớp '+c.ok+'/'+c.n:'')+(fl?' · '+fl+' ô bù ᵛ':'')+(!(c&&c.n)&&!(c2&&c2.n)?' · chưa có nguồn đối chiếu':'')+' · CHƯA KIỂM CHỨNG';
    const ck2=c2&&c2.n?'<li>Đối chiếu VNDirect (lấy '+dd(c2.at)+'): '+c2.ok+'/'+c2.n+' số khớp trong ±2% (doanh thu, lợi nhuận ròng, dòng tiền KD, tổng tài sản, vốn chủ)'+
      (c2.diff&&c2.diff.length?'; lệch: '+c2.diff.slice(0,3).map(([y,k,a,b])=>esc(k)+' '+y+' CafeF '+money(a,'VND')+' / VNDirect '+money(b,'VND')).join('; ')+(c2.diff.length>3?'; …':''):'')+'. Khi lệch, trang vẫn dùng số CafeF.'+
      (fl?' '+fl+' ô CafeF để trống được bù bằng số VNDirect (dấu ᵛ trong bảng).':'')+'</li>':'';
    const ck=c&&c.n?'<li>Đối chiếu Yahoo Finance (lấy '+dd(c.y_at)+'): '+c.ok+'/'+c.n+' số khớp trong ±2% (doanh thu, lợi nhuận ròng, dòng tiền kinh doanh các năm trùng nhau)'+
      (c.diff&&c.diff.length?'; lệch: '+c.diff.slice(0,4).map(([y,k,a,b])=>esc(k)+' '+y+' CafeF '+money(a,'VND')+' / Yahoo '+money(b,'VND')).join('; ')+(c.diff.length>4?'; …':''):'')+'.'+
      (c.diff&&c.diff.some(x=>x[1]==='lợi nhuận ròng')?' Lợi nhuận Yahoo ("cho cổ đông phổ thông") thường thấp hơn LNST của cổ đông công ty mẹ, nhiều khả năng do đã trừ quỹ khen thưởng, phúc lợi — CHƯA KIỂM CHỨNG.':'')+'</li>':
      '<li>Yahoo Finance không có mã này'+(c2&&c2.n?' — chỉ đối chiếu được với VNDirect.':'; VNDirect cũng chưa có số — chưa có nguồn thứ hai để đối chiếu.')+'</li>';
    return box(ln,'<ul><li>CafeF là số chuẩn: BCTC tóm tắt theo mẫu VAS (KQKD, CĐKT, LCTT năm; KQKD/CĐKT quý), chỉ số và số cổ phiếu lưu hành'+(r.info&&r.info.eps_note?' ('+esc(r.info.eps_note)+')':'')+
      '. CafeF ghi 0 ở kỳ thiếu số: dòng tổng bằng 0 được coi là thiếu; LCTT quý của CafeF là số lũy kế nên chỉ dùng LCTT năm.</li>'+ck2+ck+((r.info||{}).dy_src?'<li>Cổ tức: '+esc(r.info.dy_src)+'.</li>':'')+
      '<li>Nhận định tính tự động theo quy tắc (webapp/fundamentals.py), giai đoạn vòng đời theo Dickinson (2011). CHƯA KIỂM CHỨNG với BCTC kiểm toán gốc (website doanh nghiệp, HOSE/HNX). Không phải khuyến nghị đầu tư.</li></ul>');}
  const sec=u.m==='us'?'<a class="lnk" href="https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK='+encodeURIComponent(sym)+'&type=10-K&dateb=&owner=include&count=40" target="_blank" rel="noopener noreferrer">SEC EDGAR (10-K, 10-Q) ↗</a>':'báo cáo tài chính kiểm toán công bố trên website doanh nghiệp/HOSE';
  return box('Nguồn: Yahoo Finance ('+esc(ys)+') — lấy '+at+' · CHƯA KIỂM CHỨNG','<ul><li>Số liệu chuẩn hóa của Yahoo. Năm tài chính theo ngày kết thúc kỳ báo cáo; tiền tệ '+esc((r.an&&r.an.cur)||'')+'.</li>'+
    '<li>Nhận định tính tự động theo quy tắc (webapp/fundamentals.py), giai đoạn vòng đời theo Dickinson (2011).</li><li>CHƯA KIỂM CHỨNG với báo cáo gốc — đối chiếu: '+sec+'. Không phải khuyến nghị đầu tư.</li></ul>');}

/* ---------- Claude tóm tắt tiếng Việt (capability sample) ---------- */
const AIK=s=>'fin-ai-'+s;
function aiRender(sym,d,note){const box=$f('fin-ai');if(!box||FIN.cur!==sym)return;
  if(!d){box.innerHTML='<div class="fin-ai-cta"><button type="button" class="v3-btn pri" id="fin-ai-b">Claude tóm tắt bằng tiếng Việt</button><span>Lĩnh vực, sản phẩm, công nghệ, khách hàng, nhóm phân loại và nhận xét dòng tiền — dựa trên mô tả và số liệu ở trang này. Dùng lượt Claude của bạn.</span></div>'+(note?'<p class="fin-na">'+esc(note)+'</p>':'');return;}
  const row=(k,v)=>v&&(!Array.isArray(v)||v.length)?'<div class="fin-ai-r"><span>'+k+'</span><p>'+(Array.isArray(v)?v.map(esc).join(' · '):esc(v))+'</p></div>':'';
  box.innerHTML='<div class="fin-ai-box">'+row('Lĩnh vực',d.linh_vuc)+row('Sản phẩm, dịch vụ',d.san_pham)+row('Công nghệ',d.cong_nghe)+row('Khách hàng, thị trường',d.khach_hang)+
    (Array.isArray(d.nhom)&&d.nhom.length?'<div class="fin-ai-r"><span>Nhóm</span><p class="fin-tags">'+d.nhom.map(x=>'<em class="fin-tag">'+esc(x)+'</em>').join('')+'</p></div>':'')+
    row('Dòng tiền',d.dong_tien)+row('Cần kiểm tra thêm',d.luu_y)+
    '<p class="fin-ai-src">Claude tóm tắt từ mô tả doanh nghiệp và số liệu trên trang'+(d._at?' · '+esc(d._at):'')+'. Có thể sai — CHƯA KIỂM CHỨNG. <button type="button" class="fin-ai-re" id="fin-ai-re">Tóm tắt lại</button></p></div>';}
function aiPrompt(sym,r){const i=r.info||{},an=r.an||{};
  return 'Bạn là chuyên viên phân tích doanh nghiệp. Chỉ dựa vào MÔ TẢ và SỐ LIỆU dưới đây (không dùng hiểu biết bên ngoài, không bịa số, không khuyến nghị mua/bán), trả lời bằng tiếng Việt, chỉ một đối tượng JSON:\n'+
    '{"linh_vuc":"1-2 câu: doanh nghiệp làm gì","san_pham":"sản phẩm/dịch vụ chính","cong_nghe":"công nghệ, nền tảng, năng lực kỹ thuật được nêu trong mô tả; nếu mô tả không nêu thì ghi \\"Mô tả không nêu\\"","khach_hang":"khách hàng/thị trường chính","nhom":["3-6 nhãn phân loại ngắn"],"dong_tien":"2-3 câu nhận xét doanh nghiệp có tạo ra tiền từ kinh doanh không, chỉ dùng số đã cho","luu_y":["tối đa 3 điểm cần kiểm tra thêm"]}\n\n'+
    'MÃ: '+sym+'\nTÊN: '+(i.name||'')+'\nNGÀNH: '+[i.sector&&('Morningstar/Yahoo '+i.sector+' / '+(i.industry||'')),i.cat&&('CafeF '+i.cat),i.fin_kind&&('mẫu báo cáo '+i.fin_kind)].filter(Boolean).join('; ')+'\nMÔ TẢ ('+(r.src==='cafef'?'giới thiệu của CafeF':'tiếng Anh, Yahoo Finance')+'):\n'+(i.summary||'(không có)')+
    '\n\nPHÂN LOẠI TỰ ĐỘNG: '+(an.tags||[]).map(t=>t[1]).join(', ')+'\nNHẬN ĐỊNH TÍNH TỰ ĐỘNG TỪ BÁO CÁO TÀI CHÍNH:\n'+(an.items||[]).map(x=>'- '+x[1]).join('\n');}
let SAMPLE=null,DBX=null;
(async()=>{try{SAMPLE=await claude.use('sample');}catch(e){SAMPLE=null;}if(FIN.cur&&$f('fin-ai'))bindAi(FIN.cur,null,true);})();
async function aiLoad(sym){try{const v=JSON.parse(localStorage.getItem('md2-'+AIK(sym))||'null');if(v)return v;}catch(e){}
  try{if(typeof WSX!=='undefined'&&WSX.db&&WSX.uid){const sn=await WSX.db.doc('data/users/'+WSX.uid+'/'+AIK(sym)).get();if(sn.exists){const v=JSON.parse(sn.data().json);try{localStorage.setItem('md2-'+AIK(sym),JSON.stringify(v));}catch(e){}return v;}}}catch(e){}
  return null;}
function aiSave(sym,d){try{localStorage.setItem('md2-'+AIK(sym),JSON.stringify(d));}catch(e){}
  try{if(typeof WSX!=='undefined'&&WSX.db&&WSX.uid)WSX.db.doc('data/users/'+WSX.uid+'/'+AIK(sym)).set({json:JSON.stringify(d),at:Date.now()});}catch(e){}}
const AIERR={not_granted:'Bạn chưa cho phép trang dùng Claude.',rate_limited:'Claude đang bận, thử lại sau ít phút.',invalid_json:'Claude trả lời chưa đúng định dạng, bấm thử lại.',
  sampling_disabled:'Tài khoản/tổ chức đang tắt tính năng này.',session_expired:'Phiên đăng nhập hết hạn, tải lại trang.',cancelled:'Đã dừng.'};
async function bindAi(sym,r,refresh){if(r)FIN.ai=r;r=FIN.ai;const box=$f('fin-ai');if(!box||!r)return;
  if(!SAMPLE){const d=await aiLoad(sym);if(FIN.cur!==sym)return;if(d){aiRender(sym,d);return;}box.innerHTML='<p class="fin-na">Tóm tắt tiếng Việt bằng Claude chỉ chạy khi mở trang trong claude.ai (trình xem có Claude).</p>';return;}
  const d=await aiLoad(sym);if(FIN.cur!==sym)return;aiRender(sym,d);
  box.onclick=async e=>{const b=e.target.closest('#fin-ai-b,#fin-ai-re');if(!b||FIN.busy)return;FIN.busy=new AbortController();
    box.innerHTML='<div class="fin-ai-cta"><span class="fin-spin" aria-hidden="true"></span><span>Claude đang đọc mô tả và số liệu… (thường 10–40 giây)</span><button type="button" class="v3-btn" id="fin-ai-stop">Dừng</button></div>';
    $f('fin-ai-stop').onclick=()=>FIN.busy&&FIN.busy.abort();
    try{const out=await SAMPLE.json(aiPrompt(sym,r),{signal:FIN.busy.signal,cache:b.id!=='fin-ai-re'});
      if(!out||typeof out!=='object')throw {code:'invalid_json'};out._at=new Date().toLocaleDateString('vi-VN');aiSave(sym,out);aiRender(sym,out);}
    catch(err){aiRender(sym,null,AIERR[err&&err.code]||('Không tóm tắt được ('+((err&&err.code)||'lỗi')+').'));}
    finally{FIN.busy=null;}};}

/* ---------- Bảng tài chính: N mã vốn hóa lớn nhất (bản 4.7, 06/11/2026) — chế độ xem "Tài chính" trong Bản đồ ----------
   Dữ liệu: dòng Bản đồ (vốn hóa = số CP lưu hành × giá đóng cửa) + khối #fin-lite (an.m: số năm gần nhất, tăng trưởng, ROE,
   dòng tiền KD/LN cộng dồn, FCF, nợ vay/VCSH, giai đoạn Dickinson; an.tags). Bấm dòng -> mở biểu đồ + khối Doanh nghiệp & tài chính. */
const FT={k:'mc',d:-1,sec:'',grp:'all',q:'',n:300,box:null};
const FGRP=[['all','Tất cả'],['firm','Doanh nghiệp thường'],['fin','Ngân hàng, CK, bảo hiểm'],['good','Dòng tiền tốt'],['weak','Dòng tiền yếu'],
  ['paper','Lãi trên sổ > tiền thu'],['fcfneg','Tiền tự do âm'],['lev','Đòn bẩy cao'],['loss','Đang lỗ'],['growth','Tăng trưởng'],['value','Giá trị'],['gap','Số liệu lệch, cần kiểm']];
const hasTag=(L,k)=>!!(L&&L.an&&(L.an.tags||[]).some(t=>t[0]===k));const tagTx=(L,k)=>{const t=L&&L.an&&(L.an.tags||[]).find(x=>x[0]===k);return t?t[1]:'';};
const hasItem=(L,re)=>!!(L&&L.an&&(L.an.items||[]).some(x=>re.test(x[1])));
function ftPass(o,L,g){const M=(L&&L.an&&L.an.m)||{},fin=L&&L.an&&L.an.fin;
  switch(g){case 'firm':return L&&!fin;case 'fin':return !!fin;case 'good':return tagTx(L,'cfq')==='Dòng tiền tốt';case 'weak':return tagTx(L,'cfq')==='Dòng tiền yếu';
    case 'paper':return hasItem(L,/^Lãi trên sổ/);case 'fcfneg':return !fin&&M.fcf_l!=null&&M.fcf_l<0;case 'lev':return tagTx(L,'lev')==='Đòn bẩy cao';case 'loss':return hasTag(L,'loss');
    case 'growth':return hasTag(L,'growth');case 'value':return hasTag(L,'value');case 'gap':return hasItem(L,/chưa khớp năm/);default:return true;}}
async function ftDraw(box,mk,rows,ex,mny){FT.box=box;const lite=await loadLite();const vn=mk==='vn',cur=vn?'VND':'USD';
  const all=rows.filter(o=>o.mc>0).sort((a,b)=>b.mc-a.mc);const top=all.slice(0,FT.n);const totMc=all.reduce((a,o)=>a+o.mc,0)||1,topMc=top.reduce((a,o)=>a+o.mc,0);
  top.forEach((o,i)=>o._rk=i+1);
  const secs=[...new Set(top.map(o=>o.secn))].sort((a,b)=>a.localeCompare(b,'vi'));if(FT.sec&&!secs.includes(FT.sec))FT.sec='';
  let list=top.filter(o=>(ex==='all'||o.exn===ex)&&(!FT.sec||o.secn===FT.sec)&&(!FT.q||o.s.startsWith(FT.q))&&ftPass(o,lite[o.s],FT.grp));
  const dv=1e9,ul=vn?'tỷ đồng':'tỷ USD',mo=v=>v==null||isNaN(v)?'–':(v<0?'−':'')+nf(Math.abs(v)/dv,vn||Math.abs(v)/dv>=100?0:1);
  const M=o=>((lite[o.s]||{}).an||{}).m||{},I=o=>(lite[o.s]||{}).info||{},F=o=>!!((lite[o.s]||{}).an||{}).fin;
  const C=[['_rk','#',o=>o._rk],['s','Mã',o=>o.s],['secn','Ngành',o=>o.secn],['mc','Vốn hóa',o=>o.mc],['pe','P/E',o=>I(o).pe],['pb','P/B',o=>I(o).pb],['dy','Cổ tức',o=>I(o).dy],
    ['y','Năm',o=>M(o).y],['rev','Doanh thu',o=>M(o).rev_l],['rg','± DT',o=>M(o).rev_yoy],['ni','LN ròng',o=>M(o).ni_l],['ng','± LN',o=>M(o).ni_yoy],['nm','Biên LN',o=>M(o).nm],
    ['roe','ROE',o=>M(o).roe],['cn','Tiền KD / LN',o=>F(o)?null:M(o).ocf_ni],['cp','Năm KD dương',o=>F(o)||!M(o).n_cf?null:M(o).ocf_pos/M(o).n_cf],['fcf','Tiền tự do',o=>F(o)?null:M(o).fcf_l],
    ['de','Nợ vay / VCSH',o=>F(o)?null:M(o).de],['st','Giai đoạn',o=>F(o)?null:M(o).stage],['q','Đánh giá dòng tiền',o=>F(o)?'Tài chính':tagTx(lite[o.s],'cfq').replace('Dòng tiền ','')]];
  const key=(C.find(c=>c[0]===FT.k)||C[3])[2];const qOf=C.find(c=>c[0]==='q')[2];
  list.sort((a,b)=>{const x=key(a),y=key(b);if(x==null&&y==null)return a._rk-b._rk;if(x==null)return 1;if(y==null)return -1;return (typeof x==='string'?x.localeCompare(y,'vi'):x-y)*FT.d;});
  const pcv=(v,d=0)=>v==null?'–':'<span class="'+(v>0?'up':v<0?'down':'')+'">'+(v>0?'+':v<0?'−':'')+nf(Math.abs(v),d)+'%</span>';
  const ql={'tốt':'good','trung bình':'mid','yếu':'bad','Tài chính':'fin'};
  const tip={mc:'Vốn hóa = số cổ phiếu lưu hành × giá đóng cửa gần nhất ('+(vn?'tỷ đồng':'triệu USD')+')',rev:'Doanh thu năm gần nhất có báo cáo ('+ul+')',ni:'Lợi nhuận ròng của cổ đông công ty mẹ ('+ul+')',
    cn:'Dòng tiền kinh doanh cộng dồn / lợi nhuận ròng cộng dồn các năm có số. ≥ 0,8× là lãi ra tiền; < 0,5× là lãi trên sổ nhiều hơn tiền thu về. Không áp dụng cho ngân hàng, chứng khoán, bảo hiểm.',
    cp:'Số năm dòng tiền kinh doanh dương / số năm có số liệu',fcf:'Tiền tự do = dòng tiền kinh doanh − chi mua tài sản cố định, năm gần nhất có số ('+ul+')',de:'Nợ vay (ngắn + dài hạn) / vốn chủ sở hữu',
    st:'Giai đoạn vòng đời theo dấu ba dòng tiền (Dickinson 2011), giai đoạn gặp nhiều nhất',q:'Tốt: dòng tiền KD dương mọi năm và ≥ 80% lợi nhuận. Yếu: dương không quá nửa số năm hoặc < 50% lợi nhuận.',roe:'Lợi nhuận ròng / vốn chủ bình quân',
    pe:'Giá / EPS 4 quý (CafeF; Mỹ: Yahoo)',pb:'Giá / giá trị sổ sách (CafeF; Mỹ: Yahoo)',dy:'Tỷ suất cổ tức (VNDirect; Mỹ: Yahoo)'};
  const th=c=>'<th scope="col" data-fk="'+c[0]+'"'+(tip[c[0]]?' title="'+esc(tip[c[0]])+'"':'')+' aria-sort="'+(FT.k===c[0]?(FT.d>0?'ascending':'descending'):'none')+'"'+(c[0]==='s'||c[0]==='secn'?'':' class="r"')+'>'+c[1]+(FT.k===c[0]?(FT.d>0?' ▲':' ▼'):'')+'</th>';
  const withRep=top.filter(o=>M(o).y).length,cq={good:0,mid:0,bad:0,fin:0};top.forEach(o=>{const t=qOf(o);if(ql[t])cq[ql[t]]++;});
  const tr=o=>{const m=M(o),i=I(o),L=lite[o.s],fin=F(o),gap=hasItem(L,/chưa khớp năm/),q=qOf(o),u=U[o.s]||{};
    return '<tr data-ft="'+o.s+'" tabindex="0" title="Mở biểu đồ và báo cáo tài chính '+o.s+'"><td class="r muted">'+o._rk+'</td><th scope="row"><b>'+o.s+'</b><small>'+esc(u.n&&u.n!==o.s?u.n:(i.name||''))+'</small></th><td class="sec">'+esc(o.secn||'')+'</td>'+
      '<td class="r">'+mny(o.mc)+'</td><td class="r">'+(i.pe>0?nf(i.pe,1):'–')+'</td><td class="r">'+(i.pb>0?nf(i.pb,2):'–')+'</td><td class="r">'+(i.dy>0?nf(i.dy,1)+'%':'–')+'</td><td class="r muted">'+(m.y||'–')+'</td>'+
      '<td class="r">'+mo(m.rev_l)+'</td><td class="r">'+pcv(m.rev_yoy)+'</td><td class="r'+(m.ni_l<0?' down':'')+'">'+mo(m.ni_l)+'</td><td class="r">'+pcv(m.ni_yoy)+'</td><td class="r">'+(m.nm==null?'–':nf(m.nm,1)+'%')+'</td>'+
      '<td class="r">'+(m.roe==null?'–':nf(m.roe,1)+'%')+'</td><td class="r">'+(fin||m.ocf_ni==null?'–':'<span class="'+(m.ocf_ni>=0.8?'up':m.ocf_ni<0.5?'down':'')+'">'+nf(m.ocf_ni,2)+'×</span>')+'</td>'+
      '<td class="r">'+(fin||!m.n_cf?'–':m.ocf_pos+'/'+m.n_cf)+'</td><td class="r'+(!fin&&m.fcf_l<0?' down':'')+'">'+(fin?'–':mo(m.fcf_l)+(m.fcf_l!=null&&m.fcf_y&&m.fcf_y!==m.y?'<small class="muted"> '+m.fcf_y+'</small>':''))+'</td>'+
      '<td class="r'+(!fin&&m.de>1.5?' down':'')+'">'+(fin||m.de==null?'–':nf(m.de,2)+'×')+'</td><td class="st">'+(fin?'–':esc(m.stage||'–'))+'</td>'+
      '<td>'+(q?'<em class="ft-q q-'+(ql[q]||'na')+'">'+esc(q)+'</em>':'<span class="muted">–</span>')+(gap?' <i class="ft-gap" title="Số liệu nguồn chưa khớp (các dòng con không cộng ra dòng tổng) — xem cảnh báo trong báo cáo">!</i>':'')+'</td></tr>';};
  box.innerHTML='<div class="ft-bar"><label class="hmv-sel"><span>Nhóm</span><select class="inp" id="ft-grp">'+FGRP.map(([k,t])=>'<option value="'+k+'"'+(FT.grp===k?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
      '<label class="hmv-sel"><span>Ngành</span><select class="inp" id="ft-sec"><option value="">Mọi ngành</option>'+secs.map(x=>'<option'+(FT.sec===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'+
      '<label class="hmv-q"><input class="inp" id="ft-q" placeholder="Lọc mã" value="'+esc(FT.q)+'" autocomplete="off" spellcheck="false" aria-label="Lọc mã trong bảng tài chính"></label>'+
      '<span class="ft-sum">'+FT.n+' mã vốn hóa lớn nhất = '+nf(topMc/totMc*100,1)+'% vốn hóa '+all.length+' mã có số cổ phiếu · có báo cáo '+withRep+' · dòng tiền tốt '+cq.good+', trung bình '+cq.mid+', yếu '+cq.bad+' · tài chính '+cq.fin+(list.length!==top.length?' · đang hiện '+list.length:'')+'</span></div>'+
    '<div class="tbl-wrap ft-wrap"><table class="v3-tbl num ft-tbl"><thead><tr>'+C.map(th).join('')+'</tr></thead><tbody>'+(list.length?list.map(tr).join(''):'<tr><td colspan="'+C.length+'" class="muted">Không có mã nào khớp bộ lọc.</td></tr>')+'</tbody></table></div>'+
    '<p class="fin-src">Số tiền: '+ul+'. Báo cáo năm gần nhất có số; lợi nhuận ròng của cổ đông công ty mẹ. Nguồn: '+(vn?'CafeF (BCTC tóm tắt VAS; mã HOSE có cả Yahoo được đối chiếu — xem cuối báo cáo từng mã)':'Yahoo Finance')+'; vốn hóa và giá: dữ liệu Bản đồ. '+
    'Đánh giá dòng tiền, giai đoạn và các nhóm lọc tính tự động theo quy tắc (webapp/fundamentals.py), ngân hàng/chứng khoán/bảo hiểm không chấm bằng dòng tiền kinh doanh. CHƯA KIỂM CHỨNG với BCTC kiểm toán gốc. '+
    'Lọc tự động theo quy tắc xấp xỉ, chưa backtest; không phải khuyến nghị đầu tư.</p>';
  box.querySelectorAll('th[data-fk]').forEach(t=>t.addEventListener('click',()=>{const k=t.dataset.fk;if(FT.k===k)FT.d=-FT.d;else{FT.k=k;FT.d=(k==='s'||k==='secn'||k==='st'||k==='_rk')?1:-1;}ftDraw(box,mk,rows,ex,mny);}));
  box.querySelector('#ft-grp').onchange=e=>{FT.grp=e.target.value;ftDraw(box,mk,rows,ex,mny);};box.querySelector('#ft-sec').onchange=e=>{FT.sec=e.target.value;ftDraw(box,mk,rows,ex,mny);};
  const qi=box.querySelector('#ft-q');qi.oninput=()=>{FT.q=qi.value.trim().toUpperCase();clearTimeout(FT.t);FT.t=setTimeout(()=>{ftDraw(box,mk,rows,ex,mny).then(()=>{const n=box.querySelector('#ft-q');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length);}});},180);};
  const open=s=>go('#/thi-truong/'+encodeURIComponent(s)+'/1d');
  box.querySelector('tbody').onclick=e=>{const r=e.target.closest('tr[data-ft]');if(r)open(r.dataset.ft);};
  box.querySelector('tbody').onkeydown=e=>{if(e.key==='Enter'){const r=e.target.closest('tr[data-ft]');if(r)open(r.dataset.ft);}};}
window.FTV={draw:ftDraw};
/* ---------- Nhận định (bản 4.7, 06/11/2026): chế độ "Nhận định" trong Bản đồ, theo thị trường VN | Mỹ ----------
   Phần viết tay: D.outlook (webapp/data/outlook.json) — tổng hợp nhận định công khai có nguồn, ngày, nhãn FACT/AUTHOR VIEW/
   MARKET CONSENSUS/INFERENCE theo 3 kỳ 6–12–24 tháng. Phần tự tính: từ báo cáo tài chính (#fin-lite) của N mã vốn hóa lớn nhất —
   số liệu quá khứ, không phải dự báo. */
const OL=D.outlook||null;const IV={h:'12'};
const LABVI={'FACT':['Số liệu','fact'],'AUTHOR VIEW':['Quan điểm tổ chức','av'],'MARKET CONSENSUS':['Đồng thuận','mc'],'INFERENCE':['Suy luận của Claude','inf']};
const TONE={pos:['Tích cực','pos'],neg:['Thận trọng','neg'],mixed:['Phân hóa','mix']};
const med=a=>{const x=a.filter(v=>v!=null&&isFinite(v)).sort((p,q)=>p-q);if(!x.length)return null;const k=x.length>>1;return x.length%2?x[k]:(x[k-1]+x[k])/2;};
function ivDraw(box,mk,rows,mny){const lite=FIN.lite||{};if(!FIN.lite){loadLite().then(()=>ivDraw(box,mk,rows,mny));box.innerHTML='<p class="fin-na">Đang tải…</p>';return;}
  const M=OL&&OL.markets&&OL.markets[mk];const SRC=(OL&&OL.sources)||{};const order=[];
  const ref=ids=>(ids||[]).map(id=>{let i=order.indexOf(id);if(i<0){order.push(id);i=order.length-1;}const s=SRC[id]||{};return '<button type="button" class="iv-ref" data-ivr="'+esc(id)+'" title="'+esc((s.pub||'')+' – '+(s.t||'')+' ('+(s.d||'')+')')+'">'+(i+1)+'</button>';}).join('');
  const lab=l=>{const x=LABVI[l]||[l,'na'];return '<em class="iv-lab l-'+x[1]+'" title="'+esc(l)+'">'+x[0]+'</em>';};
  let h='';
  if(M){h+='<header class="iv-hd"><div><span class="eb">Nhận định · '+esc(M.title)+'</span><p class="iv-lead">'+esc(M.lead)+'</p></div><p class="iv-when">Tổng hợp '+esc(OL.written_vn||OL.version||'')+'</p></header>';
    h+='<div class="iv-snap">'+M.snapshot.map(x=>'<div class="iv-k"><span>'+esc(x.k)+'</span><b>'+esc(x.v)+'</b><small>'+lab(x.lab)+ref(x.src)+'</small></div>').join('')+'</div>';
    const hz=M.horizons.find(x=>x.h===IV.h)||M.horizons[0];
    h+='<section class="iv-card"><div class="iv-tabs" role="tablist" aria-label="Kỳ nhận định">'+M.horizons.map(x=>'<button type="button" role="tab" data-ivh="'+x.h+'" aria-selected="'+(x.h===hz.h)+'">'+x.h+' tháng</button>').join('')+'</div>'+
      '<h3>'+esc(hz.label)+'</h3><ul class="iv-list">'+hz.items.map(x=>'<li>'+lab(x.lab)+'<span>'+esc(x.t)+ref(x.src)+'</span></li>').join('')+'</ul></section>';
    h+='<h3 class="iv-h3">Ngành đáng chú ý theo các tổ chức</h3><div class="iv-secs">'+M.sectors.map(x=>{const t=TONE[x.tone]||['','mix'];return '<article class="iv-sec t-'+t[1]+'"><header><b>'+esc(x.name)+'</b><em>'+t[0]+'</em></header><p>'+esc(x.view)+ref(x.src)+'</p>'+(x.names?'<p class="iv-names">'+esc(x.names)+'</p>':'')+'</article>';}).join('')+'</div>';}
  else h+='<p class="fin-na">Chưa có bản tổng hợp nhận định cho thị trường này.</p>';
  /* phần tự tính từ báo cáo tài chính */
  const all=rows.filter(o=>o.mc>0).sort((a,b)=>b.mc-a.mc).slice(0,FT.n);const vn=mk==='vn';
  const R=all.map(o=>({o,L:lite[o.s],m:((lite[o.s]||{}).an||{}).m||{},fin:!!(((lite[o.s]||{}).an||{}).fin)})).filter(x=>x.m.y);
  const bySec={};R.forEach(x=>{(bySec[x.o.secn]=bySec[x.o.secn]||[]).push(x);});
  const secRows=Object.entries(bySec).map(([k,xs])=>({k,n:xs.length,mc:xs.reduce((a,x)=>a+x.o.mc,0),rg:med(xs.map(x=>x.m.rev_yoy)),ng:med(xs.map(x=>x.m.ni_yoy)),
      up:xs.filter(x=>x.m.ni_yoy!=null&&x.m.ni_yoy>0).length/Math.max(1,xs.filter(x=>x.m.ni_yoy!=null).length)*100,roe:med(xs.map(x=>x.m.roe)),
      good:xs.filter(x=>!x.fin&&tagTx(x.L,'cfq')==='Dòng tiền tốt').length,nf:xs.filter(x=>!x.fin&&tagTx(x.L,'cfq')).length,cg:med(xs.map(x=>x.m.rev_cagr3))})).filter(r=>r.n>=3).sort((a,b)=>(b.ng??-1e9)-(a.ng??-1e9));
  const pcv=(v,d=0)=>v==null?'–':'<span class="'+(v>0?'up':v<0?'down':'')+'">'+(v>0?'+':v<0?'−':'')+nf(Math.abs(v),d)+'%</span>';
  const chip=(x,txt)=>'<button type="button" class="iv-chip" data-ivs="'+x.o.s+'" title="Mở biểu đồ và báo cáo '+x.o.s+'"><b>'+x.o.s+'</b><span>'+txt+'</span></button>';
  const sA=R.filter(x=>!x.fin&&(x.m.rev_cagr3||0)>=15&&(x.m.ni_yoy||0)>0&&tagTx(x.L,'cfq')==='Dòng tiền tốt'&&(x.m.de==null||x.m.de<=1)).slice(0,18);
  const sB=R.filter(x=>x.fin&&(x.m.ni_yoy||0)>=15&&(x.m.roe||0)>=15).slice(0,12);
  const sC=R.filter(x=>!x.fin&&(hasItem(x.L,/^Lãi trên sổ/)||(tagTx(x.L,'cfq')==='Dòng tiền yếu'&&(x.m.de||0)>1.5))).slice(0,18);
  const yrs=[...new Set(R.map(x=>x.m.y))].sort();const yr=yrs.at(-1)||'';
  h+='<section class="iv-card iv-data"><h3>Từ báo cáo tài chính<span class="sub">'+FT.n+' mã vốn hóa lớn nhất · năm gần nhất có báo cáo ('+esc(yrs.join(', '))+') · số liệu quá khứ, không phải dự báo</span></h3>'+
    '<div class="tbl-wrap"><table class="v3-tbl num iv-tbl"><thead><tr><th scope="col">Ngành</th><th scope="col" class="r">Số mã</th><th scope="col" class="r">Vốn hóa</th><th scope="col" class="r" title="Trung vị tăng trưởng doanh thu năm gần nhất">± DT (trung vị)</th><th scope="col" class="r" title="Trung vị tăng trưởng doanh thu bình quân 3 năm">DT 3 năm/năm</th><th scope="col" class="r" title="Trung vị tăng trưởng lợi nhuận ròng năm gần nhất (chỉ các mã năm trước có lãi)">± LN (trung vị)</th><th scope="col" class="r">Tỷ lệ mã tăng lãi</th><th scope="col" class="r">ROE (trung vị)</th><th scope="col" class="r" title="Số doanh nghiệp thường có đánh giá dòng tiền tốt / số được chấm">Dòng tiền tốt</th></tr></thead><tbody>'+
    secRows.map(r=>'<tr><th scope="row">'+esc(r.k)+'</th><td class="r">'+r.n+'</td><td class="r">'+mny(r.mc)+'</td><td class="r">'+pcv(r.rg)+'</td><td class="r">'+pcv(r.cg)+'</td><td class="r">'+pcv(r.ng)+'</td><td class="r">'+nf(r.up,0)+'%</td><td class="r">'+(r.roe==null?'–':nf(r.roe,1)+'%')+'</td><td class="r">'+(r.nf?r.good+'/'+r.nf:'–')+'</td></tr>').join('')+'</tbody></table></div>'+
    '<div class="iv-screens"><div><h4>Tăng trưởng đều, có tiền thật <small>'+sA.length+'</small></h4><p class="iv-rule">Doanh thu +15%/năm trở lên trong 3 năm, lợi nhuận năm gần nhất tăng, dòng tiền kinh doanh tốt, nợ vay ≤ 1× vốn chủ.</p><div class="iv-chips">'+(sA.map(x=>chip(x,'DT '+nf(x.m.rev_cagr3,0)+'%/năm · LN '+(x.m.ni_yoy>0?'+':'')+nf(x.m.ni_yoy,0)+'%')).join('')||'<span class="muted">Không có mã.</span>')+'</div></div>'+
    '<div><h4>Tài chính tăng lãi, ROE cao <small>'+sB.length+'</small></h4><p class="iv-rule">Ngân hàng, chứng khoán, bảo hiểm: lợi nhuận năm gần nhất +15% trở lên và ROE ≥ 15%.</p><div class="iv-chips">'+(sB.map(x=>chip(x,'LN +'+nf(x.m.ni_yoy,0)+'% · ROE '+nf(x.m.roe,1)+'%')).join('')||'<span class="muted">Không có mã.</span>')+'</div></div>'+
    '<div><h4>Cần thận trọng <small>'+sC.length+'</small></h4><p class="iv-rule">Lãi trên sổ nhiều hơn tiền thu về, hoặc dòng tiền yếu kèm nợ vay > 1,5× vốn chủ.</p><div class="iv-chips">'+(sC.map(x=>chip(x,hasItem(x.L,/^Lãi trên sổ/)?'lãi > tiền: KD/LN '+(x.m.ocf_ni!=null?nf(x.m.ocf_ni,2)+'×':'–'):'KD dương '+x.m.ocf_pos+'/'+x.m.n_cf+' năm · nợ '+nf(x.m.de,1)+'×')).join('')||'<span class="muted">Không có mã.</span>')+'</div></div></div>'+
    '<p class="fin-note">'+lab('FACT')+' Số liệu từ '+(vn?'CafeF (BCTC tóm tắt VAS)':'Yahoo Finance')+', nhóm và danh sách lọc theo quy tắc tự động trong trang (xem từng mã để biết số gốc và cảnh báo nguồn). Lọc tự động theo quy tắc xấp xỉ, chưa backtest; không phải khuyến nghị đầu tư.</p></section>';
  if(M){h+='<div class="fin-grid"><section class="iv-card"><h3>Rủi ro các tổ chức cùng nêu</h3><ul class="iv-list">'+M.risks.map(x=>'<li><span>'+esc(x.t)+ref(x.src)+'</span></li>').join('')+'</ul></section>'+
      '<section class="iv-card iv-chk"><h3>Cần đối chiếu</h3><ul class="iv-list">'+(M.check||[]).map(t=>'<li><span>'+esc(t)+'</span></li>').join('')+'</ul></section></div>';
    h+='<section class="iv-card iv-srcs"><h3>Nguồn</h3><ol>'+order.map(id=>{const s=SRC[id]||{};return '<li id="iv-src-'+esc(id)+'">'+esc(s.pub||'')+' — <a class="lnk" href="'+esc(s.u||'#')+'" target="_blank" rel="noopener noreferrer">'+esc(s.t||id)+' ↗</a> · đăng '+esc((s.d||'').split('-').reverse().join('/'))+(s.tier?' · tầng '+s.tier:'')+'</li>';}).join('')+'</ol>'+
      '<p class="fin-src">'+esc(OL.note||'')+' Truy cập các nguồn ngày '+esc((OL.version||'').split('-').reverse().join('/'))+'. Không phải khuyến nghị đầu tư.</p></section>';}
  box.innerHTML=h;
  box.querySelectorAll('[data-ivh]').forEach(b=>b.addEventListener('click',()=>{IV.h=b.dataset.ivh;ivDraw(box,mk,rows,mny);}));
  box.querySelectorAll('[data-ivs]').forEach(b=>b.addEventListener('click',()=>go('#/thi-truong/'+encodeURIComponent(b.dataset.ivs)+'/1d')));
  box.querySelectorAll('[data-ivr]').forEach(b=>b.addEventListener('click',()=>{const el=document.getElementById('iv-src-'+b.dataset.ivr);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('hl');setTimeout(()=>el.classList.remove('hl'),1600);}}));}
window.IVV={draw:ivDraw};

/* ---------- Dòng tiền (bản 4.11, 10/11/2026): khối ngoại, tự doanh, lịch quyền — chế độ "Dòng tiền" trong Bản đồ + thẻ trong khối tài chính ----------
   Dữ liệu: khối #vnx-lite (webapp/vnflow.py): mkt {d, fb, fs, pb, ps} toàn sàn HOSE (CafeF, tỷ đồng); net {mã: ròng từng phiên} + room (VNDirect);
   up = sự kiện quyền sắp tới; div {mã: lịch sử cổ tức/phát hành}. Chỉ là số liệu giao dịch đã công bố, không phải tín hiệu mua bán. */
const VX={d:null,p:null,per:1,ev:'all',top:0};
function loadVx(){if(VX.d)return Promise.resolve(VX.d);if(!VX.p)VX.p=(async()=>{const el=$f('vnx-lite');if(!el)return (VX.d={});try{VX.d=await gunzipB64(el.textContent);}catch(e){VX.d={};}return VX.d;})();return VX.p;}
const dm2=s=>s?s.slice(8,10)+'/'+s.slice(5,7):'–',dmy2=s=>s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'–';
const ty=(v,d)=>v==null||isNaN(v)?'–':(v>0?'+':v<0?'−':'')+nf(Math.abs(v),d==null?(Math.abs(v)>=100?0:1):d);
const sgn=v=>v>0?'up':v<0?'down':'';
const sumL=(a,k)=>{let s=0,n=0;for(let i=Math.max(0,a.length-k);i<a.length;i++)if(a[i]!=null){s+=a[i];n++;}return n?s:null;};
function netBars(dates,vals,h){const W=640,H=h||120,n=vals.length;if(!n)return '';const mx=Math.max(1,...vals.map(v=>Math.abs(v||0))),bw=W/n,mid=H/2,sc=(mid-10)/mx;
  const bars=vals.map((v,i)=>{if(v==null)return '';const hh=Math.max(1,Math.abs(v)*sc);return '<rect x="'+(i*bw+bw*0.15).toFixed(1)+'" y="'+(v>=0?mid-hh:mid).toFixed(1)+'" width="'+(bw*0.7).toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="1" fill="var(--'+(v>=0?'up':'down')+')"><title>'+dm2(dates[i])+': '+ty(v)+' tỷ</title></rect>';}).join('');
  const tick=[0,Math.floor(n/2),n-1].map(i=>'<text x="'+Math.min(W-2,Math.max(2,i*bw+bw/2)).toFixed(0)+'" y="'+(H-1)+'" text-anchor="'+(i===0?'start':i===n-1?'end':'middle')+'">'+dm2(dates[i])+'</text>').join('');
  return '<svg class="fl-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Giá trị ròng theo phiên, tỷ đồng"><line x1="0" x2="'+W+'" y1="'+mid+'" y2="'+mid+'" class="fl-ax"/>'+bars+'<text x="2" y="10">+'+nf(mx,0)+' tỷ</text>'+tick+'</svg>';}
const EVT={DIVIDEND:['Cổ tức tiền','cash'],STOCKDIV:['Cổ tức cổ phiếu','stk'],KINDDIV:['Cổ phiếu thưởng','stk'],ISSUE:['Phát hành thêm','iss'],MEETING:['Họp ĐHĐCĐ','mt'],meetingRight:['Chốt quyền ĐHĐCĐ','mt'],LISTED:['Niêm yết bổ sung','ls']};
const evVal=(t,v)=>v==null?'':t==='DIVIDEND'?nf(v,0)+' đ/cp':nf(v,v%1?2:0)+'%';
async function flDraw(box,mk,rows){if(mk!=='vn'){box.innerHTML='<p class="fin-na">Dữ liệu khối ngoại, tự doanh và lịch quyền hiện chỉ có cho chứng khoán Việt Nam. Chọn thị trường "Việt Nam" ở trên.</p>';return;}
  if(!VX.d){box.innerHTML='<p class="fin-na">Đang tải…</p>';await loadVx();}
  const X=VX.d;if(!X||!X.mkt||!X.net){box.innerHTML='<p class="fin-na">Bản dựng này chưa có dữ liệu dòng tiền (nguồn VNDirect/CafeF không lấy được ở lần cập nhật gần nhất).</p>';return;}
  const M=X.mkt,fn=M.d.map((_,i)=>M.fb[i]!=null&&M.fs[i]!=null?M.fb[i]-M.fs[i]:null),pn=M.d.map((_,i)=>M.pb[i]!=null&&M.ps[i]!=null?M.pb[i]-M.ps[i]:null),L=M.d.length-1;
  const R={};rows.forEach(o=>R[o.s]=o);
  const kpi=(lab,v,sub)=>'<div class="fl-k"><span>'+lab+'</span><b class="num '+sgn(v)+'">'+ty(v)+' tỷ</b><small>'+sub+'</small></div>';
  let h='<header class="iv-hd"><div><span class="eb">Dòng tiền · Việt Nam</span><p class="iv-lead">Khối ngoại và tự doanh mua bán gì, cổ phiếu nào sắp chốt quyền.</p></div><p class="iv-when">Phiên '+dmy2(M.d[L])+' · lấy '+esc((X.meta||{}).at||'')+'</p></header>';
  h+='<div class="fl-kpis">'+kpi('Khối ngoại · phiên '+dm2(M.d[L]),fn[L],'mua '+nf(M.fb[L],0)+' · bán '+nf(M.fs[L],0)+' tỷ (HOSE)')+kpi('Khối ngoại · 5 phiên',sumL(fn,5),'20 phiên: '+ty(sumL(fn,20))+' tỷ')+
    kpi('Tự doanh · phiên '+dm2(M.d[L]),pn[L],'mua '+nf(M.pb[L],0)+' · bán '+nf(M.ps[L],0)+' tỷ (HOSE)')+kpi('Tự doanh · 5 phiên',sumL(pn,5),'20 phiên: '+ty(sumL(pn,20))+' tỷ')+'</div>';
  h+='<div class="fl-grid"><section class="fin-card"><h3>Khối ngoại mua/bán ròng theo phiên <small>'+M.d.length+' phiên, tỷ đồng, HOSE</small></h3>'+netBars(M.d,fn)+'</section>'+
    '<section class="fin-card"><h3>Tự doanh công ty chứng khoán ròng theo phiên <small>'+M.d.length+' phiên, tỷ đồng, HOSE</small></h3>'+netBars(M.d,pn)+'</section></div>';
  /* top mua/bán ròng theo mã */
  const k=VX.per,nd=X.days.length;const agg=Object.entries(X.net).map(([s2,a])=>[s2,sumL(a,k)]).filter(x=>x[1]!=null&&x[1]!==0);
  const buy=agg.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,12),sell=agg.filter(x=>x[1]<0).sort((a,b)=>a[1]-b[1]).slice(0,12),mxv=Math.max(1,...buy.map(x=>x[1]),...sell.map(x=>-x[1]));
  const trow=([s2,v])=>{const o=R[s2]||{},rm=X.room[s2];return '<tr data-fl="'+esc(s2)+'" tabindex="0" title="Mở biểu đồ '+esc(s2)+'"><th scope="row">'+esc(s2)+'<small>'+esc(o.secn||'')+'</small></th><td class="num '+sgn(v)+'">'+ty(v)+'</td>'+
    '<td class="fl-bar"><i class="'+sgn(v)+'" style="width:'+Math.max(2,Math.abs(v)/mxv*100).toFixed(0)+'%"></i></td><td class="num '+sgn(o.d1)+'">'+(o.d1!=null?pc(o.d1,2):'–')+'</td><td class="num">'+(rm!=null?nf(rm,1)+'%':'–')+'</td></tr>';};
  const ttab=(t,list)=>'<section class="fin-card fl-top"><h3>'+t+'</h3><div class="fin-tw"><table class="fin-tbl fl-tbl"><thead><tr><th scope="col">Mã</th><th scope="col" class="num">Ròng (tỷ)</th><th scope="col"></th><th scope="col" class="num">% phiên</th><th scope="col" class="num" title="Tỷ lệ room còn lại so với room tối đa của khối ngoại">Room còn</th></tr></thead><tbody>'+
    (list.length?list.map(trow).join(''):'<tr><td colspan="5" class="fin-na">Không có.</td></tr>')+'</tbody></table></div></section>';
  h+='<div class="fl-bar2"><h3 class="iv-h3">Cổ phiếu khối ngoại giao dịch nhiều nhất</h3><div class="seg" role="group" aria-label="Kỳ cộng dồn">'+[[1,'Phiên '+dm2(X.days[nd-1])],[5,'5 phiên'],[nd,nd+' phiên']].map(([n2,t])=>'<button type="button" data-flp="'+n2+'" aria-pressed="'+(k===n2)+'">'+t+'</button>').join('')+'</div></div>'+
    '<div class="fl-grid">'+ttab('Mua ròng nhiều nhất',buy)+ttab('Bán ròng nhiều nhất',sell)+'</div>';
  /* lịch quyền */
  const today=new Date(Date.now()+7*3600e3).toISOString().slice(0,10);const big=new Set(rows.filter(o=>o.mc>0).sort((a,b)=>b.mc-a.mc).slice(0,300).map(o=>o.s));
  const grp={all:null,cash:['DIVIDEND'],stk:['STOCKDIV','KINDDIV','ISSUE'],mt:['MEETING','meetingRight'],ls:['LISTED']}[VX.ev];
  let ev=X.up.filter(r=>r[0]>=today&&(!grp||grp.includes(r[2]))&&(!VX.top||big.has(r[1])));const tot=ev.length;ev=ev.slice(0,VX.more?400:40);
  h+='<div class="fl-bar2"><h3 class="iv-h3">Lịch quyền sắp tới <small>theo ngày giao dịch không hưởng quyền</small></h3><div class="fl-f"><div class="seg" role="group" aria-label="Loại sự kiện">'+
    [['all','Tất cả'],['cash','Cổ tức tiền'],['stk','Cổ phiếu'],['mt','ĐHĐCĐ'],['ls','Niêm yết BS']].map(([a,t])=>'<button type="button" data-fle="'+a+'" aria-pressed="'+(VX.ev===a)+'">'+t+'</button>').join('')+'</div>'+
    '<label class="fl-ck"><input type="checkbox" id="fl-top"'+(VX.top?' checked':'')+'> Chỉ 300 mã vốn hóa lớn</label></div></div>'+
    '<section class="fin-card"><div class="fin-tw"><table class="fin-tbl fl-ev"><thead><tr><th scope="col">Ngày GDKHQ</th><th scope="col">Mã</th><th scope="col">Loại</th><th scope="col" class="num">Giá trị</th><th scope="col">Nội dung</th><th scope="col">Thực hiện</th></tr></thead><tbody>'+
    (ev.length?ev.map(r=>{const t=EVT[r[2]]||[r[2],'ls'];return '<tr data-fl="'+esc(r[1])+'" tabindex="0"><td class="num">'+dmy2(r[0])+'</td><th scope="row">'+esc(r[1])+'</th><td><em class="fl-t t-'+t[1]+'">'+t[0]+'</em></td><td class="num">'+evVal(r[2],r[3])+'</td><td class="fl-note">'+esc(r[5]||'')+'</td><td class="num">'+(r[4]?dmy2(r[4]):'–')+'</td></tr>';}).join(''):'<tr><td colspan="6" class="fin-na">Không có sự kiện phù hợp.</td></tr>')+
    '</tbody></table></div>'+(tot>ev.length?'<button type="button" class="fin-more" id="fl-more">Xem cả '+tot+' sự kiện</button>':'')+'</section>';
  const ck=(X.meta||{}).chk||{};
  h+='<p class="hmv-note">Nguồn: khối ngoại từng mã và lịch quyền — VNDirect; khối ngoại, tự doanh toàn sàn HOSE — CafeF; lấy '+esc((X.meta||{}).at||'')+'. Đối chiếu tổng ròng cổ phiếu HOSE của hai nguồn: '+(ck.ok!=null?ck.ok+'/'+ck.n+' phiên khớp ±5% (số CafeF gồm cả chứng chỉ quỹ, chứng quyền)':'chưa có')+'. Room còn = phần room khối ngoại còn lại so với room tối đa. Nguồn thứ cấp, CHƯA KIỂM CHỨNG với số của HOSE/VSD. Mua bán của khối ngoại hay tự doanh không phải tín hiệu; không phải khuyến nghị đầu tư.</p>';
  box.innerHTML=h;const re=()=>flDraw(box,mk,rows);
  box.querySelectorAll('[data-flp]').forEach(b=>b.onclick=()=>{VX.per=+b.dataset.flp;re();});box.querySelectorAll('[data-fle]').forEach(b=>b.onclick=()=>{VX.ev=b.dataset.fle;VX.more=0;re();});
  const tp=box.querySelector('#fl-top');if(tp)tp.onchange=()=>{VX.top=tp.checked?1:0;re();};const mo=box.querySelector('#fl-more');if(mo)mo.onclick=()=>{VX.more=1;re();};
  const open=e=>{const r=e.target.closest('tr[data-fl]');if(r&&U[r.dataset.fl])go('#/thi-truong/'+encodeURIComponent(r.dataset.fl)+'/1d');};
  box.onclick=e=>{if(!e.target.closest('button,input,label'))open(e);};box.onkeydown=e=>{if(e.key==='Enter')open(e);};}
window.FLV={draw:flDraw};
/* thẻ "Dòng tiền & quyền" của một mã (trong khối Doanh nghiệp & tài chính) */
async function vxStock(sym){const el=$f('fin-vx');if(!el)return;const X=await loadVx();if(FIN.cur!==sym||!$f('fin-vx'))return;
  if(!X||!X.net){el.innerHTML='<p class="fin-na">Bản dựng này chưa có dữ liệu khối ngoại và lịch quyền.</p>';return;}
  const a=X.net[sym],rm=X.room[sym],dv=X.div[sym]||[],up=X.up.filter(r=>r[1]===sym);const nd=X.days.length;
  const flow=a?'<div class="fl-kpis">'+[['Phiên '+dm2(X.days[nd-1]),a[nd-1]],['5 phiên',sumL(a,5)],[nd+' phiên',sumL(a,nd)]].map(([l,v])=>'<div class="fl-k"><span>Khối ngoại ròng · '+l+'</span><b class="num '+sgn(v)+'">'+ty(v)+' tỷ</b></div>').join('')+
      '<div class="fl-k"><span>Room khối ngoại còn</span><b class="num">'+(rm!=null?nf(rm,1)+'%':'–')+'</b><small>so với room tối đa</small></div></div>'+netBars(X.days,a.map(v=>v==null?0:v),96)
    :'<p class="fin-na">Khối ngoại không giao dịch mã này trong '+nd+' phiên gần nhất'+(rm!=null?' (room còn '+nf(rm,1)+'%)':'')+'.</p>';
  const evRow=(d,t,v,act,note)=>{const tt=EVT[t]||[t,'ls'];return '<tr><td class="num">'+dmy2(d)+'</td><td><em class="fl-t t-'+tt[1]+'">'+tt[0]+'</em></td><td class="num">'+evVal(t,v)+'</td><td class="fl-note">'+esc(note||'')+'</td><td class="num">'+(act?dmy2(act):'–')+'</td></tr>';};
  const rowsEv=up.map(r=>evRow(r[0],r[2],r[3],r[4],r[5])).concat(dv.filter(r=>!up.some(u2=>u2[0]===r[0]&&u2[2]===r[1])).map(r=>evRow(r[0],r[1],r[2],r[3],r[4])));
  const cash={};dv.forEach(r=>{if(r[1]==='DIVIDEND'&&r[0]&&r[2]){const y=r[0].slice(0,4);cash[y]=(cash[y]||0)+r[2];}});const ys=Object.keys(cash).sort().slice(-4);
  el.innerHTML='<div class="fin-grid"><section class="fin-card"><h3>Khối ngoại '+nd+' phiên gần nhất <small>tỷ đồng</small></h3>'+flow+'</section>'+
    '<section class="fin-card"><h3>Cổ tức và quyền <small>từ '+esc(((X.meta||{}).hist_from||'').slice(0,4))+'</small></h3>'+(ys.length?'<p class="fl-cash">Cổ tức tiền theo năm chốt quyền: '+ys.map(y=>'<b>'+y+'</b> '+nf(cash[y],0)+' đ/cp').join(' · ')+'</p>':'')+
    (rowsEv.length?'<div class="fin-tw"><table class="fin-tbl fl-ev"><thead><tr><th scope="col">Ngày GDKHQ</th><th scope="col">Loại</th><th scope="col" class="num">Giá trị</th><th scope="col">Nội dung</th><th scope="col">Thực hiện</th></tr></thead><tbody>'+rowsEv.join('')+'</tbody></table></div>':'<p class="fin-na">Chưa ghi nhận cổ tức hay phát hành trong giai đoạn này.</p>')+'</section></div>'+
    '<p class="fin-src-1">Nguồn: VNDirect (khối ngoại, sự kiện quyền), lấy '+esc((X.meta||{}).at||'')+' · CHƯA KIỂM CHỨNG với công bố gốc · không phải khuyến nghị đầu tư.</p>';}

/* ---------- Nghiên cứu lặp (bản 4.12, 10/11/2026): xếp hạng quy tắc sau TRAIN → VALID → TEST + điểm vào theo quy tắc hạng A/B ----------
   Dữ liệu D.research (mdscan/research.py). Chỉ là sàng lọc thống kê theo quy tắc cố định; không phải khuyến nghị đầu tư. */
const RS={mk:'all',g:'AB',init:0,rid:null,tf:'all',pg:0,tr:null,so:'new',gen:0,trErr:''};
const RSK2={vn:'VN',us:'Mỹ',crypto:'Coin',fx:'FX',crypto4h:'Coin H4',crypto1h:'Coin H1',fx4h:'FX H4',fx1h:'FX H1',fx15:'FX M15',fx5:'FX M5'};
const RSN={LAB_PB20:'Lùi về EMA20 trong xu hướng tăng',LAB_HI52:'Lập đỉnh 52 tuần kèm khối lượng',LAB_DON55:'Vượt đỉnh 55 phiên (Donchian)',LAB_NR7:'Nến hẹp NR7 trong xu hướng tăng',LAB_GAP:'Nhảy giá kèm khối lượng',LAB_RSI2:'RSI(2) quá bán trên SMA200',LAB_DIP3:'Ba phiên giảm liên tiếp trong xu hướng tăng',LAB_RSI2Q:'RSI(2) quá bán trên EMA200 & SMA200 · stop MA200 (quy tắc của bạn)',LAB_DIP3Q:'Ba phiên giảm trên EMA200 & SMA200 · stop MA200 (quy tắc của bạn)',
  MY_MMR:'★ MA20 + MACD + RSI (Buy)',MY_MMR_SELL:'★ MA20 + MACD + RSI (Sell)',MY_T0:'★ Chạm EMA33 trong cờ, vào ngay',MY_T0_SELL:'★ Chạm EMA33 trong cờ, vào ngay (Sell)',MY_TA:'★ Chạm EMA33 trong cờ, chờ kích hoạt',MY_TA_SELL:'★ Chạm EMA33 trong cờ, chờ kích hoạt (Sell)',MY_P2:'★ P2 tiến sát EMA200 từ dưới',MY_B:'★ B cắt lên EMA200',MY_P3:'★ P3 retest EMA200 (stop hẹp)',MY_P3W:'★ P3 retest EMA200 (stop rộng)',MY_FLG:'★ Cờ nén Buy breakout',MY_FLG_SELL:'★ Cờ nén Sell breakout',
  MM_VCP:'Minervini VCP',MM_PP:'Minervini Power Play',QM_BO:'Qullamaggie Breakout',QM_EP:'Qullamaggie Episodic Pivot',
  NH_BB:'Nhật Hoài · Block break sát EMA21',NH_DD:'Nhật Hoài · Double doji ở EMA21',NH_SB:'Nhật Hoài · Second break (W/M về EMA21)',NH_RB:'Nhật Hoài · Range break có cú nén',
  KV_RET:'Key Volume · quay về key có phản ứng',KV_FLIP:'Key Volume · key bị phá, hồi lại rồi đi tiếp',
  NH2_DD:'Nhật Hoài v2 · Double doji sau sóng hồi hài hòa',NH2_FB:'Nhật Hoài v2 · First break (nhịp hồi đầu về EMA21)',NH2_SB:'Nhật Hoài v2 · Second break sau sóng hồi hài hòa',
  NH2_BB:'Nhật Hoài v2 · Block break trên EMA21, nén chặt',NH2_RB:'Nhật Hoài v2 · Range break nén chặt',NH2_ARB:'Nhật Hoài v2 · Phá mồi rồi phá thật (ARB)',
  KV2_KEY:'Key Volume v2 · key ở swing quan trọng, theo khung lớn',KV3_OB:'Key Volume v3 · quét thanh khoản → phá cấu trúc (KL lớn) → hồi về order block'};
const RSM={T2R:'chốt 2R',T3R:'chốt 3R',SMA10:'thoát khi đóng dưới SMA10',H10:'giữ 10 phiên',E21:'thoát khi đóng ngược EMA21',H3E:'hòa vốn ở 1R, chốt 1/2 ở 3R, còn lại theo EMA21'},RSK={vn:'Việt Nam',us:'Mỹ',crypto:'Coin',fx:'FX, vàng',crypto4h:'Coin H4',crypto1h:'Coin H1',fx4h:'FX, vàng H4',fx1h:'FX, vàng H1',fx15:'FX, vàng M15',fx5:'FX, vàng M5'};
const RSV2={B:'stop gốc của setup',L10:'stop dưới đáy nến 0,10 ATR',L25:'stop dưới đáy nến 0,25 ATR',L50:'stop dưới đáy nến 0,50 ATR'},rsMg=m=>{const [b,v]=String(m).split('@');return (RSM[b]||b)+(v&&RSV2[v]?' · '+RSV2[v]:'');};
const rsx=v=>v==null?'–':(v>0?'+':v<0?'−':'')+nf(Math.abs(v),2)+'R';
function rsCell(s){return !s||!s.n?'<td class="num rs-na">–</td>':'<td class="num" title="'+nf(s.n,0)+' lệnh · thắng '+nf(s.win,0)+'% · R/lệnh '+rsx(s.R)+'"><b class="'+sgn(s.x)+'">'+rsx(s.x)+'</b><small>'+nf(s.n,0)+' · '+nf(s.win,0)+'%</small></td>';}
function rsCi(s){if(!s||s.lo==null)return '<td class="rs-ci"></td>';const W=110,sc=x=>Math.max(2,Math.min(W-2,W/2+x*W/1.6));
  return '<td class="rs-ci" title="Dải tin cậy 95%: '+rsx(s.lo)+' … '+rsx(s.hi)+'"><svg viewBox="0 0 '+W+' 18" role="img" aria-label="Dải tin cậy 95% từ '+rsx(s.lo)+' tới '+rsx(s.hi)+'"><line x1="'+W/2+'" x2="'+W/2+'" y1="1" y2="17" class="rs-z"/><line x1="'+sc(s.lo)+'" x2="'+sc(s.hi)+'" y1="9" y2="9" class="rs-w '+(s.lo>0?'up':s.hi<0?'down':'')+'"/><circle cx="'+sc(s.x)+'" cy="9" r="3.5" class="rs-d '+(s.lo>0?'up':s.hi<0?'down':'')+'"/></svg></td>';}
function rsDraw(){const box=$f('rs-box'),R=D.research;if(!box||!R||!R.rules||!R.rules.length)return;box.hidden=false;
  const mks=[...new Set(R.rules.map(r=>r.market))],ord={A:0,B:1,'?':2,C:3};
  let rules=R.rules.filter(r=>(RS.mk==='all'||r.market===RS.mk)&&(RS.g==='all'||r.grade==='A'||r.grade==='B')).sort((a,b)=>ord[a.grade]-ord[b.grade]||((b.final.test.x||-9)-(a.final.test.x||-9)));
  const nA=R.rules.filter(r=>r.grade==='A').length,nB=R.rules.filter(r=>r.grade==='B').length,U2=R.meta.universe||{};
  const seg=(id,opts,cur)=>'<div class="seg" role="group">'+opts.map(([k,t])=>'<button type="button" data-'+id+'="'+k+'" aria-pressed="'+(cur===k)+'">'+t+'</button>').join('')+'</div>';
  let h='<header class="rs-hd"><div><span class="eb">Nghiên cứu lặp · mục tiêu R:R 2:1 hoặc 3:1 · tìm trên 2014–2021 → xác nhận 2022–2023 → chấm 2024 đến nay</span><h2>'+nA+' quy tắc <em>đứng vững ngoài mẫu</em>, '+nB+' còn yếu, '+(R.rules.length-nA-nB)+' bị loại</h2>'+
    '<p class="tx-lead"><b>'+R.rules.length+' quy tắc</b> vào lệnh (★ setup của bạn, 4 mẫu hình đang quét, 7 kiểu kinh điển) so với <b>lệnh ngẫu nhiên</b> cùng tháng, cùng độ rộng stop, đã trừ phí.</p>'+
    '<dl class="tx-def"><dt>2014 – 2021</dt><dd>tìm bộ lọc ('+nf(R.meta.tried,0)+' bộ lọc đã thử)</dd><dt>2022 – 2023</dt><dd>xác nhận</dd><dt>2024 → nay</dt><dd><b>chỉ dùng để chấm</b> — không tinh chỉnh trên giai đoạn này</dd></dl>'+
    '<div class="tx-chips"><span><b>'+nf(R.meta.signals,0)+'</b> tín hiệu</span><span><b>'+nf(R.meta.random,0)+'</b> lệnh ngẫu nhiên</span>'+Object.keys(U2).map(k=>'<span><b>'+esc(RSK[k]||k)+'</b> '+nf(U2[k].n,0)+' mã</span>').join('')+'</div></div>'+
    '<div class="rs-f">'+((glIx()||$f('rs-gal'))?'<button type="button" class="gl-jump" id="gl-jump">Kho ảnh entry ↓</button>':'')+seg('rsm',[['all','Tất cả']].concat(mks.map(k=>[k,RSK[k]])),RS.mk)+seg('rsg',[['AB','Hạng A, B'],['all','Mọi hạng']],RS.g)+'</div></header>';
  h+='<div class="fin-tw"><table class="rs-tbl rs-rules"><thead><tr><th scope="col">Hạng</th><th scope="col">TT</th><th scope="col" class="rs-nmh">Quy tắc vào lệnh · cách chốt</th><th scope="col">Bộ lọc đã chốt</th><th scope="col" class="num rs-p" title="R hơn ngẫu nhiên mỗi lệnh · số lệnh · % thắng">≤2021</th><th scope="col" class="num rs-p">2022–23</th><th scope="col" class="num">2024→nay</th><th scope="col" class="rs-ci">Dải 95%</th><th scope="col"></th></tr></thead><tbody>'+
    (rules.length?rules.map(r=>'<tr data-rid="'+esc(r.rid||'')+'" tabindex="0" class="rs-r'+(RS.rid===r.rid?' on':'')+'" title="Bấm để xem danh sách lệnh lịch sử của quy tắc này"><td><i class="rs-g g-'+(r.grade==='?'?'q':r.grade)+'">'+r.grade+'</i></td><td class="rs-mk">'+(RSK2[r.market]||r.market)+'</td><th scope="row" title="'+esc((RSN[r.pattern]||r.pattern)+' · '+RSK[r.market]+' · '+rsMg(r.mgmt))+'">'+esc(String(RSN[r.pattern]||r.pattern).replace(/\s*\(quy tắc của bạn\)/,''))+'<small>'+(/\(quy tắc của bạn\)/.test(RSN[r.pattern]||'')?'quy tắc của bạn · ':'')+rsMg(r.mgmt)+'</small><small class="rs-mks">'+(RSK2[r.market]||r.market)+'</small></th><td class="rs-fl" title="'+esc(r.filter)+'">'+esc(String(r.filter||'').replace(/\s*\([^)]*\)/g,''))+'</td>'+rsCell(r.final.train).replace('<td class="num','<td class="rs-p num')+rsCell(r.final.valid).replace('<td class="num','<td class="rs-p num')+rsCell(r.final.test)+rsCi(r.final.test)+'<td class="rs-go">'+(r.rid?'›':'')+'</td></tr>').join(''):'<tr><td colspan="9" class="fin-na">Không có quy tắc nào ở hạng này.</td></tr>')+'</tbody></table></div><div id="rs-tr"></div>'+
    '<dl class="tx-def rs-leg2"><dt><i class="rs-g g-A">A</i></dt><dd>hơn ngẫu nhiên <b>ở cả 3 giai đoạn</b>, dải tin cậy 2024 → nay nằm trên 0</dd><dt><i class="rs-g g-B">B</i></dt><dd>dương nhưng <b>chưa tách khỏi ngẫu nhiên</b></dd><dt><i class="rs-g g-C">C</i></dt><dd>không hơn ngẫu nhiên</dd><dt>Số chính</dt><dd><b>R vượt ngẫu nhiên</b> mỗi lệnh (R = rủi ro từ điểm vào tới stop)</dd></dl>';
  /* điểm vào */
  const E=(R.entries||[]).filter(e=>RS.mk==='all'||e.market===RS.mk).sort((a,b)=>(a.grade<b.grade?-1:a.grade>b.grade?1:0)||a.bars_ago-b.bars_ago||a.risk_pct-b.risk_pct);
  const pxf=(v,m)=>v==null?'–':m==='vn'?nf(v*1000,0):nf(v,v<1?4:2);
  h+='<div class="rs-eh"><h3>Điểm vào theo quy tắc hạng A, B <small>'+E.length+' tín hiệu ở 3 nến đã đóng gần nhất</small></h3></div>'+
    '<div class="fin-tw"><table class="rs-tbl rs-ent"><thead><tr><th scope="col">Hạng</th><th scope="col">Mã</th><th scope="col">Quy tắc</th><th scope="col">Nến tín hiệu</th><th scope="col" class="num">Giá tham chiếu vào</th><th scope="col" class="num">Stop</th><th scope="col" class="num">Rủi ro</th><th scope="col" class="num">Mục tiêu / cách thoát</th></tr></thead><tbody>'+
    (E.length?E.slice(0,RS.more?400:25).map(e=>'<tr data-rs="'+esc(e.symbol)+'" tabindex="0"><td><i class="rs-g g-'+e.grade+'">'+e.grade+'</i></td><th scope="row">'+esc(e.symbol)+'<small>'+RSK[e.market]+'</small></th><td>'+esc(RSN[e.pattern]||e.pattern)+'</td><td class="num">'+dmy2(e.date)+(e.bars_ago?' <small>('+e.bars_ago+' nến trước)</small>':'')+'</td>'+
      '<td class="num">'+pxf(e.ref,e.market)+'<small>'+(e.state==='setup'?'lệnh dừng-mua':'mở cửa phiên sau')+'</small></td><td class="num down">'+pxf(e.stop,e.market)+'</td><td class="num">'+nf(e.risk_pct,1)+'%</td><td class="num">'+(e.target!=null?pxf(e.target,e.market)+'<small>'+rsMg(e.mgmt)+'</small>':'<small>'+rsMg(e.mgmt)+'</small>')+'</td></tr>').join(''):'<tr><td colspan="8" class="fin-na">Không có tín hiệu nào thỏa quy tắc hạng A, B ở các nến gần nhất.</td></tr>')+'</tbody></table></div>'+
    (E.length>25&&!RS.more?'<button type="button" class="fin-more" id="rs-more">Xem cả '+E.length+' tín hiệu</button>':'')+
    '<details class="tx-more"><summary>Dữ liệu · chạy '+esc(R.meta.at)+'</summary><div class="tx-chips">'+Object.keys(U2).map(k=>{const y=String(U2[k].last||'').slice(-4);return '<span'+(y&&+y<new Date().getFullYear()?' class="old"':'')+'><b>'+esc(RSK[k]||k)+'</b> tới '+esc(U2[k].last)+'</span>';}).join('')+'</div></details>'+
    '<div class="tx-warn"><b>Giới hạn cần nhớ</b><ul class="tx-k"><li><b>"Hơn ngẫu nhiên" chưa có nghĩa là có lãi</b> sau phí.</li><li>Giá tham chiếu = <b>giá đóng nến tín hiệu</b>; lệnh thật khớp ở mở cửa phiên sau.</li><li><b>Chỉ gồm mã đang niêm yết</b> (thiên lệch sống sót — xem thẻ ở mục Đặt stop).</li><li>CK VN: <b>chưa tính T+2,5 và biên độ</b> — lệnh giữ ngắn ngày có thể không làm được như mô phỏng.</li><li>Phí Mỹ 0,10% là giả định · <b>CHƯA KIỂM CHỨNG</b> điều chỉnh giá cổ tức/chia tách của nguồn.</li></ul></div><p class="hmv-note">Kết quả backtest mô phỏng trên dữ liệu quá khứ; chưa kiểm chứng bằng giao dịch thật; không phải khuyến nghị đầu tư.</p>';
  box.innerHTML=h;
  box.querySelectorAll('[data-rsm]').forEach(b=>b.onclick=()=>{RS.mk=b.dataset.rsm;RS.more=0;rsDraw();});box.querySelectorAll('[data-rsg]').forEach(b=>b.onclick=()=>{RS.g=b.dataset.rsg;rsDraw();});
  const mo=$f('rs-more');if(mo)mo.onclick=()=>{RS.more=1;rsDraw();};
  const gj=$f('gl-jump');if(gj)gj.onclick=()=>{const g=$f('gal-box');if(g)g.scrollIntoView({block:'start',behavior:'smooth'});};
  const EL=E.slice(0,RS.more?400:25).map(e=>({sym:rsSym(e.symbol),sig:e.date,ent:null,ex:null,entry:e.ref,stop:e.stop,R:null,day:e.date,lab:(RSN[e.pattern]||e.pattern)+' · hạng '+e.grade+' · tín hiệu '+dmy2(e.date)+' · tham chiếu '+pxf(e.ref,e.market)+' · stop '+pxf(e.stop,e.market)}));
  const open=e=>{if(e.target.closest('button'))return;const r=e.target.closest('tr[data-rs]');if(r){const k=[...r.parentNode.children].indexOf(r);RB.list=EL;rbOpen(k);return;}
    const q=e.target.closest('tr[data-rid]');if(q&&q.dataset.rid){RS.rid=RS.rid===q.dataset.rid?null:q.dataset.rid;RS.pg=0;RS.tf='all';box.querySelectorAll('tr.rs-r').forEach(x=>x.classList.toggle('on',x.dataset.rid===RS.rid));rsTrades(true);}};
  box.onclick=open;box.onkeydown=e=>{if(e.key==='Enter')open(e);};rsTrades(false);}
/* ---------- danh sách lệnh lịch sử của một quy tắc (khối #rs-trades) + soát từng lệnh trên biểu đồ ---------- */
const RSY={'GC=F':'XAUUSD','SI=F':'XAGUSD'},rsSym=x=>U[x]?x:U[x.replace('=X','')]?x.replace('=X',''):(RSY[x]&&U[RSY[x]])?RSY[x]:x;   /* mã Yahoo của FX/vàng -> mã trong trang */
const REX={ema21:'nến đóng ngược phía EMA21',breakeven:'về hòa vốn (đã dời stop)',stop:'chạm stop',stop_gap:'mở cửa qua stop',target:'chạm mục tiêu',target_gap:'mở cửa qua mục tiêu',trail:'đóng dưới SMA10',time:'hết thời gian giữ (hoặc hết dữ liệu)',open:'còn mở tới nến cuối của dữ liệu'};
/* bản 4.55: danh sách lệnh — khối #rs-trades của trang (cloud) hoặc file trong kho artifact của lượt máy nhà (home.js) */
async function rsTrLoad(){if(RS.tr)return RS.tr;const g=RS.gen,R=D.research;let v;
  try{if(R&&R.home)v=R.trades_url?await window.HMX.load(R.trades_url):{};else{const el=$f('rs-trades');v=el?await gunzipB64(el.textContent):{};}}
  catch(e){if(R&&R.home){RS.trErr='Không tải được danh sách lệnh của lượt máy nhà ('+(e&&e.message||'lỗi')+'). Bấm lại quy tắc để thử lại.';return null;}v={};}
  RS.trErr='';if(g===RS.gen&&R===D.research)RS.tr=v;return v;}
async function rsTrades(scroll){const box=$f('rs-tr'),R=D.research;if(!box)return;if(!RS.rid){box.innerHTML='<p class="rs-hint">Bấm vào một quy tắc ở bảng trên để xem danh sách lệnh lịch sử của nó; bấm một lệnh để mở biểu đồ đúng ngày vào, có đánh dấu điểm vào, stop và điểm thoát.</p>';return;}
  if(!RS.tr){box.innerHTML='<p class="fin-na">Đang tải danh sách lệnh…</p>';await rsTrLoad();if(R!==D.research)return;
    if(!RS.tr){box.innerHTML='<p class="fin-na">'+esc(RS.trErr||'Không tải được danh sách lệnh.')+'</p>';return;}}
  const r=R.rules.find(x=>x.rid===RS.rid),all=(RS.tr[RS.rid]||[]).slice().reverse();if(!r){box.innerHTML='';return;}
  if(!all.length){box.innerHTML='<p class="fin-na">Bản dựng này chưa có danh sách lệnh của quy tắc này.</p>';return;}
  const m=r.market,pf=v=>m==='vn'?nf(v*1000,0):nf(v,v<1?5:v<20?3:2),d2=t=>dmy2(new Date(t*1000).toISOString().slice(0,10));
  let list=all.filter(t=>RS.tf==='all'||(RS.tf==='win'?t[5]>0:RS.tf==='loss'?t[5]<=0:RS.tf==='test'?t[9]>='2024':true));const cnt={};list.forEach(t=>cnt[t[0]]=(cnt[t[0]]||0)+1);
  /* sắp xếp: mới→cũ (mặc định), cũ→mới, theo mã (cùng mã thì theo thời gian), theo kết quả R */
  if(RS.so==='old')list=list.slice().reverse();else if(RS.so==='sym')list=list.slice().sort((a,b)=>rsSym(a[0]).localeCompare(rsSym(b[0]))||a[2]-b[2]);else if(RS.so==='r')list=list.slice().sort((a,b)=>b[5]-a[5]);
  const PG=40,np=Math.max(1,Math.ceil(list.length/PG));RS.pg=Math.min(RS.pg,np-1);
  const wins=all.filter(t=>t[5]>0).length,avg=all.reduce((a,t)=>a+t[5],0)/all.length,name=(RSN[r.pattern]||r.pattern);
  RS.cur=list.map(t=>({sym:rsSym(t[0]),sig:t[1],ent:t[2],ex:t[8],entry:t[3],stop:t[4],R:t[5],day:t[9],lab:name+' · vào '+dmy2(t[9])+' giá '+pf(t[3])+' · stop '+pf(t[4])+' · '+(t[5]>0?'+':t[5]<0?'−':'')+nf(Math.abs(t[5]),2)+'R sau '+t[6]+' nến ('+(REX[t[7]]||t[7])+')'}));
  box.innerHTML='<div class="rs-th"><div><h3>Lệnh lịch sử · '+esc(name)+' <small>'+RSK[m]+' · '+rsMg(r.mgmt)+' · '+esc(r.filter)+'</small></h3><p>'+nf(all.length,0)+' lệnh gần nhất'+(r.n_all>all.length?' trong '+nf(r.n_all,0)+' lệnh thỏa quy tắc':'')+' · thắng '+nf(100*wins/all.length,0)+'% · R trung bình '+rsx(avg)+' (chưa trừ ngẫu nhiên). Bấm một dòng để soát trên biểu đồ; trong biểu đồ dùng PgDn/PgUp để sang lệnh sau/trước, Esc để quay lại đây.</p></div>'+
    '<div class="rs-ctl"><div class="seg" role="group" aria-label="Lọc">'+[['all','Tất cả '+all.length],['test','Từ 2024'],['win','Thắng'],['loss','Thua']].map(([k,t])=>'<button type="button" data-rtf="'+k+'" aria-pressed="'+(RS.tf===k)+'">'+t+'</button>').join('')+'</div>'+
    '<div class="seg" role="group" aria-label="Sắp xếp">'+[['new','Mới → cũ'],['old','Cũ → mới'],['sym','Theo mã'],['r','Theo kết quả']].map(([k,t])=>'<button type="button" data-rso="'+k+'" aria-pressed="'+(RS.so===k)+'">'+t+'</button>').join('')+'</div></div></div>'+
    (r.note?'<p class="rs-note"><b>Nhận xét tự động:</b> '+esc(r.note)+'</p>':'')+
    ((r.stops||[]).length>1?'<details class="rs-stops"><summary>So sánh vị trí stop cho kiểu vào lệnh này ('+r.stops.length+' biến thể)</summary><div class="fin-tw"><table class="rs-tbl"><thead><tr><th scope="col">Vị trí stop</th><th scope="col" class="num">Rộng (ATR)</th><th scope="col" class="num">2014–2021</th><th scope="col" class="num">2022–2023</th><th scope="col" class="num">2024 → nay</th><th scope="col" class="num">Bị chạm stop</th></tr></thead><tbody>'+
      r.stops.map(x=>'<tr'+(x.picked?' class="on"':'')+'><th scope="row">'+(RSV2[x.sv]||x.sv)+(x.picked?' <small>đang dùng (chọn trên dữ liệu cũ)</small>':'')+'</th><td class="num">'+nf(x.stop_atr,2)+'</td>'+rsCell(x.train)+rsCell(x.valid)+rsCell(x.test)+'<td class="num">'+nf(x.stopped,0)+'%</td></tr>').join('')+'</tbody></table></div></details>':'')+
    '<div class="fin-tw"><table class="rs-tbl rs-trd"><thead><tr><th scope="col">#</th><th scope="col">Mã</th><th scope="col">Nến tín hiệu</th><th scope="col">Ngày vào</th><th scope="col" class="num">Giá vào</th><th scope="col" class="num">Stop</th><th scope="col" class="num">Rủi ro</th><th scope="col" class="num">Kết quả</th><th scope="col" class="num">Giữ</th><th scope="col">Thoát</th></tr></thead><tbody>'+
    list.slice(RS.pg*PG,RS.pg*PG+PG).map((t,k)=>{const i=RS.pg*PG+k,ok=!!U[rsSym(t[0])],first=RS.so==='sym'&&(i===0||list[i-1][0]!==t[0]);return '<tr data-rt="'+i+'" tabindex="0" class="'+(ok?'':'off')+(first?' grp':'')+'"'+(ok?'':' title="Mã này không có trong danh sách biểu đồ của trang"')+'><td class="num">'+(i+1)+'</td><th scope="row">'+esc(rsSym(t[0]))+(first?' <small class="rs-cnt">'+cnt[t[0]]+' lệnh</small>':'')+'</th><td class="num">'+d2(t[1])+'</td><td class="num">'+dmy2(t[9])+'</td><td class="num">'+pf(t[3])+'</td><td class="num down">'+pf(t[4])+'</td><td class="num">'+nf(100*(t[3]-t[4])/t[3],1)+'%</td><td class="num"><b class="'+sgn(t[5])+'">'+(t[5]>0?'+':t[5]<0?'−':'')+nf(Math.abs(t[5]),2)+'R</b></td><td class="num">'+t[6]+' nến</td><td>'+(REX[t[7]]||esc(t[7]))+'</td></tr>';}).join('')+'</tbody></table></div>'+
    (np>1?'<div class="rs-pg"><button type="button" data-rpg="-1"'+(RS.pg?'':' disabled')+'>‹ Trang trước</button><span class="num">'+(RS.pg+1)+' / '+np+'</span><button type="button" data-rpg="1"'+(RS.pg<np-1?'':' disabled')+'>Trang sau ›</button></div>':'');
  box.querySelectorAll('[data-rtf]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();RS.tf=b.dataset.rtf;RS.pg=0;rsTrades(false);});
  box.querySelectorAll('[data-rso]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();RS.so=b.dataset.rso;RS.pg=0;rsTrades(false);});
  box.querySelectorAll('[data-rpg]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();RS.pg+=+b.dataset.rpg;rsTrades(false);box.scrollIntoView({block:'start'});});
  const go1=ev=>{const tr=ev.target.closest('tr[data-rt]');if(!tr||tr.classList.contains('off'))return;ev.stopPropagation();RB.list=RS.cur;rbOpen(+tr.dataset.rt);};
  box.querySelector('tbody').onclick=go1;box.querySelector('tbody').onkeydown=ev=>{if(ev.key==='Enter')go1(ev);};
  if(scroll)box.scrollIntoView({block:'nearest',behavior:'smooth'});}
/* thanh soát lệnh trên trang biểu đồ: quay lại (Esc), lệnh trước/sau (PgUp/PgDn) */
const RB={list:[],i:-1,back:null};
function rbBar(){let b=document.getElementById('rb-bar');if(!b){b=document.createElement('div');b.id='rb-bar';b.className='rb-bar';b.hidden=true;document.body.appendChild(b);
    b.addEventListener('click',e=>{const k=e.target.closest('[data-rb]');if(!k)return;if(k.dataset.rb==='back')rbBack();else rbStep(+k.dataset.rb);});}
  /* bản 4.44 (26/11/2026, chủ dự án: "dòng Quay lại che khung thời gian ở dưới"): đặt thanh thành khung nhỏ ở đầu khung biểu đồ, không nổi đè lên nội dung */
  {const host=document.getElementById('tv');if(host&&b.parentElement!==host)host.insertBefore(b,host.firstChild);b.classList.toggle('rb-in',!!host);}
  const t=RB.list[RB.i],on=!!(t&&RB.back&&/^#\/thi-truong/.test(location.hash));b.hidden=!on;rbList(on);if(!on)return;
  b.innerHTML='<button type="button" data-rb="back" class="rb-back">← Quay lại <kbd>Esc</kbd></button><button type="button" data-rb="-1"'+(RB.i>0?'':' disabled')+' title="Lệnh trước (↑ hoặc PgUp)">‹</button><span class="num rb-n">'+(RB.i+1)+' / '+RB.list.length+'</span><button type="button" data-rb="1"'+(RB.i<RB.list.length-1?'':' disabled')+' title="Lệnh sau (↓ hoặc PgDn)">›</button><span class="rb-t"><b>'+esc(t.sym)+'</b> '+esc(t.lab)+'</span><button type="button" data-rb="back" class="rb-x" aria-label="Đóng, quay lại màn hình trước" title="Đóng, quay lại (Esc)">✕</button>';}
/* bản 4.45 (26/11/2026, chủ dự án: "thêm list lệnh backtest bên phải để chọn, bấm lên xuống mở chart cho nhanh, không phải Esc"):
   khi đang soát lệnh, cột phải có thẻ "Lệnh BT" liệt kê cả danh sách; bấm một dòng hoặc ↑/↓ (PgUp/PgDn) để đổi lệnh. */
const RBL={list:null,was:false};
const rbD=t=>{const s=t.day||glDay(t.ent);return s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';};
function rblShow(){const tabs=document.getElementById('tv-stabs'),side=document.getElementById('tv-side');if(!tabs||!side)return;
  tabs.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.t==='bt')));
  side.querySelectorAll('.tv-sp').forEach(p=>p.hidden=p.dataset.p!=='bt');rblMark(true);}
function rblMark(center){const pn=document.querySelector('#tv-side .tv-sp[data-p="bt"]');if(!pn)return;
  pn.querySelectorAll('.rbl-r.on').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-selected','false');});
  const r=pn.querySelector('.rbl-r[data-i="'+RB.i+'"]');if(!r)return;r.classList.add('on');r.setAttribute('aria-selected','true');
  if(pn.hidden)return;const bt=pn.getBoundingClientRect(),rt=r.getBoundingClientRect(),hd=(pn.querySelector('.rbl-h')||{}).offsetHeight||0;
  if(center||rt.top<bt.top+hd+4||rt.bottom>bt.bottom-4)pn.scrollTop+=rt.top-bt.top-(pn.clientHeight+hd)/2+rt.height/2;}
function rbList(on){const tabs=document.getElementById('tv-stabs'),side=document.getElementById('tv-side');if(!tabs||!side)return;
  let tb=tabs.querySelector('[data-t="bt"]'),pn=side.querySelector('.tv-sp[data-p="bt"]');
  if(!tb){tb=document.createElement('button');tb.type='button';tb.setAttribute('role','tab');tb.dataset.t='bt';tb.setAttribute('aria-selected','false');tb.innerHTML='Lệnh BT<b id="tv-btn"></b>';tb.title='Danh sách lệnh backtest đang xem';tabs.prepend(tb);
    tb.addEventListener('click',e=>{e.stopPropagation();rblShow();});
    pn=document.createElement('div');pn.className='tv-sp';pn.dataset.p='bt';pn.setAttribute('role','tabpanel');pn.setAttribute('aria-label','Danh sách lệnh backtest');pn.hidden=true;
    pn.innerHTML='<div class="rbl-h"></div><div class="rbl" role="listbox" aria-label="Lệnh backtest"></div>';tabs.after(pn);
    pn.querySelector('.rbl').addEventListener('click',e=>{const r=e.target.closest('.rbl-r');if(r&&!r.disabled)rbOpen(+r.dataset.i);});}
  tb.hidden=!on;
  if(!on){RBL.was=false;RBL.list=null;if(tb.getAttribute('aria-selected')==='true'||![...side.querySelectorAll('.tv-sp')].some(p=>!p.hidden)){const w=tabs.querySelector('[data-t="wl"]');if(w)w.click();}return;}
  if(RBL.list!==RB.list){RBL.list=RB.list;const L=RB.list,sum=L.reduce((a,t)=>a+(+t.R||0),0),win=L.filter(t=>t.R>0).length;
    pn.querySelector('.rbl-h').innerHTML='<b title="'+esc((L[0]&&L[0].lab||'').split(' · ')[0])+'">'+esc((L[0]&&L[0].lab||'Lệnh backtest').split(' · ')[0])+'</b><span class="num">'+nf(L.length,0)+' lệnh · thắng '+nf(win,0)+' · tổng '+(sum>0?'+':sum<0?'−':'')+nf(Math.abs(sum),1)+'R</span><span>Bấm dòng hoặc ↑/↓ để đổi lệnh</span>';
    pn.querySelector('.rbl').innerHTML=L.map((t,i)=>{const R=+t.R,ok=!!U[t.sym];return '<button type="button" class="rbl-r" role="option" aria-selected="false" data-i="'+i+'"'+(ok?'':' disabled title="Trang chưa có nến của mã này"')+'><span class="n num">'+(i+1)+'</span><b>'+esc(t.sym)+'</b><span class="d num">'+rbD(t)+'</span><span class="R num '+(R>0?'up':R<0?'down':'')+'">'+(isFinite(R)?(R>0?'+':R<0?'−':'')+nf(Math.abs(R),2)+'R':'')+'</span></button>';}).join('');
    const n=document.getElementById('tv-btn');if(n)n.textContent=L.length;}
  if(!RBL.was){RBL.was=true;rblShow();}else rblMark(false);}
/* ↑/↓ đổi lệnh khi thẻ "Lệnh BT" đang mở (thẻ khác: ↑/↓ vẫn đổi mã như cũ) */
addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;const b=document.getElementById('rb-bar');if(!b||b.hidden||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const tg=(e.target&&e.target.tagName)||'';if(/^(INPUT|TEXTAREA|SELECT)$/.test(tg)||(e.target&&e.target.isContentEditable))return;
  if(document.querySelector('#xr:not([hidden]),.pal:not([hidden]),[role="dialog"]:not([hidden])'))return;
  const tb=document.querySelector('#tv-stabs [data-t="bt"]');if(!tb||tb.getAttribute('aria-selected')!=='true')return;
  e.preventDefault();e.stopPropagation();rbStep(e.key==='ArrowDown'?1:-1);},true);
function rbOpen(i){const t=RB.list[i];if(!t)return false;if(!U[t.sym]){return false;}if(!RB.back||!/^#\/thi-truong/.test(location.hash))RB.back={hash:location.hash,y:scrollY};
  RB.i=i;window.__rsMark=t;MK.focus=t.day;go('#/thi-truong/'+encodeURIComponent(t.sym)+'/1d');setTimeout(rbBar,30);return true;}
function rbStep(d){let i=RB.i+d;while(RB.list[i]&&!U[RB.list[i].sym])i+=d;if(RB.list[i])rbOpen(i);}
function rbBack(){const b=RB.back;if(!b)return;RB.back=null;window.__rsMark=null;window.__restoreY=b.y;rbBar();go(b.hash);}
addEventListener('hashchange',()=>{if(!/^#\/thi-truong/.test(location.hash)){if(RB.back&&window.__restoreY==null){const b=RB.back;RB.back=null;window.__rsMark=null;
    if(location.hash===b.hash)requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo(0,b.y)));}}setTimeout(rbBar,30);});
/* điện thoại: vuốt từ trái sang phải để quay lại (bắt đầu ngoài vùng biểu đồ, hoặc từ mép trái) */
{let sx=0,sy=0,ok=false;addEventListener('touchstart',e=>{const b=document.getElementById('rb-bar');ok=false;if(!b||b.hidden||e.touches.length!==1)return;const t=e.touches[0];sx=t.clientX;sy=t.clientY;
    ok=sx<32||!e.target.closest('#ch-box,.ch-box,.ch-main,.ch-sub,canvas,.mk-rows,#mk-rows');},{passive:true});
  addEventListener('touchend',e=>{if(!ok)return;ok=false;const t=e.changedTouches[0];if(t.clientX-sx>90&&Math.abs(t.clientY-sy)<60)rbBack();},{passive:true});}
addEventListener('keydown',e=>{const b=document.getElementById('rb-bar');if(!b||b.hidden||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;const tg=(e.target&&e.target.tagName)||'';if(/^(INPUT|TEXTAREA|SELECT)$/.test(tg))return;
  if(document.querySelector('#xr:not([hidden]),.pal:not([hidden])'))return;
  if(e.key==='Escape'){e.preventDefault();rbBack();}else if(e.key==='PageDown'){e.preventDefault();rbStep(1);}else if(e.key==='PageUp'){e.preventDefault();rbStep(-1);}});
window.RSV={init:()=>{rsDraw();galDraw();},
  /* bản 4.55: đổi nguồn kết quả (Cloud ↔ máy nhà, home.js) — bỏ mọi thứ đã tải của nguồn cũ */
  reset(){RS.gen++;GL.gen++;RS.tr=null;RS.trErr='';RS.rid=null;RS.pg=0;RS.tf='all';RS.more=0;GL.d={};GL.p={};GL.leg=0;GL.list=[];GL.i=-1;
    GL.sel='my';GL.mk='all';GL.tf='all';GL.per='all';GL.kf='all';GL.n=36;const lb=document.getElementById('gl-lb');if(lb&&!lb.hidden)glClose();},
  /* cho ô Tìm nhanh (app_v3.js, 19/11/2026): tên quy tắc và mở một quy tắc ở bảng Nghiên cứu lặp kèm danh sách lệnh */
  name:p=>RSN[p]||p,open:rid=>{RS.mk='all';RS.g='all';RS.rid=rid;RS.pg=0;RS.tf='all';rsDraw();rsTrades(true);
    const r=[...document.querySelectorAll('#rs-box tr[data-rid]')].find(x=>x.dataset.rid===rid);if(r)r.scrollIntoView({block:'center'});}};
/* (bản 4.54: window.GLV chỉ còn định nghĩa ở cuối tệp — trước đây có 2 bản, bản sau ghi đè bản có chuyển trang) */

/* ---------- Kho ảnh entry lệnh backtest (bản 4.22, 12/11/2026) ----------
   Khối #rs-gal (mdscan/research.py gallery_rows): 60 lệnh gần nhất của mỗi setup ★ và quy tắc hạng A, B, kèm cửa sổ nến quanh lệnh.
   Ảnh vẽ bằng SVG ngay trong trang (không cần tải nến), nên mở được cả lệnh cũ và trên điện thoại. */
const GL={d:{},p:{},sel:'my',mk:'all',tf:'all',per:'all',so:'new',kf:'all',kv:'k',n:36,list:[],i:-1,gen:0};
/* bản 4.34 (20/11/2026): kết quả cùng lệnh khi nới stop (mdscan.stopk) — phần tử cuối của dòng ảnh {k:[[k, R, lý do thoát, vị trí nến thoát], ...]} */
const glKx=x=>{const z=x[x.length-1];return z&&!Array.isArray(z)&&typeof z==='object'&&Array.isArray(z.k)?z.k:[];};
/* bản 4.35: ngoài mức nới ×k (số) còn kiểu stop 'atr2' / 'atr3' / 'swing'; phần tử thứ 5 = giá stop thực dùng */
const GLKV={atr2:'2×ATR',atr3:'3×ATR',swing:'Swing'};
const glKn=k=>typeof k==='number'?'×'+String(k).replace('.',','):(GLKV[k]||String(k));
const glKg=k=>typeof k==='number'?'k':String(k).startsWith('atr')?'atr':'swing';
const glKs=x=>glKx(x).filter(z=>GL.kv==='all'||glKg(z[0])===GL.kv);
const glSv=(z,entry,stop)=>z[4]!=null?z[4]:entry+z[0]*(stop-entry);
const glStopped=x=>x[10]==='stop'||x[10]==='stop_gap';
/* bản 4.30 (20/11/2026): kho ảnh chia file data/gal_<k>.txt (mỗi file vài quy tắc), chỉ tải file chứa quy tắc đang xem.
   D.research.gal = {n: số file, of: {rid: [file, số ảnh]}}. Bản cũ (khối #rs-gal nhúng trong trang) vẫn đọc được. */
const glIx=()=>(D.research&&D.research.gal)||null;
/* bản 4.55: lượt nghiên cứu nhận từ máy nhà (home.js) — D.research.gal.urls[i] = file trong kho của artifact (/_blob/…).
   GL.gen đổi khi đổi nguồn (RSV.reset): phần tải dở của nguồn cũ không trộn vào kho ảnh nguồn mới. */
function glShard(i){const P=GL.p;if(P[i])return P[i];const gen=GL.gen,ix=glIx(),u=ix&&Array.isArray(ix.urls)?ix.urls[i]:undefined;
  const pr=(async()=>{let d;if(u!==undefined){if(!u)throw new Error('Lượt máy nhà thiếu kho ảnh phần '+i);try{d=await window.HMX.load(u);}catch(e){throw new Error('Không đọc được kho ảnh phần '+i+' của lượt máy nhà ('+(e&&e.message||'lỗi')+')');}}
    else{const el=$f('gal-'+i);let b64=el?el.textContent:null;
      if(!b64){const r=await mdFetch('data/gal_'+i+'.txt');if(!r.ok)throw new Error('Không đọc được kho ảnh phần '+i+' (HTTP '+(r.mdDiag||r.status)+')');b64=await r.text();}
      d=await gunzipB64(b64);}
    if(gen===GL.gen)Object.assign(GL.d,d);return d;})();
  P[i]=pr;pr.catch(()=>{if(P[i]===pr)delete P[i];});return pr;}
async function glNeed(rids){const ix=glIx();if(!ix){if(!GL.leg){GL.leg=1;const el=$f('rs-gal');if(el){try{Object.assign(GL.d,await gunzipB64(el.textContent));}catch(e){}}}return;}
  const need=[...new Set(rids.map(r=>ix.of[r]&&ix.of[r][0]).filter(v=>v!=null))];await Promise.all(need.map(glShard));}
const glN=r=>{const ix=glIx();return ix?(ix.of[r.rid]||[0,0])[1]:((GL.d[r.rid]||[]).length);};
function glRules(){const R=D.research,ix=glIx();return (R.rules||[]).filter(r=>ix?!!ix.of[r.rid]:!!(GL.d[r.rid]&&GL.d[r.rid].length));}
const GLG={my:['★ Setup của tôi',r=>r.pattern.startsWith('MY_')],ab:['Quy tắc hạng A, B',r=>r.grade==='A'||r.grade==='B'],
  nh:['Nhật Hoài · Volman EMA21',r=>/^NH2?_/.test(r.pattern)],kv:['Key Volume',r=>/^KV[23]?_/.test(r.pattern)],all:['Mọi quy tắc',r=>true]};
const glSelR=()=>glRules().filter(r=>(GLG[GL.sel]?GLG[GL.sel][1](r):r.rid===GL.sel)&&(GL.mk==='all'||r.market===GL.mk));
const glTestFrom=mk=>{const sp=((D.research.meta||{}).split||{})[mk]||[2022,2024];return Date.UTC(sp[1],0,1)/1000;};
function glItems(){const out=[];
  for(const r of glSelR()){const rows=GL.d[r.rid]||[],tf=glTestFrom(r.market);
    rows.forEach(x=>{if(GL.tf==='win'&&!(x[9]>0))return;if(GL.tf==='loss'&&x[9]>0)return;if(GL.per==='test'&&x[2]<tf)return;if(GL.per==='old'&&x[2]>=tf)return;
      if(GL.kf!=='all'){const K=glKs(x);if(!K.length)return;if(GL.kf==='cuu'&&!(glStopped(x)&&K.some(z=>z[1]>0)))return;if(GL.kf==='hai'&&!(x[9]>0&&K.some(z=>z[1]<=0)))return;}
      out.push({r,x});});}
  const so=GL.so;out.sort(so==='old'?(a,b)=>a.x[2]-b.x[2]:so==='sym'?(a,b)=>rsSym(a.x[0]).localeCompare(rsSym(b.x[0]))||a.x[2]-b.x[2]:so==='r'?(a,b)=>b.x[9]-a.x[9]:so==='rl'?(a,b)=>a.x[9]-b.x[9]:(a,b)=>b.x[2]-a.x[2]);return out;}
const glDay=t=>t?new Date(t*1000).toISOString().slice(0,10):'';
const GLINTRA={crypto4h:1,crypto1h:1,fx4h:1,fx1h:1,fx15:1,fx5:1};
const glWhen=(t,mk)=>GLINTRA[mk]?dmy2(glDay(t))+' '+new Date(t*1000).toISOString().slice(11,16)+' UTC':dmy2(glDay(t));
function glSvg(it,big){const {r,x}=it,[sym,ts,te,tx,is,ie,ix,entry,stop,R0,why,q]=x,ov=Array.isArray(x[12])?x[12]:null,n=q.length/4,sd=(r.pattern.endsWith('_SELL')||entry<stop)?-1:1,rr=r.rr||null;
  const P=k=>entry*(1+q[k]/1000),tgt=rr?entry+rr*(entry-stop):null,exitPx=entry+R0*(entry-stop);
  let lo=Infinity,hi=-Infinity;for(let k=0;k<n;k++){lo=Math.min(lo,P(4*k+2));hi=Math.max(hi,P(4*k+1));}
  const KX=glKs(x),stK=KX.map(z=>[z,glSv(z,entry,stop)]);
  [stop,entry].concat(tgt!=null?[tgt]:[],stK.map(s=>s[1])).forEach(v=>{lo=Math.min(lo,v);hi=Math.max(hi,v);});
  const ovv=ov?ov.slice(1).map(v=>v==null?null:entry*(1+v/1000)):null;
  if(ovv){const span=hi-lo;ovv.forEach(v=>{if(v!=null&&v>lo-span*.5&&v<hi+span*.5){lo=Math.min(lo,v);hi=Math.max(hi,v);}});}
  const pad=(hi-lo)*.06||entry*.01;lo-=pad;hi+=pad;
  const W=big?960:300,H=big?440:150,L=big?6:2,RT=big?78:2,T=big?10:4,B=big?28:4,cw=(W-L-RT)/n,y=v=>T+(hi-v)/(hi-lo)*(H-T-B),xc=k=>L+(k+.5)*cw;
  const up=getComputedStyle(document.documentElement).getPropertyValue('--up').trim()||'#22ab94',dn=getComputedStyle(document.documentElement).getPropertyValue('--down').trim()||'#f7525f';
  const xe=ix>=0?ix:n-1;let g='';
  g+='<rect x="'+(L+ie*cw).toFixed(1)+'" y="'+T+'" width="'+Math.max(cw,(xe-ie+1)*cw).toFixed(1)+'" height="'+(H-T-B)+'" fill="'+(R0>0?up:dn)+'" opacity=".08"/>';
  for(let k=0;k<n;k++){const o=P(4*k),h=P(4*k+1),l=P(4*k+2),c=P(4*k+3),col=c>=o?up:dn,bx=L+k*cw+cw*.15,bw=Math.max(1,cw*.7);
    g+='<line x1="'+xc(k).toFixed(1)+'" x2="'+xc(k).toFixed(1)+'" y1="'+y(h).toFixed(1)+'" y2="'+y(l).toFixed(1)+'" stroke="'+col+'" stroke-width="'+(big?1:.8)+'"/>'+
      '<rect x="'+bx.toFixed(1)+'" y="'+y(Math.max(o,c)).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(.8,Math.abs(y(o)-y(c))).toFixed(1)+'" fill="'+col+'"/>';}
  if(ovv){let d='',pen=false;ovv.forEach((v,k)=>{if(v==null||v<lo||v>hi){pen=false;return;}d+=(pen?'L':'M')+xc(k).toFixed(1)+' '+y(v).toFixed(1);pen=true;});
    if(d)g+='<path d="'+d+'" class="gl-ov" fill="none"/>'+(big?'<text x="'+(L+4)+'" y="'+(T+12)+'" class="gl-t gl-ovt">— '+esc(ov[0])+'</text>':'');}
  const hl=(v,cls,lab)=>{const x1=L+ie*cw,x2=L+(xe+1)*cw;return '<line x1="'+x1.toFixed(1)+'" x2="'+(big?W-RT:x2).toFixed(1)+'" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'" class="gl-'+cls+'"/>'+(big?'<text x="'+(W-RT+6)+'" y="'+(y(v)+4).toFixed(1)+'" class="gl-t gl-'+cls+'t">'+lab+'</text>':'');};
  const pf=v=>r.market==='vn'?nf(v*1000,0):nf(v,v<1?5:v<20?3:2);
  g+=hl(stop,'st','Stop '+pf(stop))+hl(entry,'en','Vào '+pf(entry))+(tgt!=null?hl(tgt,'tg',rr+'R '+pf(tgt)):'');
  stK.forEach(([z,sv])=>{g+=hl(sv,'st2','Stop '+glKn(z[0])+' '+pf(sv));if(z[3]>=0){const px=entry+z[1]*(entry-sv);g+='<circle cx="'+xc(z[3]).toFixed(1)+'" cy="'+y(px).toFixed(1)+'" r="'+(big?5:2.6)+'" class="gl-ex2 '+(z[1]>0?'up':'down')+'"/>';}});
  const sy=sd>0?y(P(4*is+2))+(big?14:8):y(P(4*is+1))-(big?14:8),ss=big?7:4.5;
  g+='<path d="M'+xc(is).toFixed(1)+' '+(sy-ss*(sd>0?1:-1)).toFixed(1)+' l'+(-ss)+' '+(ss*1.6*(sd>0?1:-1)).toFixed(1)+' h'+(2*ss)+'z" class="gl-sig"/>';
  if(ix>=0)g+='<circle cx="'+xc(ix).toFixed(1)+'" cy="'+y(exitPx).toFixed(1)+'" r="'+(big?6:3.5)+'" class="gl-ex '+(R0>0?'up':'down')+'"/>';
  if(big){const lab=(k,t2,txt)=>'<text x="'+Math.min(W-RT-4,Math.max(L+2,xc(k))).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" class="gl-t">'+txt+' '+dmy2(glDay(t2))+'</text>';
    g+=lab(is,ts,'Tín hiệu')+(ie-is>2?lab(ie,te,'Vào'):'')+(ix>=0&&ix-ie>6?lab(ix,tx,'Thoát'):'');}
  return '<svg viewBox="0 0 '+W+' '+H+'" class="gl-svg" role="img" aria-label="Biểu đồ lệnh '+esc(rsSym(sym))+' vào '+dmy2(glDay(te))+'">'+g+'</svg>';}
function glCard(it,k){const {r,x}=it,R0=x[9],op=x[10]==='open',sell=x[7]<x[8];return '<button type="button" class="gl-c" data-gi="'+k+'"><div class="gl-h"><b>'+esc(rsSym(x[0]))+(sell?' <i class="gl-sd">bán</i>':'')+'</b><span class="num">'+glWhen(x[2],r.market)+'</span><em class="num '+(op?'op':sgn(R0))+'" title="'+(op?'Lệnh còn mở, R tạm tính':'')+'">'+(op?'mở ':'')+(R0>0?'+':R0<0?'−':'')+nf(Math.abs(R0),2)+'R</em></div>'+glSvg(it,false)+
  '<div class="gl-f">'+esc(RSN[r.pattern]||r.pattern)+' · '+(RSK[r.market]||r.market)+'</div>'+glKline(x)+'</button>';}
function glKline(x){const K=glKs(x);if(!K.length)return '';return '<div class="gl-k">'+(GL.kv==='k'?'Nới stop: ':'Stop khác: ')+K.map(z=>glKn(z[0])+' <b class="num '+sgn(z[1])+'">'+(z[1]>0?'+':z[1]<0?'−':'')+nf(Math.abs(z[1]),2)+'R</b>').join(' · ')+'</div>';}
/* "Học từ ảnh": đặc trưng tách lệnh thắng/thua của quy tắc đang xem (CHỈ trước giai đoạn TEST — mdscan.research lessons) */
function glLessons(r){const L=r&&r.lessons;if(!L||!L.length)return '';
  const fv=(f,v)=>v==null?'–':(/^(ext200|atrp|mom63|breadth|hi52)$/.test(f)?nf(v*100,1)+'%':nf(v,2));
  return '<details class="gl-les" open><summary>Học từ ảnh: điều gì tách lệnh thắng với lệnh thua ('+esc(RSN[r.pattern]||r.pattern)+' · '+(RSK[r.market]||r.market)+')</summary>'+
    '<table class="gl-lt num"><thead><tr><th>Đặc trưng ở nến tín hiệu</th><th>Trung vị lệnh thắng</th><th>Trung vị lệnh thua</th><th>1/3 thấp nhất</th><th>1/3 cao nhất</th></tr></thead><tbody>'+
    L.map(z=>'<tr><th scope="row">'+esc(z.name)+'</th><td>'+fv(z.f,z.win)+'</td><td>'+fv(z.f,z.loss)+'</td><td class="'+sgn(z.lo_x)+'">'+(z.lo_x>0?'+':'')+nf(z.lo_x,2)+'R <small>≤ '+fv(z.f,z.q1)+' · '+z.lo_n+' lệnh</small></td><td class="'+sgn(z.hi_x)+'">'+(z.hi_x>0?'+':'')+nf(z.hi_x,2)+'R <small>≥ '+fv(z.f,z.q2)+' · '+z.hi_n+' lệnh</small></td></tr>').join('')+
    '</tbody></table><p>R ở hai cột cuối = R vượt lệnh ngẫu nhiên cùng tháng, cùng độ rộng stop. Tính trên lệnh TRƯỚC giai đoạn TEST của quy tắc đã chốt; chỉ để đọc, chưa phải bộ lọc đã kiểm định (bộ lọc đã kiểm định nằm ở cột "Quy tắc chốt").</p></details>';}
/* bản 4.30 (19/11/2026): "Bài học chung" — gộp bảng Học từ ảnh của mọi quy tắc: mỗi đặc trưng, tỷ lệ quy tắc mà nhóm 1/3 CAO tốt hơn nhóm 1/3 THẤP */
function glPool(rules){const A={};rules.forEach(r=>(r.lessons||[]).forEach(z=>{const a=A[z.f]||(A[z.f]={name:z.name,n:0,hi:0,d:0});a.n++;if(z.hi_x>z.lo_x)a.hi++;a.d+=z.hi_x-z.lo_x;}));
  const rows=Object.values(A).filter(a=>a.n>=10).sort((x,y)=>Math.abs(y.hi/y.n-.5)-Math.abs(x.hi/x.n-.5));if(!rows.length)return '';
  const nr=rules.filter(r=>r.lessons&&r.lessons.length).length;
  return '<details class="gl-les"><summary>Bài học chung từ '+nr+' quy tắc: đặc trưng nào hay đi cùng lệnh tốt</summary><table class="gl-lt num"><thead><tr><th>Đặc trưng ở nến tín hiệu</th><th>Số quy tắc</th><th>Giá trị CAO tốt hơn ở</th><th>Chênh TB (cao − thấp)</th><th>Đọc là</th></tr></thead><tbody>'+
    rows.map(a=>{const p=a.hi/a.n,d=a.d/a.n;return '<tr><th scope="row">'+esc(a.name)+'</th><td>'+a.n+'</td><td class="'+(p>=.6?'up':p<=.4?'down':'')+'">'+nf(p*100,0)+'%</td><td class="'+sgn(d)+'">'+(d>0?'+':'')+nf(d,2)+'R</td><td style="text-align:left;white-space:normal">'+(p>=.6?'cao thường tốt hơn':p<=.4?'thấp thường tốt hơn':'không rõ chiều')+'</td></tr>';}).join('')+
    '</tbody></table><p>Mỗi quy tắc góp 6 đặc trưng tách lệnh thắng/thua rõ nhất, tính trên lệnh TRƯỚC giai đoạn TEST (TRAIN + VALID). Là gợi ý để đặt giả thuyết cho vòng sau, chưa phải bộ lọc đã kiểm định; chênh lệch nhỏ. Không phải khuyến nghị đầu tư.</p></details>';}
async function galDraw(){const box=$f('gal-box'),R=D.research;if(!box||!R||(!glIx()&&!$f('rs-gal')))return;box.hidden=false;
  if(!glIx())await glNeed([]);
  const want=glSelR().map(r=>r.rid),missing=want.filter(rid=>!GL.d[rid]);
  if(missing.length){box.innerHTML='<p class="fin-na">Đang tải kho ảnh…</p>';try{await glNeed(want);}catch(e){if(R===D.research)box.innerHTML='<p class="fin-na">'+esc(e.message)+'</p>';return;}}
  if(R!==D.research)return;
  const rules=glRules(),ord={A:0,B:1,'?':2,C:3};
  rules.sort((a,b)=>(b.pattern.startsWith('MY_')-a.pattern.startsWith('MY_'))||ord[a.grade]-ord[b.grade]||a.market.localeCompare(b.market));
  const items=glItems();GL.list=items;const mks=[...new Set(rules.map(r=>r.market))],tot=rules.reduce((a,r)=>a+glN(r),0);
  const seg=(id,opts,cur)=>'<div class="seg" role="group">'+opts.map(([k,t])=>'<button type="button" data-'+id+'="'+k+'" aria-pressed="'+(cur===k)+'">'+t+'</button>').join('')+'</div>';
  let h='<header class="rs-hd"><div><span class="eb">Kho ảnh entry lệnh backtest</span><h2>'+nf(tot,0)+' ảnh lệnh, <em>bấm là xem</em></h2><p class="tx-lead"><b>Tới 400 lệnh gần nhất</b> của mọi quy tắc (★ setup của bạn, Qullamaggie, Minervini, kiểu kinh điển, Nhật Hoài, Key Volume). <b>Bấm ảnh</b> để xem lớn · <b>← →</b> sang lệnh · <b>Esc</b> đóng.</p><div class="gl-key"><span><i class="k-en"></i>giá vào</span><span><i class="k-st"></i>stop</span><span><i class="k-tg"></i>mục tiêu</span><span><i class="k-st2"></i>stop khác (chọn ở nút "Vạch")</span><span><i class="k-ma"></i>đường trung bình quy tắc dùng</span><span><b class="k-sig">▲</b>nến tín hiệu</span><span><b>●</b>điểm thoát · <b>○</b> thoát với stop khác</span><span><i class="k-win"></i>giữ lệnh thắng</span><span><i class="k-loss"></i>giữ lệnh thua</span></div></div></header>';
  const one=!GLG[GL.sel],cnt=k=>rules.filter(GLG[k][1]).reduce((a,r)=>a+glN(r),0);
  h+='<div class="gl-chips">'+Object.keys(GLG).filter(k=>cnt(k)).map(k=>'<button type="button" class="xx-p" data-gs="'+k+'" aria-pressed="'+(GL.sel===k)+'">'+GLG[k][0]+' <small>'+nf(cnt(k),0)+'</small></button>').join('')+
    '<label class="gl-sel'+(one?' on':'')+'"><span>Một quy tắc:</span><select id="gl-rule"><option value="">— chọn —</option>'+
    [['★ Setup của tôi',rules.filter(r=>r.pattern.startsWith('MY_'))],['Nhật Hoài v2 (theo video, sóng hồi hài hòa)',rules.filter(r=>r.pattern.startsWith('NH2_'))],['Key Volume v3 (quét thanh khoản + order block)',rules.filter(r=>r.pattern.startsWith('KV3_'))],['Key Volume v2 (swing quan trọng + khung lớn)',rules.filter(r=>r.pattern.startsWith('KV2_'))],['Nhật Hoài v1',rules.filter(r=>r.pattern.startsWith('NH_'))],['Key Volume v1',rules.filter(r=>r.pattern.startsWith('KV_'))],['Kiểu vào lệnh khác',rules.filter(r=>!/^(MY|NH2?|KV[23]?)_/.test(r.pattern))]].map(([gt,rs])=>rs.length?'<optgroup label="'+gt+'">'+rs.map(r=>'<option value="'+esc(r.rid)+'"'+(GL.sel===r.rid?' selected':'')+'>['+r.grade+'] '+esc((RSN[r.pattern]||r.pattern).replace('★ ',''))+' · '+(RSK[r.market]||r.market)+' ('+glN(r)+')</option>').join('')+'</optgroup>':'').join('')+'</select></label></div>';
  h+='<div class="gl-bar">'+seg('gm',[['all','Mọi thị trường']].concat(mks.map(k=>[k,RSK[k]||k])),GL.mk)+seg('gt',[['all','Tất cả'],['win','Thắng'],['loss','Thua']],GL.tf)+seg('gp',[['all','Mọi giai đoạn'],['test','Chỉ TEST'],['old','Trước TEST']],GL.per)+seg('go',[['new','Mới → cũ'],['old','Cũ → mới'],['sym','Theo mã'],['r','Thắng lớn trước'],['rl','Thua nặng trước']],GL.so)+(glSelR().some(r=>(GL.d[r.rid]||[]).some(x=>glKx(x).length))?seg('gk',[['all','Mọi lệnh'],['cuu','Đổi stop cứu lệnh'],['hai','Đổi stop làm hỏng lệnh']],GL.kf)+(glSelR().some(r=>(GL.d[r.rid]||[]).some(x=>glKx(x).some(z=>typeof z[0]!=='number')))?seg('gv',[['k','Vạch ×1,5 / ×2'],['atr','2× / 3× ATR'],['swing','Swing'],['all','Mọi kiểu']],GL.kv):''):'')+'<span class="gl-cnt">'+nf(items.length,0)+' lệnh</span></div>';
  if(one)h+=glLessons(rules.find(r=>r.rid===GL.sel));else h+=glPool(glSelR());
  h+='<div class="gl-grid">'+(items.length?items.slice(0,GL.n).map(glCard).join(''):'<p class="fin-na">Không có lệnh nào khớp bộ lọc.</p>')+'</div>'+(items.length>GL.n?'<button type="button" class="fin-more" id="gl-more">Xem thêm ('+nf(items.length-GL.n,0)+' lệnh nữa)</button>':'')+
    '<details class="tx-more"><summary>Ghi chú về ảnh</summary><ul class="tx-k"><li>Vẽ từ nến lưu lúc chạy nghiên cứu ('+esc(R.meta.at)+'); điểm thoát vẽ theo <b>R sau phí</b> nên lệch nhẹ so với giá khớp.</li><li>Khung trong ngày (H4, H1, M15) ghi <b>giờ UTC</b>; <b>FX trong ngày là dữ liệu cũ, tới 04/03/2022</b>.</li><li>Lệnh mô phỏng, chưa trừ trượt giá; không phải khuyến nghị đầu tư.</li></ul></details>';
  box.innerHTML=h;
  const set=(k,v)=>{GL[k]=v;GL.n=36;galDraw();};
  box.querySelectorAll('[data-gs]').forEach(b=>b.onclick=()=>set('sel',b.dataset.gs));const gr=$f('gl-rule');if(gr)gr.onchange=()=>{if(gr.value)set('sel',gr.value);};box.querySelectorAll('[data-gm]').forEach(b=>b.onclick=()=>set('mk',b.dataset.gm));
  box.querySelectorAll('[data-gt]').forEach(b=>b.onclick=()=>set('tf',b.dataset.gt));box.querySelectorAll('[data-gp]').forEach(b=>b.onclick=()=>set('per',b.dataset.gp));box.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>set('so',b.dataset.go));box.querySelectorAll('[data-gk]').forEach(b=>b.onclick=()=>set('kf',b.dataset.gk));box.querySelectorAll('[data-gv]').forEach(b=>b.onclick=()=>set('kv',b.dataset.gv));
  const mo=$f('gl-more');if(mo)mo.onclick=()=>{GL.n+=72;galDraw();};
  box.querySelector('.gl-grid').onclick=e=>{const c=e.target.closest('[data-gi]');if(c)glOpen(+c.dataset.gi);};}
/* xem lớn: Esc / ✕ đóng, ← → hoặc vuốt ngang để sang lệnh khác */
function glOpen(i){const it=GL.list[i];if(!it)return;GL.i=i;let lb=document.getElementById('gl-lb');
  if(!lb){lb=document.createElement('div');lb.id='gl-lb';lb.className='gl-lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');document.body.appendChild(lb);
    lb.addEventListener('click',e=>{const b=e.target.closest('[data-gl]');if(b){const a=b.dataset.gl;if(a==='x')glClose();else if(a==='full')glFull();else glOpen(GL.i+(+a));}else if(e.target===lb)glClose();});
    let sx=0,sy=0;lb.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
    lb.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx;if(Math.abs(dx)>70&&Math.abs(t.clientY-sy)<60)glOpen(GL.i+(dx<0?1:-1));},{passive:true});}
  const {r,x}=it,[sym,ts,te,tx,is,ie,ix,entry,stop,R0,why,q]=x,pf=v=>r.market==='vn'?nf(v*1000,0):nf(v,v<1?5:v<20?3:2),risk=Math.abs(entry-stop)/entry*100;
  lb.innerHTML='<div class="gl-lbx"><header><div><b>'+esc(rsSym(sym))+'</b> <span>'+esc(RSN[r.pattern]||r.pattern)+' · '+RSK[r.market]+' · '+rsMg(r.mgmt)+'</span></div><button type="button" data-gl="x" class="gl-x" aria-label="Đóng (Esc)">✕</button></header>'+glSvg(it,true)+
    '<dl class="gl-dl"><div><dt>Nến tín hiệu</dt><dd class="num">'+glWhen(ts,r.market)+'</dd></div><div><dt>Vào</dt><dd class="num">'+glWhen(te,r.market)+' · '+pf(entry)+'</dd></div><div><dt>Stop</dt><dd class="num down">'+pf(stop)+' ('+nf(risk,1)+'%)</dd></div>'+
    '<div><dt>Kết quả</dt><dd class="num '+sgn(R0)+'">'+(R0>0?'+':R0<0?'−':'')+nf(Math.abs(R0),2)+'R</dd></div><div><dt>Thoát</dt><dd>'+(tx?glWhen(tx,r.market)+' · ':'')+(REX[why]||esc(why))+'</dd></div>'+
    glKx(x).map(z=>{const sv=glSv(z,entry,stop);return '<div><dt>'+(typeof z[0]==='number'?'Stop nới ':'Stop ')+glKn(z[0])+'</dt><dd class="num">'+pf(sv)+' ('+nf(Math.abs(entry-sv)/entry*100,1)+'%) → <b class="'+sgn(z[1])+'">'+(z[1]>0?'+':z[1]<0?'−':'')+nf(Math.abs(z[1]),2)+'R</b> · '+(REX[z[2]]||esc(z[2]))+'</dd></div>';}).join('')+'</dl>'+
    '<footer><button type="button" data-gl="-1"'+(i>0?'':' disabled')+'>‹ Lệnh trước</button><span class="num">'+(i+1)+' / '+GL.list.length+'</span><button type="button" data-gl="1"'+(i<GL.list.length-1?'':' disabled')+'>Lệnh sau ›</button>'+
    (U[rsSym(sym)]&&!GLINTRA[r.market]?'<button type="button" data-gl="full" class="gl-full">Mở biểu đồ đầy đủ ↗</button>':'')+'</footer></div>';
  lb.hidden=false;document.documentElement.classList.add('gl-open');}
function glClose(){const lb=document.getElementById('gl-lb');if(lb)lb.hidden=true;document.documentElement.classList.remove('gl-open');
  const c=document.querySelector('.sud [data-gi="'+GL.i+'"]')||document.querySelector('#gal-box [data-gi="'+GL.i+'"]');if(c){c.focus({preventScroll:true});c.scrollIntoView({block:'nearest'});}}
function glFull(){const it=GL.list[GL.i];if(!it)return;const {r,x}=it;glClose();
  RB.list=GL.list.map(({r:r2,x:y2})=>({sym:rsSym(y2[0]),sig:y2[1],ent:y2[2],ex:y2[3],entry:y2[7],stop:y2[8],R:y2[9],day:glDay(y2[2]),lab:(RSN[r2.pattern]||r2.pattern)+' · vào '+dmy2(glDay(y2[2]))+' · '+(y2[9]>0?'+':y2[9]<0?'−':'')+nf(Math.abs(y2[9]),2)+'R'}));rbOpen(GL.i);}
addEventListener('keydown',e=>{const lb=document.getElementById('gl-lb');if(!lb||lb.hidden||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();glClose();}else if(e.key==='ArrowRight'){e.preventDefault();glOpen(GL.i+1);}else if(e.key==='ArrowLeft'){e.preventDefault();glOpen(GL.i-1);}},true);


/* ---------- Chi tiết một setup (bản 4.54, 09/12/2026) ----------
   Chủ dự án 09/12: "khu vực setup của tôi, tôi kích vào các phần đều ko thấy hiện chi tiết … khi kích vào sẽ chi tiết".
   Bấm một dòng ở Bảng điểm setup (hoặc nút "Chi tiết" trên thẻ setup) mở ngăn chi tiết NGAY TẠI CHỖ, không chuyển trang:
   kết luận + 3 giai đoạn (D.research.rules[].final — số chính thức), đường R cộng dồn, profit factor, sụt giảm tối đa…
   tính từ danh sách lệnh (#rs-trades: tối đa 400 lệnh gần nhất mỗi quy tắc — bị cắt thì ghi rõ và không tính giai đoạn thiếu),
   cách vào lệnh (D.entry.setups), vị trí stop, bộ lọc đã thử, "học từ ảnh", ảnh từng lệnh, cùng setup ở thị trường khác.
   Chỉ số tính GIỐNG mdscan.backtest.extra_metrics (kiểm chéo trong webapp/tests/test_setup_detail.py). */
const SUD={rid:null,w:null,n:12};
const SUDC={MMR:'MA20 + MACD + RSI',MMRA:'MA20 + MACD + RSI + ADX > 25',T0:'Chạm EMA33 trong cờ, vào ngay',TA:'Chạm EMA33 trong cờ, chờ kích hoạt',P2:'P2 tiến sát EMA200 từ dưới',B:'B cắt lên EMA200',P3:'P3 retest EMA200 (stop hẹp)',P3W:'P3 retest EMA200 (stop rộng)',FLG:'Cờ nén breakout'};
const SUDG={A:['Đứng vững ngoài mẫu','--up','hơn lệnh ngẫu nhiên ở cả 3 giai đoạn và có lãi sau phí từ giai đoạn chấm điểm'],B:['Dương, chưa chắc','--warn','dương nhưng chưa tách được khỏi lệnh ngẫu nhiên'],C:['Không hơn ngẫu nhiên','--down','không hơn lệnh ngẫu nhiên cùng tháng, cùng độ rộng stop'],'?':['Chưa đủ dữ liệu','--muted','dưới 30 lệnh ở giai đoạn chấm điểm']};
const sudCode=p=>String(p).replace(/^MY_|_SELL$/g,'');
const sudName=r=>(SUDC[sudCode(r.pattern)]||String(RSN[r.pattern]||r.pattern).replace(/^★\s*/,''))+(String(r.pattern).endsWith('_SELL')?' · Sell':'');
const sudNum=(v,d)=>v==null||!isFinite(v)?(v===Infinity?'∞':'–'):nf(v,d==null?2:d);
function sudPhases(r){const sp=((D.research.meta||{}).split||{})[r.market]||[2022,2024],a=sp[0],b=sp[1];
  return [['train','Chọn bộ lọc','≤ '+(a-1),y=>y<a],['valid','Xác nhận',b-1>a?a+'–'+String(b-1).slice(-2):String(a),y=>y>=a&&y<b],['test','Chấm điểm',b+' → nay',y=>y>=b]];}
async function sudTrades(){return RS.tr||(await rsTrLoad())||{};}
/* t = [mã, giờ tín hiệu, giờ vào, giá vào, stop, R sau phí, số nến giữ, lý do thoát, giờ thoát, ngày vào] */
function sudStats(L){const n=L.length;if(!n)return null;const s=L.slice().sort((x,y)=>x[2]-y[2]);
  let eq=0,pk=0,pkI=-1,dd=0,ddA=-1,ddB=-1,gw=0,gl=0,nw=0,nl=0,run=0,mrun=0,bars=0,ss=0;
  s.forEach((t,i)=>{const r=+t[5]||0;eq+=r;ss+=r*r;if(eq>pk){pk=eq;pkI=i;}else if(pk-eq>dd){dd=pk-eq;ddA=pkI;ddB=i;}
    if(r>0){gw+=r;nw++;run=0;}else if(r<0){gl-=r;nl++;run++;if(run>mrun)mrun=run;}bars+=+t[6]||0;});
  const mean=eq/n,sd=n>1?Math.sqrt(Math.max(0,(ss-n*mean*mean)/(n-1))):0;
  return {n,s,win:100*nw/n,avg:mean,sum:eq,pf:gl>0?gw/gl:(nw?Infinity:NaN),payoff:nw&&nl?(gw/nw)/(gl/nl):NaN,sharpe:sd>0?mean/sd:NaN,dd,rec:dd>0?eq/dd:NaN,streak:mrun,bars:bars/n,ddA,ddB};}
function sudCurve(st,r){const s=st.s,n=s.length,W=720,H=200,L=46,RM=14,T=12,B=26;let y=0;const ys=[0];s.forEach(t=>{y+=+t[5]||0;ys.push(y);});
  const lo=Math.min(0,...ys),hi=Math.max(0,...ys),pad=(hi-lo)*.08||1,a=lo-pad,b=hi+pad,X=i=>L+i/n*(W-L-RM),Y=v=>T+(b-v)/(b-a)*(H-T-B);
  const step=(b-a)/4,mag=Math.pow(10,Math.floor(Math.log10(step))),tk=[1,2,2.5,5,10].map(k=>k*mag).find(k=>k>=step)||step,ticks=[];for(let v=Math.ceil(a/tk)*tk;v<=b;v+=tk)ticks.push(+v.toFixed(6));
  let g='';const ph=sudPhases(r),yr=t=>+String(t[9]).slice(0,4);
  ph.forEach(([k,lab,per,inP],j)=>{const i0=s.findIndex(t=>inP(yr(t)));if(i0<0)return;let i1=i0;while(i1<n&&inP(yr(s[i1])))i1++;
    g+='<rect x="'+X(i0).toFixed(1)+'" y="'+T+'" width="'+Math.max(1,X(i1)-X(i0)).toFixed(1)+'" height="'+(H-T-B)+'" class="sud-ph p'+j+'"/><text x="'+(X(i0)+4).toFixed(1)+'" y="'+(H-8)+'" class="sud-tx">'+esc(per)+'</text>';});
  ticks.forEach(v=>{g+='<line x1="'+L+'" x2="'+(W-RM)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" class="'+(v===0?'sud-z':'sud-gr')+'"/><text x="'+(L-6)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end" class="sud-tx">'+(v>0?'+':v<0?'−':'')+nf(Math.abs(v),tk<1?1:0)+'</text>';});
  if(st.dd>0&&st.ddB>=0)g+='<rect x="'+X(st.ddA+1).toFixed(1)+'" y="'+Y(ys[st.ddA+1]).toFixed(1)+'" width="'+Math.max(1.5,X(st.ddB+1)-X(st.ddA+1)).toFixed(1)+'" height="'+Math.max(1,Y(ys[st.ddB+1])-Y(ys[st.ddA+1])).toFixed(1)+'" class="sud-dd"><title>Sụt giảm tối đa −'+nf(st.dd,2)+'R</title></rect>';
  g+='<polyline points="'+ys.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')+'" class="sud-ln '+(y>=0?'up':'down')+'"/>';
  return '<svg viewBox="0 0 '+W+' '+H+'" class="sud-svg" role="img" aria-label="Đường R cộng dồn '+n+' lệnh, kết thúc '+(y>=0?'+':'−')+nf(Math.abs(y),1)+'R, sụt giảm tối đa '+nf(st.dd,1)+'R">'+g+'</svg>';}
function sudOpenDoc(id){try{if(window.ENTV&&ENTV.openDoc)ENTV.openDoc(id);}catch(e){}}
function sudClose(){const w=SUD.w;if(!w)return;SUD.w=null;w.remove();document.removeEventListener('keydown',sudKey);const f=SUD.from;SUD.from=null;if(f&&f.isConnected)try{f.focus({preventScroll:true});}catch(e){}}
function sudKey(e){if(e.key==='Escape'&&SUD.w&&!document.querySelector('#gl-lb:not([hidden])')){e.preventDefault();sudClose();}}
addEventListener('hashchange',()=>{if(SUD.w)sudClose();});
async function sudOpen(rid,from){const R=D.research;if(!R||!R.rules)return false;const r=R.rules.find(x=>x.rid===rid);if(!r)return false;
  if(from)SUD.from=from;SUD.rid=rid;SUD.n=12;
  let w=SUD.w;if(!w){w=document.createElement('div');w.className='v3-drawer sud';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');SUD.w=w;document.body.append(w);
    w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-sud-x]')){sudClose();return;}
      const m=e.target.closest('[data-sud-rid]');if(m){sudOpen(m.dataset.sudRid);return;}
      const d=e.target.closest('[data-sud-doc]');if(d){sudOpenDoc(d.dataset.sudDoc);return;}
      if(e.target.closest('[data-sud-gal]')){const id=SUD.rid;sudClose();window.GLV.show(id);return;}
      if(e.target.closest('[data-sud-rs]')){const id=SUD.rid;sudClose();go('#/backtest');setTimeout(()=>{try{window.RSV.open(id);}catch(err){}},300);}});
    document.addEventListener('keydown',sudKey);}
  w.setAttribute('aria-label','Chi tiết setup '+sudName(r));
  const t=(r.final||{}).test||{},G=SUDG[r.grade]||SUDG['?'],lossB=r.grade==='B'&&!((t.R||0)>0),vd=lossB?['Lỗ dù hơn ngẫu nhiên','--down','hơn lệnh ngẫu nhiên nhưng vẫn lỗ sau phí ở giai đoạn chấm điểm']:G;
  const ph=sudPhases(r),E=D.entry||{},code=sudCode(r.pattern),su=(E.setups||[]).find(s=>String(s.code).split('/').map(x=>x.trim()).includes(code)),docs=(E.docs||[]).filter(d=>(d.codes||[]).includes(code));
  const sib=R.rules.filter(x=>x.pattern===r.pattern),ord={A:0,B:1,'?':2,C:3};
  const filt=r.filter&&r.filter.indexOf('không lọc')<0?r.filter:'',stp=(r.stops||[]).find(x=>x.picked)||(r.stops||[])[0];
  const head='<div class="v3-drawer-h"><div><div class="v3-hd" style="margin:0"><span class="eb">Setup của tôi · chi tiết</span></div><h2 class="sud-h"><i class="su-g" style="--c:var('+vd[1]+')">'+esc(r.grade)+'</i>'+esc(sudName(r))+'</h2>'+
    '<p class="sud-sub">'+esc(RSK[r.market]||r.market)+' · '+esc(rsMg(r.mgmt))+(filt?' · lọc: '+esc(filt):' · không lọc')+'</p></div><button type="button" class="v3-btn" data-sud-x>Đóng</button></div>';
  let h='';
  if(sib.length>1)h+='<div class="sud-mk" role="group" aria-label="Cùng setup ở thị trường khác">'+sib.sort((a,b)=>ord[a.grade]-ord[b.grade]).map(x=>'<button type="button" data-sud-rid="'+esc(x.rid)+'" aria-pressed="'+(x.rid===rid)+'"><i class="su-g" style="--c:var('+(SUDG[x.grade]||SUDG['?'])[1]+')">'+esc(x.grade)+'</i>'+esc(RSK[x.market]||x.market)+' <small>'+rsx(((x.final||{}).test||{}).R)+'</small></button>').join('')+'</div>';
  h+='<section class="sud-v" style="--c:var('+vd[1]+')"><b>'+esc(vd[0])+'</b> — '+esc(vd[2])+'.'+
    (t.n?'<p>Giai đoạn chấm điểm ('+esc(ph[2][2])+'): <b>'+nf(t.n,0)+' lệnh</b>, thắng <b>'+nf(t.win,0)+'%</b>, <b class="'+sgn(t.R)+'">'+rsx(t.R)+'</b>/lệnh sau phí; hơn lệnh ngẫu nhiên <b class="'+sgn(t.x)+'">'+rsx(t.x)+'</b>'+(t.lo!=null?' (dải tin cậy 95%: '+rsx(t.lo)+' … '+rsx(t.hi)+')':'')+'.</p>':'')+
    (r.note?'<p class="sud-note">'+esc(r.note)+'</p>':'')+'</section>';
  h+='<h3 class="sud-t">Ba giai đoạn <small>chọn bộ lọc → xác nhận → chấm điểm; không tinh chỉnh trên giai đoạn chấm</small></h3><div class="fin-tw"><table class="rs-tbl sud-pt"><thead><tr><th scope="col">Giai đoạn</th><th scope="col" class="num">Lệnh</th><th scope="col" class="num">Thắng</th><th scope="col" class="num">R/lệnh</th><th scope="col" class="num" title="R hơn lệnh ngẫu nhiên cùng mã, cùng tháng, cùng độ rộng stop">Hơn ngẫu nhiên</th><th scope="col" class="num" title="Tổng R thắng / tổng R thua">Profit factor</th><th scope="col" class="num" title="Sụt giảm sâu nhất của đường R cộng dồn">Sụt giảm tối đa</th></tr></thead><tbody id="sud-pt">'+
    ph.map(([k,lab,per])=>{const s=(r.final||{})[k]||{};return '<tr data-ph="'+k+'"><th scope="row">'+lab+' <small>'+esc(per)+'</small></th><td class="num">'+(s.n!=null?nf(s.n,0):'–')+'</td><td class="num">'+(s.win!=null?nf(s.win,0)+'%':'–')+'</td><td class="num"><b class="'+sgn(s.R)+'">'+rsx(s.R)+'</b></td><td class="num"><span class="'+sgn(s.x)+'">'+rsx(s.x)+'</span>'+(s.lo!=null?'<small>'+rsx(s.lo)+' … '+rsx(s.hi)+'</small>':'')+'</td><td class="num sud-pf">…</td><td class="num sud-dd2">…</td></tr>';}).join('')+'</tbody></table></div>';
  h+='<h3 class="sud-t">Đường R cộng dồn <small id="sud-cv-s">đang tải danh sách lệnh…</small></h3><div id="sud-cv" class="sud-cv"></div><dl class="sud-kpi" id="sud-kpi"></dl>';
  h+='<h3 class="sud-t">Cách vào lệnh</h3><div class="sud-rule">'+(su?'<p><b>Quy tắc gốc · '+esc(su.name)+'.</b> '+esc(su.rule)+'</p>':'<p>'+esc(String(RSN[r.pattern]||r.pattern).replace(/^★\s*/,''))+'.</p>')+
    '<ul class="tx-k"><li><b>Thoát (bản đang chấm điểm):</b> '+esc(rsMg(r.mgmt))+'.</li>'+(stp?'<li><b>Stop:</b> '+esc(RSV2[stp.sv]||stp.sv)+' · rộng trung bình '+nf(stp.stop_atr,2)+' ATR · '+nf(stp.stopped,0)+'% số lệnh chạm stop.</li>':'')+
    '<li><b>Bộ lọc:</b> '+(filt?esc(r.filter):'không lọc — dùng quy tắc gốc')+(r.tried?' (đã thử '+nf(r.tried,0)+' cách)':'')+'.</li>'+(r.rr?'<li>R:R '+nf(r.rr,0)+':1 cần thắng trên '+nf(100/(1+r.rr),0)+'% số lệnh để hòa vốn (chưa kể phí).</li>':'')+'</ul>'+
    (docs.length?'<div class="sud-docs">'+docs.map(d=>'<button type="button" class="v3-btn" data-sud-doc="'+esc(d.id)+'">'+esc(d.title.length>40?d.title.slice(0,38)+'…':d.title)+'</button>').join('')+'</div>':'')+'</div>';
  if((r.stops||[]).length>1)h+='<details class="rs-stops"><summary>So sánh vị trí stop ('+r.stops.length+' biến thể)</summary><div class="fin-tw"><table class="rs-tbl"><thead><tr><th scope="col">Vị trí stop</th><th scope="col" class="num">Rộng (ATR)</th><th scope="col" class="num">'+esc(ph[0][2])+'</th><th scope="col" class="num">'+esc(ph[1][2])+'</th><th scope="col" class="num">'+esc(ph[2][2])+'</th><th scope="col" class="num">Chạm stop</th></tr></thead><tbody>'+
    r.stops.map(x=>'<tr'+(x.picked?' class="on"':'')+'><th scope="row">'+esc(RSV2[x.sv]||x.sv)+(x.picked?' <small>đang dùng</small>':'')+'</th><td class="num">'+nf(x.stop_atr,2)+'</td>'+rsCell(x.train)+rsCell(x.valid)+rsCell(x.test)+'<td class="num">'+nf(x.stopped,0)+'%</td></tr>').join('')+'</tbody></table></div></details>';
  if((r.rounds||[]).length){const ps=r.rounds.filter(x=>x.pass).length;h+='<details class="rs-stops"><summary>Bộ lọc đã thử: '+r.rounds.length+' cách, '+ps+' qua vòng xác nhận</summary><div class="fin-tw"><table class="rs-tbl"><thead><tr><th scope="col">Vòng</th><th scope="col">Bộ lọc</th><th scope="col" class="num">'+esc(ph[0][2])+'</th><th scope="col" class="num">'+esc(ph[1][2])+'</th><th scope="col">Kết quả</th></tr></thead><tbody>'+
    r.rounds.map(x=>'<tr'+(x.pass?' class="on"':'')+'><td class="num">'+esc(x.round)+'</td><th scope="row" style="white-space:normal">'+esc(x.filter)+'</th>'+rsCell(x.train)+rsCell(x.valid)+'<td>'+(x.pass?'qua':'loại')+'</td></tr>').join('')+'</tbody></table></div></details>';}
  h+=glLessons(r);
  h+='<h3 class="sud-t">Ảnh từng lệnh <small>mới → cũ · bấm ảnh để xem lớn, ← → sang lệnh</small></h3><div id="sud-gal"></div>';
  h+='<div class="sud-go"><button type="button" class="v3-btn gold" data-sud-gal>Mở kho ảnh đầy đủ ›</button><button type="button" class="v3-btn" data-sud-rs>Danh sách lệnh trên bảng Nghiên cứu ›</button></div>'+
    '<p class="hmv-note">Nghiên cứu chạy '+esc(R.meta.at)+'. Kết quả backtest mô phỏng trên dữ liệu quá khứ (đã trừ phí, chưa tính trượt giá và vốn nếu chưa mô phỏng); chưa kiểm chứng bằng giao dịch thật; không phải khuyến nghị đầu tư.</p>';
  w.innerHTML='<div class="v3-drawer-b">'+head+'<div class="v3-drawer-c">'+h+'</div></div>';
  try{w.querySelector('[data-sud-x]').focus({preventScroll:true});}catch(e){}
  /* danh sách lệnh → đường R + chỉ số (tính như mdscan.backtest.extra_metrics) */
  const myRid=rid;sudTrades().then(TR=>{if(SUD.rid!==myRid||!SUD.w)return;const L=TR[rid]||[],cv=$f('sud-cv'),cs=$f('sud-cv-s'),kp=$f('sud-kpi');
    if(!L.length){cs.textContent='bản dựng này chưa có danh sách lệnh của quy tắc';cv.innerHTML='';w.querySelectorAll('.sud-pf,.sud-dd2').forEach(c=>c.textContent='–');return;}
    const cut=(r.n_all||0)>L.length,st=sudStats(L),yr=x=>+String(x[9]).slice(0,4);
    cs.textContent=cut?nf(L.length,0)+' lệnh gần nhất trên tổng '+nf(r.n_all,0)+' lệnh (trang chỉ giữ 400 lệnh mỗi quy tắc)':'đủ '+nf(L.length,0)+' lệnh, xếp theo ngày vào';
    cv.innerHTML=sudCurve(st,r);
    kp.innerHTML=[['Lệnh',nf(st.n,0)],['Thắng',nf(st.win,1)+'%'],['R trung bình',rsx(st.avg)],['Tổng R',(st.sum>0?'+':st.sum<0?'−':'')+nf(Math.abs(st.sum),1)+'R'],['Profit factor',sudNum(st.pf)],['Sụt giảm tối đa',st.dd>0?'−'+nf(st.dd,2)+'R':'0R'],['Recovery',sudNum(st.rec)],['Thắng TB / thua TB',sudNum(st.payoff)],['Chuỗi thua dài nhất',st.streak+' lệnh'],['Giữ trung bình',nf(st.bars,1)+' nến']]
      .map(([a,b])=>'<div><dt>'+a+'</dt><dd class="num">'+b+'</dd></div>').join('');
    ph.forEach(([k,lab,per,inP])=>{const tr=w.querySelector('#sud-pt tr[data-ph="'+k+'"]');if(!tr)return;const sub=L.filter(x=>inP(yr(x))),f=((r.final||{})[k]||{}).n;
      const ok=sub.length&&sub.length===f,s2=ok?sudStats(sub):null;
      tr.querySelector('.sud-pf').textContent=s2?sudNum(s2.pf):'–';tr.querySelector('.sud-dd2').textContent=s2?(s2.dd>0?'−'+nf(s2.dd,2)+'R':'0R'):'–';
      if(!ok&&f)tr.querySelector('.sud-pf').title=tr.querySelector('.sud-dd2').title='Danh sách lệnh trong trang không đủ lệnh của giai đoạn này';});});
  /* ảnh từng lệnh */
  const gb=$f('sud-gal'),ix=glIx();
  if(!ix||!ix.of[rid]){gb.innerHTML='<p class="fin-na">Quy tắc này chưa có ảnh lệnh trong kho.</p>';}
  else{gb.innerHTML='<p class="fin-na">Đang tải ảnh lệnh…</p>';glNeed([rid]).then(()=>{if(SUD.rid!==myRid||!SUD.w)return;const items=(GL.d[rid]||[]).map(x=>({r,x})).sort((p,q)=>q.x[2]-p.x[2]);
      const draw=()=>{gb.innerHTML='<div class="gl-grid sud-grid">'+items.slice(0,SUD.n).map(glCard).join('')+'</div>'+(items.length>SUD.n?'<button type="button" class="fin-more" data-sud-more>Xem thêm ('+nf(items.length-SUD.n,0)+' ảnh)</button>':'');};
      draw();gb.onclick=e=>{const c=e.target.closest('[data-gi]');if(c){GL.list=items;glOpen(+c.dataset.gi);return;}if(e.target.closest('[data-sud-more]')){SUD.n+=24;draw();}};})
    .catch(e=>{gb.innerHTML='<p class="fin-na">'+esc(e.message||String(e))+'</p>';});}
  return true;}
window.SUD={open:sudOpen,close:sudClose,stats:sudStats,
  /* mở theo mã setup (thẻ setup): quy tắc tốt nhất của mã đó */
  openCode(code,from){const R=D.research;if(!R||!R.rules)return false;const cs=String(code).split('/').map(x=>x.trim()),ord={A:0,B:1,'?':2,C:3};
    const rs=R.rules.filter(r=>/^MY_/.test(r.pattern)&&cs.includes(sudCode(r.pattern))).sort((a,b)=>ord[a.grade]-ord[b.grade]||((((b.final||{}).test||{}).R??-9)-(((a.final||{}).test||{}).R??-9)));
    return rs.length?sudOpen(rs[0].rid,from):false;},
  has(code){const R=D.research;if(!R||!R.rules)return false;const cs=String(code).split('/').map(x=>x.trim());return R.rules.some(r=>/^MY_/.test(r.pattern)&&cs.includes(sudCode(r.pattern)));}};

/* ---------- gắn vào biểu đồ ---------- */
{const _dc=drawChart;drawChart=async function(){const p=_dc.apply(this,arguments);try{show(MK.sym);}catch(e){}return p;};}
window.FINV={show,loadLite,isStock};
/* Mở kho ảnh entry ở một quy tắc hoặc một nhóm ('my', 'ab'…).
   bản 4.54 (09/12/2026): MỘT định nghĩa duy nhất. Trước đó bản 4.34 (khối Nới rộng stop) ghi đè bản 4.23 vốn có chuyển trang,
   nên bấm ở "Setup của tôi" chỉ vẽ kho ảnh vào trang Backtest đang ẩn — người dùng bấm mà không thấy gì.
   Nay: đang ở trang khác thì chuyển sang Backtest trước; kho ảnh đang nằm trong ô của bàn soát (loop.js) mà ô đó ẩn thì đưa về chỗ cũ. */
function glPark(){const g=$f('gal-box'),rb=$f('rs-box');if(g&&rb&&g.parentElement!==rb.parentElement&&(!g.offsetParent||g.closest('[hidden]')))rb.after(g);}
window.GLV={show(sel){GL.sel=sel||'my';GL.mk='all';GL.tf='all';GL.per='all';GL.kf='all';GL.n=36;const here=/^#\/backtest/.test(location.hash);if(!here)go('#/backtest');
    setTimeout(()=>{glPark();galDraw().then(()=>{const b=$f('gal-box');if(b&&!b.hidden)b.scrollIntoView({block:'start'});});},here?0:250);},
  /* bản 4.46: vẽ kho ảnh của một quy tắc tại chỗ (thẻ "Ảnh từng lệnh" trong bàn soát Backtest), không cuộn trang */
  draw(rid){GL.sel=rid;GL.n=36;GL.kf='all';return galDraw();}};
/* bản 4.35: cho bảng vòng lặp (loop.js) mở đúng một lệnh — ảnh trong kho ảnh nếu có, hoặc lần lượt trên biểu đồ đầy đủ */
GLV.keys=async rid=>{await glNeed([rid]);return new Set((GL.d[rid]||[]).map(x=>x[1]+'|'+x[2]));};
GLV.openTrade=async(rid,ts,te)=>{GL.sel=rid;GL.mk='all';GL.tf='all';GL.per='all';GL.kf='all';GL.so='new';GL.n=36;await galDraw();
  const i=GL.list.findIndex(it=>it.x[1]===ts&&it.x[2]===te);if(i>=0){glOpen(i);return true;}const b=$f('gal-box');if(b)b.scrollIntoView({block:'start'});return false;};
window.RBV={has:sym=>!!U[rsSym(sym)],rex:w=>REX[w]||w,
  open(rows,i){RB.list=rows.map(t=>({sym:rsSym(t.sym),sig:t.sig,ent:t.ent,ex:t.ex,entry:t.entry,stop:t.stop,R:t.R,day:glDay(t.ent),lab:t.lab}));RB.back=null;return rbOpen(i||0);}};
})();
