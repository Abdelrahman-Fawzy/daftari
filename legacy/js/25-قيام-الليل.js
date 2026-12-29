/* ---------- قيام الليل ---------- */
const QAY=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const QSNA=(typeof QSN==='string'?QSN.split('،'):QSN).map(x=>x.trim());
const QLV=[['قمت الليل',0],['من غير الغافلين',10],['من القانتين',100],['من المقنطرين',1000]];
const QLCH=[['جزء عم',564],['جزء تبارك',431],['الملك',30],['السجدة',30],['يس',83],['الواقعة',96],['الكهف',110],['الأعلى',19],['الغاشية',26],['الكافرون',6],['الإخلاص',4],['الفلق والناس',11]];
const QLH=['«من قام بعشر آيات لم يُكتب من الغافلين، ومن قام بمائة آية كُتب من القانتين، ومن قام بألف آية كُتب من المقنطرين»','أبو داود (١٣٩٨)، وصححه الألباني'];
const QLN=['«ينزل ربنا تبارك وتعالى كل ليلة إلى السماء الدنيا حين يبقى ثلث الليل الآخر، يقول: من يدعوني فأستجيب له، من يسألني فأعطيه، من يستغفرني فأغفر له»','البخاري (١١٤٥) ومسلم (٧٥٨)'];
let qlSel=null,qlPN=null,qlPS=-1;
const ayN=n=>ar(n)+(n>=3&&n<=10?' آيات':' آية');
function qlPlan(nk,g){if(!qlPN)return '';const N=qlPN,rk=g.r||11;let txt,tot=0;
  if(qlPS<0){let i=113;while(i>=0&&tot<N){tot+=QAY[i];i--}txt=`صلّي من أول سورة ${QSNA[i+1]} لآخر المصحف`}
  else{let e=qlPS,a=0;for(let i=qlPS;i<114;i++){const need=N-tot;if(QAY[i]>=need){e=i;a=need;tot=N;break}tot+=QAY[i];e=i;a=QAY[i]}
    txt=`صلّي من أول سورة ${QSNA[qlPS]} لحد ${a===QAY[e]?'آخر سورة '+QSNA[e]:'سورة '+QSNA[e]+' آية '+ar(a)}`+(tot<N?' (ده آخر المصحف)':'')}
  return `<div class="qlpl"><b>${txt}</b><small>${ayN(tot)} · لو صليتهم في ${ar(rk)} ركعة يبقى حوالي ${ayN(Math.ceil(tot/rk))} في الركعة</small><button class="chip" data-a="qlch" data-k="${nk}" data-n="${tot}">صليتهم، ضيف ${ayN(tot)} للعدد</button></div>`}
const qlLv=a=>a>=1000?3:a>=100?2:a>=10?1:0;
function qlGet(nk){const d=dayDoc(nk),a=(d.ql||{}).a||0,r=(d.nr||{}).q||0,w=!!(d.n||{}).w;return {a,r,w,p:!!(d.n||{}).q||a>0||r>0,lv:qlLv(a)}}
function qlNight(k){const tk=key(new Date());if(k!==tk)return {nk:k,tog:false};
  const now=new Date(),mn=now.getHours()*60+now.getMinutes(),sel=qlSel||(mn<pTimes(now).m?'y':'t');
  return {nk:sel==='y'?key(add(parse(k),-1)):k,tog:true,sel}}
const qlDays=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
function qlRun(){const tk=key(new Date());let last=null,st=0,run=true;
  for(let i=0;i<500;i++){const k=key(add(new Date(),-i)),p=qlGet(k).p;
    if(p&&!last)last=k;
    if(run){if(p)st++;else if(i>0)run=false}
    if(last&&!run)break}
  return {last,st,gap:last?qlDays(last,tk):null}}
const qlDw=n=>n===1?'يوم':n===2?'يومين':n<=10?ar(n)+' أيام':ar(n)+' يوم';
function qlTimes(nk){const d=parse(nk),mg=pTimes(d).m,fj=pTimes(add(d,1)).f+1440,L=fj-mg,f=m=>fMin(((Math.round(m)%1440)+1440)%1440,d);
  return {mid:f(mg+L/2),third:f(fj-L/3),fajr:f(fj)}}
function qlMeter(a){const pos=a<=0?0:Math.min(100,Math.log10(Math.max(1,a))/3*100);
  return `<div class="qlm" role="img" aria-label="${ar(a)} آية"><span style="width:${pos.toFixed(1)}%"></span><i style="inset-inline-start:33.33%"></i><i style="inset-inline-start:66.66%"></i></div>
   <div class="qlml"><span class="${a>=10?'on':''}">غير غافل<small>١٠</small></span><span class="${a>=100?'on':''}">قانت<small>١٠٠</small></span><span class="${a>=1000?'on':''}">مقنطر<small>١٠٠٠</small></span></div>`}
function qlStrip(n){const tk=new Date(),c=[];for(let i=n-1;i>=0;i--){const k=key(add(tk,-i)),g=qlGet(k);c.push(`<i class="${g.p?'l'+g.lv:''}" title="${fD(parse(k))}: ${g.p?(g.a?ar(g.a)+' آية':'قمت')+(g.lv?' · '+QLV[g.lv][0]:''):'من غير قيام'}"></i>`)}return `<div class="qls" aria-hidden="true">${c.join('')}</div>`}
function qlCard(k,full){const N=qlNight(k),nk=N.nk,g=qlGet(nk),R=qlRun(),T=qlTimes(nk);
  const nm=N.tog?(N.sel==='y'?'ليلة امبارح':'الليلة دي'):'ليلة '+fD(parse(nk));
  const head=g.lv?`اتكتبت ${QLV[g.lv][0]} إن شاء الله`:g.p?'قمت الليل، بارك الله فيك':'لسه ما سجّلتش قيام';
  const next=g.lv<3?`ناقصك ${ar(QLV[g.lv+1][1]-g.a)} آية وتتكتب ${QLV[g.lv+1][0]}`:'ما شاء الله، أعلى درجة في الحديث';
  const runTxt=R.last==null?'ابدأ الليلة ولو بعشر آيات، تتكتب من غير الغافلين.':R.gap<=1?(R.st>1?`سلسلة قيام: ${R.st===2?"ليلتين":R.st<=10?ar(R.st)+" ليالي":ar(R.st)+" ليلة"} ورا بعض`:R.gap===0?'بداية حلوة، كمّل بكرة كمان':'قمت امبارح، كمّل الليلة'):`آخر قيام ليك كان من ${qlDw(R.gap)}. ارجع الليلة ولو بعشر آيات.`;
  let h=`<section class="card qlc"><h2>${full?'سجّل قيامك':'قيام الليل'} <small>${nm}</small></h2>
   ${N.tog?`<div class="seg qlt" role="tablist" aria-label="أنهي ليلة"><button role="tab" data-a="qln" data-v="y" aria-selected="${N.sel==='y'}" class="${N.sel==='y'?'on':''}">امبارح بالليل</button><button role="tab" data-a="qln" data-v="t" aria-selected="${N.sel==='t'}" class="${N.sel==='t'?'on':''}">الليلة دي</button></div>`:''}
   <p class="qlh ${g.lv?'on':''}">${head}</p>${qlMeter(g.a)}<p class="note qlnx">${next}</p>
   <div class="qlf"><label class="fld"><span>صليت بكام آية؟</span><input class="jinp qlin" type="text" inputmode="numeric" autocomplete="off" data-qla="${nk}" value="${g.a||''}" placeholder="اكتب عدد الآيات"></label>
    <div class="fld"><span>ركعات القيام</span><div class="qlr"><button class="jb jm" data-a="qlr" data-k="${nk}" data-n="-1" aria-label="قلّل ركعة" ${g.r?'':'disabled'}>−</button><b aria-live="polite">${ar(g.r)}</b><button class="jb" data-a="qlr" data-k="${nk}" data-n="1" aria-label="زوّد ركعة">+</button></div></div>
    <div class="fld"><span>الوتر</span><button class="jb qlw ${g.w?'on':''}" data-a="qlw" data-k="${nk}" aria-pressed="${g.w}">${g.w?'✓ أوترت':'أوترت؟'}</button></div></div>
   <details class="qlcalc" ${qlPN?'open':''}><summary>احسب الآيات</summary>
    <p class="note" style="margin-top:6px">عايز تقوم بكام آية؟ وأنا أقولك تصلي بإيه:</p>
    <div class="qlch">${[[10,'غير غافل'],[100,'قانت'],[1000,'مقنطر']].map(([n,l])=>`<button class="chip ${qlPN===n?'on':''}" data-a="qlpn" data-n="${n}">${ayN(n)} <small>${l}</small></button>`).join('')}<input type="text" inputmode="numeric" class="qlpin" data-qlpn="1" placeholder="عدد تاني" aria-label="عدد آيات تاني" value="${qlPN&&![10,100,1000].includes(qlPN)?ar(qlPN):''}"></div>
    ${qlPN?`<label class="fld qlpsf"><span>تبدأ من</span><select data-qlps="1"><option value="-1">تلقائي: لحد آخر المصحف</option>${QSNA.map((n,i)=>`<option value="${i}" ${qlPS===i?'selected':''}>${ar(i+1)}. ${n}</option>`).join('')}</select></label>${qlPlan(nk,g)}`:''}
    <hr class="qlsep">
    <p class="note" style="margin-top:6px">دوس على اللي قريته وهيتضاف للعدد:</p>
    <div class="qlch">${QLCH.map(([n,v])=>`<button class="chip" data-a="qlch" data-k="${nk}" data-n="${v}">${n} <small>+${ar(v)}</small></button>`).join('')}${g.r?`<button class="chip" data-a="qlch" data-k="${nk}" data-n="${7*g.r}">الفاتحة × ${ar(g.r)} ركعات <small>+${ar(7*g.r)}</small></button>`:''}</div>
    <p class="note">أو من سورة لسورة:</p>
    <div class="qlrg"><label class="fld"><span>من سورة</span><select data-qls="1">${QSNA.map((n,i)=>`<option value="${i}">${ar(i+1)}. ${n}</option>`).join('')}</select></label><label class="fld"><span>آية</span><input type="text" inputmode="numeric" data-qlx="1" value="1"></label>
     <label class="fld"><span>لسورة</span><select data-qls="2">${QSNA.map((n,i)=>`<option value="${i}">${ar(i+1)}. ${n}</option>`).join('')}</select></label><label class="fld"><span>آية</span><input type="text" inputmode="numeric" data-qlx="2" placeholder="آخرها"></label>
     <button class="btn ghost" data-a="qladd" data-k="${nk}">ضيف</button></div>
    ${g.a||g.r?`<button class="btn ghost qlclr" data-a="qlclr" data-k="${nk}">امسح الليلة دي</button>`:''}</details>
   <p class="qlrun">${runTxt}</p>
   <div class="qltm" aria-label="مواعيد الليلة"><div><small>نص الليل</small><b>${T.mid}</b></div><div class="on"><small>الثلث الأخير</small><b>${T.third}</b></div><div><small>الفجر</small><b>${T.fajr}</b></div></div>`;
  if(!full)h+=`<a class="btn ghost" href="#qiyam">آخر ٣٠ ليلة وإحصائيات الشهر</a>`;
  h+=`<details class="jsrc"><summary>الحديث</summary><p>${QLH[0]}</p><small>${QLH[1]}</small><p>${QLN[0]}</p><small>${QLN[1]}</small></details></section>`;
  return h}
function qlStats(){const ds=monthDays(day).filter(d=>!isFut(d)),G=ds.map(d=>qlGet(key(d))),pn=G.filter(x=>x.p),ta=G.reduce((s,x)=>s+x.a,0),best=Math.max(0,...G.map(x=>x.a)),lc=l=>G.filter(x=>x.lv>=l).length;
  const NL=x=>x===0?'ولا ليلة':x===1?'ليلة':x===2?'ليلتين':x<=10?ar(x)+' ليالي':ar(x)+' ليلة';
  let lng=0,cur=0;for(let i=400;i>=0;i--){if(qlGet(key(add(new Date(),-i))).p){cur++;lng=Math.max(lng,cur)}else cur=0}
  const R=qlRun();
  return `<section class="card"><h2>آخر ٣٠ ليلة</h2>${qlStrip(30)}<div class="leg"><span><i class="ql0"></i>قمت</span><span><i class="ql1"></i>غير غافل</span><span><i class="ql2"></i>قانت</span><span><i class="ql3"></i>مقنطر</span></div>
   <div class="kpis" style="margin-top:16px"><div><small>السلسلة دلوقتي</small><span class="big">${ar(R.gap!=null&&R.gap<=1?R.st:0)}</span> ${(x=>x>=3&&x<=10?'ليالي':'ليلة')(R.gap!=null&&R.gap<=1?R.st:0)}</div><div><small>أطول سلسلة</small><span class="big">${ar(lng)}</span> ${lng>=3&&lng<=10?'ليالي':'ليلة'}</div></div></section>
  <section class="card"><h2>${fmtM(day)}</h2><div class="kpis"><div><small>ليالي القيام</small><span class="big">${ar(pn.length)}</span> من ${ar(ds.length)}</div><div><small>آيات الشهر</small><span class="big">${ar(ta)}</span></div><div><small>أحسن ليلة</small><span class="big">${ar(best)}</span> آية</div></div>
   ${[[1,'غير غافل'],[2,'قانت'],[3,'مقنطر']].map(([l,n])=>`<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:8px"><span>${n} <small style="color:var(--mut)">(${ar(QLV[l][1])} آية فأكتر)</small></span><span>${NL(lc(l))}</span></div><div class="bar"><span style="width:${pc(lc(l),ds.length)}%;background:${l===3?'var(--acc)':'var(--teal2)'}"></span></div></div>`).join('')}</section>`}
function vQiyam(){const k=key(day);return `<div class="mhead"><h2>قيام الليل</h2></div><div class="grid">${qlCard(k,1)}<div class="qlside">${qlStats()}</div>
  <section class="card jnote" style="grid-column:1/-1"><p>«عليكم بقيام الليل، فإنه دأب الصالحين قبلكم، وهو قربة إلى ربكم، ومكفرة للسيئات، ومنهاة للإثم» (الترمذي ٣٥٤٩، وحسّنه الألباني).</p></section></div>`}
function qlSave(nk,fn,toastOld){const lv0=qlGet(nk).lv;pUpd(nk,x=>{x.n={...(x.n||{})};x.ql={...(x.ql||{})};fn(x);const a=x.ql.a||0,r=x.nr.q||0;if(a>0||r>0)x.n.q=true});
  const g=qlGet(nk);if(g.lv>lv0)toast(`اتكتبت ${QLV[g.lv][0]} إن شاء الله`);else if(toastOld)toast(toastOld)}
function qlEvent(a,b){if(!a.startsWith('ql'))return false;const nk=b.dataset.k;
  if(a==='qln'){qlSel=b.dataset.v;render();return true}
  if(a==='qlpn'){qlPN=qlPN===+b.dataset.n?null:+b.dataset.n;render();return true}
  if(a==='qlr'){qlSave(nk,x=>{x.nr.q=Math.max(0,(x.nr.q||0)+parseInt(b.dataset.n))});return true}
  if(a==='qlw'){pUpd(nk,x=>{x.n={...(x.n||{})};x.n.w=!x.n.w});return true}
  if(a==='qlch'){qlSave(nk,x=>{x.ql.a=(x.ql.a||0)+parseInt(b.dataset.n)},'اتضافت '+ar(+b.dataset.n)+' آية');return true}
  if(a==='qladd'){const c=b.closest('.qlcalc'),s1=+c.querySelector('[data-qls="1"]').value,s2=+c.querySelector('[data-qls="2"]').value,num=v=>parseInt(String(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    let a1=num(c.querySelector('[data-qlx="1"]').value)||1,a2=num(c.querySelector('[data-qlx="2"]').value)||QAY[s2];a1=Math.min(Math.max(1,a1),QAY[s1]);a2=Math.min(Math.max(1,a2),QAY[s2]);
    if(s2<s1||(s1===s2&&a2<a1)){toast('البداية لازم تكون قبل النهاية');return true}
    let n=s1===s2?a2-a1+1:QAY[s1]-a1+1+a2;for(let i=s1+1;i<s2;i++)n+=QAY[i];
    qlSave(nk,x=>{x.ql.a=(x.ql.a||0)+n},'اتضافت '+ar(n)+' آية');return true}
  if(a==='qlclr'){const old=dayDoc(nk);pUpd(nk,x=>{x.n={...(x.n||{})};delete x.ql;x.nr.q=0;x.n.q=false});undo=()=>put('d-'+nk,old);toast('اتمسح قيام الليلة دي',true);return true}
  return false}
document.getElementById('main').addEventListener('change',e=>{const t=e.target.closest('[data-qla]');if(!t)return;const v=parseInt(String(t.value).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9]/g,''))||0;qlSave(t.dataset.qla,x=>{x.ql.a=Math.min(1e5,v)})});
document.getElementById('main').addEventListener('keydown',e=>{const t=e.target.closest('[data-qla]');if(t&&e.key==='Enter'){e.preventDefault();t.blur()}});
document.getElementById('main').addEventListener('change',e=>{const t=e.target.closest('[data-qls="2"]');if(!t)return;const x=t.closest('.qlcalc').querySelector('[data-qlx="2"]');x.value='';x.placeholder='آخرها ('+ar(QAY[+t.value])+')'});
