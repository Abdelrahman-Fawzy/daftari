/* ---- views ---- */
let jVw='d';
const JPH={saw:'كل مرة = نخلة في الجنة',sub:'كل مرة = شجرة في الجنة',ham:'كل مرة = شجرة في الجنة',tah:'كل مرة = شجرة في الجنة',kbr:'كل مرة = شجرة في الجنة',hwl:'كل مرة = كنز من كنوز الجنة',slw:'كل مرة = ١٠ درجات',ikh:'كل ١٠ مرات = قصر في الجنة',swb:'١٠٠ مرة = خطاياك تتحط',t10:'١٠٠ مرة = ١٠٠ حسنة',stg:'اكتب عدد مرات الاستغفار'};
const JTT={tree:'شجرة: من سبحان الله والحمد لله ولا إله إلا الله والله أكبر',palm:'نخلة: من سبحان الله العظيم وبحمده',house:'بيت: من السنن الرواتب أو حسن الخلق',palace:'قصر: من قل هو الله أحد ١٠ مرات',kanz:'كنز: من لا حول ولا قوة إلا بالله',nuzul:'نُزُل: من الصلاة في المسجد',gate:'باب: من الشهادة بعد الوضوء أو الصيام',fruit:'خُرفة الجنة: من زيارة المريض',lamp:'فانوس: ليلة قيام من العشر الأواخر',star:'علامة: عمل من أعمال أهل الجنة'};
function jLegend(T,all){return `<details class="jkey"><summary>كل حاجة في الرسمة جاية منين؟</summary><ul>${JITEMS.map(t=>`<li>${jIco(t)}<span>${JTT[t]}</span></li>`).join('')}</ul></details><ul class="jlg">${JITEMS.filter(t=>T[t]).map(t=>`<li title="${JTT[t]}">${jIco(t)}${T[t]===2?`<b>${JW[t][1]}</b><span></span>`:`<b>${ar(T[t])}</b><span>${T[t]>=3&&T[t]<=10?JW[t][2]:JW[t][0]}</span>`}${all&&T[t]>JCAP.big[t]?'':''}</li>`).join('')}${T.has?`<li class="jnum"><b>${ar(T.has)}</b><span>حسنة</span></li>`:''}${T.dar?`<li class="jnum"><b>${ar(T.dar)}</b><span>درجة</span></li>`:''}${T.say?`<li class="jnum"><b>${ar(T.say)}</b><span>سيئة اتمحت</span></li>`:''}${T.sea?`<li class="jnum"><b>${ar(T.sea)}</b><span>×&nbsp;زبد البحر</span></li>`:''}${T.qh?`<li class="jnum"><b>≈${ar(Math.round(T.qh/100)*100)}</b><span>حسنة من القرآن</span></li>`:''}</ul>`}
const jSrc=id=>{const s=JSRC[id];return s?`<details class="jsrc"><summary>الحديث</summary><p>${s[0]}</p><small>${s[1]}</small></details>`:''};
function jTile(D,k,quick){const n=((get('j-'+k)||{}).c||{})[D.id]||0,nm=esc(D.sh||D.n);
  return `<div class="jct"><div class="jcn"><b>${nm}</b>${D.sh&&!quick?`<p class="jtx">${esc(D.n)}</p>`:''}<small>${D.rw}</small></div>
   <div class="jcr"><input class="jinp" type="text" inputmode="numeric" autocomplete="off" data-j="${D.id}" value="${n||''}" placeholder="${JPH[D.id]||'اكتب العدد'}" aria-label="عدد مرات ${nm}"><button class="jb" data-a="jc" data-id="${D.id}" data-n="1" aria-label="زوّد واحدة ${nm}">+١</button>${quick?'':`<button class="jb jclr" data-a="jclr" data-id="${D.id}" aria-label="امسح عدد ${nm}" ${n?'':'disabled'}>مسح</button>`}</div>
   ${quick?'':jSrc(D.s||D.id)}</div>`}
function jCard(k){const T=jDay(k),isT=k===key(new Date()),sen=jSentence(T,isT?'النهارده إن شاء الله:':'في اليوم ده إن شاء الله:');
  const Q=['saw','hwl','slw','sub'].map(id=>JC.find(D=>D.id===id));
  return `<section class="card jcard" style="grid-column:1/-1"><h2>ابني جنتك <small><a href="#jannah">كل الأعمال</a></small></h2>
   <div class="jtop"><div class="jgw">${jGarden(T,'d'+k,'big',sen||'جنتك النهارده لسه فاضية')}</div>
   <div class="jside"><p class="jsen">${sen||'أرضك النهارده لسه فاضية. أول تسبيحة هتزرع أول شجرة إن شاء الله.'}</p>
   <div class="jcs jq">${Q.map(D=>jTile(D,k,1)).join('')}</div><a class="btn ghost" href="#jannah" style="margin-top:10px">افتح جنتك وكل الأعمال</a></div></div></section>`}
function vJannah(){const k=key(day),isT=k===key(new Date());
  const seg=`<div class="seg" role="tablist" aria-label="عرض جنتك">${[['d',isT?'النهارده':'اليوم ده'],['m','الشهر'],['a','جنتك كلها']].map(([v,n])=>`<button role="tab" data-a="jv" data-v="${v}" aria-selected="${jVw===v}" class="${jVw===v?'on':''}">${n}</button>`).join('')}</div>`;
  let body='';
  if(jVw==='m'){const y=day.getFullYear(),m=day.getMonth(),last=new Date(y,m+1,0).getDate(),tk=key(new Date()),ks=[];
    for(let i=1;i<=last;i++){const kk=key(new Date(y,m,i));if(kk>tk)break;ks.push(kk)}
    const S=jSumT(ks);
    body=`<section class="card" style="grid-column:1/-1"><h2>${fmtM(day)} <small>${ar(ks.length)} يوم</small></h2>${jLegend(S)}
     <div class="jmo">${ks.map(kk=>{const t=jDay(kk),n=JITEMS.reduce((a,x)=>a+t[x],0);return `<button class="jmd${kk===k?' on':''}" data-a="jday" data-k="${kk}" aria-label="${fmtD(parse(kk))}: ${ar(n)} حاجة في جنتك">${jGarden(t,'d'+kk,'mini','')}<span>${ar(parse(kk).getDate())}</span></button>`}).join('')}</div>
     <p class="note">دوس على أي يوم تشوف جنته وتسجّل فيه.</p></section>`}
  else if(jVw==='a'){const ks=jAllKeys(),S=jSumT(ks),over=JITEMS.some(t=>S[t]>JCAP.big[t]);
    body=`<section class="card" style="grid-column:1/-1"><h2>جنتك لحد دلوقتي <small>${ks.length?'من '+fmtD(parse(ks[0])):''}</small></h2>
     <div class="jgw">${jGarden(S,'all','big',jSentence(S,'لحد دلوقتي إن شاء الله:')||'جنتك')}</div>${jLegend(S,1)}
     <p class="jsen">${jSentence(S,'لحد دلوقتي إن شاء الله:')||'لسه ما سجّلتش حاجة.'}</p>${over?'<p class="note">الرسمة بتوري جزء بس، والأرقام اللي تحتها هي العدد الكامل.</p>':''}</section>`}
  else{const T=jDay(k),A=jAuto(k),sen=jSentence(T,isT?'النهارده إن شاء الله:':'في اليوم ده إن شاء الله:');
    const auto=[['rwt','السنن الرواتب ١٢ ركعة','بيت في الجنة',A.rwt>=12,`${ar(A.rwt)} من ١٢ ركعة`,'prayer'],
      ...(MALE()?[['msj','الصلاة في المسجد','نُزُل في الجنة لكل صلاة',A.msj>0,`${ar(A.msj)} من ٥`,'prayer']]:[]),
      ['brd','الفجر والعصر (البَرْدَين)','علامة: «دخل الجنة»',A.brd,'','prayer'],
      ...(secOn('ramadan')&&rmInfo()&&rmDN(rmInfo(),k)?[['rmsawm','صيام رمضان','«غُفر له ما تقدّم من ذنبه»',(get('rd-'+k)||{}).f==='y','','ramadan']]:[]),
      ...(secOn('qiyam')?[['qlm','قيام الليل',A.qlv?'اتكتبت '+QLV[A.qlv][0]:'بعشر آيات تتكتب من غير الغافلين',A.qlp,A.qla?ar(A.qla)+' آية':'','qiyam']]:[]),
      ['azk','التسبيح بعد الصلاة','خطاياك تتحط ولو مثل زبد البحر',A.azk>0,`${ar(A.azk)} من ٥`,'prayer'],
      ...(secOn('quran')?[['qrn','قراءة القرآن','بكل حرف ١٠ حسنات',A.qp>0,A.qp?`حوالي ${ar(A.qp)} صفحة`:'','quran']]:[])];
    body=`<section class="card" style="grid-column:1/-1"><h2>${isT?'جنتك النهارده':'جنتك يوم '+fmtD(day)}</h2>
      <div class="jgw">${jGarden(T,'d'+k,'big',sen||'فاضية')}</div>${jLegend(T)}
      <p class="jsen">${sen||'أرضك لسه فاضية. أول تسبيحة هتزرع أول شجرة إن شاء الله.'}</p></section>
     <section class="card" style="grid-column:1/-1"><h2>الأذكار <small>اكتب العدد أو دوس +١</small></h2><div class="jcs">${JC.map(D=>jTile(D,k)).join('')}</div></section>
     <section class="card"><h2>أعمال اليوم <small>علّم اللي عملته</small></h2><div class="jxs">${JX.map(D=>{const on=!!((get('j-'+k)||{}).x||{})[D.id];return `<div class="jx"><button class="${on?'on':''}" data-a="jx" data-id="${D.id}" aria-pressed="${on}">${jIco(D.it)}<span><b>${D.n}</b><small>${D.rw}</small></span></button>${D.tx?`<p class="jtx">${D.tx}</p>`:''}${jSrc(D.s||D.id)}</div>`}).join('')}</div></section>
     <section class="card"><h2>بتتحسب لوحدها <small>من صلاتك وقرآنك</small></h2><ul class="jau">${auto.map(([id,n,rw,ok,st,v])=>`<li class="${ok?'on':''}"><i aria-hidden="true">${ok?'✓':''}</i><span><b>${n}</b><small>${rw}${st?' · '+st:''}</small>${jSrc(id)}</span><a href="#${v}" aria-label="روح ل${VN[v]}">‹</a></li>`).join('')}</ul></section>`}
  return `<div class="mhead"><h2>ابني جنتك</h2>${seg}</div><div class="grid">${body}
   ${jVw==='d'&&get('j-'+key(day))&&(Object.keys(get('j-'+key(day)).c||{}).length||Object.keys(get('j-'+key(day)).x||{}).length)?`<div style="grid-column:1/-1"><button class="btn ghost jall" data-a="jall">امسح كل أذكار وأعمال اليوم ده</button></div>`:''}
   <section class="card jnote" style="grid-column:1/-1"><p>الرسمة دي للتشجيع بس، والجزاء الحقيقي والقبول عند الله، وبيعتمد على النية والإخلاص. الأعداد مأخوذة من نص الحديث، وحسنات القرآن تقريبية من عدد الصفحات. اللهم اجعلنا من أهل الفردوس الأعلى.</p></section></div>`}
function jEvent(a,b){if(!['jc','jx','jv','jday','jclr','jall','jcset'].includes(a))return false;const k=key(day);
  if(a==='jall'){del('j-'+k,'أذكار وأعمال اليوم');return true}
  if(a==='jv'){jVw=b.dataset.v;render();return true}
  if(a==='jday'){day=parse(b.dataset.k);jVw='d';render();scrollTo(0,0);return true}
  const before=jDay(k),J=get('j-'+k)||{},c={...(J.c||{})},x={...(J.x||{})},id=b.dataset.id||b.dataset.j;
  if(a==='jcset'||a==='jclr'){const v=a==='jclr'?0:parseInt(String(b.value).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9]/g,''))||0;c[id]=Math.min(1e6,v);if(!c[id])delete c[id]}
  else if(a==='jc'){c[id]=Math.max(0,(c[id]||0)+parseInt(b.dataset.n));if(!c[id])delete c[id]}else{if(x[id])delete x[id];else x[id]=true}
  jAnim={seed:'d'+k,before};const fo=a==='jcset'?null:a==='jclr'?'J'+id:b.dataset.a+b.dataset.id+b.dataset.n;
  put('j-'+k,{c,x});
  const after=jDay(k),msg={palace:'🏰 اتبنالك قصر في الجنة إن شاء الله',house:'🏠 اتبنالك بيت في الجنة إن شاء الله',gate:'اتفتحتلك أبواب الجنة إن شاء الله',palm:'🌴 اتغرستلك نخلة في الجنة',tree:'🌳 اتغرستلك شجرة في الجنة',kanz:'💎 كنز من كنوز الجنة',fruit:'في خُرفة الجنة إن شاء الله',sea:'اتحطت خطاياك ولو مثل زبد البحر إن شاء الله',has:'اتكتبتلك حسنات إن شاء الله',dar:'اترفعتلك ١٠ درجات إن شاء الله',star:'⭐ علامة جديدة في جنتك'};
  const g=Object.keys(msg).find(t=>after[t]>before[t]);if(g)toast(msg[g]);
  requestAnimationFrame(()=>{const nb=!fo?null:fo[0]==='J'?document.querySelector('#main .jinp[data-j="'+fo.slice(1)+'"]'):[...document.querySelectorAll('#main [data-a]')].find(e=>e.dataset.a+e.dataset.id+e.dataset.n===fo);if(nb)nb.focus({preventScroll:true});setTimeout(()=>{jAnim=null},900)});
  return true}

document.getElementById('main').addEventListener('change',e=>{const ps=e.target.closest('[data-qlps]');if(ps){qlPS=+ps.value;render();return}const pn=e.target.closest('[data-qlpn]');if(pn){const v=parseInt(String(pn.value).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));qlPN=v>0?Math.min(v,6236):null;render();return}});
document.getElementById('main').addEventListener('change',e=>{const t=e.target.closest('.jinp');if(t)jEvent('jcset',t)});
document.getElementById('main').addEventListener('keydown',e=>{const t=e.target.closest('.jinp');if(t&&e.key==='Enter'){e.preventDefault();t.blur()}});
document.getElementById('main').addEventListener('focusin',e=>{const t=e.target.closest('.jinp');if(t)setTimeout(()=>t.select(),0)});