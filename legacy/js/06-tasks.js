/* ---------- tasks ---------- */
const TCATS=['شغل','بيت','دين','شخصي','مشاوير','أخرى'];
const TPR=['عادي','مهم','مهم وعاجل'];
const REPN={d:'كل يوم',wd:'أيام الشغل',w:'كل أسبوع',m:'كل شهر'};
let tCat='',tOpen=null;
const fT=s=>{const[h,m]=s.split(':').map(Number);return new Date(2000,0,1,h,m).toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'})};
const tSort=(a,b)=>(a.done-b.done)||((b.pr||0)-(a.pr||0))||((a.time||'99').localeCompare(b.time||'99'))||((a.t||0)-(b.t||0));
const tSortDay=(a,b)=>(a.done-b.done)||((a.time||'99').localeCompare(b.time||'99'))||((b.pr||0)-(a.pr||0))||((a.t||0)-(b.t||0));
function tStep(r,d){if(r==='d')return add(d,1);if(r==='w')return add(d,7);if(r==='wd'){let n=add(d,1);while(n.getDay()>4)n=add(n,1);return n}
  const x=new Date(d.getFullYear(),d.getMonth()+1,1);x.setDate(Math.min(d.getDate(),new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));return x}
function tNext(t){const tk=key(new Date());let n=tStep(t.rep,parse(t.date||tk));while(key(n)<=tk)n=tStep(t.rep,n);return n}
function gBump(gid,d){const g=gid&&get(gid);if(!g||!g.n)return;M.set(g.k,{...g,cur:Math.max(0,Math.min(g.n,(g.cur||0)+d))});flush(g.k)}
function tToggle(id){const t=get(id);if(!t)return;
  if(!t.done){const o={...t,done:true,doneAt:key(new Date())};let msg='عاش!';
    if(t.rep){const nid='t-'+uid(),nd=tNext(t);M.set(nid,{...t,k:nid,date:key(nd),done:false,doneAt:'',subs:(t.subs||[]).map(s=>({...s,d:false})),top:'',post:0,nx:'',t:Date.now()});flush(nid);o.nx=nid;msg='عاش! والمرة الجاية '+fmtD(nd)}
    gBump(t.goal,1);put(id,o);toast(msg)}
  else{const o={...t,done:false,doneAt:''};if(t.nx){const n=get(t.nx);if(n&&!n.done){M.delete(t.nx);flush(t.nx)}o.nx=''}gBump(t.goal,-1);put(id,o)}}
const tGoals=cur=>{const now=new Date();return[...goalsIn('week',gPk('week',now)),...goalsIn('month',gPk('month',now)),...goalsIn('year',gPk('year',now))].filter(g=>g.n&&(gProg(g)<100||g.k===cur))};
function tFields(t={}){const gs=tGoals(t.goal);
  return `<input type="text" name="title" value="${esc(t.title||'')}" placeholder="المهمة" required maxlength="100" aria-label="المهمة">
   <div class="cfg"><label class="fld"><span>اليوم</span><input type="date" name="date" value="${t.date||''}"></label><label class="fld"><span>الساعة (اختياري)</span><input type="time" name="time" value="${t.time||''}"></label></div>
   <div class="cfg"><select name="pr" aria-label="الأولوية">${TPR.map((n,i)=>`<option value="${i}" ${(t.pr||0)===i?'selected':''}>${n}</option>`).join('')}</select><select name="cat" aria-label="التصنيف"><option value="">من غير تصنيف</option>${TCATS.map(c=>`<option ${t.cat===c?'selected':''}>${c}</option>`).join('')}</select></div>
   <div class="cfg"><select name="rep" aria-label="التكرار"><option value="">مرة واحدة</option>${Object.entries(REPN).map(([k,n])=>`<option value="${k}" ${t.rep===k?'selected':''}>${n}</option>`).join('')}</select><select name="goal" aria-label="تزوّد هدف"><option value="">مش مربوطة بهدف</option>${gs.map(g=>`<option value="${esc(g.k)}" ${t.goal===g.k?'selected':''}>${esc(g.title)}</option>`).join('')}</select></div>`}
function tRow(t,o={}){
  const K=esc(t.k),tk=key(new Date()),subs=t.subs||[],sd=subs.filter(s=>s.d).length,late=t.date&&t.date<tk&&!t.done,open=tOpen===t.k,g=t.goal&&get(t.goal);
  const meta=[late?'<span class="late">فات ميعادها</span>':'',o.date&&t.date?fmtD(parse(t.date)):'',t.time?fT(t.time):'',t.pr?`<span class="tp p${t.pr}">${TPR[t.pr]}</span>`:'',t.cat?esc(t.cat):'',t.rep?'↻ '+REPN[t.rep]:'',subs.length?`${ar(sd)}/${ar(subs.length)} خطوات`:'',g?'🎯 '+esc(g.title):'',t.post?`اتأجلت ${ar(t.post)}`:''].filter(Boolean).join(' · ');
  return `<div class="trow ${t.done?'done':''} ${t.top===tk&&!t.done?'tstar':''}"><div class="row"><button class="chk ${t.done?'on':''}" data-a="t" data-k="${K}" aria-label="خلصت" aria-pressed="${!!t.done}">✓</button>
   <button class="t tt" data-a="topen" data-k="${K}" aria-expanded="${open}">${esc(t.title)}${meta?`<small>${meta}</small>`:''}${subs.length?`<span class="bar"><span style="width:${pc(sd,subs.length)}%"></span></span>`:''}</button>
   ${t.done?'':`<button class="tico ${t.top===tk?'on':''}" data-a="ttop" data-k="${K}" aria-pressed="${t.top===tk}" aria-label="من أهم ٣ النهارده" title="من أهم ٣ النهارده">★</button><button class="tico" data-a="tpost" data-k="${K}" aria-label="أجّلها لبكره" title="أجّلها لبكره">↷</button>`}</div>
   ${open?`<div class="tdet">
    ${subs.map((s,i)=>`<div class="row sub ${s.d?'done':''}"><button class="chk" data-a="tsub" data-k="${K}" data-i="${i}" aria-pressed="${!!s.d}" aria-label="خلصت الخطوة">${s.d?'✓':''}</button><span class="t">${esc(s.x)}</span><button class="x" data-a="tsdel" data-k="${K}" data-i="${i}" aria-label="امسح الخطوة">×</button></div>`).join('')}
    <form class="add" data-f="tsub" data-id="${K}"><input type="text" name="x" placeholder="خطوة جوه المهمة" required maxlength="80" aria-label="خطوة جديدة" style="flex:1 1 160px"><button class="btn ghost">ضيف خطوة</button></form>
    <form class="bform" data-f="tedit" data-id="${K}" style="margin-top:10px">${tFields(t)}<div class="add"><button class="btn">احفظ التعديل</button><button type="button" class="btn danger" data-a="del" data-k="${K}">امسح المهمة</button></div></form></div>`:''}</div>`;
}
function tGroups(ts){const now=new Date(),k0=key(now),k1=key(add(now,1)),k7=key(add(now,7));
  const G=[['late','فات ميعادها',t=>t.date&&t.date<k0],['today','النهارده',t=>t.date===k0],['tom','بكره',t=>t.date===k1],['week','الأسبوع ده',t=>t.date>k1&&t.date<=k7],['later','بعدين',t=>t.date>k7],['none','من غير ميعاد',t=>!t.date]];
  return G.map(([id,n,f])=>({id,n,ts:ts.filter(f).sort(tSort)})).filter(g=>g.ts.length)}
function vTasks(){
  const now=new Date(),k0=key(now),all=list('t-'),open=all.filter(t=>!t.done),[wf,wt]=rng('week',now),wfk=key(wf),wtk=key(wt);
  const late=open.filter(t=>t.date&&t.date<k0).length,doneW=all.filter(t=>t.done&&(t.doneAt||t.date||'')>=wfk&&(t.doneAt||t.date||'')<=wtk).length,posts=open.reduce((s,t)=>s+(t.post||0),0);
  const fo=open.filter(t=>!tCat||t.cat===tCat),grp=tGroups(fo);
  const bc={};open.forEach(t=>{if(t.cat)bc[t.cat]=(bc[t.cat]||0)+1});const topC=Object.entries(bc).sort((a,b)=>b[1]-a[1])[0];
  const done=all.filter(t=>t.done).sort((a,b)=>(b.doneAt||b.date||'').localeCompare(a.doneAt||a.date||'')||(b.t||0)-(a.t||0)),byD={};
  done.slice(0,60).forEach(t=>{const d=t.doneAt||t.date||'';(byD[d]=byD[d]||[]).push(t)});
  const old=done.filter(t=>(t.doneAt||t.date||'0')<key(add(now,-30))).length;
  return `<section class="card"><div class="kpis">
   <div><small>لسه</small><span class="big">${ar(open.length)}</span>${topC?`<br><small>أكتر تصنيف: ${esc(topC[0])} (${ar(topC[1])})</small>`:''}</div>
   <div><small>فات ميعادها</small><span class="big" style="${late?'color:var(--red)':''}">${ar(late)}</span></div>
   <div><small>خلصت الأسبوع ده</small><span class="big">${ar(doneW)}</span></div>
   <div><small>مرات التأجيل</small><span class="big">${ar(posts)}</span><br><small>في المهام اللي لسه</small></div></div></section>
  <div class="grid" style="margin-top:18px">
  <section class="card" style="grid-column:1/-1"><h2>المهام <small>${ar(fo.length)}</small></h2>
   <div class="chips" style="margin-bottom:6px"><button class="chip ${!tCat?'on':''}" data-a="tcat" data-c="">الكل</button>${TCATS.filter(c=>bc[c]).map(c=>`<button class="chip ${tCat===c?'on':''}" data-a="tcat" data-c="${c}">${c} (${ar(bc[c])})</button>`).join('')}</div>
   ${grp.map(g=>`<h3 class="msh ${g.id==='late'?'late':''}">${g.n} <small>${ar(g.ts.length)}</small></h3>${g.ts.map(t=>tRow(t,{date:g.id!=='today'&&g.id!=='tom'})).join('')}`).join('')||'<div class="empty">مفيش حاجة فاضلة.</div>'}
   <p class="note">دوس على المهمة تفتح تفاصيلها: الخطوات والتعديل. ★ تخليها من أهم ٣ النهارده، و↷ تأجّلها لبكره.</p></section>
  <section class="card"><h2>مهمة جديدة</h2><form class="bform" data-f="task2">${tFields({date:k0})}<button class="btn">ضيف</button></form>
   <p class="note">المهمة المتكررة لما تخلّصها بتتعمل التانية لوحدها في ميعادها الجاي. ولو ربطتها بهدف ليه عدد، بتزوّد عدّاده لما تخلّصها.</p></section>
  ${done.length?`<section class="card"><h2>خلصت <small>${ar(done.length)}</small><button type="button" class="btn ghost tclr" data-a="tdone">مسح المكتمل</button></h2>
   ${Object.entries(byD).map(([d,ts])=>`<h3 class="msh">${d?fmtD(parse(d)):'قديم'} <small>${ar(ts.length)}</small></h3>${ts.map(t=>`<div class="row done"><button class="chk on" data-a="t" data-k="${esc(t.k)}" aria-label="رجّعها" aria-pressed="true">✓</button><span class="t">${esc(t.title)}${t.cat?`<small>${esc(t.cat)}</small>`:''}</span><button class="x" data-a="del" data-k="${esc(t.k)}" aria-label="امسح">×</button></div>`).join('')}`).join('')||''}</section>`:''}
  </div>`;
}
function vTasksToday(k){
  const tk=key(new Date()),isT=k===tk,ts=list('t-').filter(t=>t.date===k||(!t.date&&!t.done)||(isT&&!t.done&&t.date&&t.date<k)).sort(tSortDay),top=ts.filter(t=>t.top===k&&!t.done),rest=ts.filter(t=>!(t.top===k&&!t.done));
  return `<section class="card"><h2>المهام <small>${ar(ts.filter(t=>!t.done).length)} فاضلين</small></h2>
   ${isT?(top.length?`<h3 class="msh">أهم ٣ النهارده <small>${ar(top.length)}/٣</small></h3>${top.map(t=>tRow(t)).join('')}<h3 class="msh">الباقي</h3>`:ts.some(t=>!t.done)?'<p class="note" style="margin:-6px 0 4px">دوس ★ على أهم ٣ مهام تركّز فيهم النهارده.</p>':''):''}
   ${rest.map(t=>tRow(t)).join('')||(top.length?'':'<div class="empty">مفيش مهام لليوم ده.</div>')}
   <form class="add" data-f="task" style="margin-top:8px"><input type="text" name="title" placeholder="مهمة جديدة لليوم ده" required style="flex:2 1 160px" aria-label="مهمة جديدة"><input type="time" name="time" aria-label="الساعة (اختياري)" style="flex:1 1 110px"><button class="btn">ضيف</button></form></section>`;
}
function tEvent(a,b){
  const id=b.dataset.k,t=id&&get(id);
  if(a==='t'){tToggle(id);return true}
  if(a==='topen'){tOpen=tOpen===id?null:id;render();return true}
  if(a==='tcat'){tCat=b.dataset.c;render();return true}
  if(a==='ttop'){if(!t)return true;const tk=key(new Date());if(t.top===tk){put(id,{...t,top:''});return true}
    if(list('t-').filter(x=>x.top===tk&&!x.done).length>=3){toast('عندك ٣ بالفعل. شيل واحدة الأول.');return true}put(id,{...t,top:tk});return true}
  if(a==='tpost'){if(t){const nd=key(add(new Date(),1));put(id,{...t,date:nd,post:(t.post||0)+1,top:''});toast('اتأجلت لبكره')}return true}
  if(a==='tsub'){if(t){const s=[...(t.subs||[])];s[+b.dataset.i]={...s[+b.dataset.i],d:!s[+b.dataset.i].d};put(id,{...t,subs:s})}return true}
  if(a==='tsdel'){if(t){const s=[...(t.subs||[])];s.splice(+b.dataset.i,1);put(id,{...t,subs:s})}return true}
  if(a==='tdone'){const ks=list('t-').filter(x=>x.done);if(!ks.length)return true;const old=ks.map(x=>[x.k,x]);ks.forEach(x=>{M.delete(x.k);flush(x.k)});render();undo=()=>{old.forEach(([k,v])=>{M.set(k,v);flush(k)});render()};toast('اتمسحت '+ar(ks.length)+' مهمة مكتملة',true);return true}
  if(a==='tclean'){const lim=key(add(new Date(),-30)),ks=list('t-').filter(x=>x.done&&(x.doneAt||x.date||'0')<lim);const old=ks.map(x=>[x.k,x]);ks.forEach(x=>{M.delete(x.k);flush(x.k)});render();undo=()=>{old.forEach(([k,v])=>{M.set(k,v);flush(k)});render()};toast('اتمسحت '+ar(ks.length)+' مهمة',true);return true}
  return false;
}
function tSubmit(f,v){
  const F=f.dataset.f,t=Date.now();
  const fields=()=>({title:v.title.trim(),date:v.date||'',time:v.time||'',pr:Math.max(0,Math.min(2,parseInt(v.pr)||0)),cat:v.cat||'',rep:REPN[v.rep]?v.rep:'',goal:v.goal||''});
  if(F==='task'){put('t-'+uid(),{title:v.title.trim(),date:key(day),time:v.time||'',done:false,pr:0,cat:'',subs:[],t});return true}
  if(F==='task2'){const o=fields();if(o.rep&&!o.date)o.date=key(new Date());put('t-'+uid(),{...o,done:false,subs:[],t});return true}
  if(F==='tedit'){const x=get(f.dataset.id);if(x){const o=fields();if(o.rep&&!o.date)o.date=key(new Date());put(x.k,{...x,...o});tOpen=null;render();toast('اتحفظ')}return true}
  if(F==='tsub'){const x=get(f.dataset.id);if(x)put(x.k,{...x,subs:[...(x.subs||[]),{x:v.x.trim(),d:false}]});return true}
  return false;
}

const GPN={week:'الأسبوع',month:'الشهر',year:'السنة'},GPT={week:'أسبوع',month:'شهر',year:'سنة'};
const GPREV={week:'الأسبوع اللي فات',month:'الشهر اللي فات',year:'السنة اللي فاتت'};
let gP='week',gA=new Date();
const gPk=(p,a)=>key(rng(p,a)[0]);
const gOf=g=>({p:g.p||'year',pk:g.pk||((g.t?new Date(g.t):new Date()).getFullYear()+'-01-01')});
const gProg=g=>g.n?Math.min(100,Math.round((g.cur||0)/g.n*100)):(g.pct||0);
const gAvg=a=>a.length?Math.round(a.reduce((s,g)=>s+gProg(g),0)/a.length):0;
const goalsIn=(p,pk)=>list('g-').filter(g=>{const o=gOf(g);return o.p===p&&o.pk===pk}).sort((a,b)=>((gProg(a)>=100)-(gProg(b)>=100))||(AREAS.indexOf(a.area)-AREAS.indexOf(b.area))||((a.t||0)-(b.t||0)));
function gRow(g,compact){
  const pr=gProg(g),dn=pr>=100,K=esc(g.k);
  const chk=g.n===1?`<button class="chk ${dn?'on':''}" data-a="gt" data-k="${K}" aria-pressed="${dn}" aria-label="${esc(g.title)}">✓</button>`:'';
  const cnt=g.n>1?`<div class="gcnt"><button class="btn ghost" data-a="gc" data-k="${K}" data-n="-1" aria-label="قلّل">−</button><b>${ar(g.cur||0)}<small>/${ar(g.n)}</small></b><button class="btn ghost" data-a="gc" data-k="${K}" data-n="1" aria-label="زوّد">+</button></div>`:'';
  const leg=!g.n?`<input type="range" min="0" max="100" step="5" value="${g.pct||0}" data-a="gp" data-k="${K}" aria-label="تقدّم ${esc(g.title)}">`:'';
  return `<div class="row g ${dn?'done':''}">${chk}<span class="t"><b>${esc(g.title)}</b><small>${esc(g.area)}${g.n>1||!g.n?' · '+ar(pr)+'٪':''}${g.moved?' · اتنقل للفترة اللي بعدها':''}</small>${g.n>1?`<div class="bar"><span style="width:${pr}%"></span></div>`:''}${leg}</span>${cnt}${compact?'':`<button class="x" data-a="del" data-k="${K}" aria-label="امسح">×</button>`}</div>`;
}
function vGoals(){
  const now=new Date(),pk=gPk(gP,gA),gs=goalsIn(gP,pk),dn=gs.filter(g=>gProg(g)>=100).length,cur=pk===gPk(gP,now),fut=pk>gPk(gP,now);
  const pp=goalsIn(gP,gPk(gP,shiftP(gP,gA,-1))).filter(g=>gProg(g)<100&&!g.moved);
  const ov=['week','month','year'].map(p=>{const x=goalsIn(p,gPk(p,now)),d=x.filter(g=>gProg(g)>=100).length;return `<button class="gov ${gP===p&&cur?'on':''}" data-a="gper" data-p="${p}"><small>${GPN[p]} ${p==='year'?'دي':'ده'}</small><span class="big">${ar(d)}<small> من ${ar(x.length)}</small></span><div class="bar"><span style="width:${gAvg(x)}%"></span></div></button>`}).join('');
  return `<div class="gov3">${ov}</div>
  <div class="mhead" style="margin-top:18px"><h2>أهداف ${gP==='year'?'سنة ':gP==='week'?'الأسبوع ':''}${esc(rLabel(gP,gA))}</h2><button data-a="gprev" aria-label="اللي قبله">›</button><button data-a="gnext" aria-label="اللي بعده">‹</button>${cur?'':'<button data-a="gnow" style="font-size:14px;padding:0 12px;width:auto">الحالي</button>'}</div>
  <div class="seg" role="tablist">${['week','month','year'].map(p=>`<button role="tab" aria-selected="${gP===p}" class="${gP===p?'on':''}" data-a="gseg" data-p="${p}">${GPT[p]}</button>`).join('')}</div>
  <div class="grid">
  <section class="card" style="grid-column:1/-1"><h2>${gs.length?`خلصت ${ar(dn)} من ${ar(gs.length)}`:'مفيش أهداف'} <small>${gs.length?'متوسط التقدّم '+ar(gAvg(gs))+'٪':''}</small></h2>
   ${gs.length?`<div class="bar" style="margin:-4px 0 6px"><span style="width:${gAvg(gs)}%"></span></div>`:''}
   ${gs.map(g=>gRow(g)).join('')||`<div class="empty">${cur||fut?`حط ${gP==='week'?'٢ أو ٣ أهداف صغيرة للأسبوع ده':gP==='month'?'أهداف الشهر ده':'أهدافك الكبيرة للسنة'}.`:'ما كانش فيه أهداف الفترة دي.'}</div>`}
   ${(cur||fut)&&pp.length?`<div class="add" style="margin-top:10px"><button class="btn ghost" data-a="gcarry">انقل ${ar(pp.length)} ${pp.length===1?'هدف':'أهداف'} ما خلصتش من ${GPREV[gP]}</button></div>`:''}
   <form class="bform" data-f="goal" style="margin-top:12px"><input type="text" name="title" placeholder="${gP==='week'?'مثلًا: أخلص سورة البقرة':gP==='month'?'مثلًا: أقرأ ٢ كتاب':'مثلًا: أختم القرآن ٣ مرات'}" required maxlength="80" aria-label="الهدف">
    <div class="cfg"><select name="area" aria-label="المجال">${AREAS.map(a=>`<option>${a}</option>`).join('')}</select><input type="number" name="n" min="1" max="10000" inputmode="numeric" placeholder="العدد (اختياري)" aria-label="العدد المطلوب، اختياري"></div>
    <button class="btn">ضيف هدف ${GPT[gP]}</button></form>
   <p class="note">لو الهدف ليه عدد (٣ ختمات، ٤ كتب، ١٠ أيام جيم) اكتبه، وعلّم بـ + كل ما تعمل واحدة. من غير عدد بيبقى هدف تعلّم عليه لما يخلص.</p></section>
  </div>`;
}
function vGoalsToday(){const now=new Date(),gs=goalsIn('week',gPk('week',now)),open=gs.filter(g=>gProg(g)<100);
  if(!gs.length)return `<section class="card"><h2>أهداف الأسبوع</h2><div class="empty">حط أهداف الأسبوع من <a href="#goals">تبويب الأهداف</a>.</div></section>`;
  return `<section class="card"><h2>أهداف الأسبوع <small>${ar(gs.length-open.length)} من ${ar(gs.length)}</small></h2>${gs.map(g=>gRow(g,true)).join('')}</section>`}
function gEvent(a,b){
  const g=b.dataset.k&&get(b.dataset.k);
  if(a==='gper'){gP=b.dataset.p;gA=new Date();render();return true}
  if(a==='gseg'){gP=b.dataset.p;render();return true}
  if(a==='gprev'||a==='gnext'){gA=shiftP(gP,gA,a==='gprev'?-1:1);render();return true}
  if(a==='gnow'){gA=new Date();render();return true}
  if(a==='gt'){if(g){const c=g.cur?0:1;put(g.k,{...g,cur:c});if(c)toast('عاش! خلصت «'+g.title+'»')}return true}
  if(a==='gc'){if(g){const c=Math.max(0,Math.min(g.n,(g.cur||0)+ +b.dataset.n));put(g.k,{...g,cur:c});if(c>=g.n&&(g.cur||0)<g.n)toast('عاش! خلصت «'+g.title+'»')}return true}
  if(a==='gcarry'){const pk=gPk(gP,gA),t=Date.now();goalsIn(gP,gPk(gP,shiftP(gP,gA,-1))).filter(x=>gProg(x)<100&&!x.moved).forEach((x,i)=>{const left=x.n?x.n-(x.cur||0):1;M.set(x.k,{...x,moved:true});flush(x.k);const id='g-'+uid()+i;M.set(id,{title:x.title,area:x.area,n:left,cur:0,p:gP,pk,t:t+i,k:id});flush(id)});render();toast('اتنقلوا');return true}
  return false;
}
