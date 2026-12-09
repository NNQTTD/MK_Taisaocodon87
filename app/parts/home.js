/* ---------- KẾT QUẢ BACKTEST TỪ MÁY NHÀ (bản 4.55, 09/12/2026) ----------
   Chủ dự án 09/12: "chạy backtest trên app trên máy, tôi muốn kết quả backtest được truyền lên artifact,
   các ảnh chart backtest lệnh sẽ được truyền từ máy nhà lên artifact".
   App Windows không đăng nhập claude.ai và không giữ khóa (quy tắc 4), nên đường truyền là MỘT file:
     1. App trên máy: Backtest › "Gói kết quả để đưa lên Artifact" → MarketDesk-ketqua-<ngày>.zip
        (desktop/mdapp/sync.py export_results: bảng quy tắc, từng lệnh, tín hiệu setup ★, kho ảnh entry + sha256 từng phần).
     2. Artifact (trình duyệt đã đăng nhập): Backtest › "Nhận kết quả từ máy nhà…" chọn/kéo thả file đó →
        trang kiểm sha256 → lưu từng phần vào kho của artifact (assets) + một bản ghi db home_runs/<id>.
     3. Mọi máy mở artifact (cả điện thoại) đọc bản ghi db và xem lượt máy nhà; nút Cloud / Máy nhà để đổi,
        lựa chọn lưu ở db home_cfg/src (chung mọi máy).
   "Ảnh chart lệnh" của kho ảnh entry là cửa sổ nến quanh từng lệnh; trang vẽ lại y hệt trong app.
   Dữ liệu nhận vào KHÔNG BAO GIỜ thành mã hay HTML: giải nén → JSON → thay ký tự < > " ' & ` bằng ký tự trông giống,
   bỏ khóa __proto__/constructor/prototype (hmClean), rồi mới đưa cho các bảng sẵn có.
   Trang công khai (GitHub Pages) và file mở thẳng: không có claude.use, không có app → không hiện gì. */
const HM={mode:'off',db:null,as:null,runs:[],cfg:null,act:'cloud',cloud:null,row:null,busy:false,msg:'',kind:'',prog:'',pend:null,list:false,pack:null,del:''};
const HMF=/^(research\.txt|rs-trades\.txt|rs-mysig\.txt|gal_\d{1,3}\.txt|BAO_CAO_NGHIEN_CUU\.md)$/;
const HMK={vn:'VN',us:'Mỹ',crypto:'Coin',fx:'FX, vàng',crypto4h:'Coin H4',crypto1h:'Coin H1',fx4h:'FX H4',fx1h:'FX H1',fx15:'FX M15',fx5:'FX M5'};
const HMC={'<':'＜','>':'＞','"':'＂',"'":'’','&':'＆','`':'ˋ'};
const HM_MAX=20*1048576;
function hmClean(v,d){d=d||0;if(d>48)throw new Error('dữ liệu lồng quá sâu');
  if(typeof v==='string')return v.replace(/[<>"'&`]/g,c=>HMC[c]);
  if(Array.isArray(v)){for(let i=0;i<v.length;i++){const x=v[i];if(typeof x==='string'||(x&&typeof x==='object'))v[i]=hmClean(x,d+1);}return v;}
  if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v)){if(k==='__proto__'||k==='constructor'||k==='prototype')continue;o[hmClean(k,d+1)]=hmClean(v[k],d+1);}return o;}
  return v;}
/* cho fin.js (kho ảnh, danh sách lệnh) và strat.js (tín hiệu ★): đọc một phần đã lưu trong kho artifact */
window.HMX={async load(url){const r=await fetch(url,{credentials:'same-origin'});if(!r.ok)throw new Error('HTTP '+r.status);return hmClean(await gunzipB64(await r.text()));}};
const hmMB=b=>nf((b||0)/1048576,1)+' MB';
const hmT=s=>{const d=new Date(s);if(!s||isNaN(d))return esc(String(s||''));const p=n=>String(n).padStart(2,'0');return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes());};
const hmS=s=>hmClean(String(s==null?'':s)).slice(0,120);
const hmErr=e=>{const c=e&&e.code,m={quota_or_state:'kho artifact đầy hoặc trang đang khóa',too_large:'một phần quá 20 MB',not_granted:'chỉ người sửa được trang (Editor/Owner) mới lưu được',
  rate_limited:'gửi quá nhanh, thử lại sau ít phút',upstream_auth:'phiên đăng nhập hết hạn — tải lại trang',unsupported_type:'kiểu file không được nhận',quota_exceeded:'cơ sở dữ liệu của artifact đã đầy',
  invalid_argument:'bản ghi không hợp lệ',unavailable:'kho tạm thời không trả lời'}[c];return m||(e&&e.message)||String(e||'lỗi');};
async function hmSha(u){const h=new Uint8Array(await crypto.subtle.digest('SHA-256',u));let s='';for(const b of h)s+=b.toString(16).padStart(2,'0');return s;}

/* ---------- đọc file .zip (không nén hoặc deflate) ngay trong trình duyệt ---------- */
async function hmUnzip(file){const n=file.size;if(n<22)throw new Error('file quá nhỏ, không phải .zip');
  const tl=Math.min(n,65557),tb=new DataView(await file.slice(n-tl).arrayBuffer());let e=-1;
  for(let i=tl-22;i>=0;i--)if(tb.getUint32(i,true)===0x06054b50){e=i;break;}
  if(e<0)throw new Error('không phải file .zip');
  const cnt=tb.getUint16(e+10,true),cs=tb.getUint32(e+12,true),co=tb.getUint32(e+16,true);
  if(cnt===0xffff||co===0xffffffff||co+cs>n)throw new Error('file .zip quá lớn hoặc hỏng');
  const cd=new DataView(await file.slice(co,co+cs).arrayBuffer()),td=new TextDecoder(),ent={};let p=0;
  for(let k=0;k<cnt;k++){if(p+46>cs||cd.getUint32(p,true)!==0x02014b50)throw new Error('mục lục .zip hỏng');
    const fl=cd.getUint16(p+8,true),me=cd.getUint16(p+10,true),csz=cd.getUint32(p+20,true),usz=cd.getUint32(p+24,true),nl=cd.getUint16(p+28,true),xl=cd.getUint16(p+30,true),cl=cd.getUint16(p+32,true),lo=cd.getUint32(p+42,true);
    const name=td.decode(new Uint8Array(cd.buffer,cd.byteOffset+p+46,nl));ent[name]={fl,me,csz,usz,lo};p+=46+nl+xl+cl;}
  /* gói bị nén lại kèm thư mục (vd. "MarketDesk-ketqua-…/manifest.json") vẫn đọc được */
  let pre='';if(!ent['manifest.json']){const m=Object.keys(ent).filter(k=>/^[^/]+\/manifest\.json$/.test(k));if(m.length===1)pre=m[0].slice(0,-13);}
  return {file,ent,pre};}
async function hmRead(z,name){const e=z.ent[z.pre+name];if(!e)return null;if(e.fl&1)throw new Error(name+': file .zip có mật khẩu');
  if(e.usz>HM_MAX+1048576)throw new Error(name+': quá lớn ('+hmMB(e.usz)+')');
  const lh=new DataView(await z.file.slice(e.lo,e.lo+30).arrayBuffer());if(lh.getUint32(0,true)!==0x04034b50)throw new Error(name+': .zip hỏng');
  const st=e.lo+30+lh.getUint16(26,true)+lh.getUint16(28,true),raw=z.file.slice(st,st+e.csz);
  if(e.me===0)return new Uint8Array(await raw.arrayBuffer());
  if(e.me===8){if(!('DecompressionStream' in window))throw new Error('trình duyệt chưa giải nén được .zip nén — dùng file do app tạo (không nén)');
    const b=new Uint8Array(await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());if(b.length!==e.usz)throw new Error(name+': giải nén sai kích thước');return b;}
  throw new Error(name+': kiểu nén '+e.me+' chưa hỗ trợ');}

/* ---------- kiểm tra kết quả nghiên cứu nhận vào ---------- */
function hmCheckR(R,nGal){if(!R||typeof R!=='object'||!Array.isArray(R.rules)||!R.rules.length)throw new Error('research.txt không có bảng quy tắc');
  if(!R.meta||typeof R.meta!=='object')throw new Error('research.txt thiếu phần meta');
  R.meta.universe=R.meta.universe&&typeof R.meta.universe==='object'?R.meta.universe:{};R.meta.split=R.meta.split&&typeof R.meta.split==='object'?R.meta.split:{};
  if(!Array.isArray(R.entries))R.entries=[];
  R.rules=R.rules.filter(r=>r&&typeof r.rid==='string'&&typeof r.market==='string'&&typeof r.pattern==='string');
  if(!R.rules.length)throw new Error('research.txt: không quy tắc nào hợp lệ');
  for(const r of R.rules){if(!['A','B','C','?'].includes(r.grade))r.grade='?';const f=r.final&&typeof r.final==='object'?r.final:{};
    for(const k of ['train','valid','test'])if(!f[k]||typeof f[k]!=='object')f[k]={};r.final=f;if(typeof r.filter!=='string')r.filter='';if(typeof r.mgmt!=='string')r.mgmt='';}
  const g=R.gal&&typeof R.gal==='object'?R.gal:{n:0,of:{}};g.n=+g.n||0;if(!g.of||typeof g.of!=='object')g.of={};
  if(nGal!=null&&g.n!==nGal)throw new Error('kho ảnh: chỉ mục ghi '+g.n+' phần nhưng gói có '+nGal+' phần');
  for(const [k,v] of Object.entries(g.of))if(!Array.isArray(v)||!(v[0]>=0&&v[0]<g.n))delete g.of[k];
  R.gal=g;return R;}
function hmRun(o,id){if(!o||typeof o!=='object'||!/^h[0-9a-f]{24}$/.test(String(id)))return null;const f={};
  for(const [k,v] of Object.entries(o.files||{}))if(HMF.test(k)&&v&&/^[A-Za-z0-9_-]{8,80}$/.test(String(v.id)))f[k]={id:String(v.id),bytes:+v.bytes||0};
  if(!f['research.txt'])return null;const c=o.counts&&typeof o.counts==='object'?o.counts:{},num=x=>Number.isFinite(+x)?+x:0;
  return {id:String(id),made:hmS(o.made),at:hmS(o.research_at),app:hmS(o.app),got:num(o.got),size:num(o.size),files:f,
    c:{rules:num(c.rules),my:num(c.my),A:num(c.A),B:num(c.B),trades:num(c.trades),images:num(c.images)}};}

/* ---------- đổi nguồn: Cloud (dựng sẵn trong trang) hoặc một lượt máy nhà ---------- */
function hmRow(run,R){const rows=D.datasets||[],i=rows.findIndex(x=>x&&x.id==='research');if(i<0)return;if(!HM.row)HM.row=Object.assign({},rows[i]);
  rows[i]=!run?Object.assign({},HM.row):Object.assign({},HM.row,{src:'mdscan.research chạy trên máy nhà (app Windows '+run.app+'), nhận lên Artifact '+hmT(run.got),
    fetched_vn:String(R.meta.at||''),n:R.rules.length,tfs:'khung D · '+Object.entries(R.meta.universe).map(([k,v])=>k+' '+((v&&v.n)||0)+' mã').join(' · '),note:'Sàng lọc thống kê; không phải khuyến nghị đầu tư'});}
function hmApply(R,run){if(!R){D.research=HM.cloud;hmRow(null);return;}
  const g=R.gal;g.urls=[];for(let i=0;i<g.n;i++){const f=run.files['gal_'+i+'.txt'];g.urls.push(f?'/_blob/'+f.id:'');}
  const u=k=>run.files[k]?'/_blob/'+run.files[k].id:'';R.home=1;R.trades_url=u('rs-trades.txt');R.mysig_url=u('rs-mysig.txt');R.src={kind:'home',id:run.id,made:run.made,got:run.got};
  D.research=R;hmRow(run,R);}
function hmRefresh(){try{if(window.SUD&&SUD.close)SUD.close();}catch(e){}
  try{if(window.RSV&&RSV.reset)RSV.reset();}catch(e){}
  try{if(SL.myReset)SL.myReset();}catch(e){}
  if(!D.research)['rs-box','gal-box'].forEach(id=>{const el=document.getElementById(id);if(el){el.hidden=true;el.innerHTML='';}});
  {const b=document.getElementById('su-score');if(b){b.hidden=true;b.innerHTML='';}}
  if(inited['backtest']){try{RSV.init();}catch(e){}try{if(window.WFV)WFV.init();}catch(e){}}
  if(inited['setup']){try{suScore();}catch(e){}}
  if(inited['phong-thu']){try{SL.myLoad().then(()=>{try{if(LB.cand){labSigFill();if(LB.tab==='bt')btPrep();}}catch(e){}});}catch(e){}}
  if(inited['du-lieu']){try{initData();}catch(e){}}
  hmBars();}
async function hmSaveCfg(src){if(!HM.db)return;try{await HM.db.doc('home_cfg/src').set({src,at:Date.now()});HM.cfg={src};}catch(e){}}
async function hmUse(id,quiet){
  if(id==='cloud'){hmApply(null);HM.act='cloud';if(!quiet)await hmSaveCfg('cloud');hmRefresh();return true;}
  const run=HM.runs.find(r=>r.id===id);if(!run)return false;
  HM.busy=true;HM.prog='Đang nạp kết quả máy nhà…';hmBars();
  try{const R=hmCheckR(await HMX.load('/_blob/'+run.files['research.txt'].id),null);hmApply(R,run);HM.act=id;if(!quiet)await hmSaveCfg(id);if(HM.kind==='err')hmSay('');}
  catch(e){hmApply(null);HM.act='cloud';hmSay('Không nạp được lượt máy nhà chạy '+run.at+' ('+hmErr(e)+') — đang hiện kết quả cloud.','err');}
  HM.busy=false;HM.prog='';hmRefresh();return HM.act===id;}
async function hmLoadRuns(){
  try{const s=await HM.db.collection('home_runs').orderBy('got','desc').limit(60).get();HM.runs=(s.docs||[]).map(d=>hmRun(d.data(),d.id)).filter(Boolean);}
  catch(e){HM.runs=[];hmSay('Không đọc được danh sách lượt máy nhà ('+hmErr(e)+').','err');}
  try{const c=await HM.db.doc('home_cfg/src').get();HM.cfg=c&&c.exists?c.data():null;}catch(e){HM.cfg=null;}}
function hmPick(){const c=HM.cfg&&String(HM.cfg.src||'');if(c==='cloud')return 'cloud';if(c&&HM.runs.some(r=>r.id===c))return c;return HM.runs.length?HM.runs[0].id:'cloud';}

/* ---------- nhận file từ máy nhà ---------- */
function hmSay(t,k){HM.msg=t||'';HM.kind=k||'';hmBars();}
async function hmImport(file){if(HM.busy||!file)return;HM.pend=null;
  if(!HM.as){hmSay('Chỉ người sửa được trang (Editor/Owner) mới nhận được kết quả vào kho của Artifact.','err');return;}
  HM.busy=true;HM.prog='Đang đọc '+file.name+'…';hmSay('');
  try{if(!/\.zip$/i.test(file.name))throw new Error('cần file .zip do app trên máy tạo (MarketDesk-ketqua-….zip)');
    const z=await hmUnzip(file),mb=await hmRead(z,'manifest.json');if(!mb)throw new Error('file .zip không có manifest.json — không phải gói kết quả của app');
    let M;try{M=JSON.parse(new TextDecoder().decode(mb));}catch(e){throw new Error('manifest.json hỏng');}
    if(!M||M.kind!=='md-ketqua'||M.v!==1||!M.files||typeof M.files!=='object')throw new Error('không phải gói kết quả backtest của Market Desk');
    const names=Object.keys(M.files),bad=names.filter(n=>!HMF.test(n));if(bad.length)throw new Error('gói có phần lạ: '+hmS(bad.slice(0,3).join(', ')));
    if(!M.files['research.txt']||!M.files['rs-trades.txt'])throw new Error('gói thiếu research.txt hoặc rs-trades.txt');
    const parts={};let tot=0,k=0;
    for(const n of names){k++;HM.prog='Kiểm mã sha256 '+k+'/'+names.length+' · '+n;hmBars();const w=M.files[n]||{},b=await hmRead(z,n);
      if(!b)throw new Error('thiếu phần '+n);if(b.length!==+w.bytes)throw new Error(n+': sai kích thước so với manifest');if(b.length>HM_MAX)throw new Error(n+': quá 20 MB, kho artifact không nhận');
      if(await hmSha(b)!==String(w.sha256||'').toLowerCase())throw new Error(n+': sai mã sha256 — file hỏng hoặc đã bị sửa');parts[n]=b;tot+=b.length;}
    HM.prog='Đọc thử nội dung…';hmBars();const td=new TextDecoder(),nGal=names.filter(n=>/^gal_/.test(n)).length;
    for(let i=0;i<nGal;i++)if(!parts['gal_'+i+'.txt'])throw new Error('kho ảnh thiếu phần gal_'+i+'.txt');
    const R=hmCheckR(hmClean(await gunzipB64(td.decode(parts['research.txt']))),nGal),TR=await gunzipB64(td.decode(parts['rs-trades.txt']));
    if(!TR||typeof TR!=='object'||Array.isArray(TR))throw new Error('rs-trades.txt không phải danh sách lệnh');
    const id='h'+(await hmSha(parts['research.txt'])).slice(0,24),dup=HM.runs.find(r=>r.id===id);
    if(dup){HM.busy=false;HM.prog='';hmSay('Lượt này đã có trên Artifact (nhận '+hmT(dup.got)+'). Đang chuyển sang xem lượt đó.','ok');await hmUse(id);return;}
    let use=null;try{use=(await HM.as.list()).usage;}catch(e){}
    if(use&&use.maxBytes&&use.bytes+tot>use.maxBytes)throw new Error('kho Artifact không đủ chỗ: cần '+hmMB(tot)+', còn '+hmMB(use.maxBytes-use.bytes)+'. Xóa bớt lượt cũ ở "Các lượt đã nhận".');
    if(use&&use.maxFiles&&use.files+names.length>use.maxFiles)throw new Error('kho Artifact sắp hết số file cho phép. Xóa bớt lượt cũ ở "Các lượt đã nhận".');
    HM.pend={M,parts,R,id,tot,name:hmS(file.name),use,n:names.length,c:{rules:R.rules.length,my:R.rules.filter(r=>r.pattern.startsWith('MY_')).length,
      A:R.rules.filter(r=>r.grade==='A').length,B:R.rules.filter(r=>r.grade==='B').length,trades:Object.values(TR).reduce((a,v)=>a+(Array.isArray(v)?v.length:0),0),
      images:Object.values(R.gal.of).reduce((a,v)=>a+(+v[1]||0),0),entries:R.entries.length,made:hmS(M.made),app:hmS(M.app),src:hmS((M.src&&M.src.research)||'')}};
    HM.busy=false;HM.prog='';hmSay('');}
  catch(e){HM.busy=false;HM.prog='';HM.pend=null;hmSay('Không nhận được: '+hmErr(e),'err');}}
async function hmUp(blob,type){for(let k=0;;k++){try{return await HM.as.upload(blob,{type});}
  catch(e){const c=e&&e.code;if(k<3&&(c==='rate_limited'||c==='store_unavailable'||c==='upstream_error')){await new Promise(r=>setTimeout(r,1500*(k+1)));continue;}throw e;}}}
async function hmCommit(){const P=HM.pend;if(!P||HM.busy)return;HM.busy=true;HM.msg='';const up={},names=Object.keys(P.parts);let sent=0,k=0;
  try{for(const n of names){k++;HM.prog='Đang lưu vào kho Artifact '+k+'/'+names.length+' · '+n+' · '+hmMB(sent)+' / '+hmMB(P.tot);hmBars();
      const t=/\.md$/.test(n)?'text/markdown':'text/plain',r=await hmUp(new Blob([P.parts[n]],{type:t}),t);up[n]={id:String(r.id),bytes:P.parts[n].length,sha256:String(P.M.files[n].sha256)};sent+=P.parts[n].length;}
    HM.prog='Ghi bản ghi…';hmBars();
    const doc={v:1,made:P.c.made,research_at:String(P.R.meta.at||''),app:P.c.app,src:P.c.src,got:Date.now(),size:P.tot,
      counts:{rules:P.c.rules,my:P.c.my,A:P.c.A,B:P.c.B,trades:P.c.trades,images:P.c.images,entries:P.c.entries},files:up};
    for(let t=0;;t++){try{await HM.db.doc('home_runs/'+P.id).set(doc);break;}catch(e){if(t<1&&e&&e.code==='unavailable'){await new Promise(r=>setTimeout(r,1200));continue;}throw e;}}}
  catch(e){/* lỗi giữa chừng: dọn những phần vừa lưu để kho không giữ file mồ côi */
    for(const v of Object.values(up)){try{await HM.as.delete(v.id);}catch(x){}}
    HM.busy=false;HM.prog='';hmSay('Lưu lên Artifact hỏng ('+hmErr(e)+'). Đã dọn phần đã lưu dở; kết quả đang xem không đổi.','err');return;}
  HM.pend=null;HM.busy=false;HM.prog='';await hmLoadRuns();const ok=await hmUse(P.id);
  if(ok)hmSay('Đã nhận lượt chạy '+String(P.R.meta.at||'')+' từ máy nhà ('+hmMB(P.tot)+'). Setup của tôi, Backtest › Nghiên cứu lặp, Kho ảnh entry và tín hiệu ★ ở Phòng thử đang dùng kết quả này — mở ở máy khác cũng thấy.','ok');}
async function hmDel(id){const run=HM.runs.find(r=>r.id===id);if(!run||!HM.as||HM.busy)return;HM.busy=true;HM.del='';HM.prog='Đang xóa lượt chạy '+run.at+'…';hmBars();let bad=0;
  for(const f of Object.values(run.files)){try{await HM.as.delete(f.id);}catch(e){bad++;}}
  try{await HM.db.doc('home_runs/'+id).delete();}catch(e){HM.busy=false;HM.prog='';hmSay('Không xóa được bản ghi ('+hmErr(e)+').','err');return;}
  HM.busy=false;HM.prog='';await hmLoadRuns();if(HM.act===id)await hmUse(hmPick(),true);
  hmSay('Đã xóa lượt chạy '+run.at+' khỏi kho Artifact'+(bad?' ('+bad+' file không xóa được — có thể đã xóa trước đó)':'')+'.','ok');}
async function hmReport(run){const f=run&&run.files[ 'BAO_CAO_NGHIEN_CUU.md'];if(!f)return;let dl=document.getElementById('hrx-rep');
  if(!dl){dl=document.createElement('dialog');dl.id='hrx-rep';dl.className='hrx-dlg';dl.innerHTML='<header><b></b><button type="button" class="v3-btn" data-x>Đóng</button></header><pre></pre>';document.body.appendChild(dl);
    dl.querySelector('[data-x]').onclick=()=>dl.close();dl.addEventListener('click',e=>{if(e.target===dl)dl.close();});}
  dl.querySelector('b').textContent='Báo cáo nghiên cứu · máy nhà · chạy '+run.at;const pre=dl.querySelector('pre');pre.textContent='Đang tải…';
  try{dl.showModal();}catch(e){dl.setAttribute('open','');}
  try{const r=await fetch('/_blob/'+f.id,{credentials:'same-origin'});if(!r.ok)throw new Error('HTTP '+r.status);pre.textContent=await r.text();}catch(e){pre.textContent='Không tải được báo cáo ('+hmErr(e)+').';}}

/* ---------- app Windows: gói kết quả ---------- */
async function hmPost(path,body){const a=window.MDAPP,r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','X-MarketDesk-Token':a.token},body:JSON.stringify(body)});
  let j=null;try{j=await r.json();}catch(e){}if(!r.ok&&!(j&&'ok' in j))throw new Error((j&&j.err)||('HTTP '+r.status));return j||{};}
async function hmPack(){if(HM.busy)return;HM.busy=true;HM.pack=null;HM.prog='Đang gói kết quả (đọc trang, kho ảnh, danh sách lệnh)…';hmSay('');
  try{const r=await hmPost('/__app/sync',{op:'export',kind:'artifact'});HM.busy=false;HM.prog='';
    if(!r.ok){hmSay(r.err||'Không gói được.','err');return;}HM.pack=r;
    hmSay('Đã gói '+r.name+' ('+nf(r.mb,1)+' MB · '+nf((r.dem||{}).rules,0)+' quy tắc · '+nf((r.dem||{}).trades,0)+' lệnh · '+nf((r.dem||{}).images,0)+' ảnh lệnh). Bước tiếp: mở Artifact › Backtest › "Nhận kết quả từ máy nhà…" và chọn file này.','ok');
    try{await hmPost('/__app/open',{what:'export_file',name:r.name});}catch(e){}}
  catch(e){HM.busy=false;HM.prog='';hmSay('Không gọi được app ('+hmErr(e)+').','err');}}

/* ---------- thanh trên trang Backtest và Setup của tôi ---------- */
function hmArtHtml(where){const R=D.research,home=!!(R&&R.home),cur=home?HM.runs.find(r=>r.id===HM.act):null,cl=HM.cloud,top=HM.runs[0];
  const cnt=R?R.rules.length+' quy tắc · '+R.rules.filter(r=>String(r.pattern).startsWith('MY_')).length+' setup ★'+(R.gal&&R.gal.of?' · '+nf(Object.values(R.gal.of).reduce((a,v)=>a+(+v[1]||0),0),0)+' ảnh lệnh':''):'trang chưa có kết quả nghiên cứu';
  const alt=cur||top;
  let h='<div class="hrx-in"><div class="hrx-l"><span class="hrx-eb">Kết quả nghiên cứu đang xem</span><b class="hrx-now'+(home?' home':'')+'">'+(home?'Máy nhà · chạy '+esc(R.meta.at):'Cloud'+(cl?' · chạy '+esc(cl.meta&&cl.meta.at):''))+'</b><small>'+esc(cnt)+'</small></div>'+
    (alt?'<div class="seg hrx-seg" role="group" aria-label="Nguồn kết quả nghiên cứu"><button type="button" data-hm-src="cloud" aria-pressed="'+!home+'"'+(cl?'':' disabled')+'>Cloud</button><button type="button" data-hm-src="'+esc(alt.id)+'" aria-pressed="'+home+'">Máy nhà · '+esc(alt.at)+'</button></div>':'')+
    (HM.as?'<button type="button" class="v3-btn gold" data-hm="pick"'+(HM.busy?' disabled':'')+'>Nhận kết quả từ máy nhà…</button>':'')+
    (HM.runs.length?'<button type="button" class="v3-btn" data-hm="list" aria-expanded="'+HM.list+'">Các lượt đã nhận ('+HM.runs.length+')</button>':'')+'</div>';
  if(HM.prog)h+='<p class="hrx-prog" role="status"><i></i>'+esc(HM.prog)+'</p>';
  if(HM.msg)h+='<p class="hrx-msg '+esc(HM.kind)+'" role="'+(HM.kind==='err'?'alert':'status')+'">'+esc(HM.msg)+'</p>';
  const P=HM.pend;
  if(P){const c=P.c,U2=P.R.meta.universe;h+='<div class="hrx-pend"><b>Gói kết quả từ máy nhà: '+esc(P.name)+'</b><ul>'+
      '<li>Chạy nghiên cứu lúc <b>'+esc(P.R.meta.at)+'</b> · gói lúc '+hmT(c.made)+' · app '+esc(c.app)+(c.src==='saved'?' · <span class="down">lần cập nhật đó dùng lại kết quả đã lưu</span>':'')+'</li>'+
      '<li><b>'+nf(c.rules,0)+'</b> quy tắc (A '+c.A+' · B '+c.B+' · '+c.my+' setup ★) · <b>'+nf(c.trades,0)+'</b> lệnh · <b>'+nf(c.images,0)+'</b> ảnh lệnh · '+nf(c.entries,0)+' điểm vào gần nhất</li>'+
      '<li>Dữ liệu: '+Object.entries(U2).map(([k,v])=>esc(HMK[k]||k)+' '+nf((v&&v.n)||0,0)+' mã tới '+esc((v&&v.last)||'?')).join(' · ')+'</li>'+
      '<li>'+P.n+' phần · <b>'+hmMB(P.tot)+'</b> · sha256 khớp từng phần'+(P.use&&P.use.maxBytes?' · kho Artifact đã dùng '+hmMB(P.use.bytes)+' / '+hmMB(P.use.maxBytes):'')+'</li></ul>'+
      '<div class="hrx-acts"><button type="button" class="v3-btn pri" data-hm="commit"'+(HM.busy?' disabled':'')+'>Đưa lên Artifact và xem</button><button type="button" class="v3-btn" data-hm="cancel"'+(HM.busy?' disabled':'')+'>Hủy</button></div></div>';}
  if(HM.list&&HM.runs.length){h+='<div class="hrx-list"><table><thead><tr><th>Chạy nghiên cứu</th><th>Nhận lên</th><th class="r">Quy tắc</th><th class="r">Lệnh</th><th class="r">Ảnh lệnh</th><th class="r">Dung lượng</th><th></th></tr></thead><tbody>'+
      HM.runs.map(r=>'<tr'+(r.id===HM.act?' class="on"':'')+'><td>'+esc(r.at)+(r.id===HM.act?' <small>đang xem</small>':'')+'</td><td>'+hmT(r.got)+'</td><td class="r">'+nf(r.c.rules,0)+'</td><td class="r">'+nf(r.c.trades,0)+'</td><td class="r">'+nf(r.c.images,0)+'</td><td class="r">'+hmMB(r.size)+'</td><td class="hrx-ra">'+
        (r.id===HM.act?'':'<button type="button" data-hm-src="'+esc(r.id)+'">Xem</button>')+(r.files['BAO_CAO_NGHIEN_CUU.md']?'<button type="button" data-hm-rep="'+esc(r.id)+'">Báo cáo</button>':'')+
        (HM.as?'<button type="button" class="hrx-x" data-hm-del="'+esc(r.id)+'">'+(HM.del===r.id?'Bấm lần nữa để xóa hẳn':'Xóa')+'</button>':'')+'</td></tr>').join('')+'</tbody></table>'+
      '<p class="hrx-foot">Xóa là xóa hẳn khỏi kho của Artifact (không khôi phục được); file .zip trên máy nhà vẫn còn để nhận lại.</p></div>';}
  if(!HM.runs.length&&!P)h+='<p class="hrx-hint">Chưa có lượt nào từ máy nhà. Trong app trên máy: chạy <b>Dữ liệu › Cập nhật đầy đủ</b>, rồi Backtest › <b>Gói kết quả để đưa lên Artifact</b>; chọn file .zip đó ở nút trên'+(HM.as?' hoặc kéo thả vào thanh này':'')+'.</p>';
  if(home&&where==='bt')h+='<p class="hrx-hint">Bảng <b>Nghiên cứu lặp</b>, <b>Kho ảnh entry</b>, <b>Setup của tôi</b> và tín hiệu ★ ở Phòng thử dùng lượt máy nhà. <b>Vòng lặp walk-forward, Mô phỏng vốn, Đặt stop</b> vẫn là kết quả cloud'+(cl&&cl.meta?' (chạy '+esc(cl.meta.at)+')':'')+'.</p>';
  if(where==='bt')h+='<p class="hrx-foot">Kết quả backtest mô phỏng trên dữ liệu quá khứ (đã trừ phí, chưa tính trượt giá và vốn nếu chưa mô phỏng); chưa kiểm chứng bằng giao dịch thật; không phải khuyến nghị đầu tư.</p>';
  return h;}
function hmAppHtml(){const R=D.research,P=HM.pack;
  let h='<div class="hrx-in"><div class="hrx-l"><span class="hrx-eb">Kết quả backtest trên máy này</span><b class="hrx-now home">'+(R?'Chạy '+esc(R.meta&&R.meta.at):'Chưa có kết quả nghiên cứu')+'</b><small>'+(R?nf(R.rules.length,0)+' quy tắc'+(R.gal&&R.gal.of?' · '+nf(Object.values(R.gal.of).reduce((a,v)=>a+(+v[1]||0),0),0)+' ảnh lệnh':''):'Bấm Dữ liệu › Cập nhật đầy đủ để chạy')+'</small></div>'+
    '<button type="button" class="v3-btn gold" data-hm="pack"'+(HM.busy||!R?' disabled':'')+'>Gói kết quả để đưa lên Artifact</button>'+
    (P?'<button type="button" class="v3-btn" data-hm="reveal">Mở thư mục chứa file</button><button type="button" class="v3-btn" data-hm="openart">Mở Artifact</button>':'')+'</div>';
  if(HM.prog)h+='<p class="hrx-prog" role="status"><i></i>'+esc(HM.prog)+'</p>';
  if(HM.msg)h+='<p class="hrx-msg '+esc(HM.kind)+'" role="'+(HM.kind==='err'?'alert':'status')+'">'+esc(HM.msg)+'</p>';
  h+='<details class="hrx-how"><summary>Cách đưa kết quả và ảnh lệnh từ máy này lên Artifact</summary><ol><li>Chạy <b>Dữ liệu › Cập nhật đầy đủ</b> (tải nến rồi chạy nghiên cứu trên máy).</li>'+
    '<li>Bấm <b>Gói kết quả để đưa lên Artifact</b> — app tạo <code>MarketDesk-ketqua-….zip</code> (bảng quy tắc, từng lệnh, tín hiệu ★, kho ảnh entry) và mở thư mục chứa file.</li>'+
    '<li>Bấm <b>Mở Artifact</b> (trình duyệt đã đăng nhập claude.ai) › Backtest › <b>Nhận kết quả từ máy nhà…</b> › chọn file đó, hoặc kéo thả file vào thanh này trên Artifact.</li>'+
    '<li>Trang kiểm mã sha256 từng phần rồi lưu vào kho của Artifact; điện thoại mở Artifact cũng thấy. App không gửi gì lên mạng và không giữ mật khẩu hay khóa.</li></ol></details>';
  return h;}
function hmMount(id,where){let el=document.getElementById(id);if(el)return el;
  const anchor=where==='bt'?document.querySelector('#v-backtest > .v3-hd'):document.getElementById('su-score');if(!anchor)return null;
  el=document.createElement('section');el.id=id;el.className='hrx';el.setAttribute('aria-label','Kết quả backtest từ máy nhà');
  el.innerHTML='<div class="hrx-body"></div><input type="file" class="hrx-file" accept=".zip,application/zip" hidden tabindex="-1" aria-hidden="true">';
  if(where==='bt')anchor.after(el);else anchor.before(el);
  el.addEventListener('click',hmClick);el.addEventListener('change',e=>{const f=e.target.closest('.hrx-file');if(f&&f.files&&f.files[0]){const x=f.files[0];f.value='';hmImport(x);}});
  el.addEventListener('dragover',e=>{if(HM.mode!=='art'||!HM.as)return;e.preventDefault();e.stopPropagation();el.classList.add('drag');});
  el.addEventListener('dragleave',()=>el.classList.remove('drag'));
  el.addEventListener('drop',e=>{if(HM.mode!=='art'||!HM.as)return;e.preventDefault();e.stopPropagation();el.classList.remove('drag');const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f)hmImport(f);});
  return el;}
function hmBars(){if(HM.mode==='off')return;[['hrx-bt','bt'],['hrx-su','su']].forEach(([id,w])=>{const el=hmMount(id,w);if(el)el.firstChild.innerHTML=HM.mode==='app'?hmAppHtml():hmArtHtml(w);});}
async function hmClick(e){const b=e.target.closest('button');if(!b||b.disabled)return;const bar=e.currentTarget,a=b.dataset.hm;
  if(b.dataset.hmSrc){if(HM.busy)return;const id=b.dataset.hmSrc;if(id!==HM.act)await hmUse(id);return;}
  if(b.dataset.hmRep){hmReport(HM.runs.find(r=>r.id===b.dataset.hmRep));return;}
  if(b.dataset.hmDel){const id=b.dataset.hmDel;if(HM.del!==id){HM.del=id;hmBars();setTimeout(()=>{if(HM.del===id){HM.del='';hmBars();}},5000);return;}await hmDel(id);return;}
  if(a==='pick'){const f=bar.querySelector('.hrx-file');if(f)f.click();}
  else if(a==='list'){HM.list=!HM.list;hmBars();}
  else if(a==='commit')await hmCommit();
  else if(a==='cancel'){HM.pend=null;hmSay('Đã hủy — chưa lưu gì lên Artifact.');}
  else if(a==='pack')await hmPack();
  else if(a==='reveal'&&HM.pack){try{await hmPost('/__app/open',{what:'export_file',name:HM.pack.name});}catch(err){hmSay('Không mở được thư mục.','err');}}
  else if(a==='openart'){try{const r=await hmPost('/__app/open',{what:'artifact'});if(!r.ok)hmSay('Không mở được trình duyệt — mở Artifact Market Desk bằng tay.','err');}catch(err){hmSay('Không mở được trình duyệt.','err');}}}
async function hmStart(){const a=window.MDAPP;
  if(a&&a.app&&a.token){HM.mode='app';hmBars();return;}
  if(!(window.claude&&typeof claude.use==='function'))return;
  let db=null,as=null;try{[db,as]=await Promise.all([claude.use('db').catch(()=>null),claude.use('assets').catch(()=>null)]);}catch(e){}
  if(!db)return;HM.mode='art';HM.db=db;HM.as=as;HM.cloud=D.research||null;
  await hmLoadRuns();const want=hmPick();if(want!=='cloud')await hmUse(want,true);else hmBars();}
/* cho phép thử tự động (webapp/tests/test_home_results.py) */
HM.R=()=>D.research;HM.my=()=>SL.myLoad();window.__HM=HM;
/* app Windows chèn mã (MDAPP.token) ở CUỐI trang, sau khối mã này → chờ trang đọc xong rồi mới xét chế độ */
{const go=()=>{hmStart().catch(()=>{});};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go,{once:true});else Promise.resolve().then(go);}
