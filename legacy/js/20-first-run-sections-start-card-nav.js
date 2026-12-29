/* ---------- first run, sections, start card, nav ---------- */
const SECS=[['ramadan','رمضان','بيظهر في شعبان ورمضان وشوال: الصيام والختمة والعشر الأواخر'],['prayer','الصلاة','الصلوات الخمسة والسنن والنوافل ومواعيدها'],['qiyam','قيام الليل','عدد الآيات، وغير غافل وقانت ومقنطر، والثلث الأخير'],['jannah','ابني جنتك','أذكار وأعمال تبني بيها جنتك: شجر ونخل وبيوت وقصور'],['quran','القرآن','حفظ ومراجعة وختمات'],['habits','العادات','الرياضة والأذكار والمية وأي عادة'],['tasks','المهام','مهام اليوم وأهم ٣'],['goals','الأهداف','أهداف الأسبوع والشهر'],['money','الفلوس','المصروف والدخل والميزانية'],['study','المذاكرة','ساعات المذاكرة وخطط المراجعة'],['reading','القراءة','الكتب وعدد الصفحات'],['weight','الوزن والصحة','الوزن والأكل والمشي']];
const SECA={p:'prayer',q:'quran',h:'habits',t:'tasks',r:'reading',s:'study',w:'weight'};
const SECDEF=['ramadan','prayer','qiyam','jannah','quran','habits','tasks'];
function secOn(id){const x=cfg().sec;if(!x)return true;if(x.includes(id))return true;return ['jannah','qiyam','ramadan'].includes(id)&&!(cfg().secSeen||[]).includes(id)}
function isNew(){return !cfg().sec&&![...M.keys()].some(k=>k!=='ui'&&k!=='pomo')}
const wSet=()=>{const c=get('w-cfg');return !!(c&&c.start>0)||Object.keys(wlog()).length>0};
const sEmpty=k=>!plans().length&&!sMinDay(k)&&!pomo();
const gWeekN=()=>goalsIn('week',gPk('week',new Date())).length;
function secChips(sel){return `<div class="onbs">${SECS.map(([id,n,d])=>`<label><input type="checkbox" name="sec" value="${id}" ${sel(id)?'checked':''}><span>${ico(id)}<b>${n}</b><small>${d}</small></span></label>`).join('')}</div>`}
function vOnboard(){const c=PTC();
  return `<div class="grid"><section class="card onb" style="grid-column:1/-1">
   <h2>أهلًا بيك في دفتري اليومي</h2>
   <p class="lead">دفتر بيساعدك تتابع صلاتك وقرآنك وعاداتك ومهامك ومصاريفك في مكان واحد. كل يوم بتعلّم اللي عملته، والدفتر يطلعلك نسبة يومك وإحصائيات أسبوعك وشهرك. مجاني ومن غير حساب، وبياناتك بتفضل على جهازك.</p>
   <form data-f="onb">
    <h3 class="sh3">١. عايز تتابع إيه؟ <small>اختار اللي يهمك، وتقدر تغيّره بعدين من الإحصائيات</small></h3>
    ${secChips(id=>SECDEF.includes(id))}
    <h3 class="sh3">٢. إنت ولا إنتِ؟ <small>عشان نظبط أجزاء الصلاة</small></h3>
    ${sexChips(1)}
    <h3 class="sh3">٣. مدينتك <small>عشان مواعيد الصلاة</small></h3>
    <label class="fld" style="max-width:320px"><span>المدينة</span><select name="city">${PCITY.map(([n])=>`<option ${c.city===n?'selected':''}>${n}</option>`).join('')}</select></label>
    <button class="btn" style="margin-top:18px">يلا نبدأ</button>
   </form></section></div>`}
function startCard(k){if(k!==key(new Date()))return '';const L=[];
  if(secOn('quran')&&!qcfg())L.push(['quran','القرآن','قولّنا بتحفظ ولا خاتم وعايز تراجع، ويطلعلك وردك كل يوم']);
  if(secOn('habits')&&!cfg().habits.length)L.push(['habits','العادات','ضيف أول عادة عايز تلتزم بيها']);
  if(secOn('goals')&&!gWeekN())L.push(['goals','الأهداف','حط هدف أو اتنين للأسبوع ده']);
  if(secOn('study')&&sEmpty(k))L.push(['study','المذاكرة','ابدأ خطة مذاكرة أو شغّل التايمر']);
  if(secOn('reading')&&!books().length)L.push(['reading','القراءة','ضيف الكتاب اللي بتقراه']);
  if(secOn('weight')&&!wSet())L.push(['weight','الوزن والصحة','اكتب وزنك دلوقتي وهدفك']);
  if(!L.length)return '';
  return `<section class="card stc" style="grid-column:1/-1"><h2>ابدأ من هنا <small>${L.length===1?'خطوة واحدة':L.length===2?'خطوتين':ar(L.length)+' خطوات'} وتبقى جاهز</small></h2>
   <div class="stl">${L.map(([v,n,d])=>`<a class="sti" href="#${v}">${ico(v)}<span><b>${n}</b><small>${d}</small></span><i aria-hidden="true">‹</i></a>`).join('')}</div></section>`}
function secCard(){return `<section class="card"><h2>الأقسام <small>اللي بتتابعه</small></h2><form data-f="secs">${secChips(secOn)}<h3 class="sh3" style="margin-top:14px">النوع</h3>${sexChips(0)}<button class="btn ghost" style="margin-top:12px">احفظ</button></form><p class="note">القسم اللي بتشيله بيختفي من القوايم ومن نسبة اليوم، وبياناته بتفضل محفوظة لو رجّعته.</p>${secOn('ramadan')?`<button class="btn ghost" data-a="rmtest" data-v="${(rmCfg().test)||'15'}" style="margin-top:6px">جرّب وضع رمضان</button>`:''}</section>`}
function wSetupView(){
  return `<div class="mhead"><h2>الوزن والصحة</h2></div><div class="grid"><section class="card" style="grid-column:1/-1"><h2>ابدأ خطة الوزن</h2>
   <p class="note" style="margin-top:0">اكتب وزنك النهارده وهدفك، والدفتر يحسبلك معدلك كل أسبوع وإمتى هتوصل.</p>
   <form data-f="wsetup" class="cfg"><label class="fld"><span>وزنك دلوقتي (كجم)</span><input type="number" name="start" min="30" max="300" step="0.1" required inputmode="decimal" placeholder="مثلًا 82"></label>
   <label class="fld"><span>هدفك (كجم)</span><input type="number" name="goal" min="30" max="300" step="0.1" required inputmode="decimal" placeholder="مثلًا 75"></label>
   <label class="fld"><span>في كام أسبوع</span><input type="number" name="weeks" min="1" max="104" value="12" required inputmode="numeric"></label>
   <label class="fld"><span>طولك (سم، اختياري)</span><input type="number" name="height" min="100" max="230" inputmode="numeric" placeholder="مثلًا 175"></label>
   <button class="btn" style="align-self:end">ابدأ</button></form></section></div>`}
function obSubmit(f,v){const F=f.dataset.f;
  if(F==='onb'||F==='secs'){const sec=[...f.querySelectorAll('[name=sec]:checked')].map(x=>x.value);
    if(F==='onb'){const x=PCITY.find(([n])=>n===v.city);if(x)put('ptc',{...PTC(),city:x[0],lat:x[1],lng:x[2],meth:x[3]})}
    const sx=v.sex==='f'||v.sex==='m'?v.sex:cfg().sex;saveCfg({sec,secSeen:SECS.map(([i])=>i),...(sx?{sex:sx}:{})});navSig=null;toast(F==='onb'?'بسم الله، يلا نبدأ':'اتحفظت الأقسام');return true}
  if(F==='wsetup'){const n=x=>parseFloat(String(x||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)));const a=n(v.start),b=n(v.goal);if(!(a>0&&b>0))return true;
    put('w-cfg',{...(get('w-cfg')||{}),start:a,goal:b,weeks:Math.max(1,parseInt(v.weeks)||12),height:n(v.height)||0,startDate:key(new Date())});toast('اتعملت الخطة');return true}
  return false}
let navSig=null;
function navSync(){const sg=(cfg().sec||['*']).join(',')+(secOn('jannah')?'+j':'')+(secOn('qiyam')?'+q':'')+(rmActive()?'+r':'');if(sg===navSig)return;navSig=sg;
  const ALL=['today','ramadan','prayer','qiyam','jannah','quran','habits','tasks','goals','money','study','reading','weight','stats'],mid=ALL.filter(v=>v!=='today'&&v!=='home'&&v!=='stats'&&secOn(v)&&(v!=='ramadan'||rmActive()));
  const nm=mid.length<=4?4:3,dMain=['home',...mid.slice(0,nm),'stats'],dMore=[...mid.slice(nm),'guide'],A=v=>`<a href="#${v}">${ico(v)}<span>${VN[v]}</span></a>`;
  const tabs=document.getElementById('tabs');if(tabs)tabs.innerHTML=dMain.map(A).join('')+(dMore.length?`<div class="tmw"><button type="button" id="tmoreB" aria-expanded="false" aria-controls="tmore">${ico('more')}<span>المزيد</span></button><div id="tmore" hidden>${dMore.map(A).join('')}</div></div>`:'');
  const pref=['ramadan','prayer','qiyam','jannah','habits','quran','tasks','money','goals','study','reading','weight'];
  BMAIN=['home',...pref.filter(v=>mid.includes(v)).slice(0,mid.length<=3?3:2),'stats'];BMORE=[...mid.filter(v=>!BMAIN.includes(v)),'guide'];
  const bt=document.getElementById('btabs'),bb=document.getElementById('bmoreB'),bm=document.getElementById('bmore');
  if(bt&&bb){bt.querySelectorAll(':scope>a').forEach(a=>a.remove());bb.insertAdjacentHTML('beforebegin',BMAIN.map(v=>`<a href="#${v}">${ico(v)}<span>${VN[v]}</span></a>`).join(''));bb.hidden=!BMORE.length}
  if(bm)bm.innerHTML=BMORE.map(v=>`<a href="#${v}">${ico(v)}<span>${VN[v]}</span></a>`).join('')}
document.addEventListener('click',e=>{if(e.target.closest('.hth')){document.getElementById('thBtn').click();render()}});
document.addEventListener('click',e=>{const m=document.getElementById('tmore'),b=e.target.closest('#tmoreB');if(!m)return;
  if(b){m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));return}
  if(!m.hidden&&!e.target.closest('#tmore')){m.hidden=true;document.getElementById('tmoreB').setAttribute('aria-expanded','false')}});
addEventListener('keydown',e=>{const m=document.getElementById('tmore');if(e.key==='Escape'&&m&&!m.hidden){m.hidden=true;document.getElementById('tmoreB').focus()}});
/* date fields: show the chosen day in Arabic over the native input */
function dateAr(){document.querySelectorAll('#main input[type=date]:not([data-dw])').forEach(inp=>{inp.dataset.dw=1;const w=document.createElement('span');w.className='dwrap';
  if(inp.getAttribute('style')){w.setAttribute('style',inp.getAttribute('style'));inp.removeAttribute('style')}
  inp.replaceWith(w);const l=document.createElement('span');l.className='dlab';l.setAttribute('aria-hidden','true');w.append(inp,l);
  const up=()=>{l.textContent=inp.value?parse(inp.value).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'}):'اختار يوم';w.classList.toggle('dnone',!inp.value)};up();inp.addEventListener('input',up);inp.addEventListener('change',up)})}
new MutationObserver(()=>dateAr()).observe(document.getElementById('main'),{childList:true,subtree:true});
navSync();
