/* ---------- reading ---------- */
const RCATS=['دين','سيرة وتاريخ','تطوير ذات','روايات','علوم','لغات','شغل','أخرى'];
const RC=()=>({daily:10,year:12,...(get('rcfg')||{})});
const books=()=>list('b-').sort((a,b)=>(b.t||0)-(a.t||0));
const rlog=k=>(get('r-'+k)||{}).v||{};
const rDay=k=>Object.values(rlog(k)).reduce((a,b)=>a+b,0);
let rOpen=null;
function rAdd(k,id,n){const o={...rlog(k)};o[id]=Math.max(0,(o[id]||0)+n);if(!o[id])delete o[id];M.set('r-'+k,{v:o,k:'r-'+k});flush('r-'+k)}
function setPage(id,x,k){const b=get(id);if(!b)return;x=Math.max(0,Math.round(x));if(b.pages)x=Math.min(b.pages,x);const d=x-(b.cur||0);if(!d)return;
  const kk=k||key(new Date());rAdd(kk,id,d);const nb={...b,cur:x};
  if(nb.status!=='reading'){nb.status='reading';nb.started=nb.started||kk}
  if(b.pages&&x>=b.pages){nb.status='done';nb.finished=kk;toast('مبروك! خلصت «'+b.title+'»')}
  put(id,nb)}
function rStreak(){let d=new Date(),n=0;if(!rDay(key(d)))d=add(d,-1);while(rDay(key(d))){n++;d=add(d,-1)}return n}
function bookPace(b){let s=0,n=0;for(let i=0;i<14;i++){const v=rlog(key(add(new Date(),-i)))[b.k]||0;s+=v;if(v)n=i+1}return n?s/Math.max(n,Math.min(14,b.started?Math.floor((Date.now()-new Date(b.started+"T00:00"))/864e5)+1:1)):0}
function bookEta(b){if(!b.pages)return '';const left=b.pages-(b.cur||0);if(left<=0)return '';const p=bookPace(b)||RC().daily;const days=Math.ceil(left/p);const dt=add(new Date(),days);return `هتخلصه حوالي ${dt.toLocaleDateString('ar-EG',{day:'numeric',month:'long'})}${bookPace(b)?'':' لو قريت هدفك اليومي'}`}
const stars=(b)=>`<span class="stars" role="group" aria-label="تقييم">${[1,2,3,4,5].map(n=>`<button class="${(b.rate||0)>=n?'on':''}" data-a="brate" data-id="${esc(b.k)}" data-n="${n}" aria-label="${n} من ٥">★</button>`).join('')}</span>`;
function bookCard(b,k){
  const p=b.pages?Math.min(100,Math.round((b.cur||0)/b.pages*100)):0,q=b.q||[],open=rOpen===b.k;
  return `<div class="bk"><div class="bkh"><div><b>${esc(b.title)}</b><small>${esc(b.author||'')}${b.author&&b.cat?' · ':''}${esc(b.cat||'')}</small></div><span class="big" style="font-size:26px">${ar(p)}٪</span></div>
   <div class="bar"><span style="width:${p}%"></span></div>
   <div class="bkm">صفحة ${ar(b.cur||0)} من ${b.pages?ar(b.pages):'؟'}${b.pages?` · فاضل ${ar(Math.max(0,b.pages-(b.cur||0)))} صفحة`:''}${bookEta(b)?' · '+bookEta(b):''}</div>
   <form class="add" data-f="page" data-id="${esc(b.k)}"${k?` data-k="${k}"`:''}><input type="number" name="p" min="0" inputmode="numeric" placeholder="وصلت لصفحة كام؟" aria-label="وصلت لصفحة" style="flex:1 1 140px"><button class="btn">حفظ</button>${[5,10,20].map(n=>`<button type="button" class="btn ghost" data-a="rp" data-id="${esc(b.k)}" data-n="${n}"${k?` data-k="${k}"`:''}>+${ar(n)}</button>`).join('')}</form>
   ${k?'':`<div class="bka"><button class="btn ghost" data-a="bdone" data-id="${esc(b.k)}">خلصته</button><button class="btn ghost" data-a="bq" data-id="${esc(b.k)}" aria-expanded="${open}">ملاحظات واقتباسات (${ar(q.length)})</button><button class="x" data-a="bdel" data-id="${esc(b.k)}" aria-label="امسح الكتاب">×</button></div>
   ${open?`<div class="qs">${q.map((x,i)=>`<blockquote>${esc(x.text)}${x.page?`<small>صفحة ${ar(x.page)}</small>`:''}<button class="x" data-a="qdel" data-id="${esc(b.k)}" data-i="${i}" aria-label="امسح">×</button></blockquote>`).join('')||'<div class="empty">لسه مفيش ملاحظات.</div>'}
    <form class="add" data-f="quote" data-id="${esc(b.k)}"><input type="text" name="text" placeholder="اقتباس أو فكرة عجبتك" required style="flex:1 1 200px"><input type="number" name="page" min="0" placeholder="صفحة" style="width:90px"><button class="btn">ضيف</button></form></div>`:''}`}</div>`;
}
function vReading(){
  const c=RC(),bs=books(),rd=bs.filter(b=>b.status==='reading'),want=bs.filter(b=>b.status==='want'),done=bs.filter(b=>b.status==='done').sort((a,b)=>(b.finished||'').localeCompare(a.finished||''));
  const tk=key(new Date()),today=rDay(tk),st=rStreak(),yr=String(new Date().getFullYear()),yDone=done.filter(b=>(b.finished||'').startsWith(yr)).length;
  const ds=monthDays(month),mk=mkey(month),mp=ds.reduce((a,d)=>a+rDay(key(d)),0),past=ds.filter(d=>!isFut(d)),daysR=past.filter(d=>rDay(key(d))>0).length;
  const mx=Math.max(c.daily,...ds.map(d=>rDay(key(d))));
  const yp=[...M.keys()].filter(x=>x.startsWith('r-'+yr)).reduce((a,x)=>a+rDay(x.slice(2)),0);
  return `<div class="mhead"><h2>القراءة</h2></div>
  <div class="hgrid">
  <section class="card"><div class="kpis">
   <div><small>النهارده</small><span class="big">${ar(today)}</span> من ${ar(c.daily)} صفحة<div class="bar"><span style="width:${pc(Math.min(today,c.daily),c.daily)}%"></span></div></div>
   <div><small>أيام ورا بعض</small><span class="big">${ar(st)}</span> يوم</div>
   <div><small>كتب خلصتها في ${ar(+yr).replace(/٬/g,'')}</small><span class="big">${ar(yDone)}</span> من ${ar(c.year)}<div class="bar"><span style="width:${pc(Math.min(yDone,c.year),c.year)}%;background:var(--acc)"></span></div></div>
   <div><small>صفحات السنة</small><span class="big">${ar(yp)}</span></div></div>
   <div class="cfg" style="margin-top:14px"><label class="fld"><span>هدفي في اليوم (صفحة)</span><input type="number" min="1" data-a="rc" data-f="daily" value="${c.daily}"></label><label class="fld"><span>هدفي في السنة (كتاب)</span><input type="number" min="1" data-a="rc" data-f="year" value="${c.year}"></label></div></section>
  <section class="card"><div class="mhead" style="margin:0 0 8px"><h2 style="font-size:20px">${esc(fmtM(month))} <small style="font:500 14px 'IBM Plex Sans Arabic';color:var(--mut)">${ar(mp)} صفحة · قريت ${ar(daysR)} من ${ar(past.length)} يوم</small></h2><button data-a="mprev" aria-label="الشهر اللي قبله">›</button><button data-a="mnext" aria-label="الشهر اللي بعده">‹</button></div>
   <div class="cols" role="img" aria-label="الصفحات كل يوم">${ds.map(d=>{const kk=key(d),v=rDay(kk),f=isFut(d);return `<div class="col ${f?'fut':''} ${kk===tk?'tod':''} ${v>=c.daily?'hit':''}" title="${fD(d)}: ${ar(v)} صفحة"><i style="height:${f?0:Math.max(v?3:1,v/mx*100)}%"></i><small>${d.getDate()%5===1?ar(d.getDate()):''}</small></div>`}).join('')}</div>
   <p class="note">كل عمود يوم، وطوله عدد الصفحات. البرتقاني الأيام اللي وصلت فيها لهدفك.</p></section>
  </div>
  <div class="grid" style="margin-top:18px">
  <section class="card" style="grid-column:1/-1"><h2>بقرا دلوقتي <small>${ar(rd.length)}</small></h2>${rd.map(b=>bookCard(b)).join('')||'<div class="empty">مفيش كتاب شغال. ضيف كتاب تحت أو ابدأ واحد من «عايز أقراه».</div>'}</section>
  <section class="card"><h2>ضيف كتاب</h2><form class="bform" data-f="book">
   <input type="text" name="title" placeholder="اسم الكتاب" required maxlength="80">
   <input type="text" name="author" placeholder="المؤلف (اختياري)" maxlength="60">
   <div class="cfg"><input type="number" name="pages" min="1" inputmode="numeric" placeholder="عدد الصفحات"><select name="cat">${RCATS.map(x=>`<option>${x}</option>`).join('')}</select></div>
   <div class="cfg"><select name="status"><option value="reading">هبدأ فيه دلوقتي</option><option value="want">عايز أقراه بعدين</option><option value="done">خلصته قبل كده</option></select><button class="btn">ضيف</button></div></form></section>
  <section class="card"><h2>عايز أقراه <small>${ar(want.length)}</small></h2>${want.map(b=>`<div class="row"><span class="t">${esc(b.title)}<small>${esc(b.author||'')}${b.pages?' · '+ar(b.pages)+' صفحة':''}</small></span><button class="btn ghost" data-a="bstart" data-id="${esc(b.k)}">ابدأ</button><button class="x" data-a="bdel" data-id="${esc(b.k)}" aria-label="امسح">×</button></div>`).join('')||'<div class="empty">القايمة فاضية.</div>'}</section>
  <section class="card" style="grid-column:1/-1"><h2>خلصت <small>${ar(done.length)} كتاب</small></h2>${done.map(b=>{const dd2=b.started&&b.finished?Math.round((parse(b.finished)-parse(b.started))/864e5)+1:null;return `<div class="row"><span class="t">${esc(b.title)}<small>${esc(b.author||'')}${b.finished?' · خلصته '+fD(parse(b.finished)):''}${dd2?' · في '+ar(dd2)+' يوم':''}${(b.q||[]).length?' · '+ar(b.q.length)+' اقتباس':''}</small></span>${stars(b)}<button class="btn ghost" data-a="bagain" data-id="${esc(b.k)}">اقراه تاني</button><button class="x" data-a="bdel" data-id="${esc(b.k)}" aria-label="امسح">×</button></div>`}).join('')||'<div class="empty">أول كتاب تخلصه هيظهر هنا.</div>'}</section>
  </div>`;
}
function vReadingToday(k){
  const c=RC(),rd=books().filter(b=>b.status==='reading'),v=rDay(k);
  return `<section class="card"><h2>القراءة <small>${ar(v)} من ${ar(c.daily)} صفحة</small></h2><div class="bar" style="margin:-4px 0 10px"><span style="width:${pc(Math.min(v,c.daily),c.daily)}%"></span></div>
   ${rd.length?rd.slice(0,3).map(b=>bookCard(b,k)).join(''):'<div class="empty">ضيف الكتاب اللي بتقراه من <a href="#reading">تبويب القراءة</a>.</div>'}</section>`;
}
function rEvent(a,b){
  const id=b.dataset.id,bk=id&&get(id);
  if(a==='rp'){if(bk)setPage(id,(bk.cur||0)+ +b.dataset.n,b.dataset.k);return true}
  if(a==='bdone'){if(bk){if(bk.pages&&(bk.cur||0)<bk.pages)setPage(id,bk.pages);else put(id,{...bk,status:'done',finished:key(new Date())})}return true}
  if(a==='bstart'){if(bk)put(id,{...bk,status:'reading',started:bk.started||key(new Date())});return true}
  if(a==='bagain'){if(bk)put(id,{...bk,status:'reading',cur:0,started:key(new Date()),finished:''});return true}
  if(a==='bdel'){if(bk)del(id,bk.title);return true}
  if(a==='brate'){if(bk)put(id,{...bk,rate:+b.dataset.n===bk.rate?0:+b.dataset.n});return true}
  if(a==='bq'){rOpen=rOpen===id?null:id;render();return true}
  if(a==='qdel'){if(bk){const q=[...(bk.q||[])];q.splice(+b.dataset.i,1);put(id,{...bk,q})}return true}
  return false;
}
function rSubmit(f,v){
  const t=Date.now();
  if(f.dataset.f==='book'){const st=v.status,pg=parseInt(v.pages)||0,today=key(new Date());put('b-'+uid(),{title:v.title.trim(),author:v.author.trim(),pages:pg,cat:v.cat,status:st,cur:st==='done'?pg:0,started:st==='want'?'':today,finished:st==='done'?today:'',rate:0,q:[],t});return true}
  if(f.dataset.f==='page'){const x=parseInt(v.p);if(!isNaN(x))setPage(f.dataset.id,x,f.dataset.k);return true}
  if(f.dataset.f==='quote'){const bk=get(f.dataset.id);if(bk)put(bk.k,{...bk,q:[...(bk.q||[]),{text:v.text.trim(),page:parseInt(v.page)||0}]});return true}
  return false;
}
