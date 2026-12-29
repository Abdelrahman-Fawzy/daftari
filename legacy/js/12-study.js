/* ---------- study ---------- */
const SC=()=>({daily:120,days:6,...(get('scfg')||{})});
const arf=n=>Number(n).toLocaleString('ar-EG',{maximumFractionDigits:1});
const fH=m=>m>=60?`${arf(m/60)} ساعة`:`${ar(m)} دقيقة`;
const RVI=[1,3,7,30];
let sOpen=null,sPlanOpen=null,sOpenS=false;
const plans=()=>list('sp-').sort((a,b)=>(a.t||0)-(b.t||0));
const sess=()=>list('ss-');
const sMinDay=k=>sess().filter(s=>s.date===k).reduce((a,s)=>a+(+s.min||0),0);
const phMin=(pk,ph)=>sess().filter(s=>s.plan===pk&&s.ph===ph).reduce((a,s)=>a+(+s.min||0),0);
const plMin=pk=>sess().filter(s=>s.plan===pk).reduce((a,s)=>a+(+s.min||0),0);
const sTot=p=>(p.phases||[]).reduce((a,x)=>a+(+x.h||0)*60,0);
function phPct(pk,x){const hm=(+x.h||0)*60,m=phMin(pk,x.id),ls=x.lessons||[],ld=ls.filter(l=>l.done).length;const a=hm?Math.min(100,m/hm*100):null,b=ls.length?ld/ls.length*100:null;return Math.round(a!=null&&b!=null?(a+b)/2:a!=null?a:b!=null?b:0)}
function plPct(p){const ps=p.phases||[],tot=ps.reduce((a,x)=>a+(+x.h||1),0);return tot?Math.round(ps.reduce((a,x)=>a+phPct(p.k,x)*(+x.h||1),0)/tot):0}
function sPace(pk){let sum=0,first=-1;for(let i=0;i<21;i++){const k=key(add(new Date(),-i)),v=sess().filter(s=>s.date===k&&(!pk||s.plan===pk)).reduce((a,s)=>a+ +s.min,0);if(v){sum+=v;first=i}}return first<0?0:sum/(first+1)}
function sStreak(){let d=new Date(),n=0;if(!sMinDay(key(d)))d=add(d,-1);while(sMinDay(key(d))){n++;d=add(d,-1)}return n}
function rvNext(l){if(!l.done||(l.rv||0)>=RVI.length)return null;return add(parse(l.rd||l.done),RVI[l.rv||0])}
function dueReviews(){const tk=key(new Date()),out=[];plans().forEach(p=>(p.phases||[]).forEach(x=>(x.lessons||[]).forEach((l,i)=>{const n=rvNext(l);if(n&&key(n)<=tk)out.push({p,x,l,i,n})})));return out.sort((a,b)=>a.n-b.n)}
function updPh(pk,ph,fn){const p=get(pk);if(!p)return;put(pk,{...p,phases:p.phases.map(x=>x.id===ph?fn({...x}):x)})}
function addSess(o){const id='ss-'+uid();M.set(id,{t:Date.now(),...o,k:id});flush(id);return id}
const phName=(pk,ph)=>{const p=get(pk),x=p&&(p.phases||[]).find(y=>y.id===ph);return p?(esc(p.name)+(x?' · '+esc(x.n):'')):'مذاكرة عامة'};
const phOpts=(sel)=>`<option value="">مذاكرة عامة</option>${plans().map(p=>`<optgroup label="${esc(p.name)}">${(p.phases||[]).map(x=>`<option value="${esc(p.k)}|${esc(x.id)}" ${sel===p.k+'|'+x.id?'selected':''}>${esc(x.n)}</option>`).join('')}</optgroup>`).join('')}`;
const ITT={name:'دراسة IT',phases:[
 {n:'أساسيات IT',h:36,res:[['Professor Messer A+ (فيديو)','https://www.professormesser.com/free-a-plus-training/'],['Google IT Support (قراءة)','https://www.coursera.org/learn/technical-support-fundamentals']],ls:['الهاردوير ومكونات الجهاز','أنظمة التشغيل','أساسيات الشبكات','حل المشاكل خطوة بخطوة','أساسيات الأمان']},
 {n:'CCNA',h:120,res:[['البلايليست (فيديو)','https://youtube.com/playlist?list=PLxbwE86jKRgMpuZuLBivzlM8s2Dk5lXBQ'],['NetAcad (لابات)','https://www.netacad.com']],ls:['OSI و TCP/IP','IPv4 و Subnetting','Switching و VLANs','STP و EtherChannel','Routing و OSPF','IPv6','ACLs','NAT و DHCP و DNS','Wireless','Automation basics']},
 {n:'Windows Server + AD',h:72,res:[['Microsoft Learn (قراءة)','https://learn.microsoft.com/en-us/windows-server/']],ls:['التسطيب والإعداد','AD DS والدومين','Users و Groups و OUs','Group Policy','DNS و DHCP','File Server والصلاحيات','Backup']},
 {n:'Linux',h:36,res:[['Linux Journey (قراءة)','https://linuxjourney.com']],ls:['الـ Command line','الملفات والصلاحيات','المستخدمين والـ processes','الـ Packages','الشبكات في لينكس','Shell scripting']},
 {n:'AZ-900',h:48,res:[['صفحة الشهادة','https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/']],ls:['Cloud concepts','Azure architecture','Compute و Networking','Storage','Identity و Security','Cost و Governance']},
 {n:'حاجات المصنع: كاميرات وفايبر',h:24,res:[],ls:['كاميرات IP و NVR','PoE','الفايبر: أنواعه وتوصيله','تصميم شبكة المصنع']}]};
function addTpl(){const t=Date.now();put('sp-'+uid(),{name:ITT.name,due:'',t,phases:ITT.phases.map((x,i)=>({id:'p'+i+uid(),n:x.n,h:x.h,res:x.res.map(([a,b])=>({t:a,u:b})),lessons:x.ls.map(n=>({id:uid()+n.length,n,done:'',rv:0,rd:''}))}))});toast('اتضافت خطة IT')}
/* pomodoro */
const pomo=()=>get('pomo');
function beep(){try{const c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.frequency.value=880;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.2,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.8);o.start();o.stop(c.currentTime+.8)}catch{}}
function pomoEnd(p,early){const now=Date.now();
  if(p.mode==='work'){const m=early?Math.floor((p.pause!=null?p.len*6e4-p.pause:now-(p.end-p.len*6e4))/6e4):p.len;
    if(m>=1)addSess({date:key(new Date(p.end-p.len*6e4)),min:m,plan:p.plan||'',ph:p.ph||'',note:'بومودورو'});
    if(!early&&now-p.end<5*6e4){M.set('pomo',{...p,mode:'break',len:5,end:p.end+5*6e4,k:'pomo'});flush('pomo');beep();toast(`عاش! اتسجّل ${ar(m)} دقيقة. خد ٥ دقايق راحة.`)}
    else{M.delete('pomo');flush('pomo');if(m>=1)toast(`اتسجّل ${ar(m)} دقيقة`)}}
  else{M.delete('pomo');flush('pomo');if(!early){beep();toast('خلصت الراحة. يلا جلسة تانية؟')}}
  render()}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
setInterval(()=>{if(!ready)return;const p=pomo();if(!p||p.pause!=null)return;const r=p.end-Date.now();if(r<=0){pomoEnd(p);return}document.querySelectorAll('[data-pomo]').forEach(e=>e.textContent=mmss(r));document.querySelectorAll('[data-pomobar]').forEach(e=>e.style.width=Math.min(100,(p.len*6e4-r)/(p.len*6e4)*100).toFixed(1)+'%')},1000);
let pomoLen=25;
function pomoBox(){const p=pomo();
  if(p){const tot=p.len*6e4,rem=p.pause!=null?p.pause:p.end-Date.now(),el=Math.max(0,tot-rem),w=p.mode==='work';
    return `<div class="pmc ${p.mode}${p.pause!=null?' pz':''}"><small class="pmt">${w?'جلسة تركيز':'راحة'}${w&&p.ph?' · '+phName(p.plan,p.ph):''}${p.pause!=null?' · واقفة':''}</small><b class="pmn" data-pomo>${mmss(rem)}</b><div class="pmb"><i data-pomobar style="width:${(el/tot*100).toFixed(1)}%"></i></div><div class="pma">${w?`<button class="pmx" data-a="spause">${p.pause!=null?'▶ كمّل':'❚❚ إيقاف مؤقت'}</button><button class="pmx" data-a="sstop">■ إنهاء</button>`:'<button class="pmx" data-a="scancel">اقفل الراحة</button>'}</div><p class="pmh">${w?ar(p.len)+' دقيقة تركيز ثم ٥ دقايق راحة · الدقايق بتتسجل لوحدها':'خد نفسك، وبعدها جلسة تانية'}</p></div>`}
  return `<form class="pmc" data-f="pomo"><small class="pmt">مؤقّت التركيز</small><b class="pmn">${mmss(pomoLen*6e4)}</b><div class="pmb"><i style="width:0"></i></div><input type="hidden" name="len" value="${pomoLen}"><select name="ph" class="pms" aria-label="بتذاكر إيه">${phOpts(get('slast')?.v)}</select><div class="pma"><button class="pmx pmgo">▶ ابدأ المذاكرة</button></div><p class="pmh">${ar(pomoLen)} دقيقة تركيز ثم ٥ دقايق راحة · الدقايق بتتسجل لوحدها</p></form>`}
function weekBars(){const c=SC(),[f]=rng('week',new Date()),tk=key(new Date()),ds=Array.from({length:7},(_,i)=>add(f,i)),v=ds.map(d=>sMinDay(key(d))),mx=Math.max(c.daily,...v);
  return `<div class="cols week" role="img" aria-label="مذاكرة الأسبوع" style="height:140px">${ds.map((d,i)=>`<div class="col ${key(d)===tk?'tod':''} ${key(d)>tk?'fut':''} ${v[i]>=c.daily?'hit':''}" title="${fD(d)}: ${fH(v[i])}"><i style="height:${Math.max(v[i]?3:1,v[i]/mx*100)}%"></i><small>${wd(d)}</small></div>`).join('')}</div>`}
function phCard(p,x){const op=sOpen===p.k+'|'+x.id,m=phMin(p.k,x.id),ls=x.lessons||[],ld=ls.filter(l=>l.done).length,pp=phPct(p.k,x),P=esc(p.k),X=esc(x.id);
  return `<div class="trow"><div class="row"><button class="t tt" data-a="sopen" data-o="${P}|${X}" aria-expanded="${op}"><b>${esc(x.n)}</b><small>${fH(m)} من ${ar(x.h||0)} ساعة${ls.length?` · ${ar(ld)}/${ar(ls.length)} درس`:''}</small><span class="bar"><span style="width:${pp}%"></span></span></button><span class="big" style="font-size:20px">${ar(pp)}٪</span></div>
  ${op?`<div class="tdet" style="padding-inline-start:0">
   ${(x.res||[]).length?`<div class="chips" style="margin-bottom:8px">${x.res.map((r,i)=>`<span class="res"><a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)} ↗</a><button class="x" data-a="sdelres" data-p="${P}" data-ph="${X}" data-i="${i}" aria-label="امسح المصدر">×</button></span>`).join('')}</div>`:''}
   ${ls.map((l,i)=>{const n=rvNext(l);return `<div class="row sub ${l.done?'done':''}"><button class="chk ${l.done?'on':''}" data-a="sles" data-p="${P}" data-ph="${X}" data-i="${i}" aria-pressed="${!!l.done}" aria-label="خلصت الدرس">✓</button><span class="t">${esc(l.n)}<small>${l.done?`خلصته ${fD(parse(l.done))}${n?` · مراجعة ${ar((l.rv||0)+1)} يوم ${fD(n)}`:(l.rv||0)>=4?' · راجعته ٤ مرات ✓':''}`:''}</small></span><button class="x" data-a="sdelles" data-p="${P}" data-ph="${X}" data-i="${i}" aria-label="امسح الدرس">×</button></div>`}).join('')}
   <form class="add" data-f="sles" data-p="${P}" data-ph="${X}"><input type="text" name="n" placeholder="درس جديد" required maxlength="80" aria-label="درس جديد" style="flex:1 1 160px"><button class="btn ghost">ضيف درس</button></form>
   <form class="add" data-f="sres" data-p="${P}" data-ph="${X}"><input type="text" name="t" placeholder="اسم المصدر" required maxlength="60" aria-label="اسم المصدر" style="flex:1 1 120px"><input type="url" name="u" placeholder="https://" required aria-label="اللينك" style="flex:2 1 160px"><button class="btn ghost">ضيف مصدر</button></form>
   <div class="add"><label class="fld" style="flex:1 1 120px"><span>ساعات المرحلة</span><input type="number" min="0" step="1" data-a="sphh" data-p="${P}" data-ph="${X}" value="${x.h||0}"></label><button class="btn danger" data-a="sdelph" data-p="${P}" data-ph="${X}" style="align-self:end">امسح المرحلة</button></div></div>`:''}</div>`}
function planCard(p){const tot=sTot(p),m=plMin(p.k),pp=plPct(p),pace=sPace(p.k),left=Math.max(0,tot-m),c=SC();
  let eta='';if(left<=0&&tot)eta='خلصت ساعات الخطة كلها. تحياتي!';else if(pace>0){const d=Math.ceil(left/pace);eta=`بمعدلك (${fH(pace)} في اليوم) هتخلص حوالي ${add(new Date(),d).getFullYear()!==new Date().getFullYear()?fDY(add(new Date(),d)):fD(add(new Date(),d))}`}else eta='سجّل أول جلسة وهحسبلك هتخلص إمتى.';
  let need='';if(p.due&&left>0){const dl=Math.max(1,Math.round((parse(p.due)-parse(key(new Date())))/864e5)),sd=Math.max(1,Math.round(dl*c.days/7));need=dl<=0?'<span class="late">الميعاد عدّى</span>':`عشان تلحق ${fD(parse(p.due))} محتاج <b>${fH(left/sd)}</b> في اليوم (${ar(c.days)} أيام في الأسبوع)`}
  const op=sPlanOpen===p.k;
  return `<section class="card" style="grid-column:1/-1"><div class="bkh"><div><h2 style="margin:0">${esc(p.name)}</h2><small style="color:var(--mut)">${fH(m)} من ${ar(tot/60)} ساعة · فاضل ${fH(left)}</small></div><span class="big" style="font-size:32px">${ar(pp)}٪</span></div>
   <div class="bar" style="margin:10px 0"><span style="width:${pp}%"></span></div>
   <p class="note" style="margin:0">${eta}</p>${need?`<p class="note" style="margin:4px 0 0">${need}</p>`:''}
   <div style="margin-top:10px">${(p.phases||[]).map(x=>phCard(p,x)).join('')||'<div class="empty">ضيف مراحل للخطة.</div>'}</div>
   <button class="btn ghost" data-a="splopen" data-p="${esc(p.k)}" aria-expanded="${op}" style="margin-top:10px">${op?'اقفل الإعدادات':'إعدادات الخطة'}</button>
   ${op?`<div class="bform" style="margin-top:10px"><form class="add" data-f="sph" data-p="${esc(p.k)}"><input type="text" name="n" placeholder="مرحلة جديدة" required maxlength="60" aria-label="اسم المرحلة" style="flex:2 1 160px"><input type="number" name="h" min="0" placeholder="ساعات" aria-label="الساعات" style="flex:1 1 90px"><button class="btn ghost">ضيف مرحلة</button></form>
    <div class="add"><label class="fld" style="flex:1 1 160px"><span>ميعاد عايز تخلص فيه (اختياري)</span><input type="date" data-a="sdue" data-p="${esc(p.k)}" value="${p.due||''}"></label><button class="btn danger" data-a="sdelp" data-p="${esc(p.k)}" style="align-self:end">امسح الخطة</button></div></div>`:''}</section>`}
function vStudy(){
  const c=SC(),tk=key(new Date()),today=sMinDay(tk),[wf,wt]=rng('week',new Date()),wm=sess().filter(s=>s.date>=key(wf)&&s.date<=key(wt)).reduce((a,s)=>a+ +s.min,0),wg=c.daily*c.days,all=sess().reduce((a,s)=>a+ +s.min,0);
  const ps=plans(),dr=dueReviews(),xs=list('ex-').sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),ss=sess().sort((a,b)=>b.date.localeCompare(a.date)||(b.t||0)-(a.t||0));
  return `<div class="mhead"><h2>المذاكرة</h2></div>
  <div class="pmwrap">${pomoBox()}<div class="pmo"><button class="btn ghost" data-a="slen" ${pomo()?'disabled':''}>⏱ مدة الجلسة: ${ar(pomoLen)} دقيقة</button><button class="btn ghost" data-popf="ssess">+ تسجيل وقت يدوي</button></div></div>
  <section class="card"><div class="kpis">
   <div><small>النهارده</small><span class="big">${arf(today/60)}</span> من ${arf(c.daily/60)} ساعة<div class="bar"><span style="width:${pc(Math.min(today,c.daily),c.daily)}%"></span></div></div>
   <div><small>الأسبوع ده</small><span class="big">${arf(wm/60)}</span> من ${arf(wg/60)} ساعة<div class="bar"><span style="width:${pc(Math.min(wm,wg),wg)}%;background:var(--acc)"></span></div></div>
   <div><small>أيام ورا بعض</small><span class="big">${ar(sStreak())}</span> يوم</div>
   <div><small>كل اللي ذاكرته</small><span class="big">${arf(all/60)}</span> ساعة</div></div>
   ${weekBars()}
   <div class="cfg" style="margin-top:12px"><label class="fld"><span>هدفي في اليوم (ساعات)</span><input type="number" min="0.25" step="0.25" data-a="scfg" data-f="daily" value="${c.daily/60}"></label><label class="fld"><span>أيام في الأسبوع</span><input type="number" min="1" max="7" data-a="scfg" data-f="days" value="${c.days}"></label></div></section>
  <div class="grid" style="margin-top:18px">
  <section class="card"><h2>سجّل جلسة</h2><form class="bform" data-f="ssess"><select name="ph" aria-label="بتذاكر إيه">${phOpts(get('slast')?.v)}</select>
   <div class="cfg"><label class="fld"><span>المدة (ساعات)</span><input type="number" name="h" min="0.25" step="0.25" required placeholder="1.5"></label><label class="fld"><span>اليوم</span><input type="date" name="date" value="${tk}"></label></div>
   <input type="text" name="note" maxlength="140" placeholder="فهمت إيه؟ محتاج تراجع إيه؟ (اختياري)" aria-label="ملاحظة"><button class="btn">سجّل</button></form></section>
  <section class="card"><h2>مراجعة النهارده <small>${ar(dr.length)}</small></h2>${dr.map(o=>`<div class="row"><span class="t">${esc(o.l.n)}<small>${esc(o.p.name)} · ${esc(o.x.n)} · مراجعة رقم ${ar((o.l.rv||0)+1)}</small></span><button class="btn ghost" data-a="srev" data-p="${esc(o.p.k)}" data-ph="${esc(o.x.id)}" data-i="${o.i}">راجعته</button></div>`).join('')||'<div class="empty">مفيش مراجعات النهارده.</div>'}
   <p class="note">الدرس اللي بتخلصه بيرجعلك تراجعه بعد يوم، وبعدها ٣ أيام، وبعدها أسبوع، وبعدها شهر.</p></section>
  <section class="card"><h2>الامتحانات والشهادات</h2>${xs.map(x=>{const dl=x.date?Math.round((parse(x.date)-parse(tk))/864e5):null,sc=x.scores||[],last=sc[sc.length-1],bst=sc.length?Math.max(...sc.map(s=>s.s)):null;
     return `<div class="bk"><div class="bkh"><div><b>${esc(x.name)}</b><small>${x.date?fmtD(parse(x.date)):'من غير ميعاد'}${sc.length?` · آخر تجريبي ${ar(last.s)}٪ · أحسن ${ar(bst)}٪`:''}</small></div><span class="big" style="font-size:22px">${dl==null?'':dl>0?`فاضل ${ar(dl)} يوم`:dl===0?'النهارده!':'عدّى'}</span></div>
     ${sc.length>1?`<div class="sco">${sc.map(s=>`<i style="height:${s.s}%" title="${fD(parse(s.d))}: ${ar(s.s)}٪"></i>`).join('')}</div>`:''}
     <form class="add" data-f="sxs" data-id="${esc(x.k)}"><input type="number" name="s" min="0" max="100" placeholder="درجة امتحان تجريبي ٪" required aria-label="الدرجة" style="flex:1 1 150px"><button class="btn ghost">سجّل</button><button type="button" class="x" data-a="sdelx" data-id="${esc(x.k)}" aria-label="امسح">×</button></form></div>`}).join('')||'<div class="empty">ضيف امتحان زي CCNA وميعاده.</div>'}
   <form class="add" data-f="sx" style="margin-top:10px"><input type="text" name="name" placeholder="اسم الامتحان" required maxlength="50" aria-label="اسم الامتحان" style="flex:2 1 150px"><input type="date" name="date" aria-label="الميعاد" style="flex:1 1 140px"><button class="btn">ضيف</button></form></section>
  ${ps.map(planCard).join('')}
  <section class="card"><h2>خطة جديدة</h2><form class="add" data-f="splan"><input type="text" name="name" placeholder="مثلًا: إنجليزي، شرعي، كورس شغل" required maxlength="50" aria-label="اسم الخطة" style="flex:1 1 180px"><button class="btn">ضيف</button></form>
   ${ps.some(p=>p.name===ITT.name)?'':'<button class="btn ghost" data-a="stpl" style="margin-top:10px">ضيف خطة IT الجاهزة (٦ مراحل)</button>'}</section>
  </div>`;
}
function vStudyToday(k){const c=SC(),m=sMinDay(k),isT=k===key(new Date()),dr=isT?dueReviews():[];if(!plans().length&&!m&&!pomo())return `<section class="card"><h2>المذاكرة</h2><div class="empty">ابدأ خطة مذاكرة من <a href="#study">تبويب المذاكرة</a>.</div></section>`;
  return `<section class="card"><h2>المذاكرة <small>${arf(m/60)} من ${arf(c.daily/60)} ساعة</small></h2><div class="bar" style="margin:-4px 0 10px"><span style="width:${pc(Math.min(m,c.daily),c.daily)}%"></span></div>
   ${isT?pomoBox():''}
   ${dr.length?`<h3 class="msh">مراجعة النهارده <small>${ar(dr.length)}</small></h3>${dr.slice(0,5).map(o=>`<div class="row"><span class="t">${esc(o.l.n)}<small>${esc(o.x.n)}</small></span><button class="btn ghost" data-a="srev" data-p="${esc(o.p.k)}" data-ph="${esc(o.x.id)}" data-i="${o.i}">راجعته</button></div>`).join('')}`:''}</section>`}
function sEvent(a,b){const d=b.dataset,P=d.p,X=d.ph,i=+d.i;
  if(a==='stpl'){addTpl();return true}
  if(a==='sopen'){sOpen=sOpen===d.o?null:d.o;render();return true}
  if(a==='splopen'){sPlanOpen=sPlanOpen===P?null:P;render();return true}
  if(a==='smore'){sOpenS=!sOpenS;render();return true}
  if(a==='sles'){updPh(P,X,x=>{const ls=[...x.lessons],l=ls[i];ls[i]=l.done?{...l,done:'',rv:0,rd:''}:{...l,done:key(new Date()),rv:0,rd:''};x.lessons=ls;return x});return true}
  if(a==='srev'){updPh(P,X,x=>{const ls=[...x.lessons];ls[i]={...ls[i],rv:(ls[i].rv||0)+1,rd:key(new Date())};x.lessons=ls;return x});toast('عاش!');return true}
  if(a==='sdelles'){updPh(P,X,x=>{const ls=[...x.lessons];ls.splice(i,1);x.lessons=ls;return x});return true}
  if(a==='sdelres'){updPh(P,X,x=>{const r=[...(x.res||[])];r.splice(i,1);x.res=r;return x});return true}
  if(a==='sdelph'){const p=get(P);if(p){const old=p;put(P,{...p,phases:p.phases.filter(x=>x.id!==X)});undo=()=>put(P,old);toast('اتمسحت المرحلة',true)}return true}
  if(a==='sdelp'){const p=get(P);if(p)del(P,p.name);return true}
  if(a==='sdels'||a==='sdelx'){const o=get(d.id);if(o)del(d.id,o.name||'الجلسة');return true}
  if(a==='sstop'){const p=pomo();if(p)pomoEnd(p,true);return true}
  if(a==='spause'){const p=pomo();if(!p)return true;if(p.pause!=null)put('pomo',{...p,end:Date.now()+p.pause,pause:null});else put('pomo',{...p,pause:Math.max(0,p.end-Date.now())});return true}
  if(a==='slen'){pomoLen=pomoLen===25?50:pomoLen===50?15:25;render();return true}
  if(a==='scancel'){M.delete('pomo');flush('pomo');render();return true}
  return false}
function sSubmit(f,v){const F=f.dataset.f,t=Date.now(),sp=(v.ph||'').split('|');
  if(F==='pomo'){const len=[15,25,50].includes(+v.len)?+v.len:25;put('slast',{v:v.ph||''});put('pomo',{plan:sp[0]||'',ph:sp[1]||'',mode:'work',len,end:Date.now()+len*6e4});return true}
  if(F==='ssess'){const m=Math.round(pnum(v.h)*60);if(m){addSess({date:v.date||key(new Date()),min:m,plan:sp[0]||'',ph:sp[1]||'',note:(v.note||'').trim()});put('slast',{v:v.ph||''});toast('اتسجّل '+fH(m))}return true}
  if(F==='splan'){put('sp-'+uid(),{name:v.name.trim(),due:'',phases:[],t});return true}
  if(F==='sph'){const p=get(f.dataset.p);if(p)put(p.k,{...p,phases:[...(p.phases||[]),{id:'p'+uid(),n:v.n.trim(),h:pnum(v.h),res:[],lessons:[]}]});return true}
  if(F==='sles'){updPh(f.dataset.p,f.dataset.ph,x=>{x.lessons=[...(x.lessons||[]),{id:uid(),n:v.n.trim(),done:'',rv:0,rd:''}];return x});return true}
  if(F==='sres'){const u=(v.u||'').trim();if(!/^https?:\/\//i.test(u)){toast('اللينك لازم يبدأ بـ https://');return true}updPh(f.dataset.p,f.dataset.ph,x=>{x.res=[...(x.res||[]),{t:v.t.trim(),u}];return x});return true}
  if(F==='sx'){put('ex-'+uid(),{name:v.name.trim(),date:v.date||'',scores:[],t});return true}
  if(F==='sxs'){const x=get(f.dataset.id),s=Math.min(100,pnum(v.s));if(x)put(x.k,{...x,scores:[...(x.scores||[]),{d:key(new Date()),s}]});return true}
  return false}
function sChange(r){const A=r.dataset.a;
  if(A==='scfg'){const c=SC(),x=pnum(r.value);if(!x)return true;put('scfg',{...c,[r.dataset.f]:r.dataset.f==='daily'?Math.round(x*60):Math.min(7,Math.round(x))});return true}
  if(A==='sphh'){updPh(r.dataset.p,r.dataset.ph,x=>{x.h=pnum(r.value);return x});return true}
  if(A==='sdue'){const p=get(r.dataset.p);if(p)put(p.k,{...p,due:r.value});return true}
  return false}
