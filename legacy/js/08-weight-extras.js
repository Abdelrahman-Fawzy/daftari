/* ---------- weight extras ---------- */
const WAL=[[1,'التزمت بالخطة'],[2,'خرجت شوية'],[3,'يوم مفتوح']],CUP=250;
const wCups=c=>Math.max(1,Math.min(24,Math.round(c.water*1000/CUP)));
function wUpd(k,fn){const x=dd(k);fn(x);put('d-'+k,x)}
function wSync(k,t,on){const c=wc(),n=wNow(c,k);if(!n)return;const kk=n.w+'-'+n.d,d=wdays();if(!!d[t][kk]===on)return;wEnsure();if(on)d[t][kk]=1;else delete d[t][kk];put('w-days',d)}
function wCurKg(){const v=wVals();for(let i=v.length-1;i>=0;i--)if(typeof v[i]==='number')return v[i];return wc().start}
const wBurn=(x,kg)=>x.wmin?Math.round(3.5*3.5*kg/200*x.wmin):x.wstp?Math.round(x.wstp*kg*0.0005):0;
/* meal swaps */
const SWG={
 d:{re:/زبادي|لبن|جبن|قريش/,alt:[['زبادي لايت',60],['لبن خالي الدسم',35],['لبن رايب',60],['جبنة قريش',90],['جبنة بيضاء قليلة الدسم',200]]},
 p:{re:/فراخ|شيش|سمك|تونة|لحم|كفتة|بيض|كبدة|سجق|شاورما|بانيه|طعمية|فول/,alt:[['صدور فراخ مشوية',165],['سمك بلطي مشوي',130],['تونة مصفاة من الزيت',130],['لحمة حمرا قليلة الدهن مشوية',220],['كبدة فراخ',170],['كفتة مشوية',250],['بيض مسلوق',155]]},
 c:{re:/رز|مكرونة|بطاطس|بطاطا|عيش|توست|شوفان|برغل|فريك/,alt:[['رز مطبوخ',130],['مكرونة مسلوقة',155],['بطاطس مسلوقة',87],['بطاطا مشوية',90],['عيش بلدي',250],['برغل مطبوخ',83],['شوفان',380]]},
 f:{re:/موز|تفاح|برتقال|جوافة|فراولة|بطيخ|مانجا|تمر|عنب/,alt:[['موز',89],['تفاح',52],['برتقال',47],['جوافة',68],['فراولة',32],['بطيخ',30],['تمر',280]]}};
const wSwaps=()=>(get('w-swap')||{}).s||{};
const wGrp=n=>{for(const g of ['d','p','c','f'])if(SWG[g].re.test(n))return g;return null};
const wGr=(kc,k100)=>Math.max(5,Math.round(kc/k100*100/5)*5);
let wSwOpen=null;
function wIt(pk,mi,ii,x0,r,k){const id=pk+'|'+mi+'|'+ii,g=wGrp(x0[0]),cur=wSwaps()[id],a=g&&cur?SWG[g].alt.find(a=>a[0]===cur):null,op=wSwOpen===id;
  const nm=a?`${a[0]} (${wGr(x0[1],a[1])} جم)`:x0[0];
  const btn=g?`<button class="wsw ${a?'on':''}" data-a="wsw" data-id="${id}" aria-expanded="${op}" aria-label="بدّل ${esc(x0[0])}" title="بدّل الصنف">⇄</button>`:'';
  const pan=op?`<div class="wswp">${SWG[g].alt.map(b=>`<button class="chip ${cur===b[0]?'sel':''}" data-a="wswc" data-id="${id}" data-n="${b[0]}">${b[0]} <small>${scalelab(wGr(x0[1],b[1])+' جم',r)}</small></button>`).join('')}${a?`<button class="chip" data-a="wswc" data-id="${id}" data-n="">رجّع: ${esc(scalelab(x0[0],r))}</button>`:''}<small class="note">نفس السعرات تقريبًا، والجرامات متظبطة عليها.</small></div>`:'';
  return `<div class="it"><span>${esc(scalelab(nm,r))}${a?`<small class="wswd">بدل ${esc(x0[0].replace(/\s*\(.*\)/,''))}</small>`:''}</span><span class="wsr">${ar(k)}${btn}</span></div>${pan}`}
/* lifts */
const wLifts=()=>(get('w-lift')||{}).l||{};
function wEx(i,j,e){const id=i+'-'+j,L=wLifts()[id]||[],last=L[L.length-1],prev=L[L.length-2],t=key(new Date());
  const bw=/بوزن الجسم|ضغط على الأرض|بلانك|كرانش|مشي|مطاط/.test(e[0]);let tip='',up=false;
  if(last&&prev){if(last[1]===prev[1]){tip=`ثابت على ${f1(last[1])} كجم مرتين، جرّب ${f1(last[1]+2.5)}`;up=true}else{const x=r1(last[1]-prev[1]);tip=`${x>0?'+':''}${f1(x)} كجم عن المرة اللي قبلها`}}
  else if(last&&last[0]!==t)tip=`آخر مرة ${f1(last[1])} كجم`;
  return `<div class="ex"><span>${e[0]}${tip?`<small class="exs ${up?'up':''}">${tip}</small>`:''}</span><span class="exr">${e[1]}${bw?'':`<label class="exw"><input type="number" inputmode="decimal" step="0.5" min="0" max="500" data-a="wlift" data-k="${id}" value="${last&&last[0]===t?last[1]:''}" placeholder="${last?last[1]:'—'}" aria-label="الوزن في ${esc(e[0])} النهارده بالكيلو"><small>كجم</small></label>`}</span></div>`}
/* week aggregation */
function wWeek(c,w,kg){const t=key(new Date()),dy=wdays();let n=0,al=0,aN=0,op=0,cu=0,cN=0,mn=0,kc=0,sl=0,sN=0,walkD=0;
  for(let d=1;d<=7;d++){const k=key(wDate(c,w,d));if(k>t)break;n++;const x=dayDoc(k);
    if(x.wa){aN++;al+=x.wa===1?1:x.wa===2?.5:0;if(x.wa===3)op++}if(x.cups){cN++;cu+=x.cups}mn+=x.wmin||0;kc+=wBurn(x,kg);if(x.sl){sN++;sl+=x.sl}if(dy.walk[w+'-'+d])walkD++}
  return{n,adh:aN?al/aN:null,aN,op,cups:cN?cu/cN:null,mn,kc,sl:sN?sl/sN:null,walkD}}
function wLoss(v,w){if(typeof v[w]!=='number')return null;for(let j=w-1;j>=0;j--)if(typeof v[j]==='number')return r1((v[j]-v[w])/(w-j));return null}
function vWeightExtra(){
  const c=wc(),W=WN(),v=wVals(),kg=wCurKg(),now=wNow(c),cw=now?now.w:(key(new Date())<c.startDate?0:W),nc=wCups(c);
  const wk=[];for(let w=1;w<=Math.max(cw,0);w++)wk.push({w,...wWeek(c,w,kg),loss:wLoss(v,w)});
  const pc=x=>x==null?'—':ar(Math.round(x*100))+'٪';
  const rows=wk.map(o=>`<tr class="${now&&o.w===now.w?'cw':''}"><td>أسبوع ${ar(o.w)}</td><td>${pc(o.adh)}</td><td>${o.cups==null?'—':f1(r1(o.cups))}</td><td>${o.mn?ar(o.mn):'—'}</td><td>${o.sl==null?'—':f1(r1(o.sl))}</td><td class="${o.loss==null?'':o.loss>=0?'down':'up'}">${o.loss==null?'—':(o.loss>0?'−':o.loss<0?'+':'')+f1(Math.abs(o.loss))}</td></tr>`).reverse().join('');
  const cur=wk[wk.length-1]||{n:0};
  // insights
  const ins=[],kn=wk.filter(o=>o.loss!=null);
  const cmp=(f,a,b)=>{const A=kn.filter(f),B=kn.filter(o=>!f(o));if(A.length<2||B.length<1)return;const m=x=>x.reduce((s,o)=>s+o.loss,0)/x.length,x=r1(m(A)),y=r1(m(B));if(x-y>=0.2)ins.push(`${a}: نزلت في المتوسط ${f1(x)} كجم، مقابل ${f1(y)} ${b}.`)};
  cmp(o=>o.walkD>=5,'الأسابيع اللي مشيت فيها ٥ أيام أو أكتر','في الأسابيع التانية');
  cmp(o=>o.adh!=null&&o.adh>=.8,'الأسابيع اللي التزمت فيها بالأكل ٨٠٪ أو أكتر','في الأسابيع التانية');
  cmp(o=>o.sl!=null&&o.sl>=7,'الأسابيع اللي نمت فيها ٧ ساعات أو أكتر','لما نومك كان أقل');
  const rv=[];for(let i=0;i<=W;i++)if(typeof v[i]==='number')rv.push(v[i]);const l3=rv.slice(-3);
  if(rv.length>=4&&Math.max(...l3)-Math.min(...l3)<=0.3&&l3[l3.length-1]>c.goal)ins.push('وزنك ثابت تقريبًا آخر ٣ أوزان. ده طبيعي ساعات، بس لو استمر جرّب تقلل ١٠٠–١٥٠ سعرة أو تزوّد المشي ١٠ دقايق في اليوم.');
  const ll=kn[kn.length-1];if(ll&&ll.loss>1.5)ins.push(`نزلت ${f1(ll.loss)} كجم آخر أسبوع، وده أسرع من الطبيعي. اتأكد إنك واكل بروتين كفاية ومش بتقلل الأكل أكتر من الخطة.`);
  if(cur.n>=3){if(cur.cups!=null&&cur.cups<nc*.6)ins.push(`متوسط المية الأسبوع ده ${f1(r1(cur.cups))} كوباية من ${ar(nc)}. حط إزازة جنبك واشرب كوباية بعد كل صلاة.`);
    if(cur.sl!=null&&cur.sl<6.5)ins.push(`متوسط نومك الأسبوع ده ${f1(r1(cur.sl))} ساعة. قلة النوم بتزوّد الجوع، حاول توصل لـ ٧ ساعات.`);
    if(cur.op>=2)ins.push(`عندك ${ar(cur.op)} أيام مفتوحة الأسبوع ده. يوم واحد في الأسبوع كفاية عشان الوزن ما يقفش.`)}
  // badges
  const lost=r1(c.start-kg),span=c.start-c.goal,BG=[];
  BG.push(['أول وزن أسبوعي',typeof v[1]==='number']);
  for(let x=5;x<=Math.max(5,Math.ceil(span/5)*5);x+=5)BG.push([`نزلت ${ar(x)} كيلو`,lost>=x]);
  BG.push(['٥٪ من وزنك',lost>=c.start*.05],['١٠٪ من وزنك',lost>=c.start*.1],['نص الطريق',span>0&&lost>=span/2],['وصلت لهدفك',span>0&&kg<=c.goal]);
  if(c.height>0){const h=c.height/100;if(c.start/(h*h)>=30)BG.push(['نزلت تحت السمنة في المؤشر',kg/(h*h)<30]);BG.push(['مؤشر طبيعي',kg/(h*h)<25])}
  BG.push(['أسبوع التزام كامل',wk.some(o=>o.aN>=7&&o.adh===1)]);
  return `<section class="card"><h2>الأسبوع ده <small>${cur.n?`${ar(cur.n)} يوم لحد النهارده`:'الخطة لسه ما بدأتش'}</small></h2>
   <div class="kpis"><div><small>الالتزام بالأكل</small><span class="big">${pc(cur.adh)}</span>${cur.aN?`<br><small>${ar(cur.aN)} يوم متسجّل</small>`:''}</div><div><small>المية (متوسط)</small><span class="big">${cur.cups==null?'—':f1(r1(cur.cups))}</span> <small>من ${ar(nc)} كوباية</small></div><div><small>المشي</small><span class="big">${ar(cur.mn||0)}</span> دقيقة<br><small>≈ ${ar(cur.kc||0)} سعرة اتحرقت</small></div><div><small>النوم (متوسط)</small><span class="big">${cur.sl==null?'—':f1(r1(cur.sl))}</span> ساعة</div></div>
   <p class="note">سجّل الأكل والمية والمشي والنوم من صفحة النهارده.</p></section>
  <section class="card"><h2>ملاحظات <small>من أرقامك</small></h2>${ins.length?ins.slice(0,5).map(n=>`<p class="wnote">${n}</p>`).join(''):'<p class="note">لما تسجّل كام أسبوع (وزن وأكل ومشي ونوم)، هتظهرلك هنا ملاحظات عن إيه اللي بيفرق معاك فعلًا.</p>'}
   <h2 style="margin-top:14px">الشارات <small>${ar(BG.filter(b=>b[1]).length)} من ${ar(BG.length)}</small></h2><div class="wbg">${BG.map(([n,on])=>`<span class="${on?'on':''}">${on?'★ ':''}${n}</span>`).join('')}</div></section>
  ${wk.length?`<section class="card" style="grid-column:1/-1"><h2>أسبوع بأسبوع <small>التزام · مية · مشي · نوم · الوزن</small></h2><div style="overflow-x:auto"><table class="wt"><thead><tr><th>الأسبوع</th><th>التزام</th><th>مية (كوباية)</th><th>مشي (دقيقة)</th><th>نوم (ساعة)</th><th>الوزن</th></tr></thead><tbody>${rows}</tbody></table></div></section>`:''}`}
/* today */
function wTodayExtra(k,c){const x=dayDoc(k),nc=wCups(c),cu=x.cups||0,kg=wCurKg(),bn=wBurn(x,kg);
  return `<div class="wtr"><b>الأكل النهارده</b><div class="chips">${WAL.map(([v,n])=>`<button class="chip ${x.wa===v?'sel':''}" data-a="wal" data-v="${v}" data-k="${k}" aria-pressed="${x.wa===v}">${n}</button>`).join('')}</div></div>
   <div class="wtr"><b>المية <small>${ar(cu)} من ${ar(nc)} كوباية · ${f1(cu*CUP/1000)} من ${f1(c.water)} لتر</small></b><div class="cups">${Array.from({length:nc},(_,i)=>`<button class="cup ${i<cu?'on':''}" data-a="wcup" data-v="${i+1}" data-k="${k}" aria-label="${ar(i+1)} كوباية"></button>`).join('')}</div></div>
   <div class="wtr"><b>المشي <small>${bn?`≈ ${ar(bn)} سعرة`:`الهدف ${ar(c.walk)} دقيقة`}</small></b><div class="wwk"><label class="exw"><input type="number" inputmode="numeric" min="0" max="600" data-a="wmin" data-k="${k}" value="${x.wmin||''}" placeholder="0" aria-label="دقايق المشي"><small>دقيقة</small></label><label class="exw"><input type="number" inputmode="numeric" min="0" max="100000" step="100" data-a="wstp" data-k="${k}" value="${x.wstp||''}" placeholder="0" aria-label="عدد الخطوات" style="width:92px"><small>خطوة (اختياري)</small></label></div></div>
   <div class="wtr"><b>النوم</b><div class="qdc" style="max-width:260px"><span>نمت كام ساعة؟</span><button class="btn ghost" data-a="wslp" data-v="-0.5" data-k="${k}" aria-label="قلّل نص ساعة">−</button><b>${x.sl?f1(x.sl):'—'}</b><button class="btn ghost" data-a="wslp" data-v="0.5" data-k="${k}" aria-label="زوّد نص ساعة">+</button></div></div>`}
function wEvent(a,b){const k=b.dataset.k;
  if(a==='wal'){const v=+b.dataset.v;wUpd(k,x=>{if(x.wa===v)delete x.wa;else x.wa=v});return true}
  if(a==='wcup'){const v=+b.dataset.v,c=wc(),cu=dayDoc(k).cups||0,n=cu===v?v-1:v;wUpd(k,x=>{if(n)x.cups=n;else delete x.cups});wSync(k,'water',n>=wCups(c));return true}
  if(a==='wslp'){const d=+b.dataset.v,cur=dayDoc(k).sl;const n=cur?Math.max(0,Math.min(16,cur+d)):7;wUpd(k,x=>{if(n)x.sl=n;else delete x.sl});return true}
  if(a==='wsw'){wSwOpen=wSwOpen===b.dataset.id?null:b.dataset.id;render();return true}
  if(a==='wswc'){const s={...wSwaps()},n=b.dataset.n;if(n)s[b.dataset.id]=n;else delete s[b.dataset.id];wSwOpen=null;put('w-swap',{s});return true}
  return false}
function wChange(r){const A=r.dataset.a,k=r.dataset.k;
  if(A==='wmin'||A==='wstp'){const n=Math.max(0,parseInt(r.value)||0);wUpd(k,x=>{if(n)x[A]=n;else delete x[A]});if(A==='wmin')wSync(k,'walk',n>=wc().walk);return true}
  if(A==='wlift'){const v=parseFloat(r.value),t=key(new Date()),l={...wLifts()},L=[...(l[k]||[])];if(L.length&&L[L.length-1][0]===t)L.pop();if(v>0)L.push([t,r1(v)]);l[k]=L.slice(-30);put('w-lift',{l});return true}
  return false}

function vWeight(){
  if(!wSet())return wSetupView();
  const c=wc(),W=WN(),v=wVals(),dy=wdays(),now=wNow(c);
  let li=0;for(let i=W;i>=0;i--)if(typeof v[i]==='number'){li=i;break}
  const cur=v[li],span=c.start-c.goal,lost=r1(c.start-cur),left=Math.max(0,r1(cur-c.goal));
  const prog=span>0?Math.max(0,Math.min(100,lost/span*100)):0,pace=li?(c.start-cur)/li:0,tp=span/W,off=r1(cur-tgt(c,li));
  const notes=[];
  if(li){notes.push(`معدلك: ${f1(r1(pace))} كجم في الأسبوع، والمستهدف ${f1(r1(tp))} كجم.`);
    notes.push(off<=0?`إنت ماشي على المسار أو أسرع منه${off<0?` بـ ${f1(-off)} كجم`:''}.`:`إنت متأخر ${f1(off)} كجم عن المسار المستهدف للأسبوع ده.`);
    if(left<=0)notes.push('وصلت لهدفك، مبروك!');
    else if(pace>0){const dt=add(parse(c.startDate),Math.round((li+left/pace)*7));notes.push(`بالمعدل ده هتوصل لـ ${f1(c.goal)} كجم حوالي ${dt.toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})}.`)}}
  else notes.push('سجّل وزنك آخر كل أسبوع في جدول الأوزان، وهنا هيظهرلك معدلك وإمتى هتوصل لهدفك.');
  if(tp>1)notes.push(`الخطة دي محتاجة تنزل ${f1(r1(tp))} كجم في الأسبوع، وده أسرع من المعتاد. الأسلم إن الوزن ينزل نص كيلو لكيلو في الأسبوع، فممكن تزوّد عدد الأسابيع.`);
  let bmi='';
  if(c.height>0){const h=c.height/100,b=cur/(h*h),g=c.goal/(h*h);bmi=`<div><small>مؤشر كتلة الجسم</small><span class="big">${f1(r1(b))}</span> ${bmiCat(b)}<br><small>عند هدفك: ${f1(r1(g))} (${bmiCat(g)})</small></div>`}
  // weekly table
  let rows='';const wvS=Math.min(W,Math.max(0,wWW??(now?Math.max(0,now.w-1):0)));
  for(let w=0;w<=W;w++){if(w!==wvS)continue;let prev=null;for(let j=w-1;j>=0;j--)if(typeof v[j]==='number'){prev=v[j];break}
    let diff='',cls='';if(typeof v[w]==='number'&&prev!==null&&w>0){const x=r1(v[w]-prev);diff=(x>0?'+':'')+f1(x);cls=x<=0?'down':'up'}
    rows+=`<tr class="${now&&w===now.w-1?'cw':''}"><td>${w===0?'البداية':'أسبوع '+ar(w)}<small>${fD(add(parse(c.startDate),w*7))}</small></td><td><input type="number" inputmode="decimal" step="0.1" min="20" max="400" data-a="wv" data-w="${w}" value="${typeof v[w]==='number'?v[w]:''}" ${w===0?'disabled':''} aria-label="وزن ${w===0?'البداية':'أسبوع '+w}"></td><td class="${cls}">${diff}</td><td class="tg">${f1(r1(tgt(c,w)))}</td></tr>`}
  // daily walk/water
  let tw=0,tq=0,dh='';const wSel=Math.min(W,Math.max(1,wDW||(now?now.w:1)));
  for(let w=1;w<=W;w++){let cw=0,cq=0,cells='';
    for(let d=1;d<=7;d++){const k=w+'-'+d,a=dy.walk[k]?1:0,b=dy.water[k]?1:0,dt=wDate(c,w,d),isT=now&&now.w===w&&now.d===d;cw+=a;cq+=b;
      cells+=`<div class="wday ${isT?'tdy':''}"><small>${wd(dt)} ${ar(dt.getDate())}</small><button class="wck ${a?'on':''}" data-a="wd" data-t="walk" data-k="${k}" aria-pressed="${!!a}" aria-label="مشي ${wd(dt)} ${ar(dt.getDate())}">${a?'✓':'مشي'}</button><button class="wck wq ${b?'on':''}" data-a="wd" data-t="water" data-k="${k}" aria-pressed="${!!b}" aria-label="مية ${wd(dt)} ${ar(dt.getDate())}">${b?'✓':'مية'}</button></div>`}
    tw+=cw;tq+=cq;
    if(w===wSel)dh+=`<div class="wkn"><button class="btn ghost" data-a="wdw" data-v="-1" ${w<=1?'disabled':''} aria-label="الأسبوع اللي قبله">›</button><b>أسبوع ${ar(w)} من ${ar(W)}${now&&now.w===w?' · الأسبوع ده':''}</b><button class="btn ghost" data-a="wdw" data-v="1" ${w>=W?'disabled':''} aria-label="الأسبوع اللي بعده">‹</button></div><div class="wk ${now&&now.w===w?'cwk':''}"><div class="wkh"><b>أسبوع ${ar(w)}</b><span>مشي ${ar(cw)}/٧ · مية ${ar(cq)}/٧</span></div><div class="wdays">${cells}</div></div>`}
  // gym
  let gh='';
  if(c.gym){const g=gw||(now?now.w:1);let gt=0;for(const k in dy.gym)if(+k.split('-')[0]<=W)gt++;
    const wkc=GYM.filter((x,i)=>dy.gym[g+'-'+i]).length;
    gh=`<section class="card" style="grid-column:1/-1"><h2>برنامج الحديد <small>٤ أيام في الأسبوع · الأسبوع ده ${ar(wkc)}/٤ · المجموع ${ar(gt)} من ${ar(W*4)}</small></h2>
    <div class="chips tabs">${Array.from({length:W},(_,i)=>`<button class="chip ${g===i+1?'sel':''}" data-a="gw" data-w="${i+1}">أسبوع ${ar(i+1)}</button>`).join('')}</div>
    <div class="gyms">${GYM.map((x,i)=>{const on=dy.gym[g+'-'+i];return `<div class="gday"><div class="gh"><b>${x.d}</b><button class="chk ${on?'on':''}" data-a="wg" data-k="${g}-${i}" aria-pressed="${!!on}" aria-label="خلصت ${x.d}">✓</button></div>${x.x.map((e,j)=>wEx(i,j,e)).join('')}</div>`}).join('')}</div>
    <p class="note">الأيام المقترحة: السبت ١، الأحد ٢، الثلاثاء ٣، الخميس ٤، وسيب يوم راحة كامل بين كل يومين. سخّن ٥ دقايق قبل، ولو التكرار بقى سهل زوّد الوزن شوية كل أسبوعين. في أيام الحديد خلي المشي ١٥–٢٠ دقيقة بس.</p></section>`}
  // meal plan
  let r=c.kcal/1800;const tAuto=thuIdx(new Date()),tSel=ti==null?tAuto:ti,curW=Math.max(0,Math.floor((new Date()-new Date(2026,10,21))/6048e5))%2,tdi=(new Date().getDay()+1)%7,fk=key(add(new Date(),pi-tdi)),dflt=!!PLANS[pw][pi].f,P0=wPlanDay(pw,pi,tSel,wFastOn(fk,dflt)),day=P0.day;let mt=0,pt=0;r=c.kcal/wDayK(day);
  const pk=P0.pk;const meals=day.m.map((m,mi)=>{let s=0,pp=0;const its=m.i.map((x,ii)=>{const k=Math.round(x[1]*r);s+=k;pp+=(x[2]||0)*r;return wIt(pk,mi,ii,x,r,k)}).join('');mt+=s;pt+=pp;
    return `<div class="meal"><div class="mh"><b>${m.t}</b><span>${ar(s)} سعرة · ${ar(Math.round(pp))} جم بروتين</span></div>${its}<div class="dr">مشروب (من غير سكر): ${m.dr}</div></div>`}).join('');
  const reset=wAsk?`<div class="reset card"><h2>تمسح الأوزان والأيام المسجلة؟</h2><p>بياناتك (الوزن والهدف والإعدادات) هتفضل زي ما هي. هتقدر تتراجع خلال ٥ ثواني.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn danger" data-a="wresetYes">أيوه، امسح</button><button class="btn ghost" data-a="wresetNo">لأ، رجوع</button></div></div>`:`<div style="margin-top:18px"><button class="btn ghost" data-a="wreset">امسح الأوزان والأيام المسجلة</button></div>`;
  const fld=(f,l,st,val)=>`<label class="fld"><span>${l}</span><input type="number" inputmode="decimal" step="${st}" min="0" data-a="wc" data-f="${f}" value="${val}"></label>`;
  return `<div class="mhead"><h2>متابعة الوزن: ${f1(c.start)} ← ${f1(c.goal)} كجم</h2></div>
  <div class="grid wtop">  <section class="card" style="grid-column:1/-1"><h2>بياناتك <small>تقدر تغيّرها في أي وقت</small></h2><div class="cfg">
   ${fld('start','الوزن الحالي (كجم)','0.1',c.start)}${fld('goal','الوزن المستهدف (كجم)','0.1',c.goal)}${fld('water','مية في اليوم (لتر)','0.5',c.water)}${fld('walk','مشي في اليوم (دقيقة)','5',c.walk)}${fld('kcal','سعرات في اليوم','50',c.kcal)}${fld('weeks','مدة الخطة (أسابيع)','1',c.weeks)}${fld('height','طولك (سم، اختياري)','1',c.height||'')}
   <label class="fld"><span>بداية الخطة</span><input type="date" data-a="wc" data-f="startDate" value="${c.startDate}"></label></div>
   <label class="cbx"><input type="checkbox" data-a="wc" data-f="gym" ${c.gym?'checked':''}><span>بدأت تمرين حديد (٤ أيام في الأسبوع)</span></label>${wKcard(c,cur,tp)}</section></div>
  <div class="hgrid">
  <section class="card"><div class="kpis"><div><small>وزنك الحالي</small><span class="big">${f1(cur)}</span> كجم</div><div><small>اللي نزل</small><span class="big">${f1(lost)}</span> كجم</div><div><small>المتبقي للهدف</small><span class="big">${f1(left)}</span> كجم</div>${bmi}</div>
   <div class="bar" style="height:14px;margin-top:14px"><span style="width:${prog}%"></span></div><p class="note" style="margin-top:6px">${ar(prog)}٪ من الطريق لهدفك</p>
   ${notes.map(n=>`<p class="wnote">${n}</p>`).join('')}</section>
  <section class="card"><h2>المنحنى <small>بالأسابيع</small></h2><div class="fig"><svg id="wsvg" role="img" aria-label="منحنى وزنك مقارنة بالمسار المستهدف"></svg></div>
   <div class="leg"><span><i style="background:var(--teal2)"></i>وزنك الفعلي</span><span><i style="background:var(--acc)"></i>المسار المستهدف</span><span><i style="background:var(--mut)"></i>توقّعك بمعدلك الحالي</span></div></section>
  </div>
  <div class="grid" style="margin-top:18px">
  ${vWeightExtra()}
  <section class="card"><h2>الأوزان كل أسبوع <small>اوزن نفسك آخر كل أسبوع</small></h2><div class="wkn"><button class="btn ghost" data-a="wvw" data-v="-1" ${wvS<=0?'disabled':''} aria-label="الأسبوع اللي قبله">›</button><b>${wvS===0?'البداية':'أسبوع '+ar(wvS)+' من '+ar(W)}</b><button class="btn ghost" data-a="wvw" data-v="1" ${wvS>=W?'disabled':''} aria-label="الأسبوع اللي بعده">‹</button></div><table class="wt"><thead><tr><th>الأسبوع</th><th>وزنك (كجم)</th><th>الفرق</th><th>المستهدف</th></tr></thead><tbody>${rows}</tbody></table></section>

  <section class="card" style="grid-column:1/-1"><h2>المتابعة اليومية <small>المجموع: مشي ${ar(tw)} يوم (${ar(tw*c.walk)} دقيقة) · مية ${ar(tq)} يوم من ${ar(W*7)}</small></h2>
   <p class="note" style="margin:-4px 0 10px">دوس «مشي» لو مشيت ${ar(c.walk)} دقيقة في اليوم ده، و«مية» لو شربت ${f1(c.water)} لتر.</p>${dh}</section>
  ${gh}
  <section class="card" style="grid-column:1/-1"><h2>خطة الأكل <small>${ar(c.kcal)} سعرة في اليوم</small></h2>
   <div class="chips tabs">${PLANS.map((x,i)=>`<button class="chip ${i===pw?'sel':''}" data-a="pw" data-i="${i}">أسبوع ${ar(i+1)}</button>`).join('')}</div>
   <div class="chips tabs">${PLANS[pw].map((d,i)=>`<button class="chip ${i===pi?'sel':''}" data-a="pi" data-i="${i}">${d.d}${d.f?' (صيام)':''}</button>`).join('')}</div>
   ${wFastSeg(fk,day.f,fk===key(new Date())?'هتصوم النهارده؟':'هتصوم يوم '+day.d+' ده؟')}${day.f?'<p class="fast">يوم صيام: نفس سعرات اليوم متقسمة على وجبتين، الفطار والسحور</p>':''}
   <div class="meals">${meals}</div><div class="tot"><span>إجمالي اليوم</span><span>${ar(mt)} سعرة · ${ar(Math.round(pt))} جم بروتين</span></div>
   <p class="note">السعرات تقديرية للأكل بعد الطبخ بأقل زيت ممكن (إير فراير أو شوي). الأوزان بالجرام بعد الطبخ. الخطة أسبوعين بيتبدلوا، كل يوم فيهم أكل مختلف وبروتين عالي (حوالي ثلث السعرات)، والجرامات بتتظبط لوحدها على عدد السعرات اللي كتبته.</p></section>
  </div>${reset}`;
}
function drawW(){
  const s=document.getElementById('wsvg');if(!s)return;const Wd=s.clientWidth,H=s.clientHeight;if(!Wd||!H)return;
  const c=wc(),W=WN(),v=wVals(),vals=[c.start,c.goal,...v.filter(x=>typeof x==='number')];
  const hi=Math.ceil(Math.max(...vals)+2),lo=Math.floor(Math.min(...vals)-2),l=40,r=16,t=14,b=28;
  const X=w=>l+(Wd-l-r)*w/W,Y=x=>t+(H-t-b)*(hi-x)/(hi-lo);
  let o='';const st=Math.max(1,Math.round((hi-lo)/5));
  for(let g=lo;g<=hi;g+=st)o+=`<line x1="${l}" x2="${Wd-r}" y1="${Y(g)}" y2="${Y(g)}" stroke="var(--line)"/><text x="${l-6}" y="${Y(g)+4}" font-size="12" text-anchor="end" fill="var(--mut)">${ar(g)}</text>`;
  const ws=Math.max(1,Math.ceil(W/(Wd<520?4:8)));
  for(let w=0;w<=W;w+=ws)o+=`<text x="${X(w)}" y="${H-8}" font-size="12" text-anchor="middle" fill="var(--mut)">${ar(w)}</text>`;
  o+=`<line x1="${X(0)}" y1="${Y(c.start)}" x2="${X(W)}" y2="${Y(c.goal)}" stroke="var(--acc)" stroke-width="2" stroke-dasharray="6 5"/>`;
  const pts=[];for(let i=0;i<=W;i++)if(typeof v[i]==='number')pts.push([X(i),Y(v[i]),v[i],i]);
  if(pts.length>1){const L=pts[pts.length-1],pc=(c.start-L[2])/L[3];if(pc>0&&L[2]>c.goal&&L[3]<W){const e=Math.min(W,L[3]+(L[2]-c.goal)/pc);o+=`<line x1="${L[0]}" y1="${L[1]}" x2="${X(e)}" y2="${Y(L[2]-pc*(e-L[3]))}" stroke="var(--mut)" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>`}}
  if(pts.length>1)o+=`<polyline fill="none" stroke="var(--teal2)" stroke-width="3" stroke-linejoin="round" points="${pts.map(p=>p[0]+','+p[1]).join(' ')}"/>`;
  pts.forEach(p=>o+=`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="var(--teal2)" stroke="var(--card)" stroke-width="2"><title>${p[3]?'أسبوع '+ar(p[3]):'البداية'}: ${f1(p[2])} كجم (المستهدف ${f1(r1(tgt(c,p[3])))})</title></circle>`);
  const lp=pts[pts.length-1];if(lp)o+=`<text x="${Math.min(lp[0],Wd-r-4)}" y="${lp[1]-10}" font-size="13" font-weight="600" text-anchor="${lp[0]>Wd/2?'end':'start'}" fill="var(--ink)">${f1(lp[2])}</text>`;
  s.innerHTML=o;
}
function vWeightToday(k){
  const c=wc(),now=wNow(c,k);
  if(!now)return `<section class="card"><h2>الوزن والصحة</h2><div class="empty">اليوم ده برّه مدة خطة الوزن. ظبط تاريخ البداية من <a href="#weight">تبويب الوزن</a>.</div></section>`;
  const dy=wdays(),kk=now.w+'-'+now.d,a=dy.walk[kk],b=dy.water[kk],di=(parse(k).getDay()+1)%7,day=wPlanDay(pw,di,0,wFastOn(k,PLANS[pw][di].f)).day,r=c.kcal/wDayK(day);
  const kc=day.m.reduce((s,m)=>s+m.i.reduce((t,x)=>t+Math.round(x[1]*r),0),0);
  return `<section class="card"><h2>الوزن والصحة <small>أسبوع ${ar(now.w)} من ${ar(WN())}</small></h2>
   ${wTodayExtra(k,c)}
   <p class="note">أكل اليوم ده في الخطة: ${ar(kc)} سعرة${day.f?' على وجبتين، الفطار والسحور':''}. <a href="#weight">شوف الخطة والأوزان</a></p>${wFastSeg(k,day.f,k===key(new Date())?'هتصوم النهارده؟':'صمت اليوم ده؟')}</section>`;
}
