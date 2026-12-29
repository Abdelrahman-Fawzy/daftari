/* ---------- UI ---------- */
const qkp=(ti,v,u,sub)=>`<div><small>${ti}</small><span class="big">${v}</span>${u||''}${sub?`<br><small>${sub}</small>`:''}</div>`;
function qrStatsCard(f,t,L){const c=qcfg();if(!c)return '';let nw=0,rvd=0,rvp=0,tl=0;for(let d=new Date(f);key(d)<=key(t);d=add(d,1)){const x=dayDoc(key(d)).q;if(!x)continue;nw+=x.nw||0;const n=x.rv?Object.keys(x.rv).length:0;if(n){rvd++;rvp+=n}tl+=(x.td||[]).length}
  const st=qst(),fk=key(f),tk2=key(t),inR=h=>(h||[]).filter(k=>k>=fk&&k<=tk2).length,kh=inR((st.kh||{}).h)+inR(st.fch),th=inR((st.t||{}).h);
  return `<section class="card"><h2>القرآن <small><a href="#quran">صفحة القرآن</a></small></h2><div class="kpis">${c.dir==='none'&&!nw?'':qkp('حفظت',arf(Math.round(nw/QL*10)/10),' صفحة',qrLn(nw))}${qkp('أيام المراجعة',ar(rvd),' يوم',`${ar(rvp)} صفحة اتراجعت`)}${c.tl?qkp('أوراد التلاوة',ar(tl),'',th?`ختمت ${ar(th)} ${th===1?'ختمة':'ختمات'}`:'في الفترة دي'):''}${kh?qkp('ختمات المراجعة',ar(kh),'','في الفترة دي'):''}</div></section>`}
const qrDtO=new Set();addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.qdt){if(d.open)qrDtO.add(d.dataset.qdt);else qrDtO.delete(d.dataset.qdt)}},true);
function qrChips(g,q,k,lock){const rv=q.rv||{};const one=p=>{const r=rv[p]||(!lock&&qrSel[p])||0;
    return lock||rv[p]?`<span class="qch r${rv[p]||1}" title="صفحة ${ar(p)}: ${QRT[rv[p]||1]}">${ar(p)}</span>`:`<button class="qch r${r}" data-a="qrc" data-p="${p}" title="${esc(qrPN(p))}" aria-label="صفحة ${ar(p)}${r?'، '+QRT[r]:''}">${ar(p)}</button>`};
  const ch=`<div class="qchs">${g.pages.map(one).join('')}</div>`;
  return g.pages.length>24?`<details class="qdt" data-qdt="${g.id}" ${qrDtO.has(g.id)?'open':''}><summary>${g.done?'شوف التقييم':'علّم الصفحات اللي غلطت فيها'} (${ar(g.pages.length)} صفحة)</summary>${ch}</details>`:ch}
function qrRangeTxt(pages){if(!pages.length)return '';const a=Math.min(...pages),b=Math.max(...pages);return a===b?`صفحة ${ar(a)} · ${esc(qrPN(a))}`:`من صفحة ${ar(a)} لـ ${ar(b)} · ${esc(qrRN(a,b))}`}
function qrTodayCard(k,full){const c=qcfg();if(!c)return '';const tk=key(new Date()),q=qrDay(k),G=qrGroups(c,k),C=qrC();
  const st=qrStreak(),isT=k===tk;let h=`<section class="card qtd"${full?'':' style="grid-column:1/-1"'}><h2>${full?'ورد النهارده':'القرآن'} <small>${c.mode==='khatim'?qrKDesc(c):ar(C.mem.length)+' صفحة محفوظة'+(st?' · سلسلة حفظ '+ar(st)+' يوم':'')}</small></h2>`;
  if(!isT){h+=`<p class="note" style="margin-top:0">${q.nw?`حفظت ${qrLn(q.nw)}. `:''}${q.rv?`راجعت ${ar(Object.keys(q.rv).length)} صفحة. `:''}${q.td?'خلصت ورد التلاوة.':''}${!q.nw&&!q.rv&&!q.td?'مفيش حاجة متسجّلة في اليوم ده.':''}</p></section>`;return h}
  const NP=qrNewPlan(c);
  if(q.rn&&!q.nw&&NP)h+=`<div class="qg qrest"><div class="qgh"><b>الجديد</b><small>استراحة النهارده</small></div><p class="qtx">مفيش حفظ جديد النهارده، وبكره نكمل من نفس المكان. استغل الوقت في تثبيت اللي حفظته.</p><div class="chips"><button class="btn ghost" data-a="qrrest" data-r="n">رجّع حفظ النهارده</button></div></div>`;
  else if(NP||q.nw){h+=`<div class="qg${q.nw>=c.amt?' dn':''}"><div class="qgh"><b>الجديد</b><small>${q.nw?`حفظت ${qrLn(q.nw)} النهارده`:qrLn(c.amt)}</small></div>`;
    if(NP)h+=`<p class="qtx">${NP.segs.map(s=>`صفحة ${ar(s.p)} (${esc(qrPN(s.p))}): ${s.a===1&&s.b===QL?'كلها':(s.a===s.b?`السطر ${ar(s.a)}`:`السطور ${ar(s.a)}–${ar(s.b)}`)}`).join('<br>')}</p>`;
    h+=`<div class="chips">${NP?`<button class="btn${q.nw>=c.amt?' ghost':''}" data-a="qrnw" data-n="${NP.lines}">${q.nw>=c.amt?'حفظت كمان ورد':'حفظته ✓'}</button>`:''}${NP&&!q.nw?`<button class="btn ghost" data-a="qrrest" data-r="n">استراحة من الحفظ النهارده</button>`:''}${full?`<form class="qrow" data-f="qrnew"><input type="number" name="n" min="1" max="600" inputmode="numeric" placeholder="عدد السطور" aria-label="حفظت كام سطر"><button class="btn ghost">سجّل كمية تانية</button></form>`:''}</div></div>`}
  const anyG=G.some(g=>g.pages.length||g.done),anyD=G.some(g=>g.done);
  if(q.rr&&!anyD&&anyG)h+=`<div class="qg qrest"><div class="qgh"><b>المراجعة</b><small>استراحة النهارده</small></div><p class="qtx">مفيش مراجعة النهارده، والورد هيستناك بكره من غير ما يتحسب عليك تأخير.</p><div class="chips"><button class="btn ghost" data-a="qrrest" data-r="r">رجّع مراجعة النهارده</button></div></div>`;
  else{G.forEach(g=>{if(!g.pages.length&&!g.done)return;
    h+=`<div class="qg${g.done?' dn':''}"><div class="qgh"><b>${g.t}</b><small>${g.sub}</small></div><p class="qtx">${g.txt||qrRangeTxt(g.pages)}</p>`;
    if(g.big&&!g.done&&g.pages.length>=5){const S=qrSplitL(g.pages);if(S)h+=`<div class="qsp">${S.map(([n,a,b])=>`<span><small>${n}</small>${ar(a)}${b!==a?'–'+ar(b):''}</span>`).join('')}</div>`}
    h+=qrChips(g,q,k,g.done);
    h+=g.done?`<button class="qok qoku" data-a="qrgu" data-g="${g.id}" title="دوس لو علّمتها بالغلط">✓ اتراجعت <small>· دوس تلغيها</small></button>`:`<div class="chips"><button class="btn" data-a="qrg" data-g="${g.id}">خلصت المراجعة ✓</button></div>${g.pages.length<=24?'<p class="note" style="margin-top:6px">دوس على الصفحة اللي غلطت فيها: مرة «غلطات» ومرتين «نسيتها». الباقي هيتسجل متقن.</p>':''}`;
    h+='</div>'});
  {const KG=G.find(g=>g.id==='k');if(KG&&KG.K.miss&&KG.K.miss.length)h+=qrMissHtml(c,KG.K)}
  if(anyG&&!anyD)h+=`<div class="chips qrst"><button class="btn ghost" data-a="qrrest" data-r="r">استراحة من المراجعة النهارده</button></div>`}
  if(!G.length&&!NP&&!q.nw)h+=`<p class="note">لسه مفيش محفوظ تراجعه. ابدأ بالجديد أو علّم اللي إنت حافظه من <a href="#quran">صفحة القرآن</a>.</p>`;
  const pend=G.filter(g=>!g.done).flatMap(g=>g.pages).filter(p=>!(q.rv||{})[p]).slice(0,2);
  if(pend.length&&NT().length&&!q.rr)h+=`<div class="qg qpr"><div class="qgh"><b>راجع في صلاتك</b><small>اقرأ ${pend.length>1?'صفحتي':'صفحة'} ${pend.map(ar).join(' و')} في النافلة</small></div><div class="chips">${NT().map(([id,n])=>`<button class="btn ghost" data-a="qrpr" data-n="${esc(id)}" data-p="${pend.join(',')}">قريتهم في ${esc(n)}</button>`).join('')}</div></div>`;
  if(c.tl){const N=c.td,D=qrDiv(N,c.tm),T=qrKState(qst().t,N,k),dn=T.wait||T.today,[a,b]=D[T.wait?0:T.i],pg=(qst().t||{}).pg||0;
    h+=`<div class="qg${dn?' dn':''}"><div class="qgh"><b>ورد التلاوة</b><small>ختمة كل ${qrDN(N)} · ${T.wait?'الختمة الجاية تبدأ بكره':`ورد ${ar(T.i+1)} من ${ar(N)}`}</small></div>`;
    if(T.wait)h+=`<p class="qok">✓ ختمت النهارده، ربنا يتقبّل. الختمة الجاية تبدأ بكره.</p>`;
    else{if(dn)h+=`<p class="qok">✓ خلصت ورد النهارده</p>`;
      h+=`<p class="qtx">من صفحة ${ar(a)} لـ ${ar(b)} · ${esc(qrRN(a,b))} · ${qrJN(a,b)}</p>`;
      if(!dn&&pg>=a&&pg<b)h+=`<div class="bar" style="margin:6px 0"><span style="width:${pc(pg-a+1,b-a+1)}%"></span></div>`;
      const S=qrSplit(a,b);if(S&&!dn)h+=`<div class="qsp">${S.map(([n,x,y])=>`<span><small>${n}</small>${ar(x)}${y>x?'–'+ar(y):''}</span>`).join('')}</div>`;
      if(!dn)h+=`<div class="chips"><button class="btn" data-a="qrtl">خلصته ✓</button>${full?`<label class="qrow"><span class="note" style="margin:0">وقفت عند صفحة</span><input type="number" min="${a}" max="${b}" inputmode="numeric" data-a="qrtp" value="${pg>=a&&pg<=b?pg:''}" aria-label="وقفت عند صفحة"></label>`:''}</div>`}
    if(T.miss.length)h+=`<div class="qmiss2"><p class="qtx late">${T.miss.length===1?'فاتك ورد واحد، تعوّضه وقت ما تقدر:':'فاتك '+ar(T.miss.length)+' أوراد، تعوّضهم وقت ما تقدر:'}</p>${T.miss.map(j=>{const [x,y]=D[j];return `<div class="qmr"><p class="qtx"><b>ورد ${qrDayLbl(T.dates[j])}</b>: من صفحة ${ar(x)} لـ ${ar(y)} · ${esc(qrRN(x,y))}</p><button class="btn ghost" data-a="qrtm" data-i="${j}">قريته ✓</button></div>`}).join('')}</div>`;
    h+='</div>'}
  return h+'</section>'}
function qrMap(){const C=qrC(),tk=key(new Date());let h='<div class="qmap" role="group" aria-label="خريطة المصحف">';
  for(let j=1;j<=30;j++){const [a,b]=qrJR(j);let m=0;for(let p=a;p<=b;p++)if(C.memSet.has(p))m++;const full=m===b-a+1;
    h+=`<div class="qjr"><span class="qjl${full?' gold':''}" title="الجزء ${ar(j)}: ${ar(m)} من ${ar(b-a+1)}">${ar(j)}</span><div class="qps">`;
    for(let p=a;p<=b;p++){const o=C.P[p],s=!o?0:o.s===1?1:qrWeak(o)?3:o.s===2?2:0;h+=`<button class="qc s${s}${qrOpen===p?' sel':''}${o&&o.l===tk?' td':''}" data-a="qrp" data-p="${p}" aria-label="صفحة ${ar(p)}"></button>`}
    h+='</div></div>'}
  return h+`</div><div class="qleg"><span><i class="qc s0"></i>لسه</span><span><i class="qc s1"></i>بحفظها</span><span><i class="qc s2"></i>محفوظة</span><span><i class="qc s3"></i>محتاجة تثبيت</span><span><i class="qjl gold">٣٠</i>جزء كامل</span></div>`}
function qrDetail(){const p=qrOpen;if(!p)return '';const o=qrPg(p),j=qrJ(p),S=qrSur(p),tk=key(new Date()),st=!o?0:o.s;
  const stn=['مش محفوظة','بحفظها','محفوظة'][st]+(qrWeak(o)?' · محتاجة تثبيت':'');
  return `<div class="qdet" id="qdet"><div class="qdh"><button class="btn ghost" data-a="qrp" data-p="${Math.max(1,p-1)}" aria-label="الصفحة اللي قبلها">›</button><div><b>صفحة ${ar(p)}</b><small>${esc(qrPN(p))} · الجزء ${ar(j)}</small></div><button class="btn ghost" data-a="qrp" data-p="${Math.min(QN,p+1)}" aria-label="الصفحة اللي بعدها">‹</button></div>
   <p class="qtx">${stn}${o&&o.l?` · آخر مراجعة ${fD(parse(o.l))}`:''}${o&&o.due&&st===2?` · الجاية ${o.due<=tk?'النهارده':fD(parse(o.due))}`:''}${o&&(o.ok||o.bad||o.miss)?` · متقنة ${ar(o.ok||0)} · غلطات ${ar(o.bad||0)} · نسيت ${ar(o.miss||0)}`:''}</p>
   <div class="seg" role="radiogroup" aria-label="حالة الصفحة">${['لسه','بحفظها','محفوظة'].map((n,i)=>`<button role="radio" aria-checked="${st===i}" class="${st===i?'on':''}" data-a="qrs" data-p="${p}" data-s="${i}">${n}</button>`).join('')}</div>
   ${st===2?`<div class="qgh"><b>راجعتها دلوقتي؟</b></div><div class="chips">${[1,2,3].map(r=>`<button class="btn ghost qrb r${r}" data-a="qrr" data-p="${p}" data-r="${r}">${QRT[r]}</button>`).join('')}</div>`:''}
   <label class="fld" style="margin-top:12px"><span>ملاحظة (متشابهات، مواضع بتغلط فيها)</span><input type="text" maxlength="140" data-a="qrnote" data-p="${p}" value="${esc(o&&o.note||'')}" placeholder="مثلًا: متشابهة مع آية ١٢ في الأعراف"></label>
   <div class="chips" style="margin-top:10px"><button class="btn ghost" data-a="qrjm" data-j="${j}">علّم الجزء ${ar(j)} كله محفوظ</button>${S.map(i=>`<button class="btn ghost" data-a="qrsm" data-s="${i}">علّم سورة ${QSN[i]} محفوظة</button>`).join('')}</div></div>`}
function qrWeakCard(){const C=qrC(),w=C.mem.filter(p=>{const o=C.P[p];return (o.miss||0)+(o.bad||0)>0||o.note}).map(p=>({p,o:C.P[p],sc:(C.P[p].miss||0)*3+(C.P[p].bad||0)-(C.P[p].ok||0)*.3+(qrWeak(C.P[p])?5:0)})).sort((a,b)=>b.sc-a.sc).slice(0,10);
  return `<section class="card"><h2>صفحات بتتعبك <small>من تقييمك في المراجعة</small></h2>${w.length?w.map(({p,o})=>`<button class="qwr" data-a="qrp" data-p="${p}"><b>صفحة ${ar(p)}</b><span>${esc(qrPN(p))}${o.note?` · <i>${esc(o.note)}</i>`:''}</span><small>${qrWeak(o)?'<span class="late">محتاجة تثبيت</span> · ':''}نسيت ${ar(o.miss||0)} · غلطات ${ar(o.bad||0)}</small></button>`).join(''):'<div class="empty">لسه مفيش. لما تقيّم مراجعتك وتعلّم صفحة «فيها غلطات» أو «نسيتها»، هتظهر هنا عشان تركّز عليها.</div>'}${qrDetail()}</section>`}
function qrProgCard(c){const tk=key(new Date()),st=qst();let h=`<section class="card"><h2>الختمات والدورات</h2>`;
  if(c.sys==='tri'||c.sys==='cycle'){const L=qrFarList(c,tk),dn=L.filter(p=>p<=(st.fpp||0)).length;
    h+=`<div class="rw"><div class="qgh"><b>دورة مراجعة المحفوظ</b><small>${ar(dn)} من ${ar(L.length)} صفحة</small></div><div class="bar"><span style="width:${pc(dn,L.length||1)}%"></span></div><p class="note">خلصت ${ar(st.fcn||0)} ${st.fcn===1?'دورة':'دورات'} كاملة${st.fch&&st.fch.length?` · آخرها ${fD(parse(st.fch[st.fch.length-1]))}`:''}.</p></div>`}
  if(c.sys==='khatm'){const N=qrKN(c),K=qrKState(st.kh,N,tk);h+=`<div class="rw"><div class="qgh"><b>ختمة المراجعة</b><small>${qrKDesc(c)}</small></div><div class="bar"><span style="width:${pc(K.pos,N)}%"></span></div><p class="note">${ar(K.pos)} من ${ar(N)} أوراد · ختمت ${ar(K.n)} ${K.n===1?'ختمة':'ختمات'}${K.h.length?` · آخرها ${fD(parse(K.h[K.h.length-1]))}`:''}${K.behind?` · <span class="late">متأخر ${ar(K.behind)}</span>`:''}</p></div>`}
  if(c.tl){const T=qrKState(st.t,c.td,tk);h+=`<div class="rw"><div class="qgh"><b>ختمة التلاوة</b><small>كل ${qrDN(c.td)} · ${qrKmName(c.td,c.tm)}</small></div><div class="bar"><span style="width:${pc(T.pos,c.td)}%;background:var(--acc)"></span></div><p class="note">${ar(T.pos)} من ${ar(c.td)} أوراد · ختمت ${ar(T.n)} ${T.n===1?'ختمة':'ختمات'}${T.h.length?` · آخرها ${fD(parse(T.h[T.h.length-1]))}`:''}${T.behind?` · <span class="late">متأخر ${ar(T.behind)}</span>`:''}</p></div>`}
  return h+'</section>'}
function qrPredCard(c){const C=qrC(),left=(QN-C.mem.length)*QL-((C.lrn.map(p=>C.P[p].ln||0)).reduce((a,b)=>a+b,0));if(!left||c.dir==='none')return '';
  const pace=qrPace(),real=pace>0,v=real?pace:c.amt,t=new Date(),dt=x=>`${fDY(add(t,Math.ceil(x)))} <small>(${qrAfter(x)})</small>`;
  const NP=qrNewPlan(c),cj=NP?qrJ(NP.segs[0].p):null;let jl=0;if(cj){const [a,b]=qrJR(cj);for(let p=a;p<=b;p++)if(!C.memSet.has(p))jl+=QL-((C.P[p]&&C.P[p].s===1&&C.P[p].ln)||0)}
  const more=c.amt<QL?QL:c.amt*2;
  return `<section class="card"><h2>توقّع الختم <small>${real?`من سرعتك آخر ٣٠ يوم: ${arf(Math.round(pace*10)/10)} سطر في اليوم`:'لو التزمت بوردك'}</small></h2>
   <p class="note" style="margin-top:0">فاضلك ${ar(Math.ceil(left/QL))} صفحة، ووردك ${qrLn(Math.round(v))} في اليوم.</p>
   ${cj&&jl?`<p>الجزء اللي بتحفظه دلوقتي (<b>الجزء ${ar(cj)}</b>): هتخلصه حوالي <b>${dt(jl/v)}</b>.</p>`:''}
   <p><b>القرآن كله</b>: هتختمه حوالي <b>${dt(left/v)}</b>.</p>
   ${v<more?`<p class="note">لو خليت وردك ${more===QL?'وش في اليوم':ar(more)+' سطر'}، هتختم القرآن كله حوالي ${dt(left/more)}.</p>`:''}</section>`}
function qrBadges(c,isK){const C=qrC(),jz=[];for(let j=1;j<=30;j++){const [a,b]=qrJR(j);let f=true;for(let p=a;p<=b;p++)if(!C.memSet.has(p)){f=false;break}if(f)jz.push(j)}
  let su=0;for(let i=0;i<114;i++){let f=true;for(let p=QSP[i];p<=QSE[i];p++)if(!C.memSet.has(p)){f=false;break}if(f)su++}
  const st=qst(),K=(st.kh||{}).n||0,T=(st.t||{}).n||0,best=qrBestStreak(),m=C.mem.length;
  const B=isK?[['أول ختمة مراجعة',K>=1],['٣ ختمات مراجعة',K>=3],['١٠ ختمات مراجعة',K>=10],['٢٥ ختمة مراجعة',K>=25],['أول ختمة تلاوة',T>=1],['١٠ ختمات تلاوة',T>=10]]:[['أول صفحة',m>=1],['أول سورة',su>=1],['أول جزء',jz.length>=1],['٥ أجزاء',jz.length>=5],['١٠ أجزاء',jz.length>=10],['نص القرآن',m>=302],['ختم الحفظ',m>=QN],['أسبوع حفظ ورا بعض',best>=7],['شهر حفظ ورا بعض',best>=30],['أول ختمة مراجعة',K>=1||(st.fcn||0)>=1],['أول ختمة تلاوة',T>=1],['١٠ ختمات تلاوة',T>=10]];
  return `<section class="card"><h2>إنجازاتك${isK?'':` <small>${ar(su)} سورة · ${ar(jz.length)} جزء كامل</small>`}</h2><div class="wbg">${B.map(([n,on])=>`<span class="${on?'on':''}">${on?'★ ':''}${n}</span>`).join('')}</div>
   ${!isK&&jz.length?`<h3 class="sh3">أجزاء ختمت حفظها</h3><div class="wbg">${jz.map(j=>`<span class="on qgold">الجزء ${ar(j)}</span>`).join('')}</div>`:''}
   <p class="note">${isK?'':`أطول سلسلة حفظ: ${ar(best)} يوم · `}ختمات المراجعة: ${ar(K+(st.fcn||0))} · ختمات التلاوة: ${ar(T)}</p></section>`}
function qrChartCard(isK){const C=qrC(),ds=C.mem.map(p=>C.P[p].m).filter(Boolean).sort(),t=new Date(),tk=key(t);
  const d30=[...Array(30)].map((_,i)=>key(add(t,i-29))),rv=d30.map(k=>{const q=dayDoc(k).q||{};return q.g&&Object.keys(q.g).length?2:q.rv&&Object.keys(q.rv).length?1:0}),rn=rv.filter(Boolean).length;
  let svg='';if(!isK&&ds.length>=2){const base=C.mem.length-ds.length,a=parse(ds[0]),days=Math.max(1,qrDays(ds[0],tk)),W=600,H=150,pts=[];let n=base;
    ds.forEach(k=>{n++;pts.push([Math.round(qrDays(ds[0],k)/days*W),n])});pts.push([W,C.mem.length]);const mx=Math.max(...pts.map(x=>x[1])),mn=base;
    const y=v=>Math.round(H-10-(v-mn)/Math.max(1,mx-mn)*(H-30));
    svg=`<svg class="qch2" viewBox="-6 0 ${W+12} ${H+22}" role="img" aria-label="الصفحات المحفوظة مع الوقت: من ${ar(base+1)} لـ ${ar(mx)}"><path d="M0 ${H-10}H${W}" stroke="var(--line)"/><polyline fill="none" stroke="var(--teal2)" stroke-width="2.5" stroke-linejoin="round" points="${pts.map(([x,v])=>x+','+y(v)).join(' ')}"/><circle cx="${W}" cy="${y(C.mem.length)}" r="4.5" fill="var(--teal2)" stroke="var(--card)" stroke-width="2"/><text x="${W}" y="${H+16}" text-anchor="start" font-size="13" fill="var(--mut)">${fD(t)}</text><text x="0" y="${H+16}" text-anchor="end" font-size="13" fill="var(--mut)">${fD(a)}</text><text x="${W-8}" y="${y(C.mem.length)-10}" text-anchor="start" font-size="14" font-weight="700" fill="var(--ink)">${ar(C.mem.length)}</text></svg>`}
  const J=[];for(let j=1;j<=30;j++){const [a,b]=qrJR(j);let m=0,w=0;for(let p=a;p<=b;p++)if(C.memSet.has(p)){m++;if(qrWeak(C.P[p]))w++}if(m)J.push({j,m,w})}J.sort((a,b)=>b.w/b.m-a.w/a.m);
  return `<section class="card"><h2>${isK?'التزامك':'تقدّمك <small>الصفحات المحفوظة مع الوقت</small>'}</h2>${isK?'':svg||'<p class="note" style="margin-top:0">الرسم هيظهر لما تحفظ صفحتين جداد على الأقل من هنا.</p>'}
   <h3 class="sh3">الالتزام بالمراجعة آخر ٣٠ يوم <small>${ar(rn)} يوم من ٣٠</small></h3><div class="qstrip">${d30.map((k,i)=>`<i class="v${rv[i]}" title="${fD(parse(k))}: ${rv[i]===2?'راجعت':rv[i]?'راجعت جزء':'مفيش مراجعة'}"></i>`).join('')}</div>
   ${J.some(x=>x.w)?`<h3 class="sh3">أضعف أجزاء عندك</h3>${J.filter(x=>x.w).slice(0,5).map(x=>`<div class="srow"><span>الجزء ${ar(x.j)}<small>${ar(x.w)} من ${ar(x.m)} صفحة محتاجة تثبيت</small></span><div class="bar" style="flex:1"><span style="width:${pc(x.w,x.m)}%;background:var(--red)"></span></div></div>`).join('')}`:''}</section>`}
function qrOpts(a,v,f){return a.map(x=>{const [val,lab]=Array.isArray(x)?x:[x,f?f(x):x];return `<option value="${val}" ${String(v)===String(val)?'selected':''}>${lab}</option>`}).join('')}
function qrDaysSel(name,v,lab){const L=[...QKD];if(!L.includes(+v))L.push(+v);L.sort((a,b)=>a-b);
  return `<label class="fld"><span>${lab}</span><select name="${name}">${qrOpts(L,v,x=>`كل ${qrDN(x)}${x===7?' (أسبوع)':x===30?' (جزء في اليوم)':''}`)}</select></label><label class="fld"><span>أو عدد أيام تاني</span><input type="number" name="${name}x" min="1" max="120" inputmode="numeric" placeholder="مثلًا 40"></label>`}
function qrForm(c,setup){c=c||QDEF;const hs=cfg().habits,mode=c.mode||'hifz';
  return `<form data-f="${setup?'qrsetup':'qrcfg'}" class="qform">
   <div class="fld"><span>${setup?'عايز تعمل إيه؟':'إنت'}</span><div class="qsys qmode" role="radiogroup"><label><input type="radio" name="mode" value="hifz" ${mode==='hifz'?'checked':''}><span><b>عايز أحفظ</b><small>حفظ جديد كل يوم، ومراجعة اللي حفظته بنظام تختاره</small></span></label><label><input type="radio" name="mode" value="khatim" ${mode==='khatim'?'checked':''}><span><b>خاتم وعايز أراجع</b><small>ختمة مراجعة كل عدد أيام تختاره، وتثبيت الصفحات الضعيفة، من غير زحمة</small></span></label></div></div>
   ${setup?`<div class="qhifz"><div class="fld"><span>إنت حافظ قد إيه دلوقتي؟</span><div class="seg qwho" role="radiogroup">${[['new','لسه هبدأ'],['part','حافظ أجزاء']].map(([v,n],i)=>`<label><input type="radio" name="who" value="${v}" ${i?'':'checked'}><span>${n}</span></label>`).join('')}</div></div>
   <details class="qdt"><summary>علّم الأجزاء اللي حافظها (لو حافظ أجزاء)</summary><div class="qjch">${[...Array(30)].map((_,i)=>`<label><input type="checkbox" name="j" value="${i+1}"><span>${ar(i+1)}</span></label>`).join('')}</div>
   <p class="note" style="margin:4px 0">أو حدّد بالصفحات أو بالسور (تقدر تستخدم الاتنين مع الأجزاء):</p>${qrRangeFields()}</details></div><details class="qdt qmore"><summary>إعدادات تانية (اختياري، تقدر تغيّرها بعدين)</summary>`:''}
   <div class="qhifz">
   <h3 class="sh3">الحفظ الجديد</h3>
   <div class="cfg"><label class="fld"><span>بتحفظ منين</span><select name="dir">${qrOpts([['back','من الناس طالع (جزء عم الأول)'],['fwd','من الفاتحة نازل'],['none','مش بحفظ جديد دلوقتي']],c.dir)}</select></label>
   <label class="fld"><span>وردك في اليوم</span><select name="amt">${qrOpts(QAMT,c.amt)}</select></label></div>
   <h3 class="sh3">نظام المراجعة</h3>
   <div class="qsys qsysp">${Object.entries(QSYS).map(([v,[n,d]])=>`<label><input type="radio" name="sys" value="${v}" ${c.sys===v?'checked':''}><span><b>${n}</b><small>${d}</small></span></label>`).join('')}</div>
   <p class="qwill qf s-tri">ورد النهارده هيجيبلك: <b>الجديد</b> + <b>القريب</b> (آخر صفحات حفظتها) + <b>البعيد</b> (عدد صفحات من القديم بالدور).</p><p class="qwill qf s-srs">ورد النهارده هيجيبلك: <b>الجديد</b> + <b>القريب</b> + <b>المراجعة الذكية</b> (الصفحات اللي جه ميعادها، بحد أقصى العدد اللي تحدده).</p><p class="qwill qf s-cycle">ورد النهارده هيجيبلك: <b>الجديد</b> + <b>القريب</b> + <b>دورة المراجعة</b> (محفوظك كله مقسوم على عدد الأيام اللي تختاره).</p><p class="qwill qf s-khatm">ورد النهارده هيجيبلك: <b>الجديد</b> + <b>ورد ختمة المراجعة</b> + <b>تثبيت الضعيف</b>.</p>
   <div class="cfg"><label class="fld qf s-tri s-srs s-cycle"><span>القريب: آخر كام صفحة</span><input type="number" name="near" min="0" max="40" value="${c.near}" inputmode="numeric"></label>
   <label class="fld qf s-tri"><span>البعيد: كام صفحة في اليوم</span><input type="number" name="far" min="1" max="200" value="${c.far}" inputmode="numeric"></label>
   <label class="fld qf s-srs"><span>المراجعة الذكية: أقصى عدد في اليوم</span><input type="number" name="cap" min="1" max="300" value="${c.cap}" inputmode="numeric"></label></div>
   <div class="cfg qf s-cycle">${qrDaysSel('cyc',c.cyc,'الدورة الثابتة: محفوظك كله يتراجع كل')}</div>
   </div>
   <div class="qf s-khatm"><h3 class="sh3">إعدادات ختمة المراجعة</h3>
   <div class="qsys"><label><input type="radio" name="kt" value="div" ${c.kt!=='slide'?'checked':''}><span><b>أقسم الختمة على أيام</b><small>تختار تختم في كام يوم، وكل يوم ليه ورد مختلف لحد ما المصحف يخلص.</small></span></label><label><input type="radio" name="kt" value="slide" ${c.kt==='slide'?'checked':''}><span><b>التكرار (النافذة المتحركة)</b><small>كل يوم عدد أجزاء ثابت، وكل يوم يدخل جزء جديد ويخرج أقدم جزء. كل جزء بيتراجع كذا يوم ورا بعض، والختمة في شهر.</small></span></label></div>
   <div class="cfg qkdiv">${qrDaysSel('kd',c.kd,'أختم مراجعة كل')}<label class="fld"><span>التقسيم</span><select name="km">${qrOpts(Object.entries(QKM),c.km)}</select></label></div>
   <div class="cfg qkslide"><label class="fld"><span>كام جزء في اليوم</span><select name="kw">${qrOpts([2,3,4,5,6,7].map(x=>[x,`${ar(x)} أجزاء (كل جزء يتكرر ${ar(x)} أيام)`]),c.kw)}</select></label></div>
   <div class="cfg"><label class="fld"><span>تبدأ الختمة منين</span><select name="kr">${qrOpts([[0,'من الفاتحة'],[1,'من الناس (بالعكس)']],c.kr)}</select></label></div></div>
   <h3 class="sh3">إضافات للمراجعة</h3><div class="cfg"><label class="fld qf s-tri s-cycle s-khatm"><span>تثبيت الضعيف: كام صفحة في اليوم</span><input type="number" name="wk" min="0" max="40" value="${c.wk}" inputmode="numeric"></label><label class="fld"><span>تسميع عشوائي: كام صفحة في اليوم (٠ = لأ)</span><input type="number" name="rt" min="0" max="20" value="${c.rt}" inputmode="numeric"></label></div>
   <h3 class="sh3">ختمة التلاوة</h3>
   <div class="cfg"><label class="fld qcb"><input type="checkbox" name="tl" ${c.tl?'checked':''}><span>عايز ختمة تلاوة غير الحفظ</span></label></div>
   <div class="cfg">${qrDaysSel('td',c.td,'أختم كل')}<label class="fld"><span>التقسيم</span><select name="tm">${qrOpts(Object.entries(QKM),c.tm)}</select></label></div>
   <div class="cfg"><label class="fld"><span>علّم عادة لما أخلص ورد التلاوة</span><select name="hab"><option value="">لأ</option>${hs.map(h=>`<option value="${esc(h.id)}" ${c.hab===h.id?'selected':''}>${esc(h.name)}</option>`).join('')}</select></label></div>
   <p class="note">«تلقائي» في التقسيم: أسبوع = تحزيب الصحابة «فمي بشوق»، و٣ أو ٥ أو ٦ أو ١٠ أو ١٥ أو ٣٠ يوم = أجزاء كاملة، وغير كده صفحات متساوية.</p>${setup?'</details>':''}
   <button class="btn" style="margin-top:12px">${setup?'ابدأ':'احفظ الإعدادات'}</button></form>`}
function qrKhView(c,tk,C,w,st){const K=qrKState(st.kh,qrKN(c),tk),t=new Date();let rd=0;for(let i=0;i<30;i++){const q=dayDoc(key(add(t,-i))).q;if(q&&q.rv&&Object.keys(q.rv).length)rd++}
  return `<div class="mhead"><h2>القرآن</h2></div><div class="grid">
   <section class="card" style="grid-column:1/-1"><h2>مراجعتك <small>${qrKDesc(c)}</small></h2><div class="kpis">
    ${qkp('الختمة الحالية',ar(K.pos),' من '+ar(qrKN(c))+' أوراد',K.behind?'<span class="late">متأخر '+ar(K.behind)+'</span>':'ماشي في ميعادك')}${qkp('ختمات المراجعة',ar(K.n+(st.fcn||0)),'',K.h.length?'آخرها '+fD(parse(K.h[K.h.length-1])):'لسه في أول ختمة')}
    ${qkp('محتاجة تثبيت',ar(w),' صفحة',w?'شوف القايمة تحت':'كله تمام')}${qkp('راجعت',ar(rd),' يوم','من آخر ٣٠ يوم')}${c.tl?qkp('ختمات التلاوة',ar((st.t||{}).n||0),'','كل '+qrDN(c.td)):''}</div></section>
   ${qrTodayCard(tk,true)}${qrWeakCard()}${qrProgCard(c)}${qrChartCard(true)}${qrBadges(c,true)}
   <section class="card" style="grid-column:1/-1"><details ${qrSetOpen?'open':''} id="qrset"><summary><h2 style="display:inline">الإعدادات</h2></summary>${qrForm(c,false)}</details></section>
  </div>`}
function vQuran(){const c=qcfg(),tk=key(new Date());
  if(!c)return `<div class="mhead"><h2>القرآن</h2></div><div class="grid"><section class="card" style="grid-column:1/-1"><h2>ابدأ رحلتك مع القرآن <small>حفظ ومراجعة وختمات</small></h2><p class="note" style="margin-top:0">قولّي عايز تحفظ ولا إنت خاتم وعايز تراجع، وإختار النظام اللي يناسبك. الدفتر هيطلعلك كل يوم وردك جاهز.</p>${qrForm(null,true)}</section></div>`;
  const C=qrC(),m=C.mem.length,w=C.mem.filter(p=>qrWeak(C.P[p])).length,st=qst();
  if(c.mode==='khatim')return qrKhView(c,tk,C,w,st);
  return `<div class="mhead"><h2>القرآن</h2></div><div class="grid">
   <section class="card" style="grid-column:1/-1"><h2>محفوظك <small>مصحف المدينة · ٦٠٤ صفحة</small></h2><div class="kpis">
    ${qkp('محفوظ',ar(m),' صفحة',`${arf(Math.round(m/20.13*10)/10)} جزء تقريبًا`)}${qkp('من المصحف',ar(Math.round(m/QN*100))+'٪','',`فاضل ${ar(QN-m)} صفحة`)}
    ${qkp('محتاجة تثبيت',ar(w),' صفحة',w?'شوف القايمة تحت':'كله تمام')}${qkp('سلسلة الحفظ',ar(qrStreak()),' يوم',`أطولها ${ar(qrBestStreak())}`)}
    ${qkp('ختمات المراجعة',ar(((st.kh||{}).n||0)+(st.fcn||0)),'',QSYS[c.sys][0])}${c.tl?qkp('ختمات التلاوة',ar((st.t||{}).n||0),'',`كل ${qrDN(c.td)}`):''}</div><div class="chips" style="margin-top:10px"><button class="btn ghost" data-a="qrjzgo">عدّل الأجزاء المحفوظة</button></div></section>
   ${qrTodayCard(tk,true)}
   ${qrWeakCard()}${qrProgCard(c)}${qrPredCard(c)}${qrChartCard()}${qrBadges(c)}
   ${qrJuzCard()}
   <section class="card" style="grid-column:1/-1"><details ${qrSetOpen?'open':''} id="qrset"><summary><h2 style="display:inline">الإعدادات ونظام المراجعة</h2></summary>${qrForm(c,false)}
    <h3 class="sh3">علّم صفحات محفوظة مرة واحدة</h3><form data-f="qrbulk" class="cfg"><label class="fld"><span>من صفحة</span><input type="number" name="pa" min="1" max="604" required inputmode="numeric"></label><label class="fld"><span>لـ صفحة</span><input type="number" name="pb" min="1" max="604" required inputmode="numeric"></label><label class="fld"><span>الحالة</span><select name="s"><option value="2">محفوظة</option><option value="1">بحفظها</option><option value="0">مش محفوظة</option></select></label><button class="btn ghost" style="align-self:end">علّمها</button></form></details></section>
  </div>`}