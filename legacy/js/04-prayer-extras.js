/* ---------- prayer extras ---------- */
const PCITY=[['القاهرة',30.0444,31.2357,'eg'],['الجيزة',30.0131,31.2089,'eg'],['الإسكندرية',31.2001,29.9187,'eg'],['المنصورة',31.0409,31.3785,'eg'],['طنطا',30.7865,31.0004,'eg'],['الزقازيق',30.5877,31.502,'eg'],['بنها',30.4659,31.1848,'eg'],['الإسماعيلية',30.5965,32.2715,'eg'],['بورسعيد',31.2653,32.3019,'eg'],['السويس',29.9668,32.5498,'eg'],['الفيوم',29.3084,30.8428,'eg'],['بني سويف',29.0661,31.0994,'eg'],['المنيا',28.1099,30.7503,'eg'],['أسيوط',27.1809,31.1837,'eg'],['سوهاج',26.5591,31.6957,'eg'],['قنا',26.1551,32.716,'eg'],['الأقصر',25.6872,32.6396,'eg'],['أسوان',24.0889,32.8998,'eg'],['الغردقة',27.2579,33.8116,'eg'],['شرم الشيخ',27.9158,34.33,'eg'],['الرياض',24.7136,46.6753,'uq'],['جدة',21.4858,39.1925,'uq'],['مكة',21.3891,39.8579,'uq'],['المدينة',24.5247,39.5692,'uq'],['الدمام',26.4207,50.0888,'uq'],['الكويت',29.3759,47.9774,'mwl'],['دبي',25.2048,55.2708,'uq'],['الدوحة',25.2854,51.531,'uq']];
const PM={eg:{n:'الهيئة المصرية العامة للمساحة',f:19.5,i:17.5},uq:{n:'أم القرى',f:18.5,im:90},mwl:{n:'رابطة العالم الإسلامي',f:18,i:17}};
const PTC=()=>({city:'السويس',lat:29.9668,lng:32.5498,meth:'eg',...(get('ptc')||{})});
const TML={early:'أول الوقت',on:'في وقتها',late:'آخر الوقت',qada:'قضاء'},TMO=['','early','on','late','qada'];
const JMI=[['gh','الغسل'],['bk','التبكير للمسجد'],['kf','سورة الكهف'],['sl','الصلاة على النبي ﷺ'],['du','الدعاء آخر ساعة يوم الجمعة']];
function pTimes(dt){const c=PTC(),m=PM[c.meth]||PM.eg,R=Math.PI/180,fx=(a,b)=>((a%b)+b)%b;
  let Y=dt.getFullYear(),Mo=dt.getMonth()+1;const da=dt.getDate();if(Mo<=2){Y--;Mo+=12}const A=Math.floor(Y/100),B=2-A+Math.floor(A/4);
  const jd=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(Mo+1))+da+B-1524.5-c.lng/(15*24),D=jd-2451545;
  const g=fx(357.529+0.98560028*D,360)*R,q=fx(280.459+0.98564736*D,360),L=fx(q+1.915*Math.sin(g)+0.020*Math.sin(2*g),360)*R,e=(23.439-0.00000036*D)*R;
  const RA=fx(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/R/15,24),dec=Math.asin(Math.sin(e)*Math.sin(L));let eq=q/15-RA;if(eq>12)eq-=24;if(eq<-12)eq+=24;
  const tz=-new Date(dt.getFullYear(),dt.getMonth(),da,12).getTimezoneOffset()/60,lat=c.lat*R,dh=12+tz-c.lng/15-eq;
  const T=a=>Math.acos((-Math.sin(a*R)-Math.sin(dec)*Math.sin(lat))/(Math.cos(dec)*Math.cos(lat)))/R/15;
  const asA=Math.atan(1/(1+Math.tan(Math.abs(lat-dec)))),asr=dh+Math.acos((Math.sin(asA)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)))/R/15;
  const mg=dh+T(0.833),o={f:dh-T(m.f),sr:dh-T(0.833),z:dh+2/60,a:asr,m:mg,i:m.im?mg+m.im/60:dh+T(m.i)};
  for(const k in o)o[k]=Math.round(o[k]*60);return o}
const fMin=(mn,dt)=>new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),0,mn).toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'});
const PNX={f:'sr',z:'a',a:'m',m:'i',i:'f'};
function pAuto(p){const now=new Date(),t=pTimes(now),n=now.getHours()*60+now.getMinutes();let st=t[p],en=p==='i'?t.f+1440:t[PNX[p]],x=p==='i'&&n<t.f?n+1440:n;
  if(x<st||x>en)return '';if(x-st<=30)return 'early';if(en-x>30)return 'on';return 'late'}
function pNext(){const now=new Date(),t=pTimes(now),n=now.getHours()*60+now.getMinutes(),o=[['f','الفجر'],['sr','الشروق'],['z','الظهر'],['a','العصر'],['m','المغرب'],['i','العشاء']];
  for(const[p,nm]of o)if(t[p]>n)return{p,nm,in:t[p]-n,at:t[p]};const t2=pTimes(add(now,1));return{p:'f',nm:'الفجر',in:t2.f+1440-n,at:t2.f}}
const inTxt=m=>m>=60?`${ar(Math.floor(m/60))}:${String(m%60).padStart(2,'0').replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])} ساعة`:`${ar(m)} دقيقة`;
setInterval(()=>{if(!ready)return;const e=document.querySelectorAll('[data-pnext]');if(!e.length)return;const x=pNext();e.forEach(el=>el.textContent=`${x.nm} بعد ${inTxt(x.in)}`)},30000);
function pTimesBar(k){if(k!==key(new Date()))return '';const t=pTimes(new Date()),x=pNext(),c=PTC();
  return `<div class="ptimes"><div class="pnx"><select class="pcsel" data-a="pcity" aria-label="المدينة (لمواعيد الصلاة)">${PCITY.map(([n])=>`<option ${c.city===n?'selected':''}>${n}</option>`).join('')}${PCITY.some(([n])=>n===c.city)?'':`<option selected>${esc(c.city)}</option>`}</select><b data-pnext>${x.nm} بعد ${inTxt(x.in)}</b></div><div class="ptl">${[['f','الفجر'],['sr','الشروق'],['z','الظهر'],['a','العصر'],['m','المغرب'],['i','العشاء']].map(([p,n])=>`<span class="${x.p===p?'on':''}"><small>${n}</small>${fMin(t[p],new Date())}</span>`).join('')}</div></div>`}
function pUpd(k,fn){const x=dd(k);['tm','az','tk','kh','jm','qd','nr'].forEach(f=>x[f]={...(x[f]||{})});fn(x);put('d-'+k,x)}
function pq(d,p,k){if(!d.p[p])return '';const tm=(d.tm||{})[p]||'',kh=(d.kh||{})[p]||0,mq=mosq(d,p);
  return `<button class="pqt ${tm}" data-a="ptm" data-p="${p}" data-k="${k}" aria-label="الوقت: ${TML[tm]||'مش محدد'}">${TML[tm]||'الوقت؟'}</button>
   <div class="pqr"><button class="pqb ${(d.az||{})[p]?'on':''}" data-a="paz" data-p="${p}" data-k="${k}" aria-pressed="${!!(d.az||{})[p]}" title="أذكار بعد الصلاة">أذكار</button>${mq?`<button class="pqb ${(d.tk||{})[p]?'on':''}" data-a="ptk" data-p="${p}" data-k="${k}" aria-pressed="${!!(d.tk||{})[p]}" title="لحقت تكبيرة الإحرام">تكبيرة</button>`:''}<button class="pqb kh" data-a="pkh" data-p="${p}" data-k="${k}" aria-label="الخشوع ${ar(kh)} من ٣" title="الخشوع">${'★'.repeat(kh)}${'☆'.repeat(3-kh)}</button></div>`}
/* streaks */
const PSF={fajr:[d=>d.p&&d.p.f&&(d.tm||{}).f!=='qada','الفجر في وقته'],all:[d=>P.every(([p])=>d.p&&d.p[p]),'الخمسة كاملين'],mosq:[d=>P.every(([p])=>mosq(d,p)),'الخمسة في المسجد'],fm:[d=>mosq(d,'f'),'الفجر في المسجد']};
function pStreak(fn){let d=new Date(),n=0;if(!fn(dayDoc(key(d))))d=add(d,-1);for(let i=0;i<3650;i++){if(!fn(dayDoc(key(d))))break;n++;d=add(d,-1)}return n}
function pBest(fn){const st=fk0(),tk=key(new Date());let b=0,c=0;for(let d=parse(st);key(d)<=tk;d=add(d,1)){if(fn(dayDoc(key(d)))){c++;b=Math.max(b,c)}else c=0}return b}
function pRecWrap(f){const b0=Object.fromEntries(Object.entries(PSF).map(([k,[fn]])=>[k,pBest(fn)]));f();
  for(const[k,[fn,n]]of Object.entries(PSF)){const s=pStreak(fn);if(s>b0[k]&&s>=3){toast(`رقم قياسي جديد: ${n} ${ar(s)} يوم ورا بعض!`);break}}}
/* qada */
const QD=()=>({init:{},...(get('qada')||{})});
const qDone=p=>list('d-').reduce((a,d)=>a+((d.qd||{})[p]||0),0);
function qInfo(){const q=QD(),r=P.map(([p,n])=>{const i=+q.init[p]||0,dn=qDone(p);return{p,n,i,dn,left:Math.max(0,i-dn)}}),left=r.reduce((a,x)=>a+x.left,0),tot=r.reduce((a,x)=>a+x.i,0);
  let s=0,f=0;for(let i=0;i<30;i++){const d=dayDoc(key(add(new Date(),-i))),v=Object.values(d.qd||{}).reduce((a,b)=>a+b,0);s+=v;if(v)f=i+1}return{r,left,tot,pace:f?s/f:0}}
function qRow(k){const q=qInfo();if(!q.tot)return '';const d=dayDoc(k);
  return `<div class="rw"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>القضاء</b><span>فاضل ${ar(q.left)} صلاة</span></div><div class="qdg">${q.r.filter(x=>x.i).map(x=>`<div class="qdc"><span>${x.n}<small>فاضل ${ar(x.left)}</small></span><button class="btn ghost" data-a="qdm" data-p="${x.p}" data-k="${k}" aria-label="قلّل" ${((d.qd||{})[x.p]||0)?'':'disabled'}>−</button><b>${ar((d.qd||{})[x.p]||0)}</b><button class="btn ghost" data-a="qdp" data-p="${x.p}" data-k="${k}" aria-label="قضيت ${x.n}" ${x.left?'':'disabled'}>+</button></div>`).join('')}</div></div>`}
function jmCard(k){if(parse(k).getDay()!==5)return '';const d=dayDoc(k),j=d.jm||{},n=JMIx().filter(([id])=>j[id]).length;
  return `<section class="card" style="grid-column:1/-1"><h2>سنن الجمعة <small>${ar(n)} من ${ar(JMIx().length)}</small></h2><div class="chips">${JMIx().map(([id,t])=>`<button class="chip ${j[id]?'on':''}" style="cursor:pointer" data-a="pjm" data-j="${id}" data-k="${k}" aria-pressed="${!!j[id]}">${j[id]?'✓ ':''}${t}</button>`).join('')}</div></section>`}
function nrRow(d,k){const on=NT().filter(([id])=>nt(d,id));if(!on.length)return '';return `<div class="nrr">${on.map(([id,n])=>`<div class="qdc"><span>${esc(n)}<small>ركعات</small></span><button class="btn ghost" data-a="nrm" data-n="${esc(id)}" data-k="${k}" aria-label="قلّل">−</button><b>${ar((d.nr||{})[id]||0)}</b><button class="btn ghost" data-a="nrp" data-n="${esc(id)}" data-k="${k}" aria-label="زوّد">+</button></div>`).join('')}</div>`}
/* prayer tab extras */
function pHeat(){const tk=key(new Date()),end=new Date(),start=rng('week',add(end,-364))[0],st=fk0(),c=[];
  for(let d=new Date(start);key(d)<=key(rng('week',end)[1]);d=add(d,1)){const k=key(d);if(k>tk||k<st){c.push(`<i class="${k>tk?'fut':'off'}"></i>`);continue}const x=dayDoc(k),n=P.filter(([p])=>x.p[p]).length,m=P.filter(([p])=>mosq(x,p)).length;
    c.push(`<i class="${m===5?'mq5':n===5?'on':n?'pt':'miss'}" title="${fD(d)}: ${ar(n)} صلوات · ${ar(m)} في المسجد"></i>`)}
  return `<div class="hm">${c.join('')}</div>`}
function vPrayerExtra(){const ds=monthDays(month),past=ds.filter(d=>!isFut(d)&&key(d)>=fk0()),L=past.length,docs=past.map(d=>({d,x:dayDoc(key(d))})),c=PTC(),t=pTimes(new Date()),q=qInfo(),qq=QD();
  const st=P.map(([p,n])=>{const pr=docs.filter(o=>o.x.p[p]),tmS=pr.filter(o=>(o.x.tm||{})[p]),onT=tmS.filter(o=>o.x.tm[p]!=='qada').length,ea=tmS.filter(o=>o.x.tm[p]==='early').length,az=pr.filter(o=>(o.x.az||{})[p]).length,mq=pr.filter(o=>mosq(o.x,p)),tk=mq.filter(o=>(o.x.tk||{})[p]).length,kh=pr.map(o=>(o.x.kh||{})[p]).filter(Boolean);
    return{p,n,pr:pr.length,tmS:tmS.length,onT,ea,az,mq:mq.length,tk,kh:kh.length?kh.reduce((a,b)=>a+b,0)/kh.length:0}});
  const S=k=>st.reduce((a,x)=>a+x[k],0),tPr=S('pr');
  const ins=[];if(L>=5&&tPr){const lm=st.filter(x=>x.pr).map(x=>({...x,r:pc(x.mq,x.pr)})).sort((a,b)=>a.r-b.r)[0];if(lm&&S('mq'))ins.push(`أكتر صلاة بتفوتك في المسجد: <b>${lm.n}</b> (${ar(lm.r)}٪ من مرات صلاتها).`);
    const wk=WDO.map(i=>{const o=docs.filter(z=>z.d.getDay()===i);return{i,s:o.length,v:o.length?pc(o.filter(z=>z.x.p.f).length,o.length):null,m:o.length?pc(o.filter(z=>mosq(z.x,'f')).length,o.length):null}}).filter(w=>w.s>=2);
    if(wk.length>=3){const w=wk.reduce((a,b)=>b.v<a.v?b:a);if(w.v<100)ins.push(`الفجر بيفوتك أكتر يوم <b>${WDN[w.i]}</b> (صليته ${ar(w.v)}٪ من المرات).`);const wm=wk.reduce((a,b)=>b.m<a.m?b:a),bm=wk.reduce((a,b)=>b.m>a.m?b:a);if(S('mq')&&bm.m>wm.m)ins.push(`الفجر في المسجد أعلى يوم <b>${WDN[bm.i]}</b> وأقل يوم <b>${WDN[wm.i]}</b>.`)}
    const tt=st.filter(x=>x.tmS>=3).map(x=>({...x,r:pc(x.onT,x.tmS)})).sort((a,b)=>a.r-b.r)[0];if(tt&&tt.r<100)ins.push(`أكتر صلاة بتتأخر عليك: <b>${tt.n}</b> (في وقتها ${ar(tt.r)}٪).`);
    const az=st.filter(x=>x.pr>=3).map(x=>({...x,r:pc(x.az,x.pr)})).sort((a,b)=>a.r-b.r)[0];if(az&&S('az')&&az.r<100)ins.push(`الأذكار بتفوتك أكتر بعد <b>${az.n}</b> (${ar(az.r)}٪).`);
    const kh=st.filter(x=>x.kh).sort((a,b)=>b.kh-a.kh);if(kh.length>1)ins.push(`أكتر صلاة بتبقى فيها مركز: <b>${kh[0].n}</b>، وأقلهم <b>${kh[kh.length-1].n}</b>.`);
    const pm=new Date(month.getFullYear(),month.getMonth()-1,1),pds=monthDays(pm).filter(d=>key(d)>=fk0()&&!isFut(d));if(pds.length>=5){const a=pc(tPr,L*5),b=pc(pds.reduce((s,d)=>s+P.filter(([p])=>dayDoc(key(d)).p[p]).length,0),pds.length*5);if(a!==b)ins.push(a>b?`صلاتك الشهر ده أحسن من اللي فات بـ ${ar(a-b)} نقطة. الحمد لله.`:`صلاتك الشهر ده أقل من اللي فات بـ ${ar(b-a)} نقطة. ابدأ بصلاة واحدة تثبّتها.`)}}
  const jf=past.filter(d=>d.getDay()===5);
  return `<section class="card"><h2>مواقيت الصلاة <small>${esc(c.city)}</small></h2>
   <div class="ptl big2">${[['f','الفجر'],['sr','الشروق'],['z','الظهر'],['a','العصر'],['m','المغرب'],['i','العشاء']].map(([p,n])=>`<span><small>${n}</small>${fMin(t[p],new Date())}</span>`).join('')}</div>
   <div class="cfg" style="margin-top:12px"><label class="fld"><span>المدينة</span><select data-a="pcity">${PCITY.map(([n])=>`<option ${c.city===n?'selected':''}>${n}</option>`).join('')}${PCITY.some(([n])=>n===c.city)?'':`<option selected>${esc(c.city)}</option>`}</select></label><label class="fld"><span>طريقة الحساب</span><select data-a="pmeth">${Object.entries(PM).map(([k,m])=>`<option value="${k}" ${c.meth===k?'selected':''}>${m.n}</option>`).join('')}</select></label></div>
   <button class="btn ghost" data-a="pgeo" style="margin-top:10px">استخدم موقعي</button>
   <p class="note">المواقيت بتتحسب في الصفحة نفسها، وممكن تفرق دقيقة أو اتنين عن التقويم الرسمي. لما تعلّم صلاة النهارده، الصفحة بتسجّل لوحدها إنها في أول الوقت أو في وقتها أو آخره.</p></section>
  <section class="card"><h2>جودة الصلاة <small>الشهر ده</small></h2><div class="kpis">
   <div><small>في وقتها</small><span class="big">${S('tmS')?ar(pc(S('onT'),S('tmS')))+'٪':'—'}</span><br><small>${S('tmS')?`أول الوقت ${ar(pc(S('ea'),S('tmS')))}٪`:'علّم الوقت تحت كل صلاة'}</small></div>
   <div><small>أذكار بعد الصلاة</small><span class="big">${tPr?ar(pc(S('az'),tPr))+'٪':'—'}</span></div>
   <div><small>تكبيرة الإحرام</small><span class="big">${S('mq')?ar(pc(S('tk'),S('mq')))+'٪':'—'}</span><br><small>من صلوات المسجد</small></div></div>
   ${st.map(x=>`<div class="srow"><span>${x.n}<small>${x.tmS?`في وقتها ${ar(pc(x.onT,x.tmS))}٪ · `:''}أذكار ${ar(pc(x.az,x.pr))}٪${x.kh?` · خشوع ${'★'.repeat(Math.round(x.kh))}`:''}</small></span><div class="bar"><span style="width:${pc(x.onT,x.tmS||1)}%"></span></div><b>${x.tmS?ar(pc(x.onT,x.tmS))+'٪':'—'}</b></div>`).join('')}</section>
  <section class="card"><h2>أيام ورا بعض</h2>${Object.entries(PSF).map(([k,[fn,n]])=>{const s=pStreak(fn),b=pBest(fn);return `<div class="row"><span class="t">${n}<small>أطول سلسلة ${ar(b)} يوم</small></span><span class="big" style="font-size:26px">${ar(s)}</span></div>`}).join('')}</section>
  ${ins.length?`<section class="card ins"><h2>ملاحظات</h2>${ins.map(x=>`<p>${x}</p>`).join('')}</section>`:''}
  <section class="card"><h2>القضاء ${q.tot?`<small>فاضل ${ar(q.left)} من ${ar(q.tot)}</small>`:''}</h2>
   ${q.tot?`<div class="bar" style="margin:-4px 0 10px"><span style="width:${pc(q.tot-q.left,q.tot)}%"></span></div><p class="note" style="margin:0 0 8px">${q.left?q.pace>0?`بمعدلك (${arf(q.pace)} صلاة في اليوم) هتخلص حوالي ${fDY(add(new Date(),Math.ceil(q.left/q.pace)))}.`:'سجّل اللي بتقضيه من صفحة النهارده وهحسبلك هتخلص إمتى.':'خلصت القضاء كله. تقبّل الله.'}</p>`:''}
   <div class="cfg zk">${P.map(([p,n])=>{const r=q.r.find(x=>x.p===p);return `<label class="fld"><span>${n} اللي عليك${r.dn?` (قضيت ${ar(r.dn)})`:''}</span><input type="number" min="0" data-a="qinit" data-p="${p}" value="${qq.init[p]||''}" placeholder="0"></label>`}).join('')}</div>
   <p class="note">اكتب عدد الصلوات الفايتة اللي عليك مرة واحدة، وبعد كده سجّل اللي بتقضيه كل يوم من صفحة النهارده.</p></section>
  ${jf.length?`<section class="card"><h2>الجمعة <small>${ar(jf.length)} جمعة الشهر ده</small></h2>${JMI.map(([id,n])=>{const c2=jf.filter(d=>(dayDoc(key(d)).jm||{})[id]).length;return `<div class="srow"><span>${n}</span><div class="bar"><span style="width:${pc(c2,jf.length)}%;background:var(--acc)"></span></div><b>${ar(c2)}/${ar(jf.length)}</b></div>`}).join('')}</section>`:''}
  <section class="card" style="grid-column:1/-1"><h2>سنة كاملة</h2>${pHeat()}<p class="note">كل مربع يوم. ${MALE()?'البرتقاني الخمسة في المسجد، ':''}الغامق الخمسة كاملين، الفاتح صليت جزء، والرمادي ما اتسجلش فيه صلاة.</p></section>`}
function pEvent(a,b){const d=b.dataset,k=d.k||key(day);
  if(a==='p'){pRecWrap(()=>{const was=dayDoc(k).p[d.p];toggleP(k,d.p);if(!was&&k===key(new Date())){const tm=pAuto(d.p);if(tm)pUpd(k,x=>x.tm[d.p]=tm)}});return true}
  if(a==='m'||a==='pk'){pRecWrap(()=>{if(a==='m')toggleM(k,d.p);else cycleP(d.k,d.p);const x=dayDoc(k),t=(x.tm||{})[d.p];if(mosq(x,d.p)&&t!=='early')pUpd(k,y=>y.tm[d.p]='early')});return true}
  if(a==='ptm'){pUpd(k,x=>{const i=TMO.indexOf(x.tm[d.p]||'');x.tm[d.p]=TMO[(i+1)%TMO.length];if(!x.tm[d.p])delete x.tm[d.p]});return true}
  if(a==='paz'||a==='ptk'){const f=a==='paz'?'az':'tk';pUpd(k,x=>x[f][d.p]=!x[f][d.p]);return true}
  if(a==='pkh'){pUpd(k,x=>x.kh[d.p]=((x.kh[d.p]||0)+1)%4);return true}
  if(a==='pjm'){pUpd(k,x=>x.jm[d.j]=!x.jm[d.j]);return true}
  if(a==='qdp'||a==='qdm'){pUpd(k,x=>{x.qd[d.p]=Math.max(0,(x.qd[d.p]||0)+(a==='qdp'?1:-1));if(!x.qd[d.p])delete x.qd[d.p]});if(a==='qdp')toast('تقبّل الله');return true}
  if(a==='nrp'||a==='nrm'){pUpd(k,x=>{x.nr[d.n]=Math.max(0,(x.nr[d.n]||0)+(a==='nrp'?1:-1))});return true}
  if(a==='pgeo'){if(!navigator.geolocation){toast('المتصفح مش بيدعم تحديد الموقع');return true}navigator.geolocation.getCurrentPosition(pos=>{const c=PTC();put('ptc',{...c,city:'موقعي',lat:+pos.coords.latitude.toFixed(4),lng:+pos.coords.longitude.toFixed(4)});toast('اتحدّد موقعك')},()=>toast('ماقدرتش أوصل لموقعك. اختار المدينة من القايمة.'),{timeout:10000});return true}
  return false}
function pChange(r){const A=r.dataset.a;
  if(A==='pcity'){const x=PCITY.find(([n])=>n===r.value);if(x){const c=PTC();put('ptc',{...c,city:x[0],lat:x[1],lng:x[2],meth:x[3]})}return true}
  if(A==='pmeth'){put('ptc',{...PTC(),meth:r.value});return true}
  if(A==='qinit'){const q=QD();put('qada',{...q,init:{...q.init,[r.dataset.p]:Math.max(0,parseInt(r.value)||0)}});return true}
  return false}

function vPrayer(){
  const ds=monthDays(month),past=ds.filter(d=>!isFut(d));
  const cnt=p=>past.filter(d=>dayDoc(key(d)).p[p]).length;
  const cntM=p=>past.filter(d=>mosq(dayDoc(key(d)),p)).length;
  const tot=P.reduce((s,[p])=>s+cnt(p),0),totM=P.reduce((s,[p])=>s+cntM(p),0),totH=tot-totM,n5=past.length*5;
  const lg=`<div class="leg"><span><i style="background:var(--acc)"></i>في المسجد</span><span><i style="background:var(--teal2)"></i>في البيت</span><span><i style="background:var(--soft)"></i>ماصليتش</span></div>`;
  return mhead('الصلاة في')+`<div class="grid">
  <section class="card"><div class="kpis"><div><small>صليت</small><span class="big">${ar(tot)}</span> من ${ar(n5)}</div><div><small>النسبة</small><span class="big">${ar(pc(tot,n5))}٪</span></div>${MALE()?`<div><small>في المسجد</small><span class="big">${ar(totM)}</span> · ${ar(pc(totM,tot))}٪ من صلاتك</div><div><small>في البيت</small><span class="big">${ar(totH)}</span> · ${ar(pc(totH,tot))}٪ من صلاتك</div>`:''}<div><small>أيام كاملة</small><span class="big">${ar(past.filter(d=>P.every(([p])=>dayDoc(key(d)).p[p])).length)}</span></div>${MALE()?`<div><small>أيام كلها في المسجد</small><span class="big">${ar(past.filter(d=>P.every(([p])=>mosq(dayDoc(key(d)),p))).length)}</span></div>`:''}</div>
   <div style="margin-top:18px"><div style="display:flex;justify-content:space-between"><b>المسجد مقابل البيت</b><span>${ar(pc(totM,tot))}٪ / ${ar(pc(totH,tot))}٪</span></div><div class="stk" style="height:16px"><span class="sm" style="width:${pc(totM,tot)}%"></span><span class="sh" style="width:${tot?100-pc(totM,tot):0}%"></span></div></div>
   ${P.map(([p,n])=>{const c=cnt(p),m=cntM(p),L=past.length;return `<div style="margin-top:14px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span>${n}</span><span style="color:var(--mut);font-size:14px">${ar(c)} / ${ar(L)} · مسجد ${ar(m)} · بيت ${ar(c-m)}</span></div><div class="stk"><span class="sm" style="width:${pc(m,L)}%"></span><span class="sh" style="width:${pc(c,L)-pc(m,L)}%"></span></div></div>`}).join('')}
   ${lg}
   <p class="note">بيتحسب على الأيام اللي عدّت من الشهر بس.${MALE()?' نسبة المسجد والبيت محسوبة من الصلوات اللي صليتها.':''}</p></section>
  ${(()=>{const L=past.length,R=past.reduce((t,d)=>t+sunR(dayDoc(key(d))),0),full=past.filter(d=>sunR(dayDoc(key(d)))===12).length;
   return `<section class="card"><h2>السنن الرواتب <small>١٢ ركعة في اليوم</small></h2><div class="kpis"><div><small>ركعات الشهر</small><span class="big">${ar(R)}</span> من ${ar(L*12)}</div><div><small>النسبة</small><span class="big">${ar(pc(R,L*12))}٪</span></div><div><small>أيام الـ١٢ ركعة كاملة</small><span class="big">${ar(full)}</span></div></div>
   ${SNL.map(x=>{const c=past.filter(d=>sun(dayDoc(key(d)),x.id)).length;return `<div style="margin-top:14px"><div style="display:flex;justify-content:space-between;gap:8px"><span>${x.name} <small style="color:var(--mut)">(${rk(x.r)})</small></span><span>${ar(c)} / ${ar(L)}</span></div><div class="bar"><span style="width:${pc(c,L)}%;background:var(--acc)"></span></div></div>`}).join('')}
   <p class="note">الرواتب: ٢ قبل الفجر، و٤ قبل الظهر و٢ بعده، و٢ بعد المغرب، و٢ بعد العشاء.</p></section>`})()}
  ${(()=>{const L=past.length,ns=NT(),nl=cfg().nafl||NDEF;return `<section class="card" style="grid-column:1/-1"><h2>النوافل <small>زي الوتر وقيام الليل والضحى</small></h2><div class="kpis">${ns.map(([id,n])=>{const c=past.filter(d=>nt(dayDoc(key(d)),id)).length;return `<div><small>${esc(n)}</small><span class="big">${ar(c)}</span> من ${ar(L)} يوم · ${ar(pc(c,L))}٪<br><small>دلوقتي ${ar(ntStreak(id))} يوم ورا بعض${(()=>{const r=past.reduce((a,d)=>a+((dayDoc(key(d)).nr||{})[id]||0),0);return r?` · ${ar(r)} ركعة الشهر ده`:''})()}</small></div>`}).join('')}${ns.length>1?`<div><small>أيام صليت فيها كلهم</small><span class="big">${ar(past.filter(d=>ns.every(([id])=>nt(dayDoc(key(d)),id))).length)}</span></div>`:''}</div>
   ${ns.length?`<div class="mg" style="margin-top:16px"><table><thead><tr><th></th>${ds.map(d=>`<th>${ar(d.getDate())}</th>`).join('')}</tr></thead><tbody>${ns.map(([id,n])=>`<tr><th>${esc(n)}</th>${ds.map(d=>{const k=key(d),f=isFut(d);return `<td><button class="${nt(dayDoc(k),id)?'mos':''} ${f?'fut':''} ${k===key(new Date())?'tod':''}" ${f?'disabled':''} data-a="nk" data-k="${k}" data-n="${esc(id)}" aria-label="${esc(n)} ${ar(d.getDate())}"></button></td>`}).join('')}</tr>`).join('')}</tbody></table></div>`:''}
   <h3 class="sh3">نوافلك</h3>${nl.map((x,i)=>`<div class="row"><span class="t">${esc(x.name)}</span><button class="x" data-a="ndel" data-i="${i}" aria-label="امسح ${esc(x.name)}">×</button></div>`).join('')||'<div class="empty">مفيش نوافل لسه.</div>'}
   <form class="add" data-f="nafl"><input type="text" name="name" placeholder="نافلة جديدة، مثلًا: صلاة الضحى" required maxlength="30"><button class="btn">ضيف</button></form>
   <div class="chips" style="margin-top:10px">${NSUG.map(n=>{const h=nl.some(x=>x.name===n);return `<button class="chip ${h?'on':''}" data-a="nsug" data-n="${esc(n)}" ${h?'disabled':''}>${h?'✓ ':'+ '}${esc(n)}</button>`}).join('')}</div>
   <p class="note">لو مسحت نافلة، اللي علّمته فيها قبل كده بيفضل محفوظ لو رجعت ضفتها بنفس الاسم.</p></section>`})()}
  ${(()=>{const L=past.length,tR=past.reduce((t,d)=>t+sunR(dayDoc(key(d))),0),todK=key(new Date());
   return `<section class="card" style="grid-column:1/-1"><h2>السنن الرواتب يوم بيوم <small>${ar(tR)} من ${ar(L*12)} ركعة</small></h2>
   <p class="note" style="margin:-4px 0 10px">علّم الرواتب لأي يوم في الشهر، حتى الأيام اللي فاتت.</p>
   <div class="mg"><table class="rt rtx"><thead><tr><th></th>${ds.map(d=>`<th>${ar(d.getDate())}</th>`).join('')}</tr></thead><tbody>
   ${SNL.map(x=>`<tr><th>${x.name}<small>${rk(x.r)}</small></th>${ds.map(d=>{const k=key(d),dd=dayDoc(k),f=isFut(d);return `<td><button class="${sun(dd,x.id)?'mos':''} ${f?'fut':''} ${k===todK?'tod':''}" ${f?'disabled':''} data-a="sk" data-k="${k}" data-s="${x.id}" aria-pressed="${sun(dd,x.id)}" aria-label="${x.name} ${ar(d.getDate())}"></button></td>`}).join('')}</tr>`).join('')}
   <tr><th>الركعات</th>${ds.map(d=>{const f=isFut(d),r=sunR(dayDoc(key(d)));return `<td class="rn ${r===12?'full':''}">${f?'':ar(r)}</td>`}).join('')}</tr>
   </tbody></table></div></section>`})()}
  <section class="card" style="grid-column:1/-1"><h2>يوم بيوم</h2><div class="mg"><table><thead><tr><th></th>${ds.map(d=>`<th>${ar(d.getDate())}</th>`).join('')}</tr></thead><tbody>
   ${P.map(([p,n])=>`<tr><th>${n}</th>${ds.map(d=>{const k=key(d),dd=dayDoc(k),f=isFut(d),st=mosq(dd,p)?'mos':dd.p[p]?'on':'';return `<td><button class="${st} ${f?'fut':''} ${k===key(new Date())?'tod':''}" ${f?'disabled':''} data-a="pk" data-k="${k}" data-p="${p}" aria-label="${n} ${ar(d.getDate())}: ${st==='mos'?'في المسجد':st?'في البيت':'ماصليتش'}"></button></td>`}).join('')}</tr>`).join('')}
  </tbody></table></div>${lg}<p class="note">كل دوسة على المربع بتغيّره: ماصليتش ← في البيت ← في المسجد.</p></section>
  ${vPrayerExtra()}</div>`;
}
