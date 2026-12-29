/* ---------- habits ---------- */
const HCATS=['دين','صحة','عقل','علاقات','شغل','أخرى'];
const HT={m:'الصبح',a:'بعد الشغل',n:'بالليل','':'أي وقت'},HTO=['m','a','n',''];
const WDN=['الحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'],WDO=[6,0,1,2,3,4,5];
let hCat='',hOpen=null,hSel=null;
let _fk=[-1,''];const fk0=()=>{if(_fk[0]!==M.size)_fk=[M.size,firstK()];return _fk[1]};
const hS=h=>h.since||fk0();
const hById=id=>cfg().habits.find(h=>h.id===id);
const hVal=(d,id)=>{const v=(d.h||{})[id];return v===true?1:+v||0};
const hPaused=(h,k)=>(h.pz||[]).some(([f,t])=>k>=f&&(!t||k<=t));
const hPausedNow=h=>hPaused(h,key(new Date()));
const QCUT=()=>cfg().qcut||'';
function qClean(v,k){return v===2||(!v&&!!k&&k<QCUT())}
function hDoneD(h,d,k){const v=hVal(d,h.id);return h.type==='quit'?qClean(v,k||(d.k?String(d.k).slice(2):'')):v>=(h.n||1)}
const hDone=(h,k)=>hDoneD(h,dayDoc(k),k);
function hSch(h,dt){const k=key(dt);if(hS(h)&&k<hS(h))return false;if(hPaused(h,k))return false;
  if(h.per)return hDone(h,k);
  return !h.days||h.days.length===7||h.days.includes(dt.getDay())}
function hWeekCnt(h,dt){const[f]=rng('week',dt);let c=0;for(let i=0;i<7;i++){const x=add(f,i);if(key(x)>key(new Date()))break;if(hDone(h,key(x)))c++}return c}
function hStreakH(h){const tk=key(new Date());
  if(h.per){let w=new Date(),n=0;if(hWeekCnt(h,w)<h.per)w=add(w,-7);for(let i=0;i<260;i++){const[f]=rng('week',w);if(hS(h)&&key(add(f,6))<hS(h))break;if(hWeekCnt(h,w)>=h.per)n++;else if(!(h.pz||[]).some(([a,b])=>a<=key(f)&&(!b||b>=key(add(f,6)))))break;w=add(w,-7)}return n}
  let d=new Date(),n=0;if(!(hSch(h,d)&&hDone(h,tk)))d=add(d,-1);
  for(let i=0;i<1500;i++){const k=key(d);if(hS(h)&&k<hS(h))break;if(!hS(h)&&h.type!=='quit'&&!get('d-'+k)&&!hSch(h,d))break;
    if(hSch(h,d)){if(hDone(h,k))n++;else break}d=add(d,-1)}return n}
function hBestH(h){const st=hS(h),tk=key(new Date());let b=0,c=0;
  if(h.per){for(let w=rng('week',parse(st))[0];key(w)<=tk;w=add(w,7)){if(hWeekCnt(h,w)>=h.per){c++;b=Math.max(b,c)}else if(key(add(w,6))<tk)c=0}return b}
  for(let d=parse(st);key(d)<=tk;d=add(d,1)){if(!hSch(h,d))continue;if(hDone(h,key(d))){c++;b=Math.max(b,c)}else if(key(d)<tk)c=0}return b}
function streak(id){const h=hById(id);return h?hStreakH(h):0}
function best(id){const h=hById(id);return h?hBestH(h):0}
function hRisk(h){if(h.per||h.type==='quit'||hPausedNow(h))return false;let d=add(new Date(),-1),miss=0,seen=0;
  for(let i=0;i<14&&seen<2;i++){if(hS(h)&&key(d)<hS(h))break;if(hSch(h,d)){seen++;if(!hDone(h,key(d)))miss++}d=add(d,-1)}return seen===2&&miss===2}
function hUnit(h){return h.type==='quit'?'يوم':h.per?'أسبوع':'يوم'}
function hFreq(h){if(h.per)return `${ar(h.per)} مرات في الأسبوع`;if(!h.days||h.days.length===7)return 'كل يوم';return h.days.slice().sort((a,b)=>WDO.indexOf(a)-WDO.indexOf(b)).map(i=>WDN[i]).join('، ')}
const HBIG=20;
function hStep(n){const x=n/10,p=Math.pow(10,Math.floor(Math.log10(x))),m=x/p;return Math.max(1,m>=5?5*p:m>=2?2*p:p)}
function hTap(k,id,dir){const h=hById(id);if(!h)return;const cur=hVal(dayDoc(k),id),n=h.n||1;let v;
  if(h.type==='quit')v=dir==='ok'?(cur===2?0:2):dir==='c'?(cur===0?2:cur===2?1:0):(cur===1?0:1);else if(n===1)v=cur?0:1;else if(dir==='c')v=cur>=n?0:n>HBIG?n:cur+1;else v=Math.max(0,cur+(dir<0?-1:1));
  hSetV(k,id,v)}
function hSetV(k,id,v){const h=hById(id);if(!h)return;const b0=hBestH(h),was=hDone(h,k);v=Math.max(0,Math.min(1e6,Math.round(+v||0)));
  if(v&&h.since&&k<h.since)M.set('cfg',{...cfg(),habits:cfg().habits.map(y=>y.id===id?{...y,since:k}:y),k:'cfg'}),flush('cfg');const x=dd(k);if(v)x.h[id]=v;else delete x.h[id];put('d-'+k,x);
  if(h.type==='quit'&&v===1){toast('ولا يهمك، ابدأ من جديد.');return}
  if(!was&&hDone(h,k)){const s=hStreakH(h);if(s>b0&&s>=3)toast(`رقم قياسي جديد في «${h.name}»: ${ar(s)} ${hUnit(h)} ورا بعض!`);else if((h.n||1)>1)toast('عاش! وصلت لهدف «'+h.name+'»')}}
function hCtl(h,k,d){const id=esc(h.id),v=hVal(d,h.id),n=h.n||1;
  if(h.type==='quit')return `<button class="btn ghost ${v===1?'slip':''}" data-a="hq" data-h="${id}" data-k="${k}" aria-pressed="${v===1}">${v===1?'وقعت النهارده ✕':'وقعت؟'}</button>`;
  if(n>HBIG){const st=hStep(n),u=h.unit?' '+esc(h.unit):'';return `<div class="gbig"><label class="gin"><input type="number" inputmode="numeric" min="0" max="1000000" step="1" data-a="hset" data-h="${id}" data-k="${k}" value="${v||''}" placeholder="0" aria-label="عملت كام${u} في «${esc(h.name)}»"><small>من ${ar(n)}${u}</small></label><button class="btn ghost" data-a="hadd" data-s="${st}" data-h="${id}" data-k="${k}" aria-label="زوّد ${ar(st)}${u}">+${ar(st)}</button><button class="btn ${v>=n?'':'ghost'}" data-a="hfull" data-h="${id}" data-k="${k}" aria-pressed="${v>=n}">${v>=n?'✓ خلصتها':'خلصتها'}</button></div>`}
  if(n>1)return `<div class="gcnt"><button class="btn ghost" data-a="hm" data-h="${id}" data-k="${k}" aria-label="قلّل">−</button><b>${ar(v)}<small>/${ar(n)}</small></b><button class="btn ghost" data-a="hp" data-h="${id}" data-k="${k}" aria-label="زوّد">+</button></div>`;
  return ''}
const HCC={'دين':['#2f8f6b','prayer'],'صحة':['#c0634a','weight'],'عقل':['#7a5ea8','reading'],'علاقات':['#b8892e','jannah'],'شغل':['#3f6fa8','tasks'],'أخرى':['#1f7f7a','habits']};
function hWeekStrip(h,k){const[f]=rng('week',parse(k)),tk=key(new Date());let o='';
  for(let i=0;i<7;i++){const x=add(f,i),xk=key(x),fut=xk>tk;let c='';
    if(!fut&&(!hS(h)||xk>=hS(h))&&!hPaused(h,xk)){const v=hVal(dayDoc(xk),h.id);if(h.type==='quit')c=v===1?'x':qClean(v,xk)?'on':'';else c=v>=(h.n||1)?'on':v?'pt':''}
    o+=`<span class="hwd ${c}${xk===k?' cur':''}${fut?' fut':''}"><i></i><small>${WDN[x.getDay()]}</small></span>`}
  return `<div class="hwk" aria-hidden="true">${o}</div>`}
function hTodayRow(h,k,d){const id=esc(h.id),dn=hDoneD(h,d,k),s=hStreakH(h),n=h.n||1,v=hVal(d,h.id),[col,ic]=HCC[h.cat]||HCC['أخرى'],u=h.unit?' '+esc(h.unit):'';
  const meta=[h.type==='quit'?(s?`بعيد عنها ${ar(s)} يوم`:''):s?`${ar(s)} ${hUnit(h)} ورا بعض`:'',h.per?`${ar(hWeekCnt(h,parse(k)))} من ${ar(h.per)} الأسبوع ده`:'',n>1&&h.type!=='quit'?`${ar(v)} من ${ar(n)}${u}`:'',hRisk(h)?'<span class="late">بقالك يومين ما عملتهاش</span>':''].filter(Boolean).join(' · ');
  let btn,ex='';
  if(h.type==='quit'){btn=`<button class="hcb ${v===1?'x':v===2?'on':''}" data-a="hq" data-v="ok" data-h="${id}" data-k="${k}" aria-label="بعدت عن ${esc(h.name)} النهارده" aria-pressed="${v===2}">${v===1?'✕':'✓'}</button>`;ex=`<button class="hmini ${v===1?'on':''}" data-a="hq" data-h="${id}" data-k="${k}" aria-pressed="${v===1}">${v===1?'وقعت النهارده':'وقعت؟'}</button>`}
  else if(n===1)btn=`<button class="hcb ${dn?'on':''}" data-a="h" data-h="${id}" data-k="${k}" aria-label="${esc(h.name)}" aria-pressed="${dn}">✓</button>`;
  else if(n>HBIG){btn=`<button class="hcb ${dn?'on':''}" data-a="hfull" data-h="${id}" data-k="${k}" aria-pressed="${dn}" aria-label="خلصت ${esc(h.name)}">✓</button>`;ex=`<input class="hmin" type="number" inputmode="numeric" min="0" max="1000000" data-a="hset" data-h="${id}" data-k="${k}" value="${v||''}" placeholder="عملت كام؟" aria-label="عملت كام${u}">`}
  else{btn=`<button class="hcb cnt ${dn?'on':''}" data-a="hp" data-h="${id}" data-k="${k}" aria-label="زوّد واحد في ${esc(h.name)}">${dn?'✓':`<small>${ar(v)}/${ar(n)}</small>`}</button>`;if(v)ex=`<button class="hmini" data-a="hm" data-h="${id}" data-k="${k}" aria-label="قلّل واحد">− واحد</button>`}
  return `<div class="hcd${hRisk(h)?' risk':''}" style="--hc:${col}"><div class="hct"><span class="hci">${ico(ic)}</span><span class="hcn"><b>${esc(h.name)}</b>${meta?`<small>${meta}</small>`:''}${ex?`<span class="hcx">${ex}</span>`:''}</span>${btn}</div>${hWeekStrip(h,k)}</div>`}
function vHabitsToday(k){const d=dayDoc(k),dt=parse(k),all=cfg().habits,act=all.filter(h=>!hPaused(h,k)&&(!hS(h)||k>=hS(h)));
  const due=act.filter(h=>h.per||!h.days||h.days.length===7||h.days.includes(dt.getDay())),off=act.length-due.length;
  const dn=due.filter(h=>hDoneD(h,d,k)).length;
  const grp=HTO.map(t=>({t,hs:due.filter(h=>(h.time||'')===t)})).filter(g=>g.hs.length),multi=grp.length>1||(grp[0]&&grp[0].t);
  return `<section class="card hcards"><h2>العادات <small>${ar(dn)} من ${ar(due.length)}</small></h2>
   ${due.length?grp.map(g=>`${multi?`<h3 class="msh">${HT[g.t]}</h3>`:''}<div class="hcl">${g.hs.map(h=>hTodayRow(h,k,d)).join('')}</div>`).join(''):'<div class="empty">ضيف عاداتك من <a href="#habits">تبويب العادات</a>.</div>'}
   ${off?`<p class="note">${ar(off)} ${off===1?'عادة مش عليك':'عادات مش عليك'} النهارده.</p>`:''}
   <label class="fld" style="margin-top:10px"><span>ملاحظة على اليوم</span><input type="text" data-a="dnote" data-k="${k}" maxlength="140" value="${esc(d.note||'')}" placeholder="مثلًا: ما رحتش الجيم عشان كنت تعبان"></label></section>`}
function hFields(h={}){const days=h.days||[0,1,2,3,4,5,6];
  return `<input type="text" name="name" value="${esc(h.name||'')}" placeholder="العادة، مثلًا: أذكار الصباح" required maxlength="40" aria-label="اسم العادة">
   <div class="cfg"><select name="type" aria-label="النوع"><option value="do">عادة عايز أعملها</option><option value="quit" ${h.type==='quit'?'selected':''}>عادة عايز أبطّلها</option></select><select name="cat" aria-label="التصنيف"><option value="">من غير تصنيف</option>${HCATS.map(c=>`<option ${h.cat===c?'selected':''}>${c}</option>`).join('')}</select></div>
   <div class="cfg"><label class="fld"><span>العدد في اليوم</span><input type="number" name="n" min="1" max="100000" value="${h.n||1}"></label><label class="fld"><span>الوحدة (اختياري)</span><input type="text" name="unit" maxlength="15" value="${esc(h.unit||'')}" placeholder="كوباية، صفحة، خطوة"></label></div>
   <div class="fld"><span>الأيام</span><div class="dchips">${WDO.map(i=>`<label><input type="checkbox" name="days" value="${i}" ${days.includes(i)?'checked':''}><span>${WDN[i]}</span></label>`).join('')}</div></div>
   <div class="cfg"><label class="fld"><span>أو عدد مرات في الأسبوع</span><input type="number" name="per" min="0" max="6" value="${h.per||''}" placeholder="مثلًا 3 للجيم"></label><label class="fld"><span>الوقت</span><select name="time">${HTO.map(t=>`<option value="${t}" ${(h.time||'')===t?'selected':''}>${HT[t]}</option>`).join('')}</select></label></div>`}
function hHeat(h){const tk=key(new Date()),end=new Date(),start=add(rng('week',add(end,-364))[0],0),cells=[];
  for(let d=new Date(start);key(d)<=key(rng('week',end)[1]);d=add(d,1)){const k=key(d),f=k>tk;let c='off';
    if(!f&&(!hS(h)||k>=hS(h))){if(hPaused(h,k))c='pz';else{const v=hVal(dayDoc(k),h.id),n=h.n||1;
      if(h.type==='quit')c=v===1?'miss':v===2||(k<QCUT()&&(get('d-'+k)||hS(h)))?'on':'off';
      else if(v>=n)c='on';else if(v)c='pt';else if(hSch(h,d)||(!h.per&&(!h.days||h.days.includes(d.getDay()))))c=h.per?'off':'miss'}}
    cells.push(`<i class="${f?'fut':c}" title="${fD(d)}"></i>`)}
  return `<div class="hm" role="img" aria-label="سنة «${esc(h.name)}»">${cells.join('')}</div>`}
function hWeekdays(h){const r=WDO.map(i=>({i,s:0,d:0}));for(let x=add(new Date(),-90);key(x)<=key(new Date());x=add(x,1)){if(hS(h)&&key(x)<hS(h))continue;if(!h.per&&!hSch(h,x))continue;const o=r.find(y=>y.i===x.getDay());o.s++;if(hDone(h,key(x)))o.d++}
  const v=r.filter(o=>o.s>=2).map(o=>({...o,p:pc(o.d,o.s)}));if(v.length<3)return '';const b=v.reduce((a,c)=>c.p>a.p?c:a),w=v.reduce((a,c)=>c.p<a.p?c:a);if(b.p===w.p)return '';
  return h.type==='quit'?`بتبقى بعيد عنها أكتر يوم <b>${WDN[b.i]}</b> (${ar(b.p)}٪)، وبتقع أكتر يوم <b>${WDN[w.i]}</b>.`:`بتعملها أكتر يوم <b>${WDN[b.i]}</b> (${ar(b.p)}٪)، وبتفوتها أكتر يوم <b>${WDN[w.i]}</b> (${ar(w.p)}٪).`}
function vHabits(){
  const ds=monthDays(month),hs=cfg().habits,tk=key(new Date()),fh=hs.map((h,i)=>({h,i})).filter(o=>!hCat||o.h.cat===hCat),cats=HCATS.filter(c=>hs.some(h=>h.cat===c));
  const sel=hById(hSel)||hs[0];
  const mRate=h=>{let s=0,d=0;ds.forEach(x=>{if(isFut(x))return;if(h.per){if(hDone(h,key(x)))d++;return}if(hSch(h,x)){s++;if(hDone(h,key(x)))d++}});return h.per?{d,s:0}:{d,s}};
  const notes=[];for(let i=0;i<14;i++){const k=key(add(new Date(),-i)),n=(get('d-'+k)||{}).note;if(n)notes.push([k,n])}
  return mhead('العادات في')+`${cats.length?`<div class="chips" style="margin-bottom:12px"><button class="chip ${!hCat?'on':''}" data-a="hcat" data-c="">الكل</button>${cats.map(c=>`<button class="chip ${hCat===c?'on':''}" data-a="hcat" data-c="${c}">${c}</button>`).join('')}</div>`:''}
  <div class="hgrid">
  <section class="card"><h2>عاداتك <small>${ar(hs.length)} من ٢٠</small></h2>
   ${fh.map(({h,i})=>{const s=hStreakH(h),b=hBestH(h),m=mRate(h),pz=hPausedNow(h),op=hOpen===h.id;
     return `<div class="trow ${pz?'paused':''}"><div class="row"><span class="t"><b>${esc(h.name)}</b><small>${[h.type==='quit'?'عايز أبطّلها':'',hFreq(h),(h.n||1)>1?`${ar(h.n)} ${esc(h.unit||'')} في اليوم`:'',h.time?HT[h.time]:'',h.cat||''].filter(Boolean).join(' · ')}</small>
      <small>${pz?'<span class="late">متوقفة مؤقتًا</span>':`${h.type==='quit'?'بعيد عنها':'دلوقتي'} ${ar(s)} ${hUnit(h)} · أطول سلسلة ${ar(b)} · ${h.per?`${ar(m.d)} مرة الشهر ده`:`${ar(m.d)} من ${ar(m.s)} الشهر ده`}`}${hRisk(h)?' · <span class="late">في خطر</span>':''}</small></span>
      <button class="tico" data-a="hup" data-i="${i}" aria-label="لفوق" ${i?'':'disabled'}>↑</button><button class="tico" data-a="hdn" data-i="${i}" aria-label="لتحت" ${i<hs.length-1?'':'disabled'}>↓</button><button class="tico" data-a="hed" data-h="${esc(h.id)}" aria-expanded="${op}" aria-label="تعديل">✎</button></div>
      ${op?`<div class="tdet" style="padding-inline-start:0"><form class="bform" data-f="hedit" data-id="${esc(h.id)}">${hFields(h)}<div class="add"><button class="btn">احفظ</button><button type="button" class="btn ghost" data-a="hpz" data-h="${esc(h.id)}">${pz?'رجّعها':'وقّفها مؤقتًا'}</button><button type="button" class="btn danger" data-a="hdel" data-i="${i}">امسحها</button></div></form></div>`:''}</div>`}).join('')||'<div class="empty">ضيف عادة الأول.</div>'}
   ${hs.length<20?`<details class="hadd" ${hs.length?'':'open'}><summary class="btn ghost">+ عادة جديدة</summary><form class="bform" data-f="habit" style="margin-top:10px">${hFields()}<button class="btn">ضيف</button></form></details>`:''}
   <p class="note">«أو عدد مرات في الأسبوع» لعادة زي الجيم ٣ مرات: أي ٣ أيام تكفي، والأيام التانية مش بتتحسب عليك.</p></section>
  <section class="card mg"><h2>متابعة الشهر</h2>${fh.length?`<table><thead><tr><th></th>${ds.map(d=>`<th>${ar(d.getDate())}</th>`).join('')}</tr></thead><tbody>
   ${fh.map(({h})=>`<tr><th>${esc(h.name)}</th>${ds.map(d=>{const k=key(d),f=isFut(d),v=hVal(dayDoc(k),h.id),n=h.n||1,pz=hPaused(h,k),pre=hS(h)&&k<hS(h),sc=h.per||!h.days||h.days.includes(d.getDay());
     const cls=h.type==='quit'?(v===1?'slip':(v===2||(!f&&!pre&&k<QCUT()))?'on':''):(v>=n?'on':v?'pt':'');
     return `<td><button class="${cls} ${f?'fut':''} ${k===tk?'tod':''} ${!sc||pz||pre?'na':''}" ${f?'disabled':''} data-a="hk" data-k="${k}" data-h="${esc(h.id)}" aria-label="${esc(h.name)} ${fD(d)}" aria-pressed="${h.type==='quit'?v===2:v>=n}">${n>1&&v&&v<n&&h.type!=='quit'?ar(v):h.type==='quit'&&v===1?'✕':''}</button></td>`}).join('')}</tr>`).join('')}
  </tbody></table><p class="note">للعادات اللي بعدد، كل دوسة بتزوّد واحد. وللعادة اللي عايز تبطّلها: دوسة = بعدت عنها (✓)، ودوستين = وقعت (✕)، وتالت دوسة تمسح.</p>`:'<div class="empty">ضيف عادة الأول.</div>'}</section></div>
  ${sel?`<section class="card" style="margin-top:18px"><h2>سنة كاملة</h2>
   <div class="chips" style="margin-bottom:10px">${hs.map(h=>`<button class="chip ${h.id===sel.id?'on':''}" data-a="hsel" data-h="${esc(h.id)}">${esc(h.name)}</button>`).join('')}</div>
   ${hHeat(sel)}
   <p class="note">كل مربع يوم. الغامق عملتها، الفاتح عملت جزء منها، و${sel.type==='quit'?'الأحمر يوم وقعت فيه':'الرمادي يوم كانت عليك وما عملتهاش'}.</p>
   ${hWeekdays(sel)?`<p>${hWeekdays(sel)}</p>`:''}
   ${notes.length?`<h3 class="msh">ملاحظاتك آخر أسبوعين</h3>${notes.map(([k,n])=>`<div class="row"><span class="t">${esc(n)}<small>${fmtD(parse(k))}</small></span></div>`).join('')}`:''}</section>`:''}
  <section class="card" style="margin-top:18px"><h2>عادات مقترحة <small>دوس على أي واحدة تضيفها</small></h2>
   <p class="note" style="margin:-4px 0 6px">نصيحة: ابدأ بـ ٣ لـ ٥ عادات بس، ولما يثبتوا معاك ضيف غيرهم. القليل اللي بيستمر أحسن من الكتير اللي بيقف.</p>
   ${SUG.map(([g,items])=>`<div class="sg"><h3>${g}</h3><div class="chips">${items.map(n=>{const has=hs.some(h=>h.name===n);return `<button class="chip ${has?'on':''}" data-a="sug" data-n="${esc(n)}" ${has?'disabled aria-pressed="true"':''}>${has?'✓ ':'+ '}${esc(n)}</button>`}).join('')}</div></div>`).join('')}</section>`;
}
function hEvent(a,b){
  const k0=key(day);
  if(a==='h'){hTap(b.dataset.k||k0,b.dataset.h);return true}
  if(a==='hk'){hTap(b.dataset.k,b.dataset.h,'c');return true}
  if(a==='hp'||a==='hm'){hTap(b.dataset.k||k0,b.dataset.h,a==='hp'?1:-1);return true}
  if(a==='hq'){hTap(b.dataset.k||k0,b.dataset.h,b.dataset.v);return true}
  if(a==='hadd'){const kk=b.dataset.k||k0;hSetV(kk,b.dataset.h,hVal(dayDoc(kk),b.dataset.h)+(+b.dataset.s||1));return true}
  if(a==='hfull'){const kk=b.dataset.k||k0,h=hById(b.dataset.h);if(h){const n=h.n||1;hSetV(kk,h.id,hVal(dayDoc(kk),h.id)>=n?0:n)}return true}
  if(a==='hcat'){hCat=b.dataset.c;render();return true}
  if(a==='hsel'){hSel=b.dataset.h;render();return true}
  if(a==='hed'){hOpen=hOpen===b.dataset.h?null:b.dataset.h;render();return true}
  if(a==='hup'||a==='hdn'){const hs=[...cfg().habits],i=+b.dataset.i,j=a==='hup'?i-1:i+1;if(j<0||j>=hs.length)return true;[hs[i],hs[j]]=[hs[j],hs[i]];saveCfg({habits:hs});return true}
  if(a==='hpz'){const hs=cfg().habits.map(h=>{if(h.id!==b.dataset.h)return h;const tk=key(new Date()),pz=[...(h.pz||[])];
      if(hPausedNow(h)){const l=pz[pz.length-1];if(l[0]===tk)pz.pop();else pz[pz.length-1]=[l[0],key(add(new Date(),-1))];toast('رجعت «'+h.name+'»')}else{pz.push([tk,'']);toast('اتوقفت «'+h.name+'» مؤقتًا')}return{...h,pz}});
    saveCfg({habits:hs});return true}
  if(a==='sug'){const hs=cfg().habits,n=b.dataset.n;if(hs.some(h=>h.name===n))return true;if(hs.length>=20){toast('وصلت لـ ٢٠ عادة، امسح واحدة الأول');return true}saveCfg({habits:[...hs,{id:'h'+uid(),name:n,since:key(new Date())}]});toast('اتضافت: '+n);return true}
  return false;
}
function hRead(f,v){const days=new FormData(f).getAll('days').map(Number);const per=Math.max(0,Math.min(6,parseInt(v.per)||0));
  return{name:v.name.trim(),type:v.type==='quit'?'quit':'do',cat:v.cat||'',n:v.type==='quit'?1:Math.max(1,parseInt(v.n)||1),unit:(v.unit||'').trim(),days:days.length?days:[0,1,2,3,4,5,6],per:per||0,time:HT[v.time]!=null?v.time:''}}
function hSubmit(f,v){
  if(f.dataset.f==='habit'){const hs=cfg().habits;if(hs.length<20)saveCfg({habits:[...hs,{id:'h'+uid(),since:key(new Date()),...hRead(f,v)}]});return true}
  if(f.dataset.f==='hedit'){const o=hRead(f,v);saveCfg({habits:cfg().habits.map(h=>h.id===f.dataset.id?{...h,...o}:h)});hOpen=null;render();toast('اتحفظ');return true}
  return false;
}
function hChange(r){if(r.dataset.a==='hset'){hSetV(r.dataset.k,r.dataset.h,r.value);return true}if(r.dataset.a!=='dnote')return false;const x=dd(r.dataset.k);const t=r.value.trim();if(t)x.note=t;else delete x.note;put('d-'+r.dataset.k,x);return true}
