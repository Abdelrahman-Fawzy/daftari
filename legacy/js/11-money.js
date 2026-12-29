/* ---------- money ---------- */
const XO=['مشتريات اللحمة','مشتريات الفراخ','مشتريات الخضار والفاكهة','الفواتير','البنزين والمواصلات','السوبرماركت والعطارة والفرن','مشتريات الألبان','الترفيه والطوارئ'];
const XI=['مرتب','شغل إضافي','مكافأة','هدية','أخرى'];
const MC=()=>({sad:2.5,bud:{},...(get('mcfg')||{})});

const HM=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
let hNum;try{hNum=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'})}catch{}
function hp(d){if(!hNum)return null;const o={};hNum.formatToParts(d).forEach(x=>{if(x.type==='day'||x.type==='month'||x.type==='year')o[x.type[0]]=parseInt(x.value)});return o.y?o:null}
function h2g(y,m,d){const jd=d+Math.ceil(29.5*(m-1))+(y-1)*354+Math.floor((3+11*y)/30)+1948439.5-1,b=new Date(Math.round((jd-2440587.5)*864e5));const g=new Date(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate());
  for(const dd of [d,d-1])for(let i=-4;i<=4;i++){const x=add(g,i+(d-dd)),h=hp(add(g,i));if(h&&h.y===y&&h.m===m&&h.d===dd)return add(g,i+(d-dd))}return g}
const fDY=d=>d.toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'});
const hFmt=d=>hijF?hijF.format(d).replace(/ هـ$/,'\u00a0هـ'):fD(d);
const ZK=()=>({cash:0,gold:0,gold24:0,p21:0,p24:0,recv:0,debt:0,hawl:'',assets:[],...(get('zk')||{})});
const eg=n=>`${ar(Math.round(n))} جنيه`;
const txs=()=>list('x-');
const txIn=(f,t)=>txs().filter(x=>x.date>=f&&x.date<=t);
const mOf=mk=>txs().filter(x=>(x.date||'').startsWith(mk));
const sumT=(a,fn)=>a.filter(fn).reduce((s,x)=>s+(+x.amt||0),0);
const mdiff=(a,b)=>{const[ay,am]=a.split('-').map(Number),[by,bm]=b.split('-').map(Number);return(by-ay)*12+bm-am};
const madd=(mk,n)=>{const[y,m]=mk.split('-').map(Number);return mkey(new Date(y,m-1+n,1))};
const daysIn=mk=>{const[y,m]=mk.split('-').map(Number);return new Date(y,m,0).getDate()};
const pnum=v=>Math.max(0,parseFloat(v)||0);
let mType='out';
function mSum(a){const inc=sumT(a,x=>x.type==='in'),out=sumT(a,x=>x.type==='out'),sad=sumT(a,x=>x.type==='out'&&x.cat==='صدقة'),zak=sumT(a,x=>x.type==='out'&&x.cat==='زكاة'),sav=sumT(a,x=>x.type==='save');return{inc,out,sad,zak,sav,left:inc-out-sav}}
function addTx(o){const id='x-'+uid();M.set(id,{t:Date.now(),...o,k:id});flush(id);return id}
const paidOf=(o,mk)=>{const id=(o.paid||{})[mk];return id&&get(id)?id:''};
const gmIdx=(g,mk)=>mdiff(g.start,mk);
const gmActive=(g,mk)=>{const i=gmIdx(g,mk);return i>=0&&i<g.n};
const saved=g=>sumT(txs(),x=>x.type==='save'&&x.g===g.k);
function mPlan(mk){
  const now=new Date(),cur=mk===mkey(now),a=mOf(mk),S=mSum(a),c=MC();
  const fx=list('fx-'),gms=list('gm-');
  const expIn=fx.filter(x=>x.type==='in'&&!paidOf(x,mk)).reduce((s,x)=>s+ +x.amt,0);
  const dueOut=fx.filter(x=>x.type!=='in'&&!paidOf(x,mk)).reduce((s,x)=>s+ +x.amt,0)+gms.filter(g=>gmActive(g,mk)&&!paidOf(g,mk)).reduce((s,g)=>s+ +g.amt,0);
  const dl=cur?daysIn(mk)-now.getDate()+1:0,tSp=sumT(a,x=>x.type==='out'&&!x.fix&&x.date===key(now));
  const free=S.left+expIn-dueOut,perDay=cur&&dl?(free+tSp)/dl:0;
  return{S,a,cur,expIn,dueOut,dl,free,perDay,tSp,sadGoal:(S.inc+expIn)*c.sad/100};
}
function zCalc(){const z=ZK(),p24=z.p24||z.p21*24/21,p21=z.p21||z.p24*21/24,nisab=85*p24,as=z.assets||[],tr=as.filter(a=>a.use==='trade').reduce((s,a)=>s+ +a.val,0),own=as.filter(a=>a.use!=='trade').reduce((s,a)=>s+ +a.val,0),gv=z.gold*p21+z.gold24*p24;
  const w=z.cash+gv+z.recv+tr-z.debt,due=p24&&w>=nisab?w*0.025:0,net=z.cash+gv+z.recv+tr+own-z.debt;
  const hh=z.hawlH||(z.hawl?hp(parse(z.hawl)):null),next=hh?h2g(hh.y+1,hh.m,hh.d):null;return{z,p21,p24,nisab,w,due,next,hh,tr,own,gv,net,as}}
const catSel=(type,name='cat')=>`<select name="${name}" aria-label="التصنيف">${(type==='in'?XI:[...XO,'صدقة','زكاة']).map(x=>`<option>${x}</option>`).join('')}</select>`;
function txRow(x){const sg=x.type==='in'?'+':'−',cl=x.type==='in'?'in':x.type==='save'?'sv':'out';
  return `<div class="row"><span class="t">${esc(x.type==='save'?'ادخار':x.cat||'')}${x.note?` · ${esc(x.note)}`:''}<small>${fD(parse(x.date))}</small></span><span class="amt ${cl}">${sg}${ar(x.amt)}</span><button class="x" data-a="xdel" data-id="${esc(x.k)}" aria-label="امسح">×</button></div>`}
function txForm(dk,quick){const t=quick?'out':mType;
  return `<form class="bform" data-f="tx">${quick?'':`<div class="seg" role="tablist" style="margin:0"><button type="button" role="tab" aria-selected="${t==='out'}" class="${t==='out'?'on':''}" data-a="mtype" data-t="out">مصروف</button><button type="button" role="tab" aria-selected="${t==='in'}" class="${t==='in'?'on':''}" data-a="mtype" data-t="in">دخل</button></div>`}
   <input type="hidden" name="type" value="${t}">
   <div class="cfg"><input type="number" name="amt" min="0" step="any" inputmode="decimal" placeholder="المبلغ بالجنيه" aria-label="المبلغ" required>${catSel(t)}</div>
   <div class="cfg"><input type="text" name="note" maxlength="60" placeholder="ملاحظة (اختياري)" aria-label="ملاحظة">${quick?`<input type="hidden" name="date" value="${dk}"><button class="btn">سجّل</button>`:`<input type="date" name="date" value="${dk}" aria-label="التاريخ">`}</div>
   ${quick?'':'<button class="btn">سجّل</button>'}</form>`}
function vMoney(){
  const mk=mkey(month),c=MC(),P0=mPlan(mk),{S,a,cur}=P0,now=new Date(),tk=key(now);
  const fx=list('fx-').sort((x,y)=>(x.day||1)-(y.day||1)),gms=list('gm-').sort((x,y)=>x.t-y.t),svs=list('sv-').sort((x,y)=>x.t-y.t),dbs=list('db-').sort((x,y)=>(x.due||'9').localeCompare(y.due||'9'));
  const ds=monthDays(month),dv=ds.map(d=>sumT(a,x=>x.type==='out'&&!x.fix&&x.date===key(d))),mx=Math.max(1,...dv);
  const by={};a.filter(x=>x.type==='out'&&XO.includes(x.cat)).forEach(x=>by[x.cat]=(by[x.cat]||0)+ +x.amt);
  const cats=XO.map(n=>({n,s:by[n]||0,b:+(c.bud[n]||0)})).sort((x,y)=>(y.s-x.s)||(y.b-x.b));
  const bTot=cats.reduce((s,x)=>s+x.b,0),sadT=S.sad;
  const list2=[...a].sort((x,y)=>y.date.localeCompare(x.date)||(y.t||0)-(x.t||0));
  const z=zCalc(),dOn=dbs.filter(d=>!d.done&&d.dir==='on'),dMe=dbs.filter(d=>!d.done&&d.dir==='me'),dDone=dbs.filter(d=>d.done);
  const rem=d=>Math.max(0,d.amt-(d.paid||0));
  const dbRow=d=>`<div class="bk"><div class="bkh"><div><b>${esc(d.who)}</b><small>${d.note?esc(d.note)+' · ':''}${d.due?`الميعاد ${fD(parse(d.due))}${d.due<tk?' <span class="late">فات</span>':''}`:'من غير ميعاد'}</small></div><span class="amt ${d.dir==='me'?'in':'out'}">${eg(rem(d))}</span></div>
    ${d.paid?`<div class="bar"><span style="width:${pc(d.paid,d.amt)}%"></span></div><div class="bkm">اتسدد ${eg(d.paid)} من ${eg(d.amt)}</div>`:''}
    <form class="add" data-f="dbpart" data-id="${esc(d.k)}"><input type="number" name="amt" min="0" step="any" inputmode="decimal" placeholder="جزء اتسدد" aria-label="المبلغ اللي اتسدد" style="flex:1 1 90px;min-width:0"><button class="btn ghost">سجّل</button><button type="button" class="btn ghost" data-a="dbdone" data-id="${esc(d.k)}">اتسدد كله</button><button type="button" class="x" data-a="dbdel" data-id="${esc(d.k)}" aria-label="امسح">×</button></form></div>`;
  return `<div class="mhead"><h2>${esc(fmtM(month))}</h2><button data-a="mprev" aria-label="الشهر اللي قبله">›</button><button data-a="mnext" aria-label="الشهر اللي بعده">‹</button></div>
  <section class="card"><div class="kpis">
   <div><small>الدخل</small><span class="big">${ar(S.inc)}</span> جنيه${P0.expIn?`<br><small>ومستني ${eg(P0.expIn)} دخل ثابت</small>`:''}</div>
   <div><small>صرفت</small><span class="big">${ar(S.out)}</span> جنيه${bTot?`<div class="bar"><span style="width:${Math.min(100,pc(S.out,bTot))}%;${S.out>bTot?'background:#c2412d':''}"></span></div><small>الميزانية ${eg(bTot)}</small>`:''}</div>
   <div><small>فاضل معاك</small><span class="big" style="${S.left<0?'color:var(--red)':''}">${ar(S.left)}</span> جنيه${S.sav?`<br><small>وحوّشت ${eg(S.sav)}</small>`:''}</div>
   ${cur&&(S.inc||P0.expIn)?`<div><small>تقدر تصرف في اليوم</small><span class="big">${ar(Math.max(0,P0.perDay))}</span> جنيه<br><small>لآخر الشهر (${ar(P0.dl)} يوم)${P0.dueOut?`، بعد ${eg(P0.dueOut)} ثابت لسه ما اتدفعش`:''}</small></div>`:''}
   <div><small>الصدقة</small><span class="big">${ar(sadT)}</span> من ${ar(P0.sadGoal)}<div class="bar"><span style="width:${pc(Math.min(sadT,P0.sadGoal),P0.sadGoal)}%;background:var(--acc)"></span></div><small>هدفك ${c.sad.toLocaleString('ar-EG')}٪ من الدخل</small></div>
  </div>
  ${!S.inc&&!P0.expIn?'<p class="note">ابدأ بإنك تضيف المرتب في «المصاريف والدخل الثابت» تحت، عشان الصفحة تحسب تقدر تصرف كام في اليوم.</p>':''}</section>
  <div class="grid" style="margin-top:18px">
  <section class="card"><h2>سجّل</h2>${txForm(key(day))}</section>
  <section class="card"><h2>الصرف كل يوم <small>${eg(dv.reduce((s,x)=>s+x,0))}</small></h2>
   <div class="cols" role="img" aria-label="المصروف كل يوم">${ds.map((d,i)=>{const kk=key(d),f=isFut(d);return `<div class="col ${f?'fut':''} ${kk===tk?'tod':''}" title="${fD(d)}: ${eg(dv[i])}"><i style="height:${f?0:Math.max(dv[i]?3:1,dv[i]/mx*100)}%"></i><small>${d.getDate()%5===1?ar(d.getDate()):''}</small></div>`}).join('')}</div>
   <p class="note">كل عمود يوم، وطوله اللي صرفته فيه من غير المصاريف الثابتة والجمعية والزكاة.</p></section>
  <section class="card"><h2>الميزانية بالتصنيف</h2><p class="note" style="margin:-6px 0 6px">اكتب حد لكل تصنيف في الشهر، والشريط يحمرّ لو عديته.</p>
   ${cats.map(x=>{const o=x.b&&x.s>x.b;return `<div class="bud"><span class="t">${x.n}<small>${eg(x.s)}${x.b?` من ${eg(x.b)}${o?` · <span class="late">زيادة ${eg(x.s-x.b)}</span>`:` · فاضل ${eg(x.b-x.s)}`}`:''}</small></span><input type="number" min="0" inputmode="numeric" data-a="mb" data-c="${x.n}" value="${x.b||''}" placeholder="الحد" aria-label="ميزانية ${x.n}"><div class="bar"><span style="width:${x.b?Math.min(100,pc(x.s,x.b)):(x.s?100:0)}%;${o?'background:#c2412d':x.b?'':'background:var(--line)'}"></span></div></div>`}).join('')}</section>
  <section class="card"><h2>العمليات <small>${ar(a.length)}</small></h2>${list2.map(txRow).join('')||'<div class="empty">مفيش حاجة متسجلة الشهر ده.</div>'}</section>
  <section class="card"><h2>المصاريف والدخل الثابت</h2><p class="note" style="margin:-6px 0 6px">المرتب والإيجار والنت والاشتراكات. علّم عليها كل شهر لما تتدفع.</p>
   ${fx.map(x=>{const pd=paidOf(x,mk),inn=x.type==='in';return `<div class="row"><span class="t">${esc(x.name)}<small>يوم ${ar(x.day||1)} · ${esc(x.cat)}</small></span><span class="amt ${inn?'in':'out'}">${inn?'+':'−'}${ar(x.amt)}</span><button class="chip ${pd?'on':''}" style="cursor:pointer" data-a="fxpay" data-id="${esc(x.k)}" aria-pressed="${!!pd}">${pd?(inn?'اتقبض ✓':'اتدفع ✓'):(inn?'قبضت':'دفعت')}</button><button class="x" data-a="fxdel" data-id="${esc(x.k)}" aria-label="امسح">×</button></div>`}).join('')||'<div class="empty">مفيش حاجة ثابتة لسه.</div>'}
   <form class="bform" data-f="fx" style="margin-top:10px"><div class="cfg"><input type="text" name="name" placeholder="الاسم (مرتب، كهربا، نت…)" required maxlength="40" aria-label="الاسم"><input type="number" name="amt" min="0" step="any" inputmode="decimal" placeholder="المبلغ" required aria-label="المبلغ"></div>
    <div class="cfg"><select name="kind" aria-label="النوع"><option value="out">مصروف</option><option value="in">دخل</option></select><select name="cat" aria-label="التصنيف"><optgroup label="مصروف">${XO.map(x=>`<option>${x}</option>`).join('')}</optgroup><optgroup label="دخل">${XI.map(x=>`<option>${x}</option>`).join('')}</optgroup></select></div>
    <div class="cfg"><input type="number" name="day" min="1" max="31" inputmode="numeric" placeholder="يوم كام في الشهر" aria-label="يوم كام في الشهر"><button class="btn">ضيف</button></div></form></section>
  <section class="card"><h2>أهداف الادخار</h2>
   ${svs.map(g=>{const s=saved(g),p=g.target?Math.min(100,pc(s,g.target)):0,ml=g.due?mdiff(mkey(now),g.due)+1:0,need=g.due&&ml>0?Math.max(0,(g.target-s)/ml):0;return `<div class="bk"><div class="bkh"><div><b>${esc(g.name)}</b><small>${eg(s)} من ${eg(g.target)}${g.due?` · لحد ${esc(fmtM(parse(g.due)))}`:''}</small></div><span class="big" style="font-size:26px">${ar(p)}٪</span></div>
    <div class="bar"><span style="width:${p}%;background:var(--acc)"></span></div>
    <div class="bkm">${s>=g.target?'وصلت لهدفك! 🎉':need?`محتاج تحوّش ${eg(need)} في الشهر عشان توصل في ميعادك`:g.due&&ml<=0?'الميعاد عدّى':`فاضل ${eg(g.target-s)}`}</div>
    <form class="add" data-f="svadd" data-id="${esc(g.k)}"><input type="number" name="amt" min="0" step="any" inputmode="decimal" placeholder="حوّشت كام؟" aria-label="المبلغ" required style="flex:1 1 120px"><button class="btn">حوّش</button><button type="button" class="x" data-a="svdel" data-id="${esc(g.k)}" aria-label="امسح الهدف">×</button></form></div>`}).join('')||'<div class="empty">ضيف حاجة نفسك توصلها: عمرة، عربية، جهاز…</div>'}
   <form class="bform" data-f="sv" style="margin-top:12px"><input type="text" name="name" placeholder="الهدف" required maxlength="40" aria-label="الهدف"><div class="cfg"><input type="number" name="target" min="1" step="any" inputmode="decimal" placeholder="المبلغ المطلوب" required aria-label="المبلغ المطلوب"><input type="month" name="due" aria-label="الميعاد"></div><button class="btn">ضيف هدف</button></form></section>
  <section class="card"><h2>الديون والسلف</h2>
   <h3 class="msh">ليا عند الناس <small>${eg(dMe.reduce((s,d)=>s+rem(d),0))}</small></h3>${dMe.map(dbRow).join('')||'<div class="empty">مفيش.</div>'}
   <h3 class="msh">عليا للناس <small>${eg(dOn.reduce((s,d)=>s+rem(d),0))}</small></h3>${dOn.map(dbRow).join('')||'<div class="empty">مفيش. الحمد لله.</div>'}
   ${dDone.length?`<details style="margin-top:10px"><summary class="note" style="cursor:pointer">اتسددت (${ar(dDone.length)})</summary>${dDone.map(d=>`<div class="row"><span class="t">${esc(d.who)}<small>${d.dir==='me'?'كان ليا':'كان عليا'} ${eg(d.amt)}</small></span><button class="x" data-a="dbdel" data-id="${esc(d.k)}" aria-label="امسح">×</button></div>`).join('')}</details>`:''}
   <form class="bform" data-f="db" style="margin-top:12px"><div class="cfg"><input type="text" name="who" placeholder="مين؟" required maxlength="40" aria-label="مين"><input type="number" name="amt" min="1" step="any" inputmode="decimal" placeholder="المبلغ" required aria-label="المبلغ"></div>
    <div class="cfg"><select name="dir" aria-label="ليا ولا عليا"><option value="me">ليا عنده</option><option value="on">عليا ليه</option></select><input type="date" name="due" aria-label="ميعاد السداد"></div>
    <div class="cfg"><input type="text" name="note" placeholder="ملاحظة (اختياري)" maxlength="60" aria-label="ملاحظة"><button class="btn">ضيف</button></div></form></section>
  <section class="card"><h2>الجمعيات</h2>
   ${gms.map(g=>{const i=gmIdx(g,mk),act=gmActive(g,mk),pd=paidOf(g,mk),pn=Object.keys(g.paid||{}).filter(m=>paidOf(g,m)).length,got=g.got&&get(g.got),tm=madd(g.start,g.turn-1);return `<div class="bk"><div class="bkh"><div><b>${esc(g.name)}</b><small>${eg(g.amt)} في الشهر × ${ar(g.n)} شهر = ${eg(g.amt*g.n)}</small></div><span class="big" style="font-size:22px">${act?`${ar(i+1)}/${ar(g.n)}`:i<0?'لسه':'خلصت'}</span></div>
    <div class="bar"><span style="width:${pc(pn,g.n)}%"></span></div>
    <div class="bkm">دفعت ${ar(pn)} من ${ar(g.n)} قسط · دورك تقبض في ${esc(fmtM(parse(tm)))}${got?' · قبضتها ✓':''}</div>
    <div class="bka">${act?`<button class="chip ${pd?'on':''}" style="cursor:pointer" data-a="gmpay" data-id="${esc(g.k)}" aria-pressed="${!!pd}">${pd?'دفعت قسط الشهر ✓':'دفعت قسط الشهر'}</button>`:''}${mdiff(tm,mk)>=0||got?`<button class="chip ${got?'on':''}" style="cursor:pointer" data-a="gmgot" data-id="${esc(g.k)}" aria-pressed="${!!got}">${got?'قبضت ✓':'قبضت الجمعية'}</button>`:''}<button class="x" data-a="gmdel" data-id="${esc(g.k)}" aria-label="امسح">×</button></div></div>`}).join('')||'<div class="empty">مفيش جمعيات.</div>'}
   <form class="bform" data-f="gm" style="margin-top:12px"><div class="cfg"><input type="text" name="name" placeholder="اسم الجمعية" required maxlength="40" aria-label="اسم الجمعية"><input type="number" name="amt" min="1" step="any" inputmode="decimal" placeholder="القسط الشهري" required aria-label="القسط الشهري"></div>
    <div class="cfg"><label class="fld"><span>عدد الشهور</span><input type="number" name="n" min="2" max="60" value="10" required></label><label class="fld"><span>دورك الشهر رقم</span><input type="number" name="turn" min="1" max="60" value="1" required></label></div>
    <div class="cfg"><label class="fld"><span>بدأت في</span><input type="month" name="start" value="${mkey(now)}" required></label><button class="btn" style="align-self:end">ضيف</button></div></form></section>
  <section class="card" style="grid-column:1/-1"><h2>حاسبة الزكاة</h2>
   <div class="cfg zk">${[['gold','دهب عيار ٢١ (جرام)'],['p21','سعر جرام ٢١ النهارده'],['gold24','دهب عيار ٢٤ (جرام)'],['p24','سعر جرام ٢٤ النهارده'],['cash','الكاش والفلوس في البنك'],['recv','فلوس ليك عند الناس (مضمونة)'],['debt','ديون عليك لازم تتدفع']].map(([f,l])=>`<label class="fld"><span>${l}</span><input type="number" min="0" step="any" inputmode="decimal" data-a="mz" data-f="${f}" value="${z.z[f]||''}"${f==='p24'&&!z.z.p24&&z.p24?` placeholder="${Math.round(z.p24)} (محسوب من 21)"`:f==='p21'&&!z.z.p21&&z.p21?` placeholder="${Math.round(z.p21)} (محسوب من ٢٤)"`:''}></label>`).join('')}
    <div class="fld hfld" role="group" aria-label="تاريخ ما فلوسك وصلت النصاب بالهجري"><span>تاريخ ما فلوسك وصلت النصاب (هجري)</span>
     <div class="hdate"><select data-a="mzh" data-p="d" aria-label="اليوم"><option value="">اليوم</option>${Array.from({length:30},(_,i)=>`<option value="${i+1}" ${z.hh&&z.hh.d===i+1?'selected':''}>${ar(i+1)}</option>`).join('')}</select>
     <select data-a="mzh" data-p="m" aria-label="الشهر"><option value="">الشهر</option>${HM.map((n,i)=>`<option value="${i+1}" ${z.hh&&z.hh.m===i+1?'selected':''}>${n}</option>`).join('')}</select>
     <select data-a="mzh" data-p="y" aria-label="السنة"><option value="">السنة</option>${(()=>{const cy=(hp(new Date())||{y:1448}).y,ys=[];for(let y=cy+1;y>=cy-5;y--)ys.push(y);if(z.hh&&!ys.includes(z.hh.y))ys.push(z.hh.y);return ys.map(y=>`<option value="${y}" ${z.hh&&z.hh.y===y?'selected':''}>${ar(y).replace(/٬/g,'')} هـ</option>`).join('')})()}</select></div>
     ${z.hh?`<div class="hshow"><b>${ar(z.hh.d)} ${HM[z.hh.m-1]} ${ar(z.hh.y).replace(/٬/g,'')} هـ</b><small>يوافق ${fDY(h2g(z.hh.y,z.hh.m,z.hh.d))}</small></div>`:''}</div></div>
   <div class="kpis" style="margin-top:14px">
    <div><small>النصاب (٨٥ جرام عيار ٢٤)</small><span class="big">${z.p24?ar(z.nisab):'—'}</span>${z.p24?' جنيه':'<br><small>اكتب سعر الدهب</small>'}</div>
    <div><small>المال اللي عليه زكاة</small><span class="big">${ar(z.w)}</span> جنيه${z.gv?`<br><small>منهم دهب ${eg(z.gv)}</small>`:''}</div>
    <div><small>الزكاة (٢.٥٪)</small><span class="big" style="color:var(--acc)">${ar(z.due)}</span> جنيه<br><small>${!z.p24?'':z.due?'وصلت النصاب':'لسه ما وصلتش النصاب'}</small></div>
    <div><small>ميعاد إخراجها</small><span class="big" style="font-size:20px;white-space:normal;display:block;line-height:1.3">${z.next?hFmt(z.next):'—'}</span>${z.next?`<br><small>${z.next<=now?'جه ميعادها':'يوافق '+fDY(z.next)}</small>`:''}</div></div>
   <h3 class="msh">الأصول <small>${z.as.length?'كل ممتلكاتك '+eg(z.net):''}</small></h3>
   ${z.as.map((x,i)=>`<div class="row"><span class="t">${esc(x.name)}<small>${x.use==='trade'?'للبيع أو التجارة · عليها زكاة':'استخدام شخصي · مالهاش زكاة'}</small></span><span class="amt">${ar(x.val)}</span><button class="x" data-a="zadel" data-i="${i}" aria-label="امسح">×</button></div>`).join('')||'<div class="empty">ضيف العربية والشقة والأرض وأي حاجة تملكها.</div>'}
   <form class="add" data-f="za" style="margin-top:8px"><input type="text" name="name" placeholder="الأصل (عربية، شقة، أرض…)" required maxlength="40" aria-label="اسم الأصل" style="flex:2 1 160px"><input type="number" name="val" min="0" step="any" inputmode="decimal" placeholder="قيمته بالجنيه" required aria-label="القيمة" style="flex:1 1 120px"><select name="use" aria-label="نوعه" style="flex:1 1 150px"><option value="own">استخدام شخصي</option><option value="trade">للبيع أو التجارة</option></select><button class="btn">ضيف</button></form>
   <p class="note">العربية والشقة اللي بتستخدمهم مالهمش زكاة. اللي عليه زكاة بقيمته هو الأصل اللي شاريه عشان تبيعه. ولو مأجّر شقة، الزكاة على الإيجار اللي بيتجمع معاك مش على قيمة الشقة، وده بيدخل لوحده في الكاش.</p>
   ${z.due?`<div class="add" style="margin-top:12px"><button class="btn" data-a="zkpay">طلّعت الزكاة (${eg(z.due)})</button></div>`:''}
   <p class="note">حساب تقريبي على رأي الجمهور. لو عندك تجارة أو حالة خاصة اسأل حد متخصص. لما تطلّعها بتتسجل مصروف «زكاة» وميعاد السنة الجاية بيتحسب لوحده.</p>
   <div class="cfg" style="margin-top:10px;max-width:420px"><label class="fld"><span>هدف الصدقة (٪ من الدخل)</span><input type="number" min="0" max="100" step="0.5" data-a="ms" value="${c.sad}"></label></div></section>
  </div>`;
}
function vMoneyToday(k){
  const a=txs().filter(x=>x.date===k),out=sumT(a,x=>x.type==='out'&&!x.fix),isT=k===key(new Date()),P0=isT?mPlan(mkey(new Date())):null,lim=P0&&P0.perDay>0?P0.perDay:0;
  return `<section class="card"><h2>الفلوس <small>${isT&&lim?`صرفت ${ar(out)} من ${ar(lim)} جنيه`:`صرفت ${eg(out)}`}</small></h2>
   ${lim?`<div class="bar" style="margin:-4px 0 10px"><span style="width:${Math.min(100,pc(out,lim))}%;${out>lim?'background:#c2412d':''}"></span></div>`:''}
   ${a.sort((x,y)=>(y.t||0)-(x.t||0)).map(txRow).join('')}
   ${txForm(k,true)}
   ${isT&&!lim?'<p class="note">ضيف المرتب من <a href="#money">تبويب الفلوس</a> عشان يحسبلك تقدر تصرف كام في اليوم.</p>':''}</section>`;
}
function mEvent(a,b){
  const id=b.dataset.id,o=id&&get(id),mk=mkey(month);
  if(a==='mtype'){mType=b.dataset.t;render();return true}
  if(a==='xdel'){if(o)del(id,(o.type==='save'?'ادخار':o.cat)+' '+eg(o.amt));return true}
  if(a==='fxpay'||a==='gmpay'){if(!o)return true;const p={...(o.paid||{})},was=paidOf(o,mk);
    if(was){M.delete(was);flush(was);delete p[mk]}
    else{const dk=mk===mkey(new Date())?key(new Date()):mk+'-'+pad(Math.min(o.day||1,daysIn(mk)));
      p[mk]=addTx(a==='gmpay'?{type:'out',amt:+o.amt,cat:'جمعية',note:o.name,date:dk,fix:1}:{type:o.type==='in'?'in':'out',amt:+o.amt,cat:o.cat,note:o.name,date:dk,fix:1})}
    put(id,{...o,paid:p});return true}
  if(a==='gmgot'){if(!o)return true;let g=o.got&&get(o.got)?o.got:'';if(g){M.delete(g);flush(g);g=''}else g=addTx({type:'in',amt:o.amt*o.n,cat:'جمعية',note:o.name,date:key(new Date())});put(id,{...o,got:g});return true}
  if(a==='fxdel'||a==='svdel'||a==='gmdel'||a==='dbdel'){if(o)del(id,o.name||o.who);return true}
  if(a==='dbdone'){if(o)put(id,{...o,paid:o.amt,done:true});return true}
  if(a==='zadel'){const z=ZK(),as=[...(z.assets||[])];as.splice(+b.dataset.i,1);put('zk',{...z,assets:as});return true}
  if(a==='zkpay'){const z=zCalc();if(z.due){addTx({type:'out',amt:Math.round(z.due),cat:'زكاة',note:'زكاة المال',date:key(new Date()),fix:1});const h0=z.hh?{...z.hh,y:z.hh.y+1}:hp(new Date());put('zk',{...z.z,hawlH:h0,hawl:''});toast('تقبّل الله')}return true}
  return false;
}
function mSubmit(f,v){
  const t=Date.now(),F=f.dataset.f;
  if(F==='tx'){const amt=pnum(v.amt);if(!amt)return true;addTx({type:v.type==='in'?'in':'out',amt,cat:v.cat,note:(v.note||'').trim(),date:v.date||key(day)});render();toast('اتسجل '+eg(amt));return true}
  if(F==='fx'){put('fx-'+uid(),{name:v.name.trim(),amt:pnum(v.amt),type:v.kind,cat:v.kind==='in'?(XI.includes(v.cat)?v.cat:'مرتب'):(XO.includes(v.cat)?v.cat:'الترفيه والطوارئ'),day:Math.min(31,Math.max(1,parseInt(v.day)||1)),paid:{},t});return true}
  if(F==='sv'){put('sv-'+uid(),{name:v.name.trim(),target:pnum(v.target),due:v.due||'',t});return true}
  if(F==='svadd'){const g=get(f.dataset.id),amt=pnum(v.amt);if(g&&amt){const before=saved(g);addTx({type:'save',amt,cat:'ادخار',note:g.name,g:g.k,date:key(new Date())});render();toast(before<g.target&&before+amt>=g.target?'مبروك! وصلت لهدف «'+g.name+'»':'اتحوّش '+eg(amt))}return true}
  if(F==='db'){put('db-'+uid(),{who:v.who.trim(),amt:pnum(v.amt),dir:v.dir,due:v.due||'',note:(v.note||'').trim(),paid:0,t});return true}
  if(F==='dbpart'){const d=get(f.dataset.id),amt=pnum(v.amt);if(d&&amt){const p=Math.min(d.amt,(d.paid||0)+amt);put(d.k,{...d,paid:p,done:p>=d.amt})}return true}
  if(F==='za'){const z=ZK(),val=pnum(v.val);if(val)put('zk',{...z,assets:[...(z.assets||[]),{name:v.name.trim(),val,use:v.use==='trade'?'trade':'own'}]});return true}
  if(F==='gm'){const n=Math.max(2,parseInt(v.n)||10);put('gm-'+uid(),{name:v.name.trim(),amt:pnum(v.amt),n,turn:Math.min(n,Math.max(1,parseInt(v.turn)||1)),start:v.start||mkey(new Date()),paid:{},got:'',t});return true}
  return false;
}
function mChange(r){
  const A=r.dataset.a;
  if(A==='mb'){const c=MC(),bud={...c.bud},x=pnum(r.value);if(x)bud[r.dataset.c]=x;else delete bud[r.dataset.c];put('mcfg',{...c,bud});return true}
  if(A==='ms'){const c=MC();put('mcfg',{...c,sad:Math.min(100,pnum(r.value))});return true}
  if(A==='mzh'){const z=ZK(),t=hp(new Date())||{y:1448,m:1,d:1},h={...(z.hawlH||(z.hawl?hp(parse(z.hawl)):null)||t)},x=parseInt(r.value);if(!x)return true;h[r.dataset.p]=x;put('zk',{...z,hawlH:h,hawl:''});return true}
  if(A==='mz'){const z=ZK(),f=r.dataset.f;put('zk',{...z,[f]:f==='hawl'?r.value:pnum(r.value)});return true}
  return false;
}
