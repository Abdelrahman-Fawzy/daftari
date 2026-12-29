/* ---------- events ---------- */
function qrEvent(a,b){if(!a.startsWith('qr'))return false;const tk=key(new Date()),k=view==='today'?key(day):tk;
  if(a==='qrrest'){const q=qrDay(tk),f=b.dataset.r==='n'?'rn':'rr',on=!q[f];if(on)q[f]=1;else delete q[f];
    if(f==='rr'){const st=qst();if(st.kh){const R=new Set(st.kh.rest||[]);if(on)R.add(tk);else R.delete(tk);qrSetSt({kh:{...st.kh,rest:[...R]}})}}
    qrSetDay(tk,q);stReset();render();toast(on?(f==='rn'?'تمام، استراحة من الحفظ النهارده':'تمام، استراحة من المراجعة النهارده'):'رجعناه تاني');return true}
  if(a==='qrjzgo'){qrJzOpen=true;render();const el=document.getElementById('qrjz');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return true}
  if(a==='qrnw'){qrLearn(k,+b.dataset.n);return true}
  if(a==='qrc'){const p=+b.dataset.p;qrSel[p]=((qrSel[p]||1)%3)+1;if(qrSel[p]===1)delete qrSel[p];render();return true}
  if(a==='qrg'){qrCommit(k,b.dataset.g);return true}
  if(a==='qrgu'){qrUncommit(k,b.dataset.g);return true}
  if(a==='qrpr'){qrInPrayer(k,b.dataset.n,b.dataset.p.split(',').map(Number));return true}
  if(a==='qrtl'){qrTil(k);return true}
if(a==='qrtm'){qrTil(tk,null,+b.dataset.i);return true}
if(a==='qrkm'){const c=qcfg(),N=qrKN(c),K=qrKState(qst().kh,N,tk),j=+b.dataset.i,D=qrKDay(c,j,K),q=qrDay(tk),ch={};D.pages.forEach(p=>{ch[p]=qrRate(p,1,tk)});q.mk=[...(q.mk||[]),j];qrSave(ch);qrSetDay(tk,q);const fin=qrKMark('kh',N,tk,j);stReset();render();toast(fin?`ختمة مراجعة كاملة! دي رقم ${ar(qst().kh.n)} 🎉`:`اتسجّل ورد ${qrDayLbl(K.dates[j])}`);return true}
  if(a==='qrp'){qrOpen=+b.dataset.p;render();const d=document.getElementById('qdet');if(d&&!b.closest('.qdet'))d.scrollIntoView({block:'nearest',behavior:'smooth'});return true}
  if(a==='qrs'){qrMark([+b.dataset.p],+b.dataset.s,tk);return true}
  if(a==='qrr'){qrRateNow(tk,+b.dataset.p,+b.dataset.r);return true}
  if(a==='qrjm'){const [x,y]=qrJR(+b.dataset.j),L=[];for(let p=x;p<=y;p++)L.push(p);qrMark(L,2,tk);return true}
  if(a==='qrsm'){const i=+b.dataset.s,L=[];for(let p=QSP[i];p<=QSE[i];p++)L.push(p);qrMark(L,2,tk);return true}
  return false}
function qrChange(r){const a=r.dataset.a;if(!a||!a.startsWith('qr'))return false;const tk=key(new Date());
  if(a==='qrnote'){const p=+r.dataset.p,o=qrPg(p)||{s:0},t=r.value.trim();const n={...o};if(t)n.note=t;else delete n.note;qrSave({[p]:n});render();toast('اتحفظت الملاحظة');return true}
  if(a==='qrtp'){const v=parseInt(r.value);if(v>0)qrTil(tk,v);return true}
  return false}
function qrRead(f,v){const n=(x,d,lo,hi)=>{const y=parseInt(x);return isNaN(y)?d:Math.max(lo,Math.min(hi,y))};
  const o={mode:v.mode==='khatim'?'khatim':'hifz',dir:['back','fwd','none'].includes(v.dir)?v.dir:'back',amt:n(v.amt,8,1,600),sys:QSYS[v.sys]?v.sys:'tri',near:n(v.near,7,0,40),far:n(v.far,5,1,200),cap:n(v.cap,20,1,300),wk:n(v.wk,5,0,40),
   cyc:n(v.cycx,n(v.cyc,7,1,120),1,120),kd:n(v.kdx,n(v.kd,7,1,120),1,120),km:QKM[v.km]?v.km:'auto',tl:f.querySelector('[name=tl]').checked?1:0,td:n(v.tdx,n(v.td,30,1,120),1,120),tm:QKM[v.tm]?v.tm:'auto',hab:v.hab||'',kt:v.kt==='slide'?'slide':'div',kw:n(v.kw,4,1,10),kr:v.kr==='1'?1:0,rt:n(v.rt,0,0,20)};if(o.mode==='khatim'){o.dir='none';o.sys='khatm'}return o}
function qrSubmit(f,v){const F=f.dataset.f;if(!F||!F.startsWith('qr'))return false;const tk=key(new Date());
  if(F==='qrnew'){const n=parseInt(v.n);if(n>0)qrLearn(tk,n);return true}
  if(F==='qrjuz'){const add=[],rem=[],C=qrC();f.querySelectorAll('[name=j]').forEach(x=>{const [a,b]=qrJR(+x.value),w=x.dataset.w;if(x.checked&&w!=='f'){for(let p=a;p<=b;p++)if(!C.memSet.has(p))add.push(p)}else if(!x.checked&&w==='f'){for(let p=a;p<=b;p++)rem.push(p)}});
    const RG=qrRangePages(v);if(RG.length){const A=new Set(add),Rm=new Set(rem);RG.forEach(p=>{if(v.rs==='0'){A.delete(p);if(C.memSet.has(p))Rm.add(p)}else{Rm.delete(p);if(!C.memSet.has(p))A.add(p)}});add.length=0;rem.length=0;add.push(...A);rem.push(...Rm)}
    if(!add.length&&!rem.length){toast('مفيش تغيير');return true}if(rem.length)qrMark(rem,0,tk);if(add.length)qrMark(add,2,tk);qrJzOpen=false;render();toast(`اتحفظ: ${add.length?'زوّدنا '+ar(add.length)+' صفحة':''}${add.length&&rem.length?' و':''}${rem.length?'شيلنا '+ar(rem.length)+' صفحة':''}`);return true}
  if(F==='qrbulk'){let a=parseInt(v.pa),b=parseInt(v.pb);if(!(a>0&&b>0))return true;if(a>b)[a,b]=[b,a];a=Math.max(1,a);b=Math.min(QN,b);const L=[];for(let p=a;p<=b;p++)L.push(p);qrMark(L,+v.s,tk);toast(`اتعلّم ${ar(L.length)} صفحة`);return true}
  if(F==='qrcfg'){const o=qrRead(f,v),old=qcfg()||{},st=qst(),ch={};
    if(o.kd!==old.kd||o.km!==old.km||o.kt!==old.kt||o.kw!==old.kw||o.kr!==old.kr)ch.kh={...(st.kh||{}),pos:0,dn:[],rest:[],s:tk};if(o.td!==old.td||o.tm!==old.tm)ch.t={...(st.t||{}),pos:0,dn:[],pg:0,s:tk};if(Object.keys(ch).length)qrSetSt(ch);
    qrSetOpen=false;put('q-cfg',{...(get('q-cfg')||{}),...o});if(o.mode==='khatim'&&qrC().mem.length<QN){const L=[];for(let p=1;p<=QN;p++)L.push(p);qrMark(L,2,tk)}toast('اتحفظت الإعدادات');return true}
  if(F==='qrsetup'){const o=qrRead(f,v),who=o.mode==='khatim'?'all':(v.who||'new'),L=new Set();
    if(who==='all')for(let p=1;p<=QN;p++)L.add(p);
    else{f.querySelectorAll('[name=j]:checked').forEach(x=>{const [a,b]=qrJR(+x.value);for(let p=a;p<=b;p++)L.add(p)});qrRangePages(v).forEach(p=>L.add(p))}
    if(who==='all'){o.dir='none';if(o.sys!=='srs'&&o.sys!=='cycle')o.sys='khatm'}
    M.set('q-cfg',{...o,since:tk,k:'q-cfg'});flush('q-cfg');qrSetSt({kh:{pos:0,s:tk,n:0,h:[]},t:{pos:0,pg:0,s:tk,n:0,h:[]},fpp:0,cur:null});
    if(L.size)qrMark([...L].sort((a,b)=>a-b),2,tk);else render();toast(who==='all'?'ما شاء الله، ربنا يثبّتك':'بسم الله، يلا نبدأ');return true}
  return false}

addEventListener('toggle',e=>{if(e.target&&e.target.id==='qrset')qrSetOpen=e.target.open;if(e.target&&e.target.id==='qrmapd')qrMapOpen=e.target.open},true);

function cardFill(){document.querySelectorAll('#main .grid').forEach(g=>{g.querySelectorAll(':scope>[data-fill]').forEach(c=>{c.style.gridColumn='';delete c.dataset.fill});
  const cs=getComputedStyle(g),cols=cs.gridTemplateColumns.split(' ').length;if(cols<2)return;const gap=parseFloat(cs.columnGap)||0,cw=(g.clientWidth-gap*(cols-1))/cols,rows=new Map();
  [...g.children].forEach(c=>{const t=c.offsetTop;if(!rows.has(t))rows.set(t,[]);rows.get(t).push(c)});
  rows.forEach(r=>{const sp=c=>Math.round((c.offsetWidth+gap)/(cw+gap)),used=r.reduce((x,c)=>x+sp(c),0);if(used>=cols)return;const l=r[r.length-1];if(/-1/.test(l.style.gridColumn))return;l.style.gridColumn='span '+(sp(l)+cols-used);l.dataset.fill=1})})}
function cardScr(){cardFill();document.querySelectorAll('#main .grid>.card').forEach(c=>{const sc=c.scrollHeight>c.clientHeight+4;c.classList.toggle('scr',sc);c.classList.toggle('end',!sc||c.scrollTop+c.clientHeight>=c.scrollHeight-6)})}
new MutationObserver(()=>requestAnimationFrame(cardScr)).observe(document.getElementById('main'),{childList:true,subtree:true});
addEventListener('resize',()=>requestAnimationFrame(cardScr));document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('scr'))t.classList.toggle('end',t.scrollTop+t.clientHeight>=t.scrollHeight-6)},true);
document.addEventListener('toggle',()=>requestAnimationFrame(cardScr),true);