/* ---------- النوع + الأيام البيض + صيام الوزن ---------- */
function MALE(){return cfg().sex!=='f'}
function JMIx(){return MALE()?JMI:JMI.filter(([id])=>id!=='bk'&&id!=='gh')}
function sexChips(req){const s=cfg().sex||'';return `<div class="onbs onbx" role="radiogroup" aria-label="النوع">${[['m','ذكر','المسجد وتكبيرة الإحرام وسنن الجمعة'],['f','أنثى','الصلاة في البيت، وأيام العذر ما بتنزّلش نسبة يومك']].map(([v,n,d])=>`<label><input type="radio" name="sex" value="${v}" ${s===v?'checked':''} ${req?'required':''}><span><b>${n}</b><small>${d}</small></span></label>`).join('')}</div>`}
function exRow(k){if(MALE())return '';const on=!!(get('rd-'+k)||{}).ex;
  return `<div class="rmq exr"><span>معذورة النهارده؟<small>اليوم ده الصلاة مش هتتحسب في نسبته</small></span><button class="jb qlw ${on?'on':''}" data-a="pex" data-k="${k}" aria-pressed="${on}">${on?'✓ معذورة':'معذورة؟'}</button></div>`}
let rmTG=null;
function rmToGo(){const R=rmInfo();if(!R)return 0;if(R.toStart>0)return R.toStart;if(R.test)return 0;const tk=key(new Date());if(rmTG&&rmTG.k===tk)return rmTG.n;let n=0;
  for(let i=1;i<400;i++){const p=hijP(add(new Date(),i));if(p&&p.m===9&&p.d===1){n=i+(rmCfg().adj||0);break}}rmTG={k:tk,n};return n}
function wFastOn(k,def){const r=get('rd-'+k)||{};if(r.fs===true||r.fs===false)return r.fs;const R=typeof rmInfo==='function'?rmInfo():null;if(R&&rmDN(R,k))return r.f!=='x';return !!def}
function wPlanDay(w,i,tS,fast){const base=PLANS[w][i],pk=w+'-'+i;let m=base.m;
  if(fast){const [b,l,d]=base.m;m=[{t:'الفطار (على المغرب)',i:[...l.i],dr:'افطر على تمرة ومية، وبعدين '+l.dr},{t:'السحور',i:[...b.i,...d.i],dr:'مية كتير، و'+d.dr}]}
  return {day:{...base,f:fast,m},pk:fast?pk+'f':pk}}
const wDayK=day=>day.m.reduce((s,m)=>s+m.i.reduce((a,x)=>a+x[1],0),0)||1800;
function wFastSeg(k,on,lab){return `<div class="rmq wfq"><span>${lab}</span><div class="seg" role="group" aria-label="${lab}"><button data-a="wfs" data-k="${k}" data-v="1" class="${on?'on':''}" aria-pressed="${on}">هصوم</button><button data-a="wfs" data-k="${k}" data-v="0" class="${on?'':'on'}" aria-pressed="${!on}">مش هصوم</button></div></div>`}
const HMN=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
const WBH=[['«صيام ثلاثة أيام من كل شهر صيام الدهر كله»','البخاري (١٩٧٩) ومسلم (١١٥٩)'],['«إذا صمت من الشهر ثلاثة أيام فصم ثلاث عشرة، وأربع عشرة، وخمس عشرة»','الترمذي (٧٦١)، وحسّنه الألباني']];
function wbCard(k){const h=hijP(parse(k));if(!h)return '';const R=rmInfo();if(R&&(rmDN(R,k)||rmDN(R,key(add(parse(k),1)))))return '';const tk=key(new Date()),src=`<details class="jsrc"><summary>الحديث</summary>${WBH.map(x=>`<p>${x[0]}</p><small>${x[1]}</small>`).join('')}</details>`;
  const wn=secOn('weight')&&typeof wSet==='function'&&wSet()?'<p class="note">لو صايم، خطة الأكل في قسم الوزن بتتقسم على الفطار والسحور لوحدها.</p>':'';
  if(h.d===12&&k===tk&&h.m!==12){const t=key(add(parse(k),1)),on=(get('rd-'+t)||{}).fs===true;
    return `<section class="card wbc"><h2>الأيام البيض <small>من بكرة</small></h2><p class="wbt">بكرة ١٣ ${HMN[h.m-1]}، أول الأيام البيض. ناوي تصوم؟</p>${wFastSeg(t,on,'تصوم بكرة؟')}${wn}${src}</section>`}
  if(h.d<13||h.d>15)return '';
  const ks=[13,14,15].map(d=>key(add(parse(k),d-h.d))),n=ks.filter((x,i)=>(get('rd-'+x)||{}).fs===true&&!(h.m===12&&i===0)).length;
  if(h.m===12&&h.d===13)return `<section class="card wbc"><h2>الأيام البيض <small>١٣ ذو الحجة</small></h2><p class="wbt">النهارده من أيام التشريق، والصيام فيه منهي عنه. تقدر تصوم ١٤ و١٥.</p>${src}</section>`;
  const on=(get('rd-'+k)||{}).fs===true;
  return `<section class="card wbc"><h2>الأيام البيض <small>${ar(h.d)} ${HMN[h.m-1]} · صمت ${ar(n)} من ${h.m===12?'٢':'٣'}</small></h2><p class="wbt">النهارده من الأيام البيض (١٣ و١٤ و١٥ من كل شهر هجري). هتصوم؟</p>${wFastSeg(k,on,k===tk?'هتصوم النهارده؟':'صمت اليوم ده؟')}${wn}${src}</section>`}
function g58Event(a,b){const k=b.dataset.k;
  if(a==='pex'){rdSet(k,o=>{o.ex=!o.ex});return true}
  if(a==='wfs'){rdSet(k,o=>{o.fs=b.dataset.v==='1'});return true}
  return false}
