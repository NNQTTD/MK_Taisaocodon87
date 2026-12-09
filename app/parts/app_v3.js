/* ============================================================ */
/* V3: Setup của tôi (Entry) · Backtest 79 nhóm · Phòng thử · ⌘K  */
/* ============================================================ */
const ENT={d:D.entry||null,pack:null,trades:null,loading:null};
/* 09/12/2026: smooth() được gọi ở app_v3.js và nf.js nhưng KHÔNG được định nghĩa ở đâu → nút "Xem lệnh", các thẻ tin… lọc xong
   ném lỗi trước khi cuộn, người dùng bấm mà không thấy gì. Tôn trọng tùy chọn giảm chuyển động của máy. */
const smooth=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';}catch(e){return 'auto';}};
if(MK.ind.ent===undefined)MK.ind.ent=1;
const EVC={DUONG:['Hơn ngẫu nhiên','--up'],AM:['Kém ngẫu nhiên','--down'],'CHUA-KET-LUAN':['Chưa kết luận','--warn'],'N-nho':['Mẫu nhỏ (n<30)','--muted']};
const MKTV={Coin:'Coin','Cổ phiếu VN':'Cổ phiếu VN',Forex:'Forex','Vàng XAUUSD':'Vàng'};
const f2=(v,d)=>v==null||isNaN(v)?'–':(v>0?'+':v<0?'−':'')+nf(Math.abs(v),d==null?2:d);
const fR=v=>f2(v,2)+'R';
function loadEntry(){if(ENT.trades)return Promise.resolve(ENT);if(ENT.loading)return ENT.loading;
  ENT.loading=(async()=>{const el=document.getElementById('entry-pack');if(!el)throw new Error('Trang chưa có gói dữ liệu Entry.');
    const p=await gunzipB64(el.textContent);ENT.pack=p;const c=p.trades,n=c.id.length,T=new Array(n);
    for(let i=0;i<n;i++)T[i]={i,group:c._g[c.g[i]],code:c._code[c.code[i]],side:c.side[i],mkt:c._mkt[c.mkt[i]],sym:c._sym[c.sym[i]],tf:c._tf[c.tf[i]],sig:c.sig[i],ent:c.ent[i],ext:c.ext[i],
      entry:c.entry[i],stop:c.stop[i],exit:c.exit[i],why:c._why[c.why[i]],hold:c.hold[i],R:c.R[i],ret:c.ret[i],ctrl:c.ctrl[i],ph:c._ph[c.ph[i]],reason:c.reason[i],partial:c.partial[i],id:c.id[i]};
    ENT.trades=T;return ENT;})();ENT.loading.catch(()=>{ENT.loading=null;});return ENT.loading;}
const ENTMKT={crypto:'Coin',vn:'Cổ phiếu VN',fx:'Forex',gold:'Vàng'};
const entSym=t=>t.mkt==='crypto'||t.mkt==='vn'?t.sym:t.mkt==='gold'?'XAUUSD':t.sym;
function entOpen(t){const s=entSym(t);if(!U[s]){return false;}MK.focus=t.ent.slice(0,10);go('#/thi-truong/'+encodeURIComponent(s)+'/1d');return true;}

/* ---------- markdown gọn (quy tắc, báo cáo) ---------- */
function md(src){const L=String(src||'').replace(/\r/g,'').split('\n'),out=[];let i=0;
  const inl=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g,'$1<em>$2</em>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  while(i<L.length){let l=L[i];
    if(/^```/.test(l)){const b=[];i++;while(i<L.length&&!/^```/.test(L[i]))b.push(L[i++]);i++;out.push('<pre><code>'+esc(b.join('\n'))+'</code></pre>');continue;}
    let m;if((m=l.match(/^(#{1,4})\s+(.*)/))){const k=Math.min(3,m[1].length);out.push('<h'+k+'>'+inl(m[2])+'</h'+k+'>');i++;continue;}
    if(/^\s*(---|\*\*\*)\s*$/.test(l)){out.push('<hr>');i++;continue;}
    if(/^\|/.test(l)){const rows=[];while(i<L.length&&/^\|/.test(L[i]))rows.push(L[i++]);const cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
      const body=rows.filter((r,j)=>!(j===1&&/^\|?\s*:?-{2,}/.test(r)));out.push('<table><thead><tr>'+cells(body[0]).map(c=>'<th>'+inl(c)+'</th>').join('')+'</tr></thead><tbody>'+body.slice(1).map(r=>'<tr>'+cells(r).map(c=>'<td>'+inl(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>');continue;}
    if(/^\s*[-*]\s+/.test(l)||/^\s*\d+[.)]\s+/.test(l)){const ol=/^\s*\d+[.)]/.test(l),it=[];while(i<L.length&&(/^\s*[-*]\s+/.test(L[i])||/^\s*\d+[.)]\s+/.test(L[i])||(/^\s{2,}\S/.test(L[i])&&it.length))){const x=L[i++];if(/^\s{2,}\S/.test(x)&&!/^\s*([-*]|\d+[.)])\s+/.test(x))it[it.length-1]+=' '+x.trim();else it.push(x.replace(/^\s*([-*]|\d+[.)])\s+/,''));}
      out.push((ol?'<ol>':'<ul>')+it.map(x=>'<li>'+inl(x)+'</li>').join('')+(ol?'</ol>':'</ul>'));continue;}
    if(/^>\s?/.test(l)){const b=[];while(i<L.length&&/^>\s?/.test(L[i]))b.push(L[i++].replace(/^>\s?/,''));out.push('<blockquote>'+inl(b.join(' '))+'</blockquote>');continue;}
    if(!l.trim()){i++;continue;}
    const p=[];while(i<L.length&&L[i].trim()&&!/^(#{1,4}\s|```|\||\s*[-*]\s|\s*\d+[.)]\s|>)/.test(L[i]))p.push(L[i++]);out.push('<p>'+inl(p.join(' '))+'</p>');}
  return out.join('');}
function drawer(title,sub,html){const w=document.createElement('div');w.className='v3-drawer';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',title);
  w.innerHTML='<div class="v3-drawer-b"><div class="v3-drawer-h"><div><div class="v3-hd" style="margin:0"><span class="eb">'+esc(sub)+'</span></div><h2 style="margin:6px 0 0;font:400 22px/1.2 var(--serif);color:var(--strong)">'+esc(title)+'</h2></div><button type="button" class="v3-btn" data-x>Đóng</button></div><div class="v3-drawer-c">'+html+'</div></div>';
  const close=()=>{w.remove();document.removeEventListener('keydown',k);};const k=e=>{if(e.key==='Escape'){e.preventDefault();close();}};   /* preventDefault: để nav.js không lùi trang (09/12/2026) */
  w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-x]'))close();});document.addEventListener('keydown',k);document.body.append(w);w.querySelector('[data-x]').focus();return w;}
window.ENTV={openDoc:id=>openDoc(id)};   /* cho ngăn chi tiết setup (fin.js) mở quy tắc gốc */
async function openDoc(id){try{await loadEntry();}catch(e){return;}const d=ENT.pack.docs.find(x=>x.id===id);if(!d)return;
  drawer(d.title,(d.kind==='Quy tắc'?'Quy tắc gốc':'Báo cáo')+' · '+d.path,'<div class="md">'+md(d.md)+'</div><p class="src" style="margin-top:24px">Nguồn: repo NNQTTD/trading-screener-Quang, '+esc(d.path)+'. Nội dung do người dùng và các phiên Claude trước viết; số liệu trong bài theo ngày ghi trong bài.</p>');}

/* ---------- biểu đồ rừng (chênh lệch R so với ngẫu nhiên, dải 95%) ---------- */
function forest(box,rows,opt){opt=opt||{};const W=Math.max(320,box.clientWidth||640),rowH=26,T=26,B=26,L=Math.min(300,Math.max(180,W*.36)),R=58,H=T+B+rows.length*rowH;
  const vals=rows.flatMap(r=>[r.lo,r.hi,r.delta]).filter(v=>v!=null&&isFinite(v));const lo=Math.min(-.5,...vals),hi=Math.max(.5,...vals);const tk=niceTicks(lo,hi,5);const a=tk[0],b=tk[tk.length-1];
  const x=v=>L+(v-a)/(b-a)*(W-L-R);const g=sv('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':opt.label||'Chênh lệch R so với ngẫu nhiên'});
  tk.forEach(t=>{g.append(sv('line',{x1:x(t),x2:x(t),y1:T-6,y2:H-B+4,class:t===0?'zero':'grid'}));g.append(sv('text',{x:x(t),y:H-8,'text-anchor':'middle'},(t>0?'+':'')+nf(t,t%1?1:0)));});
  g.append(sv('text',{x:x(0),y:12,'text-anchor':'middle'},'0 = bằng ngẫu nhiên'));
  rows.forEach((r,i)=>{const y=T+i*rowH+rowH/2,ev=EVC[r.ev]||['',' --muted'],c=css(ev[1].trim());
    const lab=sv('text',{x:0,y:y+4,class:'lab'},(r.label||r.pattern).slice(0,44));g.append(lab);
    g.append(sv('text',{x:L-8,y:y+4,'text-anchor':'end'},'n '+r.n));
    if(r.lo!=null&&r.hi!=null)g.append(sv('line',{x1:x(Math.max(a,r.lo)),x2:x(Math.min(b,r.hi)),y1:y,y2:y,stroke:c,'stroke-width':2,'stroke-linecap':'round',opacity:.8}));
    const dot=sv('circle',{cx:x(r.delta),cy:y,r:4.5,fill:c,stroke:css('--surface'),'stroke-width':2});dot.dataset.tip=(r.label||r.pattern)+'|'+f2(r.delta)+'R so với ngẫu nhiên|dải 95% ['+f2(r.lo)+'; '+f2(r.hi)+'] · R TB '+f2(r.meanR)+' · n '+r.n+'|'+(EVC[r.ev]||[r.ev])[0];g.append(dot);
    g.append(sv('text',{x:W-R+8,y:y+4,style:'fill:var(--strong);font-weight:600'},f2(r.delta)));});
  box.innerHTML='';box.append(g);nxBindTip(box,d=>{const [a1,b1,c1,d1]=d.split('|');return '<b>'+esc(a1)+'</b><br>'+b1+'<br><span class="muted">'+c1+'</span><br>'+d1;});}
const evPill=ev=>{const e=EVC[ev]||[ev,'--muted'];return '<span class="v3-ev" style="--c:var('+e[1]+')"><i></i>'+e[0]+'</span>';};

/* ---------- SETUP CỦA TÔI ---------- */
/* bản 4.23: bảng điểm setup của bạn trên toàn bộ universe (vòng nghiên cứu mới nhất, D.research), đặt đầu trang cho dễ thấy */
const SUN={MMR:'MA20 + MACD + RSI',MMRA:'MA20 + MACD + RSI + ADX > 25',T0:'Chạm EMA33 trong cờ, vào ngay',TA:'Chạm EMA33 trong cờ, chờ kích hoạt',P2:'P2 tiến sát EMA200 từ dưới',B:'B cắt lên EMA200',P3:'P3 retest EMA200 (stop hẹp)',P3W:'P3 retest EMA200 (stop rộng)',FLG:'Cờ nén breakout'},
  SUK={vn:'Việt Nam',us:'Mỹ',crypto:'Coin',fx:'FX, vàng'},SUV={A:['Đứng vững ngoài mẫu','--up'],B:['Dương, chưa chắc','--warn'],C:['Không hơn ngẫu nhiên','--down'],'?':['Chưa đủ dữ liệu','--muted']};
function suScore(){const R=D.research,box=$('su-score');if(!box||!R||!R.rules)return;const rs=R.rules.filter(r=>r.pattern.startsWith('MY_'));if(!rs.length)return;
  const ord={A:0,B:1,'?':2,C:3},xs=v=>v==null?'–':(v>0?'+':v<0?'−':'')+nf(Math.abs(v),2)+'R';
  rs.sort((a,b)=>ord[a.grade]-ord[b.grade]||((b.final.test.R??-9)-(a.final.test.R??-9)));const nA=rs.filter(r=>r.grade==='A').length,nB=rs.filter(r=>r.grade==='B').length,best=rs.find(r=>(r.final.test.R||0)>0&&r.grade!=='C');
  const U2=R.meta.universe||{};
  /* bản 19/11/2026: bảng gọn, mỗi setup một dòng (trước là thẻ cao ~66 px, 21 thẻ ~1.400 px, khung hẹp vỡ cột);
     thêm R/lệnh 2 giai đoạn chọn bộ lọc (≤2021, 2022–23) và dải tin cậy 95% của phần hơn ngẫu nhiên từ 2024 */
  const SUM={vn:'VN',us:'Mỹ',crypto:'Coin',fx:'FX, vàng'},cR=v=>(v||0)>0?'up':(v||0)<0?'down':'';
  const ci=t=>{if(t.lo==null||t.hi==null)return '';const W=96,sc=v=>Math.max(1,Math.min(W-1,W/2+v*W/1.6));
    return '<svg class="su-ci" viewBox="0 0 '+W+' 12" role="img" aria-label="Dải tin cậy 95% so với ngẫu nhiên: '+xs(t.lo)+' đến '+xs(t.hi)+'"><line x1="'+W/2+'" x2="'+W/2+'" y1="0" y2="12" class="z"/><line x1="'+sc(t.lo)+'" x2="'+sc(t.hi)+'" y1="6" y2="6" class="w '+(t.lo>0?'up':t.hi<0?'down':'')+'"/><circle cx="'+sc(t.x||0)+'" cy="6" r="2.8" class="'+cR(t.x)+'"/></svg>';};
  const per=s=>s&&s.n?'<span class="'+cR(s.R)+'">'+xs(s.R)+'</span><small>'+nf(s.n,0)+'</small>':'<span class="muted">–</span>';
  box.hidden=false;box.innerHTML='<header><div><span class="eb">Bảng điểm setup của bạn · backtest trên toàn bộ dữ liệu · chạy '+esc(R.meta.at)+'</span>'+
    '<h2>'+(nA?nA+' setup đứng vững':'Chưa setup nào đứng vững')+' · '+nB+' dương nhưng chưa chắc · '+(rs.length-nA-nB)+' yếu hoặc chưa đủ dữ liệu</h2>'+
    (best?'<p class="tx-lead">Tốt nhất 2024 → nay: <b>'+esc(SUN[best.pattern.replace(/^MY_|_SELL$/g,'')]||best.pattern)+(best.pattern.endsWith('_SELL')?' (Sell)':'')+' · '+SUK[best.market]+'</b> <b class="'+cR(best.final.test.R)+'">'+xs(best.final.test.R)+'</b>/lệnh.</p>':'')+
    '<div class="tx-chips">'+Object.keys(U2).filter(k=>SUK[k]&&rs.some(r=>r.market===k)).map(k=>'<span><b>'+SUK[k]+'</b> '+nf(U2[k].n,0)+' mã</span>').join('')+'<span>khung <b>D</b></span><span>chốt <b>2R · 3R · MA20</b></span><span>chọn ≤2021 → xác nhận 2022–23 → <b>chấm 2024 → nay</b></span></div></div>'+
    '<button type="button" class="v3-btn gold" data-su-gal="my">Xem ảnh mọi lệnh ›</button></header>'+
    '<div class="su-tw"><table class="su-t"><thead><tr><th></th><th>Setup · thị trường · chốt · bộ lọc</th>'+
    '<th class="r" title="R trung bình mỗi lệnh sau phí, giai đoạn 2024 → nay">2024→ R</th><th class="r">Thắng</th><th class="r" title="R hơn lệnh ngẫu nhiên cùng mã, cùng tháng, cùng stop">So NN</th>'+
    '<th class="su-cic" title="Dải tin cậy 95% của phần hơn ngẫu nhiên (vạch giữa = bằng ngẫu nhiên)">Dải 95%</th><th class="r">Lệnh</th>'+
    '<th class="r su-p" title="R/lệnh và số lệnh, giai đoạn chọn bộ lọc">≤2021</th><th class="r su-p" title="R/lệnh và số lệnh, giai đoạn xác nhận">2022–23</th><th>Kết luận</th></tr></thead><tbody>'+
    rs.map(r=>{const t=r.final.test||{},v=r.grade==='B'&&!((t.R||0)>0)?['Lỗ dù hơn NN','--down']:SUV[r.grade]||SUV['?'],code=r.pattern.replace(/^MY_|_SELL$/g,''),sell=r.pattern.endsWith('_SELL');
      const flt=r.filter&&r.filter.indexOf('không lọc')<0?r.filter:'',ex=r.rr?r.rr+'R':/^M20/.test(r.mgmt||'')?'thoát MA20':'?',sub=SUM[r.market]+' · '+ex+(flt?' · '+flt.replace(/\s*\([^)]*\)/g,''):''),nm=(SUN[code]||code)+(sell?' · Sell':'');
      return '<tr class="g-'+(r.grade==='?'?'q':r.grade)+'" data-su-gal="'+esc(r.rid)+'" tabindex="0" style="--c:var('+v[1]+')" title="'+esc(nm+' · '+SUM[r.market]+' · '+ex+(flt?' · '+flt:'')+(r.note?'\n'+r.note:''))+'\nBấm để xem chi tiết">'+
        '<td><i class="su-g">'+r.grade+'</i></td><td class="su-n"><b>'+esc(nm)+'</b><small>'+esc(sub)+'</small></td>'+
        '<td class="r"><b class="'+cR(t.R)+'">'+xs(t.R)+'</b></td><td class="r">'+(t.win!=null?nf(t.win,0)+'%':'–')+'</td><td class="r '+cR(t.x)+'">'+xs(t.x)+'</td>'+
        '<td class="su-cic">'+ci(t)+'</td><td class="r">'+(t.n!=null?nf(t.n,0):'–')+'</td>'+
        '<td class="r su-p">'+per(r.final.train)+'</td><td class="r su-p">'+per(r.final.valid)+'</td><td class="su-v"><i></i>'+v[0]+'</td></tr>';}).join('')+'</tbody></table></div>'+
    '<dl class="tx-def su-sn"><dt>A</dt><dd>hơn lệnh ngẫu nhiên <b>ở cả 3 giai đoạn</b> và có lãi sau phí từ 2024</dd><dt>B</dt><dd>dương nhưng chưa chắc</dd><dt>C</dt><dd>không hơn ngẫu nhiên</dd><dt>?</dt><dd>dưới 30 lệnh</dd><dt>NN</dt><dd>lệnh ngẫu nhiên đối chứng</dd></dl>'+
    '<ul class="tx-k"><li>Setup theo xu hướng (T0, TA, P3) chỉ tính khi <b>MA20 và MA50 cùng dốc</b> theo chiều lệnh.</li><li><b>Chỉ mã đang niêm yết</b>; chưa tính T+2,5 của Việt Nam. Không phải khuyến nghị đầu tư.</li></ul>';
  box.onkeydown=e=>{const b=(e.key==='Enter'||e.key===' ')&&e.target.closest('tr[data-su-gal]');if(b){e.preventDefault();b.click();}};
  /* 09/12/2026: bấm một dòng mở NGĂN CHI TIẾT ngay tại chỗ (fin.js · window.SUD); nút "Xem ảnh mọi lệnh" mở kho ảnh ở trang Backtest */
  box.onclick=e=>{const b=e.target.closest('[data-su-gal]');if(!b)return;const k=b.dataset.suGal;
    if(b.tagName==='TR'&&window.SUD){SUD.open(k,b);return;}if(window.GLV)GLV.show(k);};}
const SU={code:'',mkt:'all',side:'all',ph:'all',q:'',lim:120,sort:'ent'};
function setupCodes(s){return s.code.split('/').map(x=>x.trim());}
function initSetup(){const E=ENT.d;if(!E){$('su-body').innerHTML='<div class="v3-empty">Trang chưa có dữ liệu Hệ thống Entry.</div>';return;}
  const G=E.groups.filter(g=>g.group==='Setup của bạn');
  /* 09/12/2026: ba ô số bấm được — nhảy tới phần chi tiết tương ứng (thẻ setup · biểu đồ so với ngẫu nhiên · danh sách lệnh) */
  $('su-stats').innerHTML=[['Setup',E.setups.length,'su-cards'],['Nhóm kiểm định',E.meta.groups,'su-forest'],['Lệnh backtest',nf(E.meta.trades,0),'su-trades-h']].map(([a,b,g])=>'<button type="button" class="v3-stat su-go" data-su-go="'+g+'" title="Xem chi tiết"><span>'+a+'</span><b class="num">'+b+'</b></button>').join('');
  {const b=document.querySelector('#v-setup .v3-hd .tx-lead b');if(b&&/\d+\s*setup/i.test(b.textContent))b.textContent=E.setups.length+' setup';}  // số setup theo dữ liệu, không để cứng trong template
  suScore();
  $('su-lessons').innerHTML=E.lessons.map((l,i)=>'<div><span>BÀI HỌC 0'+(i+1)+'</span><p>'+esc(l)+'</p></div>').join('');
  $('su-cards').innerHTML=E.setups.map(s=>{const cs=setupCodes(s),gs=G.filter(g=>cs.includes(g.code)).sort((a,b)=>b.n-a.n),docs=E.docs.filter(d=>d.codes.some(c=>cs.includes(c)));
    const best=gs[0];
    return '<article class="v3-card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><span class="v3-code">'+esc(s.code)+'</span><h3 style="margin:6px 0 0;font:500 16px/1.25 var(--serif);color:var(--strong)">'+esc(s.name)+'</h3></div>'+(best?evPill(best.ev):'<span class="v3-ev" style="--c:var(--muted)"><i></i>Chưa backtest</span>')+'</div>'+
      '<p class="su-rule" title="'+esc(s.rule)+'">'+esc(s.rule)+'</p>'+
      (gs.length?'<div class="v3-kv">'+[['Lệnh',nf(gs.reduce((a,g)=>a+g.n,0),0)],['R TB '+esc(best.mkt),f2(best.meanR)],['Δ ngẫu nhiên',f2(best.delta)]].map(([a,b])=>'<div><span>'+a+'</span><b class="num">'+b+'</b></div>').join('')+'</div>'+
        '<div style="display:grid;gap:4px">'+gs.map(g=>'<div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;color:var(--fg-2)"><span>'+esc(g.side)+' · '+esc(g.mkt)+' · '+g.tf+' · n '+g.n+'</span><span class="num '+cls(g.delta)+'">Δ '+f2(g.delta)+' <span class="muted">['+f2(g.lo)+'; '+f2(g.hi)+']</span></span></div>').join('')+'</div>':'')+
      '<p style="margin:0;font-size:12px;color:var(--muted)"><b style="color:var(--fg-2);font-weight:500">Kết quả D:</b> '+esc(s.result)+'</p>'+
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto">'+(window.SUD&&SUD.has(s.code)?'<button type="button" class="v3-btn gold" data-su-det="'+esc(s.code)+'">Chi tiết ›</button>':'')+(gs.length?'<button type="button" class="v3-btn" data-su-code="'+esc(cs[0])+'">Xem lệnh</button>':'')+docs.map(d=>'<button type="button" class="v3-btn" data-doc="'+d.id+'">'+esc(d.title.length>26?'Quy tắc gốc':d.title)+'</button>').join('')+'</div></article>';}).join('');
  forest($('su-forest'),G.slice().sort((a,b)=>b.delta-a.delta).map(g=>Object.assign({label:g.code+' · '+g.side+' · '+g.mkt+' · '+g.tf},g)),{label:'Setup của bạn so với ngẫu nhiên'});
  $('su-docs').innerHTML=E.docs.map(d=>'<button type="button" class="v3-card" data-doc="'+d.id+'" style="text-align:left;cursor:pointer;gap:6px"><span class="v3-hd" style="margin:0"><span class="eb">'+esc(d.kind)+'</span></span><b style="font:400 17px/1.3 var(--serif);color:var(--strong)">'+esc(d.title)+'</b><span class="src">'+esc(d.path)+'</span></button>').join('');
  $('su-method').innerHTML=E.method.map(x=>'<li>'+esc(x).replace(/`([^`]+)`/g,'<code>$1</code>')+'</li>').join('');
  const codes=[...new Set(G.map(g=>g.code))];
  $('su-code').innerHTML='<option value="">Mọi setup của bạn</option><option value="*">Mọi nhóm (79)</option>'+codes.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('');
  $('su-code').value=SU.code;
  const segs=[['su-mkt','mkt',[['all','Tất cả'],['crypto','Coin'],['vn','CK VN'],['fx','Forex'],['gold','Vàng']]],['su-side','side',[['all','Hai chiều'],['1','Mua'],['-1','Bán']]],['su-ph','ph',[['all','Toàn kỳ'],['IS','IS'],['OOS','OOS']]]];
  segs.forEach(([id,k,opts])=>{$(id).innerHTML=opts.map(([v,t])=>'<button type="button" data-v="'+v+'" aria-pressed="'+(String(SU[k])===v)+'">'+t+'</button>').join('');
    $(id).addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;SU[k]=b.dataset.v;SU.lim=120;$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawTrades();});});
  $('su-code').addEventListener('change',e=>{SU.code=e.target.value;SU.lim=120;drawTrades();});
  let qt;$('su-q').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>{SU.q=e.target.value.trim().toUpperCase();SU.lim=120;drawTrades();},150);});
  $('v-setup').addEventListener('click',e=>{const d=e.target.closest('[data-doc]');if(d){openDoc(d.dataset.doc);return;}
    const dt=e.target.closest('[data-su-det]');if(dt&&window.SUD){SUD.openCode(dt.dataset.suDet,dt);return;}
    const sg=e.target.closest('[data-su-go]');if(sg){const t=$(sg.dataset.suGo);if(t)t.scrollIntoView({block:'start',behavior:smooth()});return;}
    const c=e.target.closest('[data-su-code]');if(c){SU.code=c.dataset.suCode;$('su-code').value=SU.code;SU.lim=120;drawTrades();$('su-trades-h').scrollIntoView({block:'start',behavior:smooth()});return;}
    const r=e.target.closest('tr[data-ti]');if(r){const t=ENT.trades[+r.dataset.ti];if(!entOpen(t))r.querySelector('td').title='Chưa có nến của mã này trong trang';}
    if(e.target.closest('#su-more')){SU.lim+=200;drawTrades();}});
  $('su-trades').innerHTML='<div class="v3-empty">Đang giải nén 7.540 lệnh…</div>';
  loadEntry().then(drawTrades).catch(err=>{$('su-trades').innerHTML='<div class="v3-empty">'+esc(err.message||err)+'</div>';});}
let suChart=null;
function drawTrades(){if(!ENT.trades)return;const own=SU.code!=='*';
  let L=ENT.trades.filter(t=>(SU.code==='*'||(SU.code?t.code===SU.code:t.group==='Setup của bạn'))&&(SU.mkt==='all'||t.mkt===SU.mkt)&&(SU.side==='all'||String(t.side)===SU.side)&&(SU.ph==='all'||t.ph===SU.ph)&&(!SU.q||t.sym.toUpperCase().includes(SU.q)));
  L.sort((a,b)=>a.ent<b.ent?-1:a.ent>b.ent?1:0);
  const n=L.length,w=L.filter(t=>t.R>0).length,sum=L.reduce((a,t)=>a+(t.R||0),0),ctrl=L.filter(t=>t.ctrl!=null).reduce((a,t)=>a+t.ctrl,0);
  $('su-sum').innerHTML=[['Lệnh',nf(n,0)],['Thắng',n?nf(w/n*100,1)+'%':'–'],['R trung bình',n?fR(sum/n):'–'],['Tổng R',fR(sum)],['Ngẫu nhiên TB',n?fR(ctrl/n):'–']].map(([a,b])=>'<div class="v3-stat"><span>'+a+'</span><b class="num">'+b+'</b></div>').join('');
  /* đường R cộng dồn theo ngày thoát lệnh */
  const box=$('su-curve');if(LW){if(suChart){suChart.remove();suChart=null;}
    if(n){suChart=LW.createChart(box,chartOpts({timeScale:{borderColor:css('--line'),timeVisible:false},rightPriceScale:{borderColor:css('--line'),minimumWidth:60}}));
      const byExit=L.slice().sort((a,b)=>a.ext<b.ext?-1:a.ext>b.ext?1:0);let acc=0;const pts=new Map();byExit.forEach(t=>{acc+=t.R||0;pts.set(t.ext.slice(0,10),acc);});
      const se=suChart.addBaselineSeries({baseValue:{type:'price',price:0},topLineColor:css('--up'),bottomLineColor:css('--down'),topFillColor1:hexA(css('--up'),.22),topFillColor2:hexA(css('--up'),.02),bottomFillColor1:hexA(css('--down'),.02),bottomFillColor2:hexA(css('--down'),.22),lineWidth:2,priceFormat:{type:'custom',formatter:v=>f2(v,1)+'R'}});
      se.setData([...pts].map(([d,v])=>({time:d,value:v})));suChart.timeScale().fitContent();}else box.innerHTML='<div class="v3-empty">Không có lệnh khớp bộ lọc.</div>';}
  /* phân phối R */
  const hb=$('su-hist');if(n){const bins=[-3,-2,-1.5,-1,-.5,0,.5,1,1.5,2,3,5,1e9],lab=['≤−3','−3…−2','−2…−1,5','−1,5…−1','−1…−0,5','−0,5…0','0…0,5','0,5…1','1…1,5','1,5…2','2…3','3…5','>5'],cnt=new Array(lab.length).fill(0);
    L.forEach(t=>{const r=t.R||0;let k=bins.findIndex(b=>r<b);if(k<0)k=lab.length-1;cnt[k]++;});
    const W=Math.max(300,hb.clientWidth||560),H=170,Lp=6,B=34,Tp=16,step=(W-Lp*2)/lab.length,mx=Math.max(...cnt),g=sv('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Phân phối R theo lệnh'});
    cnt.forEach((c,i)=>{const h=c/mx*(H-B-Tp),x=Lp+i*step+step*.12,neg=i<6;const r=sv('rect',{x,y:H-B-h,width:step*.76,height:Math.max(h,1),rx:3,fill:css(neg?'--down':'--up'),opacity:.85});r.dataset.tip=lab[i]+' R|'+c+' lệnh ('+nf(c/n*100,1)+'%)';g.append(r);
      if(c)g.append(sv('text',{x:x+step*.38,y:H-B-h-4,'text-anchor':'middle',style:'fill:var(--fg-2)'},String(c)));
      if(i%2===0||W>520)g.append(sv('text',{x:x+step*.38,y:H-B+14,'text-anchor':'middle'},lab[i]));});
    g.append(sv('text',{x:Lp,y:H-4},'R mỗi lệnh (sau phí)'));hb.innerHTML='';hb.append(g);nxBindTip(hb,d=>{const [a,b]=d.split('|');return '<b>'+a+'</b><br>'+b;});}else hb.innerHTML='';
  const sh=L.slice().reverse().slice(0,SU.lim);
  $('su-trades').innerHTML=n?'<div class="tbl-wrap" style="max-height:640px;overflow:auto"><table class="v3-tbl num"><thead><tr><th>Mã</th><th>Setup</th><th>Chiều</th><th>Khung</th><th>Vào</th><th class="r">Giá vào</th><th class="r">Stop</th><th>Thoát</th><th class="r">Giá thoát</th><th class="r">R</th><th>Lý do</th></tr></thead><tbody>'+
    sh.map(t=>'<tr data-ti="'+t.i+'" title="'+(U[entSym(t)]?'Bấm để mở chart tại ngày vào lệnh':'Chưa có nến của mã này trong trang')+'"><td><b>'+esc(t.sym)+'</b><br><span class="src">'+esc(ENTMKT[t.mkt]||t.mkt)+(t.ph?' · '+esc(t.ph):'')+'</span></td><td>'+esc(t.code)+'</td><td class="'+(t.side>0?'up':'down')+'">'+(t.side>0?'Mua':'Bán')+'</td><td>'+esc(t.tf)+'</td><td>'+esc(t.ent)+'</td><td class="r">'+nf(t.entry,t.entry<10?4:2)+'</td><td class="r">'+nf(t.stop,t.stop<10?4:2)+'</td><td>'+esc(t.ext)+'<br><span class="src">'+esc(t.why)+'</span></td><td class="r">'+nf(t.exit,t.exit<10?4:2)+'</td><td class="r '+cls(t.R)+'" style="font-weight:600">'+f2(t.R)+'</td><td class="why">'+esc(t.reason)+'</td></tr>').join('')+'</tbody></table></div>'+(n>SU.lim?'<div style="padding:10px 16px"><button type="button" class="v3-btn" id="su-more">Xem thêm ('+nf(n-SU.lim,0)+' lệnh)</button></div>':'')
    :'<div class="v3-empty">Không có lệnh khớp bộ lọc.</div>';
  $('su-trades-sub').textContent=(SU.code==='*'?'mọi nhóm':SU.code?'setup '+SU.code:'mọi setup của bạn')+' · mới nhất trước · '+nf(n,0)+' lệnh';}

/* ---------- BACKTEST: thêm 79 nhóm của Hệ thống Entry ---------- */
const BE={grp:'all',tf:'all',ev:'all'};
function initBtEntry(){const E=ENT.d;if(!E)return;
  const sw=$('bt-src');sw.addEventListener('click',e=>{const b=e.target.closest('[data-src]');if(!b)return;sw.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $('bt-md').hidden=b.dataset.src!=='md';$('bt-en').hidden=b.dataset.src!=='en';if(b.dataset.src==='en')drawBtEntry();});
  const segs=[['be-grp','grp',[['all','Tất cả'],['Setup của bạn','Setup của bạn'],['Qullamaggie','Qullamaggie'],['Minervini','Minervini'],['Volman','Volman']]],['be-tf','tf',[['all','Mọi khung'],['D','D'],['H1','H1'],['M15','M15']]],['be-ev','ev',[['all','Mọi kết luận'],['DUONG','Hơn ngẫu nhiên'],['AM','Kém ngẫu nhiên'],['CHUA-KET-LUAN','Chưa kết luận'],['N-nho','n < 30']]]];
  segs.forEach(([id,k,opts])=>{$(id).innerHTML=opts.map(([v,t])=>'<button type="button" data-v="'+v+'" aria-pressed="'+(BE[k]===v)+'">'+t+'</button>').join('');
    $(id).addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;BE[k]=b.dataset.v;$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawBtEntry();});});
  const c={};E.groups.forEach(g=>{c[g.ev]=(c[g.ev]||0)+1;});
  $('be-sum').innerHTML=Object.keys(EVC).map(k=>'<div class="v3-stat"><span>'+EVC[k][0]+'</span><b class="num" style="color:var('+EVC[k][1]+')">'+(c[k]||0)+'</b></div>').join('');}
function drawBtEntry(){const E=ENT.d;if(!E)return;const G=E.groups.filter(g=>(BE.grp==='all'||g.group===BE.grp)&&(BE.tf==='all'||g.tf===BE.tf)&&(BE.ev==='all'||g.ev===BE.ev)).sort((a,b)=>b.delta-a.delta);
  if(G.length)forest($('be-forest'),G.map(g=>Object.assign({label:g.code+' · '+g.side+' · '+(MKTV[g.mkt]||g.mkt)+' · '+g.tf},g)));else $('be-forest').innerHTML='<div class="v3-empty">Không có nhóm khớp bộ lọc.</div>';
  $('be-table').innerHTML='<thead><tr><th>Nhóm</th><th>Mã</th><th>Mẫu hình</th><th>Chiều</th><th>Thị trường</th><th>Khung</th><th class="r">n</th><th class="r">R TB</th><th class="r">R trung vị</th><th class="r">Δ ngẫu nhiên</th><th class="r">Dải 95%</th><th class="r">Tổng R</th><th class="r">Sụt giảm R</th><th>Giai đoạn</th><th>Kết luận</th></tr></thead><tbody>'+
    G.map(g=>'<tr><td>'+esc(g.group)+'</td><td><b>'+esc(g.code)+'</b></td><td>'+esc(g.pattern)+'</td><td>'+esc(g.side)+'</td><td>'+esc(g.mkt)+'</td><td>'+g.tf+'</td><td class="r">'+g.n+'</td><td class="r '+cls(g.meanR)+'">'+f2(g.meanR)+'</td><td class="r">'+f2(g.medR)+'</td><td class="r '+cls(g.delta)+'" style="font-weight:600">'+f2(g.delta)+'</td><td class="r">['+f2(g.lo)+'; '+f2(g.hi)+']</td><td class="r">'+f2(g.sumR,1)+'</td><td class="r">'+f2(g.mdd,1)+'</td><td>'+esc(g.first)+' → '+esc(g.last)+'</td><td>'+evPill(g.ev)+'</td></tr>').join('')+'</tbody>';
  $('be-sub').textContent=G.length+' nhóm · sắp theo chênh lệch';}

/* ---------- lệnh Entry trên chart mục Thị trường ---------- */
window.__v3marks=function(sym,u,s){if(MK.ind.ent===0||!ENT.d)return [];if(!s.daily)return [];
  if(!ENT.trades){if(!ENT.loading)loadEntry().then(()=>{if(MK.cur&&MK.sym===sym)tvRe();}).catch(()=>{});return [];}
  const mk=u.m==='crypto'?'crypto':u.m==='vn'?'vn':null;if(!mk)return [];
  const T=ENT.trades.filter(t=>t.mkt===mk&&t.sym===sym&&t.tf==='D');if(!T.length)return [];
  const have=new Set(s.time),key=d=>{d=d.slice(0,10);if(MK.tf==='1w'){const x=new Date(d+'T00:00:00Z'),dow=(x.getUTCDay()+6)%7;return new Date(x.getTime()-dow*864e5).toISOString().slice(0,10);}if(MK.tf==='1M')return d.slice(0,7)+'-01';return d;};
  const out=[],acc=css('--accent'),up=css('--up'),dn=css('--down');
  T.forEach(t=>{const a=key(t.ent),b=key(t.ext);if(have.has(a))out.push({time:a,position:t.side>0?'belowBar':'aboveBar',color:acc,shape:t.side>0?'arrowUp':'arrowDown',text:t.code});
    if(have.has(b))out.push({time:b,position:t.side>0?'aboveBar':'belowBar',color:(t.R||0)>=0?up:dn,shape:'circle',text:(t.R>=0?'+':'')+nf(t.R,1)+'R'});});
  return out;};

/* ---------- PHÒNG THỬ: tua nến + thử lệnh + EMA mẫu ---------- */
const LB={sym:store.get('lab-sym','VNINDEX'),tf:'1d',tab:'rp',cand:null,eng:null,chart:null,series:null,eqC:null,eqS:null,lines:[],timer:null,speed:4,bt:null,btC:[]};
function labCandles(enc,tf){const e=enc[tf];if(!e)return null;const s=decode(e);const n=s.c.length,out=new Array(n);
  for(let i=0;i<n;i++){const t=s.daily?Math.round(Date.parse(s.time[i]+'T00:00:00Z')/1000):s.time[i];out[i]={time:t,open:s.o[i],high:s.h[i],low:s.l[i],close:s.c[i],volume:s.v[i]||0};}
  /* bỏ nến lỗi để engine không từ chối (ghi nhận trong thông báo) */
  const ok=[];let bad=0,lt=-1;for(const c of out){if([c.open,c.high,c.low,c.close].every(v=>v>0)&&c.high>=Math.max(c.open,c.close)-1e-12&&c.low<=Math.min(c.open,c.close)+1e-12&&c.time>lt){ok.push(c);lt=c.time;}else bad++;}
  ok.bad=bad;ok.live=!!s.live;ok.daily=s.daily;return ok;}
function labFmt(v){return LB.u?px(LB.u.k,v):nf(v,2);}
function initLab(){
  $('lab-syms').innerHTML=Object.keys(U).filter(k=>!U[k].alias).map(k=>'<option value="'+esc(k)+'">'+esc(rowLabel(k,U[k])[0]+' · '+(U[k].n||''))+'</option>').join('');
  $('lab-sym').value=LB.sym;
  /* bản 4.23: ô chọn mã dùng datalist — trình duyệt chỉ gợi ý mã khớp chữ đang có trong ô, nên khi ô đang ghi VNINDEX chỉ thấy đúng 1 mã.
     Bấm vào ô thì xóa chữ (mã đang chọn hiện ở chữ mờ) để thấy toàn bộ ~2.400 mã và gõ lọc; bỏ đi không chọn thì trả lại mã cũ. */
  {const inp=$('lab-sym');inp.setAttribute('placeholder','Gõ mã: FPT, AAPL, BTCUSDT, XAUUSD…');
    inp.addEventListener('focus',()=>{inp.dataset.prev=LB.sym;inp.placeholder=LB.sym+' — gõ để tìm mã khác';inp.value='';});
    inp.addEventListener('blur',()=>{setTimeout(()=>{if(!inp.value.trim())inp.value=LB.sym;inp.placeholder='Gõ mã: FPT, AAPL, BTCUSDT, XAUUSD…';},150);});
    inp.addEventListener('input',()=>{const k=inp.value.trim();const hit=U[k]?k:Object.keys(U).find(x=>x.toUpperCase()===k.toUpperCase());if(hit&&hit!==LB.sym){LB.sym=hit;store.set('lab-sym',hit);labSymChanged();}});}
  $('lab-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;LB.tab=b.dataset.t;$('lab-tabs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));$('lab-rp').hidden=LB.tab!=='rp';$('lab-bt').hidden=LB.tab!=='bt';if(LB.tab==='bt')btPrep();else labRender();});
  $('lab-load').addEventListener('click',labStart);$('lab-sym').addEventListener('change',()=>{const k=$('lab-sym').value.trim();const hit=U[k]?k:Object.keys(U).find(x=>x.toUpperCase()===k.toUpperCase());if(hit){LB.sym=hit;store.set('lab-sym',hit);labSymChanged();}});
  $('lab-tf').addEventListener('change',()=>{LB.tf=$('lab-tf').value;labStart();});
  $('lab-start').addEventListener('change',()=>{const v=$('lab-start').value;if(!v||v===LB.reqStart)return;LB.reqStart=v;labStart();});
  initStrat();
  const act=(id,f)=>$(id).addEventListener('click',f);
  act('lab-b10',()=>labBack(10));act('lab-b1',()=>labBack(1));act('lab-f1',()=>labStep(1));act('lab-f10',()=>labStep(10));act('lab-play',labPlay);act('lab-end',()=>labStep(1e9));
  $('lab-speed').addEventListener('input',e=>{LB.speed=+e.target.value;if(LB.timer){labPlay();labPlay();}});
  act('lab-buy',()=>labOrder('long'));act('lab-sell',()=>labOrder('short'));act('lab-close',()=>labOrder('close'));act('lab-cancel',()=>{if(!LB.eng)return;labMsg(LB.eng.cancel());labRender();});
  act('lab-stops',()=>{if(!LB.eng)return;labMsg(LB.eng.setStops($('lab-sl').value,$('lab-tp').value));labRender();});
  act('bt-run',btRun);
  document.addEventListener('keydown',e=>{if($('v-phong-thu').hidden||LB.tab!=='rp'||e.target.closest('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;
    const k=e.key;if(k==='ArrowRight'){e.preventDefault();labStep(e.shiftKey?10:1);}else if(k==='ArrowLeft'){e.preventDefault();labBack(e.shiftKey?10:1);}else if(k===' '){e.preventDefault();labPlay();}
    else if(k==='b'||k==='B')labOrder('long');else if(k==='s'||k==='S')labOrder('short');else if(k==='c'||k==='C')labOrder('close');});
  labSymChanged();}
async function labSymChanged(){const u=U[LB.sym];if(!u)return;LB.u=u;$('lab-sym').value=LB.sym;
  const tfs=u.tfs.slice();$('lab-tf').innerHTML=tfs.map(t=>'<option value="'+t+'">'+({'1h':'H1','4h':'H4','1d':'D'}[t]||t)+'</option>').join('');LB.tf=tfs.includes(LB.tf)?LB.tf:(tfs.includes('1d')?'1d':tfs[0]);$('lab-tf').value=LB.tf;
  await labStart();}
async function labStart(){labStop();const u=LB.u;if(!u)return;$('lab-msg').textContent='Đang tải nến…';
  let file;try{file=await loadMarket(u.m,u.k);}catch(err){$('lab-msg').textContent=String(err.message||err);return;}
  const enc=file[u.k]||{};const c=labCandles(enc,LB.tf);if(!c||c.length<30){$('lab-msg').textContent='Chưa đủ nến cho khung này.';return;}
  LB.cand=c;
  /* điểm bắt đầu: ngày người dùng chọn, mặc định cách cuối ~1 năm (D) hoặc 200 nến */
  /* bản 4.24: đổi ngày là tua lại ngay; ngày ngoài dữ liệu thì báo rõ khung này có nến từ khi nào (iPhone chỉ có gói rút gọn) */
  const d0=new Date(c[0].time*1000).toISOString().slice(0,10),d1=new Date(c[c.length-1].time*1000).toISOString().slice(0,10),inp=$('lab-start');inp.min=d0;inp.max=d1;
  let st=LB.reqStart||'',warn='';const W=30;
  let si=st?c.findIndex(x=>x.time>=Date.parse(st+'T00:00:00Z')/1000):-1;
  const tfl={'1h':'H1','4h':'H4','1d':'D'}[LB.tf]||LB.tf,short=window.__mdRecent&&window.__mdRecent.mk.has(u.m);
  if(st&&st<d0){warn='Khung '+tfl+' của '+LB.sym+' chỉ có nến từ '+dmyy(d0)+(short?' (trình xem này không tải được file nến đầy đủ, đang dùng gói rút gọn — mở trên máy tính để có lịch sử dài)':'')+(LB.tf!=='1d'&&u.tfs.includes('1d')?'. Chọn khung D để lùi xa hơn':'')+'. ';si=W;}
  else if(st&&si<0){warn='Ngày đã chọn sau nến cuối ('+dmyy(d1)+'). ';si=-1;}
  else if(si>=0&&si<W){warn='Cần '+W+' nến trước điểm bắt đầu để có chỉ báo; bắt đầu từ nến thứ '+(W+1)+'. ';}
  if(si<0)si=Math.max(60,c.length-(c.daily?260:200));si=Math.max(W,Math.min(si,c.length-2));
  inp.value=new Date(c[si].time*1000).toISOString().slice(0,10);LB.warn=warn;
  try{LB.eng=ReplayEngine.create(c,{capital:+$('lab-cap').value||10000,feeBps:+$('lab-fee').value||0,allowShort:$('lab-short').checked,startIndex:si});}catch(err){$('lab-msg').textContent=err.message;return;}
  $('lab-msg').textContent=(LB.warn||'')+(c.bad?'Đã bỏ '+c.bad+' nến lỗi. ':'')+'Sẵn sàng từ '+(c.daily?dmyy(inp.value):new Date(c[si].time*1000).toISOString().slice(0,16).replace('T',' '))+': bước tới bằng ▶ hoặc phím →. Lệnh khớp ở giá mở cửa nến kế tiếp.';$('lab-msg').style.color=LB.warn?'var(--warn)':'';
  labSigFill();if(LB.tab==='bt')btPrep();labBuildChart();labRender(true);}
function labBuildChart(){if(LB.chart){LB.chart.remove();LB.chart=null;}if(LB.eqC){LB.eqC.remove();LB.eqC=null;}if(!LW)return;
  const intr=!LB.cand.daily,up=css('--up'),dn=css('--down'),p=Math.min(decOf(LB.cand[LB.cand.length-1].close,YLD.has(LB.u.k)),6);
  LB.chart=LW.createChart($('lab-chart'),chartOpts({timeScale:{borderColor:css('--line'),timeVisible:intr,secondsVisible:false,rightOffset:12}}));
  LB.series=LB.chart.addCandlestickSeries({upColor:up,downColor:dn,borderUpColor:up,borderDownColor:dn,wickUpColor:up,wickDownColor:dn,priceFormat:{type:'price',precision:p,minMove:Math.pow(10,-p)}});
  LB.ema=[[20,'--s1'],[50,'--s4'],[200,'--s5']].map(([n,t])=>LB.chart.addLineSeries({color:css(t),lineWidth:1,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false}));
  LB.eqC=LW.createChart($('lab-eq'),chartOpts({timeScale:{borderColor:css('--line'),timeVisible:intr,visible:false},rightPriceScale:{borderColor:css('--line'),minimumWidth:72,scaleMargins:{top:.18,bottom:.1}}}));
  LB.eqS=LB.eqC.addAreaSeries({lineColor:css('--accent'),lineWidth:2,topColor:hexA(css('--accent'),.22),bottomColor:hexA(css('--accent'),0),priceFormat:{type:'price',precision:0,minMove:1}});
  LB.chart.timeScale().subscribeVisibleLogicalRangeChange(r=>{if(r&&LB.eqC)LB.eqC.timeScale().setVisibleLogicalRange(r);});LB.last=-1;}
function labRender(full){const E=LB.eng;if(!E||!LB.series)return;const st=E.state,c=LB.cand,cur=st.cursor;
  const EN=[20,50,200];
  if(full||LB.last<0||cur<LB.last||cur>LB.last+1){const sl=c.slice(0,cur+1);LB.series.setData(sl);const cl=sl.map(x=>x.close);LB.emaV=EN.map(n=>ema(cl,n));
    LB.ema.forEach((s,j)=>{const v=LB.emaV[j];s.setData(sl.map((x,i)=>v[i]==null?{time:x.time}:{time:x.time,value:v[i]}));});
    const em=new Map(st.eq.map(e=>[e.time,e.value]));LB.eqS.setData(sl.map(x=>em.has(x.time)?{time:x.time,value:em.get(x.time)}:{time:x.time}));
    if(full){const n=cur+1;LB.chart.timeScale().setVisibleLogicalRange({from:Math.max(0,n-120),to:n+12});}}
  else{LB.series.update(c[cur]);LB.ema.forEach((s,j)=>{const v=LB.emaV[j],n=EN[j],prev=v[cur-1];let val=null;
      if(prev!=null){const k=2/(n+1);val=c[cur].close*k+prev*(1-k);}else if(cur+1>=n){let a=0;for(let i=cur-n+1;i<=cur;i++)a+=c[i].close;val=a/n;}
      v[cur]=val;s.update(val==null?{time:c[cur].time}:{time:c[cur].time,value:val});});
    LB.eqS.update({time:c[cur].time,value:st.equity});}
  LB.last=cur;
  {const mk=st.marks.filter(m=>m.time<=c[cur].time).map(m=>({time:m.time,position:m.type==='entry'?(m.side==='long'?'belowBar':'aboveBar'):(m.side==='long'?'aboveBar':'belowBar'),color:m.type==='entry'?css('--accent'):css('--fg-2'),shape:m.type==='entry'?(m.side==='long'?'arrowUp':'arrowDown'):'circle',text:m.text}));
  /* bản 4.24: tín hiệu chiến lược đang chọn ở các nến đã đóng tới nến hiện tại */
  if(LB.sigI){const seen=new Set(mk.map(m=>m.time+'b'));LB.sigI.forEach(i=>{if(i<=cur&&!seen.has(c[i].time+'b'))mk.push({time:c[i].time,position:'belowBar',color:css('--s4'),shape:'arrowUp',text:'TH'});});}
  mk.sort((a,b)=>a.time-b.time);LB.series.setMarkers(mk);
  const ls=LB.sigI?LB.sigI.filter(i=>i<=cur):[];$('lab-sigi').textContent=LB.sigI?(ls.length?'Tín hiệu gần nhất: '+(c.daily?dmyy(new Date(c[ls[ls.length-1]].time*1000).toISOString().slice(0,10)):new Date(c[ls[ls.length-1]].time*1000).toISOString().slice(0,16).replace('T',' '))+(ls[ls.length-1]===cur?' — ngay nến này (vào ở giá mở nến sau)':''):'Chưa có tín hiệu tới nến này'):'';}
  LB.lines.forEach(l=>LB.series.removePriceLine(l));LB.lines=[];const P=st.pos||st.pending;
  if(st.pos)LB.lines.push(LB.series.createPriceLine({price:st.pos.entryPrice,color:css('--accent'),lineWidth:1,lineStyle:0,axisLabelVisible:true,title:st.pos.side>0?'Mua':'Bán'}));
  if(P&&P.sl!=null)LB.lines.push(LB.series.createPriceLine({price:P.sl,color:css('--down'),lineWidth:1,lineStyle:2,axisLabelVisible:true,title:'SL'}));
  if(P&&P.tp!=null)LB.lines.push(LB.series.createPriceLine({price:P.tp,color:css('--up'),lineWidth:1,lineStyle:2,axisLabelVisible:true,title:'TP'}));
  const S=st.stats,dt=new Date(c[cur].time*1000).toISOString(),tl=c.daily?dmyy(dt.slice(0,10)):dt.slice(0,16).replace('T',' ');
  $('lab-when').textContent=tl+' · nến '+(cur+1)+'/'+c.length;
  $('lab-kpi').innerHTML=[['Vốn định giá',nf(st.equity,0)],['Lợi nhuận',f2(S.returnPct)+'%'],['Lệnh đã đóng',S.count],['Tỷ lệ thắng',S.winRate==null?'–':nf(S.winRate,1)+'%'],['Hệ số lợi nhuận',S.profitFactor==null?'–':S.profitFactor===Infinity?'∞':nf(S.profitFactor,2)],['Sụt giảm tối đa',f2(st.maxDD,1)+'%']].map(([a,b])=>'<div><span>'+a+'</span><b class="num">'+b+'</b></div>').join('');
  $('lab-pos').innerHTML=st.pos?'<b style="color:var(--strong)">'+(st.pos.side>0?'Đang mua':'Đang bán khống')+'</b> '+nf(st.pos.qty,st.pos.qty<10?4:2)+' @ '+labFmt(st.pos.entryPrice)+' · lãi/lỗ tạm tính <span class="'+cls(st.unrealized)+'">'+f2(st.unrealized,0)+'</span>'+(st.pos.sl!=null?' · SL '+labFmt(st.pos.sl):'')+(st.pos.tp!=null?' · TP '+labFmt(st.pos.tp):'')
    :st.pending?'<b style="color:var(--strong)">Lệnh chờ:</b> '+({long:'mua',short:'bán khống',close:'đóng vị thế'}[st.pending.side]||st.pending.kind)+(st.pending.pct?' '+st.pending.pct+'% vốn':'')+' — khớp ở giá mở cửa nến kế tiếp':'<span class="muted">Chưa có vị thế. Giá đóng nến hiện tại: '+labFmt(st.close)+'</span>';
  $('lab-journal').innerHTML=st.trades.length?'<table class="v3-tbl num"><thead><tr><th>Chiều</th><th>Vào</th><th class="r">Giá vào</th><th>Ra</th><th class="r">Giá ra</th><th class="r">Lãi/lỗ</th><th class="r">%</th><th>Lý do</th></tr></thead><tbody>'+st.trades.slice().reverse().map(t=>{const a=new Date(t.entryTime*1000).toISOString(),b=new Date(t.exitTime*1000).toISOString(),f=x=>c.daily?dmyy(x.slice(0,10)):x.slice(0,16).replace('T',' ');
    return '<tr><td class="'+(t.side==='long'?'up':'down')+'">'+(t.side==='long'?'Mua':'Bán')+'</td><td>'+f(a)+'</td><td class="r">'+labFmt(t.entryPrice)+'</td><td>'+f(b)+'</td><td class="r">'+labFmt(t.exitPrice)+'</td><td class="r '+cls(t.pnl)+'">'+f2(t.pnl,0)+'</td><td class="r '+cls(t.returnPct)+'">'+f2(t.returnPct)+'%</td><td>'+esc(t.reason)+'</td></tr>';}).join('')+'</tbody></table>':'<div class="v3-empty">Chưa có lệnh nào đóng trong phiên tua.</div>';
  $('lab-notes').textContent=st.notes.length?st.notes.slice(-2).map(n=>n.text).join(' · '):'';}
function labMsg(r){$('lab-msg').textContent=r.msg||'';$('lab-msg').style.color=r.ok?'':'var(--down)';}
function labStep(k){const E=LB.eng;if(!E)return;let n=0;while(n<k){const r=E.advance();if(!r.ok)break;n++;}if(!n){labStop();labMsg({ok:false,msg:'Đã tới nến cuối của dữ liệu'+(LB.cand.live?' (nến cuối đang chạy lúc lấy dữ liệu).':'.')});}labRender(k>1);}
function labBack(k){const E=LB.eng;if(!E)return;labStop();const t=Math.max(E.options.startIndex,E.cursor-k);labMsg(E.rewindTo(t));labRender(true);}
function labPlay(){if(LB.timer){labStop();return;}if(!LB.eng)return;$('lab-play').textContent='❚❚ Dừng';LB.timer=setInterval(()=>{const r=LB.eng.advance();if(!r.ok){labStop();return;}labRender();},Math.round(1000/LB.speed));}
function labStop(){if(LB.timer){clearInterval(LB.timer);LB.timer=null;}const b=$('lab-play');if(b)b.textContent='▶ Chạy';}
function labOrder(side){const E=LB.eng;if(!E)return;const r=E.order({side,pct:+$('lab-pct').value||100,sl:$('lab-sl').value,tp:$('lab-tp').value});labMsg(r);labRender();}
/* tab Chiến lược: btPrep, btRun, btAll ở parts/strat.js (bản 4.24) */

/* ---------- tiêu đề mục: số liệu động ---------- */
function v3Headers(){const st=(id,rows)=>{const el=$(id);if(el)el.innerHTML=rows.map(([a,b])=>'<div class="v3-stat"><span>'+a+'</span><b class="num">'+b+'</b></div>').join('');};
  const nU=Object.keys(U).filter(k=>!U[k].alias).length,byM={};Object.values(U).forEach(u=>{if(!u.alias)byM[u.m]=(byM[u.m]||0)+1;});
  const now=new Date(Date.now()+7*3600e3),wd=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'][now.getUTCDay()];
  const t=$('tq-eb');if(t)t.textContent='Tổng quan · '+wd+', '+String(now.getUTCDate()).padStart(2,'0')+'/'+String(now.getUTCMonth()+1).padStart(2,'0')+'/'+now.getUTCFullYear();
  const fy=(D.meta.fetched&&D.meta.fetched.yahoo)||'';st('tq-stats',[['Dữ liệu lấy',fy?fy.slice(0,5)+' '+fy.split(' ').pop():'–'],['Mã có nến',nf(nU,0)],['Trang dựng',(D.meta.built_vn||'').split(' ').pop()]]);
  st('tt-stats',[['Việt Nam',byM.vn||0],['Mỹ',byM.us||0],['Coin',byM.crypto||0],['Vĩ mô, FX',byM.macro||0]]);
  let hits=0,trig=0;Object.values(D.scans||{}).forEach(s=>s.hits.forEach(h=>{hits++;if(h.state==='triggered')trig++;}));st('mh-stats',[['Tín hiệu',nf(hits,0)],['Vừa kích hoạt',trig],['Mẫu hình',((D.catalog&&D.catalog.patterns)||[]).length]]);
  st('tin-stats',[['Tiêu đề',((D.news&&D.news.items)||[]).length],['Lấy lúc',((D.news&&D.news.fetched_vn)||'').replace(/^\d+\/\d+\/\d+\s*/,'')||'–']]);
  const ex=(D.experts&&D.experts.experts)||[];st('cg-stats',[['Bài',ex.reduce((a,e)=>a+(e.posts||[]).length,0)],['Người',ex.filter(e=>(e.posts||[]).length).length],['Đọc ngày',D.experts&&D.experts.version?dmy(D.experts.version):'–']]);
  st('dl-stats',[['Bộ dữ liệu',(D.datasets||[]).length],['Mã có nến',nf(nU,0)]]);
}

/* ---------- ⌘K: tìm nhanh mọi thứ trong trang ---------- */
const PAL={el:null,items:[],sel:0,idx:null,built:0,total:0};
const VIEWNAME={'tong-quan':'Tổng quan','thi-truong':'Thị trường','ban-do':'Bản đồ thị trường','canh-bao':'Cảnh báo RSI (quá bán D/W)','mau-hinh':'Mẫu hình','setup':'Setup của tôi','backtest':'Backtest','phong-thu':'Phòng thử','tin':'Tin tức','chuyen-gia':'Chuyên gia','du-lieu':'Dữ liệu'};
/* bản 19/11/2026: tìm mọi thứ có trong trang — không dấu, nhiều từ (mọi từ phải có), xếp theo độ khớp; trước chỉ tìm mục, mã, setup, tên tài liệu
   (gõ "Steve Le" không ra gì). Chỉ mục dựng một lần khi mở ô tìm; nội dung tài liệu Entry thêm vào sau khi giải nén. */
const PALN=c=>c==='đ'||c==='Đ'?'d':(c.normalize('NFD')[0]||c).toLowerCase();
const palNorm=t=>{let o='';for(const c of String(t||''))o+=PALN(c);return o;};
function palTxt(x,skip){const o=[];const w=v=>{if(v==null)return;if(typeof v==='string'){if(!/^https?:\/\//.test(v))o.push(v);}else if(Array.isArray(v))v.forEach(w);else if(typeof v==='object')Object.keys(v).forEach(k=>{if(!(skip||[]).includes(k)&&!/^(url|u|id|src|img|rid)$/.test(k))w(v[k]);});else if(typeof v==='number')o.push(String(v));};w(x);return o.join(' · ');}
const PALG=['Mục','Cảnh báo RSI','Mã','Chuyên gia','Bài chuyên gia','Tin tức','Điểm nhấn','Mẫu hình','Setup của tôi','Quy tắc backtest','Tài liệu','Tín hiệu quét','Nguồn dữ liệu'];
function palAdd(g,ic,t,sub,body,act){const ts=t+' '+(sub||'');PAL.idx.push({g,ic,t,s:sub||'',body:body||'',nt:palNorm(ts),n0:palNorm(t),nb:palNorm(body||''),lt:ts.toLowerCase(),lb:String(body||'').toLowerCase(),act});}
function palBuild(){PAL.idx=[];const E=D.experts||{experts:[]};
  Object.entries(VIEWNAME).forEach(([k,v])=>palAdd('Mục','§',v,'',k,{h:'#/'+k}));
  if(D.rsiw)D.rsiw.rows.filter(r=>r.lv).forEach(r=>palAdd('Cảnh báo RSI','!',(r.m==='crypto'?r.s.replace(/USDT$/,''):r.s)+' · '+(r.lv===2?'Đặc biệt chú ý':'Theo dõi'),'RSI D '+r.rd+' · RSI W '+r.rw+' · '+r.why.join(', '),'cảnh báo rsi quá bán '+r.n,{h:'#/thi-truong/'+encodeURIComponent(r.s)}));
  E.experts.forEach(e=>{palAdd('Chuyên gia',(e.name||'?').split(' ').map(w=>w[0]).join('').slice(0,2),e.name,[e.role,e.platform&&('@'+(e.handle||e.platform))].filter(Boolean).join(' · '),palTxt([e.handle,e.platform,e.other]),{h:'#/chuyen-gia/'+encodeURIComponent(e.id)});
    (e.posts||[]).forEach(q=>palAdd('Bài chuyên gia','✎',q.title_vi||q.title_en||q.id,e.name+' · '+String(q.date||'').slice(0,10).split('-').reverse().join('/')+(q.via?' · '+q.via:''),palTxt([q.title_en,q.summary_vi,q.summary_en,q.full_vi,q.analysis,q.topic,e.name]),{post:q.id}));});
  ((D.news&&D.news.items)||[]).forEach(i=>palAdd('Tin tức','≡',i.vi||i.t,(i.s||'')+' · '+String(i.d||'').slice(0,16).replace('T',' '),palTxt([i.t,i.r]),{news:nfKey(i)}));
  const br=D.brief;if(br&&br.items)br.items.forEach(x=>palAdd('Điểm nhấn','★',x.b||br.lead,'Điểm nhấn '+(br.date||'').split('-').reverse().join('/'),palTxt([x.t,x.src,br.top]),{h:'#/tong-quan'}));
  ((D.catalog&&D.catalog.patterns)||[]).forEach(c=>palAdd('Mẫu hình','◇',c.name_vi||c.id,(c.author||'')+' · '+(c.markets||[]).join(', '),palTxt(c,['markets']),{pat:c.id}));
  if(ENT.d){ENT.d.setups.forEach(z=>palAdd('Setup của tôi',z.code.slice(0,3),z.code+' · '+z.name,'',palTxt([z.rule,z.result]),{h:'#/setup',code:setupCodes(z)[0]}));
    const pk=ENT.pack&&ENT.pack.docs;ENT.d.docs.forEach(d=>{const f=pk&&pk.find(x=>x.id===d.id);palAdd('Tài liệu','¶',d.title,d.kind+' · '+d.path,f?f.md:'',{doc:d.id});});
    (ENT.d.lessons||[]).forEach((l,i)=>palAdd('Setup của tôi','!','Bài học '+(i+1),'',l,{h:'#/setup'}));}
  const R=D.research;if(R&&R.rules){const KN={vn:'Việt Nam',us:'Mỹ',crypto:'Coin',fx:'FX, vàng'};
    R.rules.forEach(r=>palAdd('Quy tắc backtest',r.grade||'?',(window.RSV&&RSV.name?RSV.name(r.pattern):r.pattern)+' · '+(KN[r.market]||r.market),'Hạng '+r.grade+' · 2024→ '+(r.final&&r.final.test&&r.final.test.R!=null?(r.final.test.R>0?'+':'')+nf(r.final.test.R,2)+'R':'–')+' · '+(r.filter||''),palTxt([r.pattern,r.note,r.mgmt]),{rid:r.rid}));}
  Object.values(D.scans||{}).forEach(sc=>(sc.hits||[]).forEach(hh=>palAdd('Tín hiệu quét','↗',hh.symbol+' · '+(hh.pattern_name||hh.pattern),[hh.author,hh.timeframe,{triggered:'vừa kích hoạt',setup:'chờ kích hoạt',watch:'theo dõi',alert:'cảnh báo'}[hh.state]||hh.state].filter(Boolean).join(' · '),palTxt([hh.note,hh.pattern]),{h:'#/thi-truong/'+encodeURIComponent(hh.symbol)})));
  (D.datasets||[]).forEach(d=>palAdd('Nguồn dữ liệu','⛁',d.label||d.id,d.fetched_vn?'lấy '+d.fetched_vn:'',palTxt(d),{h:'#/du-lieu'}));
  PAL.built=PAL.idx.length;}
function palSnip(it,toks){if(!it.nb)return '';let i=-1;for(const t of toks){const j=it.nb.indexOf(t);if(j>=0&&(i<0||j<i))i=j;}if(i<0)return '';
  const a=Math.max(0,i-50),b=Math.min(it.body.length,i+130),raw=it.body.slice(a,b),nr=it.nb.slice(a,b),mk=new Array(raw.length).fill(0);
  toks.forEach(t=>{let j=nr.indexOf(t);while(j>=0){for(let k=j;k<j+t.length;k++)mk[k]=1;j=nr.indexOf(t,j+t.length);}});
  let h=a?'…':'',on=0;for(let k=0;k<raw.length;k++){if(mk[k]&&!on){h+='<mark>';on=1;}else if(!mk[k]&&on){h+='</mark>';on=0;}h+=esc(raw[k]);}if(on)h+='</mark>';return h+(b<it.body.length?'…':'');}
function palItems(q0){const q=q0.trim().toUpperCase(),out=[];
  if(!PAL.idx||PAL.built!==PAL.idx.length)palBuild();
  if(!q){Object.entries(VIEWNAME).forEach(([k,v])=>out.push({g:'Mục',ic:'§',t:v,s:'',act:{h:'#/'+k}}));PAL.total=0;return out;}
  const toks=palNorm(q0).split(/\s+/).filter(Boolean),full=toks.join(' '),ql=q0.trim().toLowerCase().replace(/\s+/g,' ');
  /* mã: giữ cách xếp cũ (trùng mã > bắt đầu bằng > có trong tên) */
  const sc=k=>{const u=U[k],l=rowLabel(k,u)[0].toUpperCase();return l===q||k.toUpperCase()===q?0:l.startsWith(q)||k.toUpperCase().startsWith(q)?1:(u.n||'').toUpperCase().includes(q)||nm(k).toUpperCase().includes(q)||palNorm(u.n||'').includes(full)?2:9;};
  const syms=Object.keys(U).filter(k=>!U[k].alias).map(k=>[k,sc(k)]).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]||a[0].localeCompare(b[0])).slice(0,10);
  const hits=[];PAL.idx.forEach(it=>{let s=0;for(const t of toks){if(it.nt.includes(t))s+=3;else if(it.nb.includes(t))s+=1;else return;}
    if(it.nt.includes(full))s+=4;if(it.nt.startsWith(full))s+=2;if(it.n0===full)s+=8;else if(it.n0.startsWith(full+' '))s+=3;if(toks.length>1&&it.nb.includes(full))s+=3;
    if(ql!==full){if(it.lt.includes(ql))s+=4;else if(it.lb.includes(ql))s+=3;}hits.push([s,it]);});
  hits.sort((a,b)=>b[0]-a[0]);const per={},lim={'Bài chuyên gia':12,'Tin tức':10,'Tín hiệu quét':10,'Quy tắc backtest':10};
  const kept=hits.filter(([,it])=>{per[it.g]=(per[it.g]||0)+1;return per[it.g]<=(lim[it.g]||8);});
  const best={};kept.forEach(([s,it])=>{best[it.g]=Math.max(best[it.g]||0,s);});
  if(syms.length)best['Mã']=syms[0][1]===0?99:syms[0][1]===1?7:3;
  const groups=Object.keys(best).sort((a,b)=>best[b]-best[a]||PALG.indexOf(a)-PALG.indexOf(b));
  groups.forEach(g=>{if(g==='Mã'){syms.forEach(([k])=>{const u=U[k],l=u.last||{};out.push({g:'Mã',ic:{crypto:'₿',vn:'VN',us:'US',macro:'∑'}[u.m]||'·',t:rowLabel(k,u)[0],s:(u.n&&u.n!==k?u.n:''),r:l.c!=null?px(u.k,l.c)+'  '+pct(l.ch1):'',act:{h:'#/thi-truong/'+encodeURIComponent(k)}});});return;}
    kept.filter(([,it])=>it.g===g).forEach(([,it])=>out.push({g,ic:it.ic,t:it.t,s:it.s,sn:toks.every(t=>it.nt.includes(t))?'':palSnip(it,toks),act:it.act}));});
  PAL.total=hits.length+syms.length;return out.slice(0,90);}
function palGo(a,items){if(!a)return;if(a.doc){openDoc(a.doc);return;}
  if(a.post){xrOpen(a.post,items.filter(x=>x.act&&x.act.post).map(x=>x.act.post));return;}
  if(a.news){go('#/tin');setTimeout(()=>{Object.assign(NF,{top:'all',src:'*',when:'all',q:''});drawNews();NF.sel=a.news;nfMark();nfRead(true);
    const r=[...document.querySelectorAll('#news [data-k]')].find(x=>x.dataset.k===a.news);if(r)r.scrollIntoView({block:'center'});},250);return;}
  if(a.pat){go('#/mau-hinh');setTimeout(()=>{ptTab('lib');const el=document.getElementById('pc-'+a.pat);if(el)el.scrollIntoView({block:'start'});},300);return;}
  if(a.rid){go('#/backtest');setTimeout(()=>{if(window.RSV&&RSV.open)RSV.open(a.rid);},300);return;}
  if(a.code)SU.code=a.code;go(a.h);if(a.code&&inited['setup']){$('su-code').value=a.code;drawTrades();}}
function palOpen(){if(PAL.el)return;const w=document.createElement('div');w.className='v3-pal';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','Tìm nhanh');
  w.innerHTML='<div class="v3-pal-box"><div class="v3-pal-in"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--muted)" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="pal-q" type="text" placeholder="Tìm mọi thứ: mã, chuyên gia, bài viết, tin, mẫu hình, setup, quy tắc, tài liệu…" autocomplete="off" aria-label="Tìm"></div><div class="v3-pal-l" id="pal-l" role="listbox"></div><div class="v3-pal-f"><span>↑↓ chọn</span><span>Enter mở</span><span>Esc đóng</span><span id="pal-n" style="margin-left:auto"></span></div></div>';
  document.body.append(w);PAL.el=w;const inp=w.querySelector('#pal-q');
  const draw=()=>{PAL.items=palItems(inp.value);PAL.sel=Math.min(PAL.sel,Math.max(0,PAL.items.length-1));let g='';
    w.querySelector('#pal-l').innerHTML=PAL.items.map((it,i)=>(it.g!==g?'<div class="v3-pal-g">'+(g=it.g)+'</div>':'')+'<button type="button" class="v3-pal-r" role="option" data-i="'+i+'" aria-selected="'+(i===PAL.sel)+'"><span class="ic">'+esc(it.ic)+'</span><span><b>'+esc(it.t)+'</b>'+(it.s?'<small>'+esc(it.s)+'</small>':'')+(it.sn?'<small class="sn">'+it.sn+'</small>':'')+'</span><em>'+esc(it.r||'')+'</em></button>').join('')||'<div class="v3-empty">Không thấy kết quả cho “'+esc(inp.value)+'”.</div>';
    const ft=w.querySelector('#pal-n');if(ft)ft.textContent=inp.value.trim()?nf(PAL.total||0,0)+' kết quả':'';
    const s=w.querySelector('[aria-selected="true"]');if(s)s.scrollIntoView({block:'nearest'});};
  const pick=i=>{const it=PAL.items[i];if(!it)return;const all=PAL.items;palClose();palGo(it.act,all);};
  inp.addEventListener('input',()=>{PAL.sel=0;draw();});
  inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();PAL.sel=Math.min(PAL.items.length-1,PAL.sel+1);draw();}else if(e.key==='ArrowUp'){e.preventDefault();PAL.sel=Math.max(0,PAL.sel-1);draw();}else if(e.key==='Enter'){e.preventDefault();pick(PAL.sel);}else if(e.key==='Escape'){e.preventDefault();palClose();}});
  w.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)pick(+b.dataset.i);else if(e.target===w)palClose();});draw();inp.focus();
  if(!ENT.pack)loadEntry().then(()=>{PAL.idx=null;if(PAL.el===w&&inp.value.trim())draw();}).catch(()=>{});}
function palClose(){if(PAL.el){PAL.el.remove();PAL.el=null;}}
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&!e.altKey&&(e.key==='k'||e.key==='K')){e.preventDefault();PAL.el?palClose():palOpen();}else if(e.key==='/'&&!e.target.closest('input,select,textarea')&&!PAL.el&&!document.querySelector('.tv-dlg')){e.preventDefault();if(!$('v-thi-truong').hidden)tvIndOpen();else palOpen();}});
$('v3-q').addEventListener('click',palOpen);
function v3Redraw(){if(inited['setup']&&ENT.trades){forest($('su-forest'),ENT.d.groups.filter(g=>g.group==='Setup của bạn').sort((a,b)=>b.delta-a.delta).map(g=>Object.assign({label:g.code+' · '+g.side+' · '+g.mkt+' · '+g.tf},g)));drawTrades();}
  if(inited['backtest']&&!$('bt-en').hidden)drawBtEntry();if(inited['phong-thu']&&LB.cand){labBuildChart();labRender(true);if(LB.bt&&LB.tab==='bt')btRun();}}
/* cuộn phần tử vào khung cuộn gần nhất (không cuộn cả trang) */
function scrollInBox(el){let b=el.parentElement;while(b&&b!==document.body){const o=getComputedStyle(b).overflowY;if((o==='auto'||o==='scroll')&&b.scrollHeight>b.clientHeight+2)break;b=b.parentElement;}
  if(!b||b===document.body)return;const br=b.getBoundingClientRect(),r=el.getBoundingClientRect();if(r.top<br.top)b.scrollTop+=r.top-br.top-8;else if(r.bottom>br.bottom)b.scrollTop+=r.bottom-br.bottom+8;}
function navReveal(){const n=$('nav'),a=n&&n.querySelector('a[aria-current]');if(!a||n.scrollWidth<=n.clientWidth+2)return;const nr=n.getBoundingClientRect(),ar=a.getBoundingClientRect();
  if(ar.left<nr.left+12||ar.right>nr.right-12)n.scrollLeft+=ar.left-nr.left-(nr.width-ar.width)/2;}
/* bàn phím: dòng bảng và ô bấm được (mở chart) nhận Tab, Enter hoặc Space để mở */
const KB_SEL='tr[data-s],tr[data-ti],tr[data-id],div[data-id]';
function kbMark(){kbMark.p=0;document.querySelectorAll(KB_SEL).forEach(r=>{if(!r.hasAttribute('tabindex'))r.tabIndex=0;});}
new MutationObserver(()=>{if(!kbMark.p)kbMark.p=requestAnimationFrame(kbMark);}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.ctrlKey&&!e.metaKey&&e.target.matches&&e.target.matches(KB_SEL)){e.preventDefault();e.target.click();}});

/* thanh mục: khung hẹp (vd. trang mở cạnh khung chat) mà 10 mục không vừa một hàng thì bật html.nav2r (skin.css): mục xuống hàng riêng,
   tự xuống dòng; trước 19/11/2026 các mục thừa bị đẩy khuất mép phải, thanh cuộn ẩn nên trông như mất. Điện thoại (≤760px) giữ hàng cuộn ngang. */
function navFit(){const r=document.documentElement,t=document.querySelector('.top'),n=$('nav');if(!t||!n)return;
  r.classList.remove('nav2r');r.style.removeProperty('--nav2h');
  if(matchMedia('(max-width:760px)').matches)return;
  const h1=t.offsetHeight;if(n.scrollWidth<=n.clientWidth+1)return;
  r.classList.add('nav2r');r.style.setProperty('--nav2h',Math.max(0,t.offsetHeight-h1)+'px');}
const navFitQ=()=>{if(!navFit.q)navFit.q=requestAnimationFrame(()=>{navFit.q=0;navFit();});};
addEventListener('resize',navFitQ);
{const ti=document.querySelector('.top-in');if(ti)new MutationObserver(navFitQ).observe(ti,{childList:true,subtree:true,characterData:true});}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(navFitQ);
navFit();
