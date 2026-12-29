/* ---------- حاسبة السعرات ---------- */
const KCA=[['1.2','قاعد أغلب اليوم، من غير رياضة'],['1.375','خفيف: رياضة ١–٣ أيام'],['1.55','متوسط: رياضة ٣–٥ أيام'],['1.725','عالي: رياضة ٦–٧ أيام'],['1.9','عالي جدًا: شغل بدني ورياضة']];
function wKc(o){if(!(o.age>0&&o.h>0&&o.w>0))return null;const bmr=10*o.w+6.25*o.h-5*o.age+(o.s==='f'?-161:5),tdee=bmr*o.act;let t=tdee,cap=false;const lose=o.tp>0.05,gain=o.tp<-0.05;
  if(lose){let d=o.tp*1100;if(d>1000){d=1000;cap=true}if(d>tdee*0.25){d=tdee*0.25;cap=true}t=tdee-d}else if(gain)t=tdee+Math.min(-o.tp*1100,500);
  const fl=o.s==='f'?1200:1500;let low=false;if(lose&&t<fl){t=fl;low=true}const r=x=>Math.round(x/50)*50;
  return{bmr:r(bmr),tdee:r(tdee),t:r(t),cap,low,lose,gain,rate:Math.max(0,(tdee-t)/1100)}}
function wKcOut(o){const R=wKc(o);if(!R)return '<p class="note" style="margin:4px 0">اكتب سنك وطولك، والرقم هيطلعلك هنا.</p>';
  return `<div class="kpis kck"><div><small>جسمك بيحرق وهو مرتاح</small><span class="big">${ar(R.bmr)}</span> سعر</div><div><small>بتحرق في يومك بنشاطك ده</small><span class="big">${ar(R.tdee)}</span> سعر</div><div class="kct"><small>المفروض تاكل في اليوم</small><span class="big">${ar(R.t)}</span> سعر</div></div>
   <p class="wnote">${R.lose?`ده هيخليك تنزل حوالي ${f1(r1(R.rate))} كجم في الأسبوع.`:R.gain?'ده هيخليك تزوّد وزنك بهدوء.':'ده هيخليك تثبّت وزنك.'}${R.cap?' خطتك أسرع من الآمن، فما نزلناش السعرات أكتر من كده. الأسلم تزوّد عدد الأسابيع.':''}${R.low?' وما نزلناش عن أقل كمية أكل آمنة في اليوم.':''}</p>`}
function wKcRead(){const x=document.getElementById('wkc');if(!x)return null;const g=n=>x.querySelector(`[data-kc="${n}"]`).value,num=v=>parseFloat(String(v).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)))||0,b=x.querySelector('[data-kcw]');
  return{s:g('sex'),age:num(g('age')),h:num(g('height')),act:+g('act')||1.375,w:+b.dataset.kcw,tp:+b.dataset.kctp}}
function wKcard(c,cur,tp){const s=c.sex||(cfg().sex==='f'?'f':'m'),act=c.act||'1.375',o={s,age:+c.age||0,h:+c.height||0,w:cur,act:+act,tp};
  return `<details class="wkc" id="wkc" ${wKcOpen?'open':''}><summary>احسبلي السعرات المناسبة ليا</summary>
   <div class="cfg" data-kcw="${cur}" data-kctp="${tp}">
    <label class="fld"><span>النوع</span><select data-kc="sex"><option value="m" ${s!=='f'?'selected':''}>ذكر</option><option value="f" ${s==='f'?'selected':''}>أنثى</option></select></label>
    <label class="fld"><span>سنك</span><input type="number" min="12" max="100" inputmode="numeric" data-kc="age" value="${c.age||''}" placeholder="مثلًا 30"></label>
    <label class="fld"><span>طولك (سم)</span><input type="number" min="100" max="230" inputmode="numeric" data-kc="height" value="${c.height||''}" placeholder="مثلًا 175"></label>
    <label class="fld kca"><span>نشاطك في اليوم</span><select data-kc="act">${KCA.map(([v,n])=>`<option value="${v}" ${act===v?'selected':''}>${n}</option>`).join('')}</select></label></div>
   <p class="note" style="margin:0 0 6px">بنحسب على وزنك دلوقتي (${f1(cur)} كجم) وعلى خطتك (توصل ${f1(c.goal)} كجم في ${ar(c.weeks)} أسبوع).</p>
   <div id="kcout">${wKcOut(o)}</div>
   <div class="chips"><button class="btn" data-a="kcuse">خلّي سعراتي كده</button></div>
   <p class="note">ده تقدير بمعادلة Mifflin–St Jeor، تبدأ بيه وتظبطه على حسب نزولك كل أسبوع. لو عندك حالة صحية، أو حامل أو مرضعة، اسأل دكتور أو أخصائي تغذية.</p></details>`}
document.getElementById('main').addEventListener('input',e=>{if(!e.target.closest('#wkc [data-kc]'))return;const o=wKcRead(),z=document.getElementById('kcout');if(o&&z)z.innerHTML=wKcOut(o)});
document.getElementById('main').addEventListener('change',e=>{const t=e.target.closest('#wkc [data-kc]');if(!t)return;const o=wKcRead();put('w-cfg',{...(get('w-cfg')||{}),sex:o.s,age:o.age||0,height:o.h||0,act:String(o.act)})});
function kcEvent(a,b){if(a!=='kcuse')return false;const o=wKcRead(),R=o&&wKc(o);if(!R){toast('اكتب سنك وطولك الأول');return true}
  put('w-cfg',{...(get('w-cfg')||{}),sex:o.s,age:o.age,height:o.h,act:String(o.act),kcal:R.t});toast(`سعراتك بقت ${ar(R.t)} في اليوم، وخطة الأكل اتظبطت عليها`);return true}
