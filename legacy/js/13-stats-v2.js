/* ---------- stats v2 ---------- */
const STA=[['p','الصلاة'],['q','القرآن'],['h','العادات'],['t','المهام'],['r','القراءة'],['s','المذاكرة'],['w','الصحة']];
const STW0={q:20,p:35,h:25,t:10,r:10,s:10,w:10};
const stCfg=()=>{const c=get('st-cfg')||{};return{goal:80,...c,w:{...STW0,...(c.w||{})}}};
const SCC=new Map();let _tBy=null,_sBy=null,_hasB=null,_hasS=null;
let stF=null,stT=null,stCmp='prev',stImp=null,stBk=false,stRepTxt='',stRepShow=false;
let stDn=null;
function stReset(){SCC.clear();_qrC=null;_tBy=_sBy=_hasB=_hasS=null}
function tBy(){if(!_tBy){_tBy={};list('t-').forEach(t=>{if(t.date)(_tBy[t.date]=_tBy[t.date]||[]).push(t)})}return _tBy}
function sBy(){if(!_sBy){_sBy={};sess().forEach(s=>{_sBy[s.date]=(_sBy[s.date]||0)+(+s.min||0)})}return _sBy}
const hasB=()=>_hasB==null?(_hasB=list('b-').length>0):_hasB;
const hasS=()=>_hasS==null?(_hasS=plans().length>0||sess().length>0):_hasS;
function stHealth(k,d){const c=wc(),n=wNow(c,k);if(!n)return null;const kk=n.w+'-'+n.d,dy=wdays(),nc=wCups(c),a=[];
  a.push(d.cups?Math.min(100,d.cups/nc*100):dy.water[kk]?100:0);
  a.push(d.wmin?Math.min(100,d.wmin/Math.max(1,c.walk)*100):dy.walk[kk]?100:0);
  if(d.wa)a.push(d.wa===1?100:d.wa===2?50:0);
  if(d.sl)a.push(Math.min(100,d.sl/7*100));
  return a.reduce((x,y)=>x+y,0)/a.length}
function stAreas(k){if(SCC.has(k))return SCC.get(k);const d=dayDoc(k),dt=parse(k),hs=cfg().habits.filter(h=>hSch(h,dt)),ts=tBy()[k]||[];
  const o={p:!MALE()&&(get('rd-'+k)||{}).ex?null:P.filter(([p])=>d.p&&d.p[p]).length/5*100,
   h:hs.length?hs.filter(h=>hDoneD(h,d,k)).length/hs.length*100:null,
   t:(T=>T.length?T.filter(t=>t.done).length/T.length*100:null)(ts.filter(t=>t.done||!(t.t&&key(new Date(t.t))>=k))),
   r:hasB()?Math.min(100,rDay(k)/Math.max(1,RC().daily)*100):null,
   s:hasS()?Math.min(100,(sBy()[k]||0)/Math.max(1,SC().daily)*100):null,
   w:stHealth(k,d),q:qrScore(k)};
  for(const x in SECA)if(!secOn(SECA[x]))o[x]=null;
  const w=stCfg().w;let a=0,b=0;STA.forEach(([x])=>{if(o[x]!=null&&w[x]>0){a+=o[x]*w[x];b+=w[x]}});o.score=b?Math.round(a/b):0;SCC.set(k,o);return o}
function dayScore(k){return stAreas(k).score}
/* periods */
function hRange(a){const h=hp(a);if(!h)return[new Date(a.getFullYear(),a.getMonth(),1),new Date(a.getFullYear(),a.getMonth()+1,0)];
  let s=new Date(a.getFullYear(),a.getMonth(),a.getDate()),e=new Date(s);
  for(let i=0;i<31;i++){const p=hp(add(s,-1));if(!p||p.m!==h.m)break;s=add(s,-1)}
  for(let i=0;i<31;i++){const p=hp(add(e,1));if(!p||p.m!==h.m)break;e=add(e,1)}return[s,e]}
const stPT=()=>stCmp==='year'&&sp!=='year'?'عن نفس الفترة السنة اللي فاتت':SPREV[sp];
const stSame=()=>stCmp==='year'&&sp!=='year'?'زي نفس الفترة السنة اللي فاتت':SAME[sp];
function stPrev(f,t){const n=Math.round((t-f)/864e5);
  if(stCmp==='year'&&sp!=='year'){if(sp==='hijri')return hRange(shiftP('hijri',f,-12));return[new Date(f.getFullYear()-1,f.getMonth(),f.getDate()),new Date(t.getFullYear()-1,t.getMonth(),t.getDate())]}
  if(sp==='custom'){const e=add(f,-1);return[add(e,-n),e]}
  return rng(sp,shiftP(sp,sa,-1))}
function stShift(n){if(sp==='custom'){const[f,t]=rng('custom',sa),L=Math.round((t-f)/864e5)+1;stF=key(add(f,L*n));stT=key(add(t,L*n))}else sa=shiftP(sp,sa,n);render()}
function stBuckets(f,t){const n=Math.round((t-f)/864e5)+1,tk=key(new Date());
  if(sp==='year'||n>92){const out=[];let d=new Date(f.getFullYear(),f.getMonth(),1);
    while(d<=t){const e=new Date(d.getFullYear(),d.getMonth()+1,0);out.push({ks:rDays(d<f?f:d,e>t?t:e).map(key),lab:d.toLocaleDateString('ar-EG',{month:'short'}),tip:fmtM(d),cur:key(d).slice(0,7)===tk.slice(0,7),show:true,m:1});d=new Date(d.getFullYear(),d.getMonth()+1,1)}return out}
  return rDays(f,t).map(d=>{const k=key(d),h=sp==='hijri'?hp(d):null;return{ks:[k],lab:sp==='week'?wd(d):h?ar(h.d):ar(d.getDate()),tip:fD(d)+(h?' · '+ar(h.d)+' '+HM[h.m-1]:''),cur:k===tk,show:sp==='week'||n<=10||(h?h.d:d.getDate())%5===1}})}
/* chart pieces */
function donut(items,o){const it=items.filter(x=>x.v>0),tot=it.reduce((a,x)=>a+x.v,0);if(!tot)return o.empty?`<div class="dnw"><p class="dnt">${o.title}</p><p class="note">${o.empty}</p></div>`:'';
  const R=42,C=2*Math.PI*R,gap=it.length>1?1.4:0;let off=0;
  const segs=it.map(x=>{const len=x.v/tot*C,s=`<circle r="${R}" cx="60" cy="60" fill="none" stroke="${x.c}" stroke-width="16" stroke-dasharray="${Math.max(.5,len-gap).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"><title>${x.n}: ${o.fmt(x.v)} (${ar(Math.round(x.v/tot*100))}٪)</title></circle>`;off+=len;return s}).join('');
  return `<div class="dnw"><p class="dnt">${o.title}</p><div class="dn"><svg viewBox="0 0 120 120" role="img" aria-label="${o.title}: ${it.map(x=>x.n+' '+Math.round(x.v/tot*100)+'%').join('، ')}"><g transform="rotate(-90 60 60)">${segs}</g><text x="60" y="62" text-anchor="middle" class="dnv">${o.center}</text><text x="60" y="78" text-anchor="middle" class="dns">${o.sub||''}</text></svg>
   <ul class="dnl">${it.map(x=>`<li><i style="background:${x.c}"></i><span>${x.n}</span><b>${o.fmt(x.v)}</b><small>${ar(Math.round(x.v/tot*100))}٪</small></li>`).join('')}</ul></div></div>`}
function radar(A,has){const N=A.length,cx=190,cy=125,R=88,pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/N;return[cx+Math.cos(a)*R*v/100,cy+Math.sin(a)*R*v/100]},poly=fn=>A.map((o,i)=>pt(i,fn(o)).map(n=>n.toFixed(1)).join(',')).join(' ');
  let g='';[25,50,75,100].forEach(r=>g+=`<polygon points="${A.map((o,i)=>pt(i,r).map(n=>n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--line)"/>`);
  A.forEach((o,i)=>{const[x,y]=pt(i,100),[lx,ly]=pt(i,118);g+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)"/><text x="${lx.toFixed(1)}" y="${(ly+(ly>cy+5?10:ly<cy-5?-2:4)).toFixed(1)}" text-anchor="${Math.abs(lx-cx)<8?'middle':lx>cx?'end':'start'}" direction="rtl" class="rl">${o.n} ${ar(Math.round(o.v))}٪</text>`});
  const sp2=has&&A.every(o=>o.pv!=null);
  if(sp2)g+=`<polygon points="${poly(o=>o.pv)}" fill="none" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  g+=`<polygon points="${poly(o=>o.v)}" fill="var(--c1)" fill-opacity=".16" stroke="var(--c1)" stroke-width="2" stroke-linejoin="round"/>`;
  A.forEach((o,i)=>{const[x,y]=pt(i,o.v);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="var(--c1)" stroke="var(--card)" stroke-width="2"><title>${o.n}: ${ar(Math.round(o.v))}٪${o.pv!=null?' (قبل كده '+ar(Math.round(o.pv))+'٪)':''}</title></circle>`});
  return `<svg class="radar" viewBox="0 0 380 250" role="img" aria-label="عجلة الحياة: ${A.map(o=>o.n+' '+Math.round(o.v)+'%').join('، ')}">${g}</svg><div class="leg" style="justify-content:center"><span><i style="background:var(--c1)"></i>الفترة دي</span>${sp2?`<span><i style="background:var(--mut)"></i>${stCmp==='year'&&sp!=='year'?'نفس الفترة السنة اللي فاتت':'الفترة اللي قبلها'} (منقّط)</span>`:''}</div>`}
function stMini(B,defs){const tk=key(new Date()),st=fk0();
  return defs.map(df=>{const vals=B.map(b=>{const xs=b.ks.filter(k=>k<=tk&&k>=st).map(df.f).filter(v=>v!=null);if(!xs.length)return null;const s=xs.reduce((a,c)=>a+c,0);return df.agg==='avg'?s/xs.length:s});
    const all=vals.filter(v=>v!=null);if(!all.some(v=>v>0))return '';const mx=Math.max(...all),tot=all.reduce((a,b)=>a+b,0);
    return `<div class="mini"><div class="mnh"><b>${df.n}</b><small>${df.agg==='sum'?'المجموع '+df.fmt(tot):'المتوسط '+df.fmt(tot/all.length)}</small></div><div class="mcols" role="img" aria-label="${df.n}">${vals.map((v,i)=>`<div title="${B[i].tip}: ${v==null?'—':df.fmt(v)}"><i style="height:${v?Math.max(3,v/mx*100):0}%"></i></div>`).join('')}</div><div class="mnf"><small>${B[0].tip}</small><small>أعلى ${df.fmt(mx)}</small><small>${B[B.length-1].tip}</small></div></div>`}).join('')}
function stYear(Y){const s=new Date(Y,0,1),e=new Date(Y,11,31),tk=key(new Date()),st=fk0(),pad=(s.getDay()+1)%7,g=stCfg().goal;let h='',n=0,sum=0,hit=0;
  for(let i=0;i<pad;i++)h+='<i class="off" aria-hidden="true"></i>';
  for(let d=new Date(s);d<=e;d=add(d,1)){const k=key(d);if(k>tk||k<st){h+=`<i class="${k>tk?'fut':'off'}" title="${fD(d)}"></i>`;continue}
    const v=dayScore(k);n++;sum+=v;if(v>=g)hit++;const l=v>=g?4:v>=60?3:v>=35?2:v>0?1:0;h+=`<button class="l${l}" data-a="stday" data-k="${k}" title="${fD(d)}: ${ar(v)}٪" aria-label="${fD(d)}: ${ar(v)}٪"></button>`}
  return{h,n,avg:n?Math.round(sum/n):0,hit}}
/* correlations across areas (last 120 days) */
function stCorr(){const st=fk0(),c=wc(),dy=wdays(),X=[];
  for(let i=0;i<120;i++){const k=key(add(new Date(),-i));if(k<st)break;const d=dayDoc(k),n=wNow(c,k),kk=n?n.w+'-'+n.d:null,a=stAreas(k);
    X.push({fm:!!mosq(d,'f'),sl:d.sl?d.sl>=7:null,wk:n?!!(d.wmin||dy.walk[kk]):null,rd:hasB()?rDay(k)>0:null,sd:hasS()?(sBy()[k]||0)>0:null,ad:d.wa?d.wa===1:null,
      hab:a.h,pr:P.filter(([p])=>d.p&&d.p[p]).length,smin:hasS()?(sBy()[k]||0):null,pg:hasB()?rDay(k):null})}
  const A=[['fm','صليت الفجر في المسجد','p'],['sl','نمت ٧ ساعات أو أكتر','w'],['wk','مشيت','w'],['rd','قريت','r'],['sd','ذاكرت','s'],['ad','التزمت بالأكل','w']];
  const Bm=[['hab','نسبة العادات اللي خلصتها',x=>ar(Math.round(x))+'٪','h',5],['pr','عدد الفروض',x=>arf(r1(x)),'p',.3],['smin','دقايق المذاكرة',x=>ar(Math.round(x)),'s',10],['pg','الصفحات اللي قريتها',x=>ar(Math.round(x)),'r',2]];
  const out=[];A.forEach(([a,an,aa])=>Bm.forEach(([b,bn,bf,ba,mn])=>{if(aa===ba)return;const yes=X.filter(o=>o[a]===true&&o[b]!=null),no=X.filter(o=>o[a]===false&&o[b]!=null);if(yes.length<5||no.length<5)return;
    const m=z=>z.reduce((s,o)=>s+o[b],0)/z.length,y=m(yes),n=m(no);if(Math.abs(y-n)<mn)return;const rel=n?(y-n)/n*100:999;if(Math.abs(rel)<15)return;
    out.push({rel,t:`الأيام اللي <b>${an}</b> فيها: ${bn} ${y>n?'أعلى':'أقل'} (${bf(y)} مقابل ${bf(n)} في باقي الأيام).`})}));
  return out.sort((a,b)=>Math.abs(b.rel)-Math.abs(a.rel)).slice(0,3).map(o=>o.t)}
/* records (all time) */
function stRecords(){const st=fk0(),tk=key(new Date()),wk={},mo={};let bd=null,n100=0,mp=0,mpk=null,ms=0,msk=null,mw=0,mwk=null,rs=0,rc=0,ss=0,sc=0;
  for(let d=parse(st);key(d)<=tk;d=add(d,1)){const k=key(d),v=dayScore(k);if(!bd||v>bd.v||(v===bd.v&&v<100))bd={k,v};if(v===100)n100++;
    const w=key(add(d,-((d.getDay()+1)%7)));(wk[w]=wk[w]||[]).push(v);(mo[k.slice(0,7)]=mo[k.slice(0,7)]||[]).push(v);
    const pg=rDay(k);if(pg>mp){mp=pg;mpk=k}if(pg>0){rc++;rs=Math.max(rs,rc)}else rc=0;
    const sm=sBy()[k]||0;if(sm>ms){ms=sm;msk=k}if(sm>0){sc++;ss=Math.max(ss,sc)}else sc=0;
    const wm=dayDoc(k).wmin||0;if(wm>mw){mw=wm;mwk=k}}
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,top=o=>Object.entries(o).map(([k,a])=>({k,v:Math.round(avg(a)),n:a.length})),
    bw=top(wk).filter(o=>o.n>=4).sort((a,b)=>b.v-a.v)[0],bm=top(mo).filter(o=>o.n>=10).sort((a,b)=>b.v-a.v)[0];
  const hb=cfg().habits.map(h=>({n:h.name,b:best(h.id)})).sort((a,b)=>b.b-a.b)[0],wv=wVals().filter(x=>typeof x==='number'),R=[];
  const fk=k=>fD(parse(k));
  if(bd)R.push(['أحسن يوم',ar(bd.v)+'٪',bd.v===100&&n100>1?`${ar(n100)} أيام وصلت فيها ١٠٠٪`:fk(bd.k)]);
  if(bw)R.push(['أحسن أسبوع',ar(bw.v)+'٪','أسبوع '+fk(bw.k)]);
  if(bm)R.push(['أحسن شهر',ar(bm.v)+'٪',fmtM(parse(bm.k+'-01'))]);
  R.push(['الخمسة كاملين',ar(pBest(PSF.all[0]))+' يوم','أطول سلسلة'],['الفجر في المسجد',ar(pBest(PSF.fm[0]))+' يوم','أطول سلسلة']);
  if(hb&&hb.b)R.push(['أطول سلسلة عادة',ar(hb.b)+' يوم',esc(hb.n)]);
  if(mp)R.push(['أكتر صفحات في يوم',ar(mp),fk(mpk)+` · أطول سلسلة قراءة ${ar(rs)} يوم`]);
  if(ms)R.push(['أطول مذاكرة في يوم',fH(ms),fk(msk)+` · أطول سلسلة ${ar(ss)} يوم`]);
  if(mw)R.push(['أطول مشي في يوم',ar(mw)+' دقيقة',fk(mwk)]);
  if(wv.length>1)R.push(['أقل وزن وصلته',f1(Math.min(...wv))+' كجم',`من ${f1(wv[0])} كجم`]);
  return R}
/* report card */
function stReport(lab,score,AR,rows){const gr=score>=85?'ممتاز':score>=70?'جيد جدًا':score>=55?'جيد':score>=40?'مقبول':'محتاج شغل';
  const so=[...AR].sort((a,b)=>b.v-a.v),tp=so[0],lo=so[so.length-1];
  const L=[['النسبة',`${ar(score)}٪ (${gr})`]];if(tp)L.push(['أقوى حاجة',`${tp.n} ${ar(Math.round(tp.v))}٪`]);if(lo&&lo!==tp)L.push(['محتاجة شغل',`${lo.n} ${ar(Math.round(lo.v))}٪`]);L.push(...rows);
  const nx=lo&&lo.v<100?`هدف الفترة الجاية: ${lo.n} يوصل ${ar(Math.min(100,Math.round(lo.v/5)*5+10))}٪`:'';
  stRepTxt=`كشف حساب ${lab} — دفتري اليومي\n`+L.map(([a,b])=>`• ${a}: ${b}`).join('\n')+(nx?`\n${nx}`:'');
  return `<section class="card rep"><h2>كشف حساب <small>${esc(lab)}</small></h2><div class="grade">${gr}</div>${L.slice(1).map(([a,b])=>`<p><small>${a}</small> ${b}</p>`).join('')}${nx?`<p class="nx">${nx}</p>`:''}
   <button class="btn ghost" data-a="stcopy" style="margin-top:10px">انسخ الكشف</button>${stRepShow?`<textarea class="sttx" readonly style="direction:rtl;font-family:inherit">${esc(stRepTxt)}</textarea><p class="note">النسخ التلقائي مش متاح هنا: علّم على النص وانسخه.</p>`:''}</section>`}
/* backup */
const stBackup=()=>JSON.stringify({app:'daftari',v:1,at:new Date().toISOString(),data:Object.fromEntries(M)});
function stParse(txt){try{const o=JSON.parse(txt),d=o&&o.data;if(!d||typeof d!=='object')throw 0;const ks=Object.keys(d).filter(k=>d[k]&&typeof d[k]==='object');if(!ks.length)throw 0;stImp={d,ks,at:o.at};render()}catch(_){toast('ده مش نسخة احتياطية من الدفتر')}}
function stSettings(cf){return `<section class="card"><h2>إعدادات النسبة <small>وزن كل قسم في نسبة اليوم</small></h2><div class="cfg">${STA.map(([x,n])=>`<label class="fld"><span>${n}</span><input type="number" min="0" max="100" step="5" data-a="stw" data-x="${x}" value="${cf.w[x]}"></label>`).join('')}<label class="fld"><span>هدفك للنسبة (٪)</span><input type="number" min="10" max="100" step="5" data-a="stg" value="${cf.goal}"></label></div>
   <p class="note">الأوزان نسبية، مش لازم مجموعها يبقى ١٠٠. القسم اللي مش بتستخدمه في يوم (زي إن مفيش مهام ليها تاريخ) مش بيتحسب عليك، ولو عاوز تشيل قسم خالص خلّي وزنه صفر.</p></section>`}
function stBackupCard(){return secCard()+stBackupCard0()}
function stBackupCard0(){return ySyncCard()+`<section class="card"><h2>نسخة احتياطية <small>${ar(M.size)} عنصر</small></h2><p class="note" style="margin-top:0">نزّل نسخة كل فترة، عشان لو غيّرت الجهاز أو المتصفح ترجّع كل حاجة.</p>
   <div class="chips"><button class="btn" data-a="stexp">نزّل نسخة</button><button class="btn ghost" data-a="stcpyb">انسخ النسخة</button><label class="btn ghost" style="display:inline-flex;align-items:center;cursor:pointer">رجّع من ملف<input type="file" accept=".json,application/json" data-a="stimp" hidden></label></div>
   ${stBk?`<textarea class="sttx" readonly>${esc(stBackup())}</textarea><p class="note">النسخ التلقائي مش متاح هنا: علّم على النص كله وانسخه، واحفظه في ملف.</p>`:''}
   <details style="margin-top:10px"><summary class="note" style="cursor:pointer">أو الصق نسخة متنسخة</summary><textarea class="sttx" id="stpb" placeholder="الصق النسخة هنا"></textarea><button class="btn ghost" data-a="stpaste" style="margin-top:8px">رجّعها</button></details>
   ${stImp?`<div class="reset card" role="alertdialog" aria-labelledby="stq" style="margin-top:14px"><h2 id="stq">ترجّع النسخة دي؟</h2><p>فيها ${ar(stImp.ks.length)} عنصر${stImp.at&&!isNaN(new Date(stImp.at))?` متاخدة يوم ${fD(new Date(stImp.at))}`:''}. العناصر اللي ليها نفس الاسم هتتبدل باللي في النسخة، والباقي هيفضل زي ما هو. هتقدر تتراجع خلال ٥ ثواني.</p><div class="chips"><button class="btn" data-a="stimpY">أيوه رجّعها</button><button class="btn ghost" data-a="stimpN">لأ</button></div></div>`:''}</section>`}
/* view */
function vStats(){
  const todayK=key(new Date()),[f,t]=rng(sp,sa),[pf,pt]=stPrev(f,t),s=pStats(f,t),pv=pStats(pf,pt),L=s.L,cf=stCfg();
  const nx=sp==='custom'?add(t,1):rng(sp,shiftP(sp,sa,1))[0],lab=rLabel(sp,sa);
  const head=`<div class="mhead"><h2>إحصائيات ${esc(lab)}</h2><button data-a="sprev" aria-label="الفترة اللي قبلها">›</button><button data-a="snext" aria-label="الفترة اللي بعدها" ${key(nx)>todayK?'disabled style="opacity:.35"':''}>‹</button>${sp!=='custom'&&(key(t)<todayK||key(f)>todayK)?'<button data-a="snow" style="font-size:14px;padding:0 12px">النهارده</button>':''}</div>
   <div class="seg" role="tablist">${Object.entries(SPN).map(([k,n])=>`<button role="tab" aria-selected="${sp===k}" class="${sp===k?'on':''}" data-a="sp" data-p="${k}">${n}</button>`).join('')}</div>
   <div class="stbar">${sp==='custom'?`<label class="fld"><span>من</span><input type="date" data-a="stf" value="${key(f)}" max="${todayK}"></label><label class="fld"><span>لحد</span><input type="date" data-a="stt" value="${key(t)}" max="${todayK}"></label>`:''}${sp==='year'?'':`<div class="chips"><span class="stl">قارن بـ</span><button class="chip ${stCmp!=='year'?'sel':''}" data-a="stcmp" data-v="prev">${SPREV[sp].replace('عن ','')}</button><button class="chip ${stCmp==='year'?'sel':''}" data-a="stcmp" data-v="year">نفس الفترة السنة اللي فاتت</button></div>`}</div>`;
  if(!L)return head+`<div class="card empty">${key(f)>todayK?'الفترة دي لسه مابدأتش.':'مفيش بيانات متسجلة في الفترة دي. الإحصائيات بتبدأ من أول يوم علّمت فيه حاجة.'}</div><div class="grid" style="margin-top:18px">${stBackupCard()}</div>`;
  const has=pv.L>0,PC=pc,fk=key(f),tk=key(t);
  const kp=(ti,v,u,sub,d)=>`<div><small>${ti}</small><span class="big">${v}</span>${u||''}${sub?`<br><small>${sub}</small>`:''}${d||''}</div>`;
  const avgA=(ds,x)=>{const v=ds.map(o=>stAreas(o.k)[x]).filter(v=>v!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
  const AR=STA.map(([x,n],i)=>({x,n,v:avgA(s.ds,x),pv:has?avgA(pv.ds,x):null,c:`var(--c${i+1})`})).filter(o=>o.v!=null&&cf.w[o.x]>0);
  const hit=s.ds.filter(o=>dayScore(o.k)>=cf.goal).length,B=sp==='day'?null:stBuckets(f,t);
  // hero chart
  let chart='';
  if(sp==='day'){const x=s.ds[0].x;
    chart=`<div class="dday">${AR.map(o=>`<span class="pill"><i class="sw" style="background:${o.c}"></i>${o.n}: ${ar(Math.round(o.v))}٪</span>`).join('')}</div>
     <div class="dday">${P.map(([p,n])=>`<span class="pill ${mosq(x,p)?'m':x.p[p]?'h':''}">${n}: ${mosq(x,p)?'في المسجد':x.p[p]?'في البيت':'ماصليتهاش'}</span>`).join('')}</div>
     <div class="dday">${s.n.map(o=>`<span class="pill ${o.c?'h':''}">${esc(o.n)}: ${o.c?'صليتها':'لأ'}</span>`).join('')}<span class="pill ${s.R?'h':''}">الرواتب: ${ar(s.R)} من ١٢</span></div>
     <div class="dday">${s.h.map(h=>`<span class="pill ${h.n?'h':''}">${esc(h.name)}: ${h.n?'عملتها':'لأ'}</span>`).join('')}</div>`}
  else{const st=fk0(),cols=B.map(b=>{const ks=b.ks.filter(k=>k<=todayK&&k>=st);return{...b,v:ks.length?Math.round(ks.reduce((a,k)=>a+dayScore(k),0)/ks.length):null}}),n=cols.length;
    let ma='';if(!B[0].m&&n>=10){const pts=[];cols.forEach((c,i)=>{const w=cols.slice(Math.max(0,i-6),i+1).map(x=>x.v).filter(v=>v!=null);if(c.v!=null&&w.length)pts.push(`${(100-(i+.5)/n*100).toFixed(2)},${(100-w.reduce((a,b)=>a+b,0)/w.length).toFixed(2)}`)});if(pts.length>1)ma=`<polyline class="ma" points="${pts.join(' ')}"/>`}
    chart=`<div class="cols ${B[0].m?'year':sp==='week'?'week':''}" role="img" aria-label="نسبة كل ${B[0].m?'شهر':'يوم'} في الفترة">${cols.map(c=>`<div class="col ${c.v==null?'fut':''} ${c.cur?'tod':''}" title="${c.tip}: ${c.v==null?'—':ar(c.v)+'٪'}"><i style="height:${c.v==null?0:Math.max(2,c.v)}%"></i><small>${c.show?c.lab:''}</small></div>`).join('')}<svg class="ovl" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line class="gl" x1="0" x2="100" y1="${100-cf.goal}" y2="${100-cf.goal}"/>${ma}</svg></div>
     <div class="leg"><span><i style="background:var(--teal2)"></i>نسبة ${B[0].m?'الشهر':'اليوم'}</span>${ma?'<span><i style="background:var(--ink);height:3px;vertical-align:3px"></i>متوسط آخر ٧ أيام</span>':''}<span><i style="background:var(--acc);height:3px;vertical-align:3px"></i>هدفك ${ar(cf.goal)}٪</span></div>`}
  // insights
  const WD=['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'],wk=[6,0,1,2,3,4,5].map(i=>{const o=s.ds.filter(x=>x.d.getDay()===i);return{n:WD[i],v:o.length?Math.round(o.reduce((a,x)=>a+dayScore(x.k),0)/o.length):null}});
  const wv=wk.filter(x=>x.v!=null),bD=wv.reduce((a,b)=>b.v>a.v?b:a,wv[0]),wD=wv.reduce((a,b)=>b.v<a.v?b:a,wv[0]);
  const pr=P.map(([p,n])=>({p,n,v:PC(s.pr[p],L)})),minP=pr.reduce((a,b)=>b.v<a.v?b:a,pr[0]);
  const hr=s.h.map(h=>({...h,v:Math.min(100,PC(h.n,h.s)),st:streak(h.id),b:best(h.id)})).sort((a,b)=>b.v-a.v);
  const ins=[];
  if(sp!=='day'&&L>=7&&bD&&wD&&bD.v!==wD.v)ins.push(`أحسن يوم في الأسبوع ليك هو <b>${bD.n}</b> (${ar(bD.v)}٪)، وأضعفهم <b>${wD.n}</b> (${ar(wD.v)}٪).`);
  if(sp!=='day'&&minP&&minP.v<100)ins.push(`أكتر صلاة بتفوتك في الفترة دي: <b>${minP.n}</b>، صليتها ${ar(minP.v)}٪ من الأيام.`);
  if(sp!=='day'&&hr.length&&hr[0].v>0){ins.push(`أكتر عادة ثابت عليها: <b>${esc(hr[0].name)}</b> (${ar(hr[0].v)}٪).`);const lo=hr[hr.length-1];if(hr.length>1&&lo.v<50&&lo.v<hr[0].v)ins.push(`العادة اللي محتاجة زقّة: <b>${esc(lo.name)}</b> (${ar(lo.v)}٪).`)}
  if(has){const d=s.score-pv.score,cmp=stPT().replace('عن ','من ');ins.push(d>0?`نسبتك أحسن ${cmp} بـ ${ar(d)} نقطة. كمّل كده.`:d<0?`نسبتك أقل ${cmp} بـ ${ar(-d)} نقطة. ابدأ بحاجة واحدة صغيرة النهارده.`:`نسبتك ${stSame()}.`)}
  const cor=stCorr();
  // prayer quality
  const tmN={early:0,on:0,late:0,qada:0};let prN=0,mqN=0,azN=0,khS=0,khN=0,tkN=0,qdN=0;
  s.ds.forEach(o=>{const d=o.x;P.forEach(([p])=>{if(!d.p[p])return;prN++;const tm=(d.tm||{})[p];if(tm&&tmN[tm]!=null)tmN[tm]++;if((d.az||{})[p])azN++;const kh=(d.kh||{})[p];if(kh){khS+=kh;khN++}if(mosq(d,p)){mqN++;if((d.tk||{})[p])tkN++}});qdN+=Object.values(d.qd||{}).reduce((a,b)=>a+(+b||0),0)});
  const tmR=tmN.early+tmN.on+tmN.late+tmN.qada,pP=PC(prN,L*5),pM=PC(mqN,prN),pR=PC(s.R,L*12),pH=Math.min(100,PC(s.hTot,s.hS));
  // money / study / health
  const tx=txIn(fk,tk),out=tx.filter(x=>x.type==='out'),byC={};let oth=0;out.forEach(x=>{if(XO.includes(x.cat))byC[x.cat]=(byC[x.cat]||0)+(+x.amt||0);else oth+=+x.amt||0});
  const spBy={};out.filter(x=>!x.fix).forEach(x=>spBy[x.date]=(spBy[x.date]||0)+(+x.amt||0));
  const ss=sess().filter(x=>x.date>=fk&&x.date<=tk),pls=plans(),byP={};let sOth=0;ss.forEach(x=>{const i=pls.findIndex(p=>p.k===x.plan);if(i>=0&&i<7)byP[i]=(byP[i]||0)+(+x.min||0);else sOth+=+x.min||0});
  const kg=wCurKg(),c=wc();let aN=0,aS=0,cuN=0,cuS=0,wmS=0,kcS=0,slN=0,slS=0;
  s.ds.forEach(o=>{const d=o.x;if(d.wa){aN++;aS+=d.wa===1?1:d.wa===2?.5:0}if(d.cups){cuN++;cuS+=d.cups}wmS+=d.wmin||0;kcS+=wBurn(d,kg);if(d.sl){slN++;slS+=d.sl}});
  const ts=list('t-').filter(x=>x.date&&x.date>=fk&&x.date<=tk),td=ts.filter(x=>x.done).length;
  const gs=list('g-').filter(g=>{const o=gOf(g);return o.pk>=fk&&o.pk<=tk}),ga=gAvg(gs),gd=gs.filter(g=>gProg(g)>=100).length;
  const v=wVals();let li=0;for(let i=v.length-1;i>=0;i--)if(typeof v[i]==='number'){li=i;break}
  const pg=s.ds.reduce((a,o)=>a+rDay(o.k),0),dr=s.ds.filter(o=>rDay(o.k)>0).length,bdn=list('b-').filter(b=>b.finished&&b.finished>=fk&&b.finished<=tk).length,smin=ss.reduce((a,x)=>a+(+x.min||0),0),S=mSum(tx);
  // report rows
  const rrows=[['الصلاة',`${ar(prN)} من ${ar(L*5)} فرض (${ar(mqN)} في المسجد)`]];
  if(hr.length)rrows.push(['العادات',`${ar(pH)}٪`]);if(pg)rrows.push(['القراءة',`${ar(pg)} صفحة`]);if(smin)rrows.push(['المذاكرة',fH(smin)]);if(out.length)rrows.push(['المصروف',eg(S.out)]);if(ts.length)rrows.push(['المهام',`${ar(td)} من ${ar(ts.length)}`]);if(li)rrows.push(['الوزن',`${f1(v[li])} كجم`]);
  const Y=Math.min(t.getFullYear(),new Date().getFullYear()),yr=stYear(Y),rec=stRecords();
  const MINI=B?stMini(B,[
    {n:'الصفحات اللي قريتها',agg:'sum',f:k=>hasB()?rDay(k):null,fmt:x=>ar(Math.round(x))+' صفحة'},
    {n:'المذاكرة',agg:'sum',f:k=>hasS()?(sBy()[k]||0):null,fmt:x=>fH(Math.round(x))},
    {n:'المصروف اليومي',agg:'sum',f:k=>out.length?(spBy[k]||0):null,fmt:x=>eg(x)},
    {n:'المية',agg:'avg',f:k=>dayDoc(k).cups||null,fmt:x=>arf(r1(x))+' كوباية'},
    {n:'المشي',agg:'sum',f:k=>dayDoc(k).wmin||0,fmt:x=>ar(Math.round(x))+' دقيقة'},
    {n:'النوم',agg:'avg',f:k=>dayDoc(k).sl||null,fmt:x=>arf(r1(x))+' ساعة'}]):'';
  const dMoney=donut([...XO.map((n,i)=>({n,v:byC[n]||0,c:`var(--c${i+1})`})),{n:'حاجات تانية',v:oth,c:'var(--cg)'}],{title:'المصروف حسب التصنيف',center:S.out>=10000?ar(Math.round(S.out/1000))+' ألف':ar(Math.round(S.out)),sub:'جنيه',fmt:eg});
  const dStudy=donut([...pls.slice(0,7).map((p,i)=>({n:esc(p.name||'خطة'),v:byP[i]||0,c:`var(--c${i+1})`})),{n:'مذاكرة عامة وتانية',v:sOth,c:'var(--cg)'}],{title:'المذاكرة حسب الخطة',center:arf(r1(smin/60)),sub:'ساعة',fmt:x=>fH(Math.round(x))});
  return head+`
  <section class="card"><h2>${sp==='day'?'نسبة اليوم':'متوسط يومك'} <small>${sp==='day'?'من كل الأقسام':ar(L)+' يوم · من كل الأقسام'}</small></h2>
   <div class="sbig"><span class="big" style="font-size:clamp(44px,8vw,64px)">${ar(s.score)}٪</span>${has?dl(s.score,pv.score):''}${sp==='day'?(s.score>=cf.goal?`<span class="dl up">عدّيت هدفك (${ar(cf.goal)}٪)</span>`:''):`<span class="dl">عدّيت هدفك (${ar(cf.goal)}٪) في ${ar(hit)} من ${ar(L)} يوم</span>`}</div>${chart}</section>
  <div class="grid" style="margin-top:18px">
  ${AR.length?`<section class="card"><h2>عجلة الحياة <small>متوسط كل قسم</small></h2>${AR.length>=3?radar(AR,has):''}<div style="margin-top:8px">${AR.map(o=>{const d=o.pv==null?null:Math.round(o.v)-Math.round(o.pv);return `<div class="srow"><span><i class="sw" style="background:${o.c}"></i>${o.n}${d==null?'':`<small class="dl ${d>0?'up':d<0?'dn':''}">${d?(d>0?'+':'−')+ar(Math.abs(d))+' نقطة':'زي ما هو'}</small>`}</span><div class="bar"><span style="width:${Math.round(o.v)}%;background:${o.c}"></span></div><b>${ar(Math.round(o.v))}٪</b></div>`}).join('')}</div></section>`:''}
  ${stReport(lab,s.score,AR,rrows)}
  ${ins.length||cor.length?`<section class="card ins" style="grid-column:1/-1"><h2>ملاحظات</h2>${ins.map(x=>`<p>${x}</p>`).join('')}${cor.length?`<h3 class="sh3">علاقات بين الأقسام <small>من آخر ١٢٠ يوم</small></h3>${cor.map(x=>`<p>${x}</p>`).join('')}<p class="note">دي علاقات من أرقامك، مش لازم تكون سبب ونتيجة، بس بتوريك إيه اللي بيمشي مع بعض.</p>`:''}</section>`:''}
  <section class="card"><h2>الصلاة</h2><div class="kpis">
   ${kp('الفروض',ar(pP)+'٪','',`${ar(prN)} من ${ar(L*5)}`,has?dl(pP,PC(pv.pTot,pv.L*5)):'')}
   ${kp('في المسجد',ar(pM)+'٪','',`${ar(mqN)} صلاة`,has?dl(pM,PC(pv.mTot,pv.pTot)):'')}
   ${sp==='day'?'':kp('أيام كاملة',ar(s.full),'',`من ${ar(L)} يوم`)}
   ${kp('السنن الرواتب',ar(pR)+'٪','',`${ar(s.R)} ركعة من ${ar(L*12)}`,has?dl(pR,PC(pv.R,pv.L*12)):'')}
   ${s.n.map(o=>{const po=has?pv.n.find(x=>x.id===o.id):null;return kp(esc(o.n),sp==='day'?(o.c?'✓':'—'):ar(o.c),sp==='day'?'':' يوم',sp==='day'?'':`${ar(PC(o.c,L))}٪ من الأيام`,po&&sp!=='day'?dl(PC(o.c,L),PC(po.c,pv.L)):'')}).join('')}
   ${prN?kp('في وقتها',tmR?ar(PC(tmN.early+tmN.on,tmR))+'٪':'—','',tmR?`من ${ar(tmR)} صلاة متسجّل وقتها`:'سجّل الوقت من صفحة النهارده')+kp('أذكار بعد الصلاة',ar(PC(azN,prN))+'٪','',`${ar(azN)} من ${ar(prN)}`)+(khN?kp('الخشوع',arf(r1(khS/khN)),' / ٣',`متوسط ${ar(khN)} صلاة`):'')+(mqN?kp('تكبيرة الإحرام',ar(PC(tkN,mqN))+'٪','','من صلوات المسجد'):''):''}
   ${qdN?kp('قضيت',ar(qdN),' صلاة','في الفترة دي'):''}</div>
   ${prN||L*5?`<div class="dng">${donut([{n:'في المسجد',v:mqN,c:'var(--c1)'},{n:'في البيت',v:prN-mqN,c:'var(--c3)'},{n:'ماصليتهاش',v:L*5-prN,c:'var(--cg)'}],{title:'الفروض',center:ar(pP)+'٪',sub:'صليت',fmt:x=>ar(x)+' فرض'})}${donut([{n:'أول الوقت',v:tmN.early,c:'var(--q4)'},{n:'في وقتها',v:tmN.on,c:'var(--q3)'},{n:'آخر الوقت',v:tmN.late,c:'var(--q2)'},{n:'قضاء',v:tmN.qada,c:'var(--q1)'}],{title:'وقت الصلاة',center:tmR?ar(PC(tmN.early+tmN.on,tmR))+'٪':'—',sub:'في وقتها',fmt:x=>ar(x)+' صلاة',empty:prN?'سجّل وقت كل صلاة من صفحة النهارده وهيظهر هنا.':''})}</div>`:''}
   ${sp==='day'?'':`<h3 class="sh3">كل فرض</h3>${P.map(([p,n])=>{const m=s.ds.filter(o=>mosq(o.x,p)).length,h=s.pr[p]-m,x=L-s.pr[p];return `<div class="srow"><span>${n}<small>${MALE()?`مسجد ${ar(m)} · بيت ${ar(h)}`:`صليتها ${ar(h)}`}</small></span><div class="stk" role="img" aria-label="${n}: مسجد ${m}، بيت ${h}، فاتت ${x}">${[[m,'var(--c1)','في المسجد'],[h,'var(--c3)','في البيت'],[x,'var(--cg)','ماصليتهاش']].map(([v2,cl,nm])=>v2?`<span style="flex:${v2};background:${cl}" title="${nm}: ${ar(v2)}"></span>`:'').join('')}</div><b>${ar(PC(s.pr[p],L))}٪</b></div>`}).join('')}<div class="leg"><span><i style="background:var(--c1)"></i>في المسجد</span><span><i style="background:var(--c3)"></i>في البيت</span><span><i style="background:var(--cg)"></i>ماصليتهاش</span></div>`}</section>
  ${qrStatsCard(f,t,L)}
  <section class="card"><h2>العادات <small>${ar(pH)}٪${sp==='day'?'':' في المتوسط'}</small></h2>
   ${hr.length?hr.map(h=>`<div class="srow"><span>${esc(h.name)}<small>دلوقتي ${ar(h.st)} · أحسن ${ar(h.b)}</small></span><div class="bar ${h.v<50?'warn':''}"><span style="width:${h.v}%"></span></div><b>${sp==='day'?(h.n?'✓':'—'):ar(h.v)+'٪'}</b></div>`).join(''):'<div class="empty">مفيش عادات.</div>'}
   ${sp!=='day'&&sp!=='week'?`<h3 class="sh3">حسب يوم الأسبوع</h3>${wk.map(x=>`<div class="srow"><span>${x.n}</span><div class="bar"><span style="width:${x.v||0}%;${bD&&x===bD?'background:var(--acc)':''}"></span></div><b>${x.v==null?'—':ar(x.v)+'٪'}</b></div>`).join('')}`:''}</section>
  ${MINI?`<section class="card" style="grid-column:1/-1"><h2>الأقسام ${B[0].m?'شهر بشهر':'يوم بيوم'} <small>كل رسم لوحده بمقياسه</small></h2><div class="minis">${MINI}</div></section>`:''}
  ${dMoney||dStudy?`<section class="card"><h2>فلوسك ومذاكرتك <small>في الفترة دي</small></h2><div class="dng" style="margin-top:0">${dMoney}${dStudy}</div></section>`:''}
  <section class="card"><h2>باقي الأرقام</h2><div class="kpis">
   ${kp('صفحات قريتها',ar(pg),'',sp==='day'?`هدفك ${ar(RC().daily)}`:`قريت ${ar(dr)} من ${ar(L)} يوم`)}${kp('كتب خلصتها',ar(bdn),'','في الفترة دي')}
   ${smin?kp('ذاكرت',arf(smin/60),' ساعة',`${ar(new Set(ss.map(x=>x.date)).size)} يوم`):''}
   ${tx.length?kp('صرفت',ar(Math.round(S.out)),' جنيه','')+kp('دخلك',ar(Math.round(S.inc)),' جنيه',S.sav?'وحوّشت '+eg(S.sav):'')+kp('صدقة وزكاة',ar(Math.round(S.sad+S.zak)),' جنيه',''):''}
   ${kp('المهام',ar(td),` من ${ar(ts.length)}`,ts.length?`${ar(PC(td,ts.length))}٪ خلصت`:'المهام اللي ليها تاريخ في الفترة دي')}
   ${aN?kp('الالتزام بالأكل',ar(Math.round(aS/aN*100))+'٪','',`${ar(aN)} يوم متسجّل`):''}
   ${cuN?kp('المية',arf(r1(cuS/cuN)),' كوباية',`متوسط اليوم من ${ar(wCups(c))}`):''}
   ${wmS?kp('المشي',ar(wmS),' دقيقة',`≈ ${ar(kcS)} سعرة اتحرقت`):''}
   ${slN?kp('النوم',arf(r1(slS/slN)),' ساعة','متوسط الليلة'):''}
   ${kp('الوزن دلوقتي',f1(v[li]),' كجم',`نزلت ${f1(r1(c.start-v[li]))} · فاضل ${f1(Math.max(0,r1(v[li]-c.goal)))}`)}
   ${kp('الأهداف',gs.length?ar(gd)+' من '+ar(gs.length):'—','',gs.length?`متوسط التقدّم ${ar(ga)}٪`:'مفيش أهداف بدأت في الفترة دي')}</div></section>
  <section class="card" style="grid-column:1/-1"><h2>سنة ${ar(Y).replace(/٬/g,'')} يوم بيوم <small>متوسط ${ar(yr.avg)}٪ · عدّيت هدفك ${ar(yr.hit)} يوم من ${ar(yr.n)}</small></h2>
   <div class="hm shm">${yr.h}</div>
   <div class="hml"><span>أقل</span><i style="background:var(--soft)"></i><i style="background:var(--q1)"></i><i style="background:var(--q2)"></i><i style="background:var(--q3)"></i><i style="background:var(--q4)"></i><span>أكتر · الغامق خالص = عدّيت هدفك (${ar(cf.goal)}٪)</span></div>
   <p class="note">دوس على أي يوم يفتحلك صفحته.</p></section>
  <section class="card"><h2>الأرقام القياسية <small>من أول ما بدأت</small></h2><div class="recs">${rec.map(([a,b,c2])=>`<div><small>${a}</small><b>${b}</b><span>${c2}</span></div>`).join('')}</div></section>
  ${stSettings(cf)}
  ${stBackupCard()}
  </div>`;
}
function stEvent(a,b){
  if(a==='stcmp'){stCmp=b.dataset.v;render();return true}
  if(a==='sprev'){stShift(-1);return true}
  if(a==='snext'){stShift(1);return true}
  if(a==='stday'){day=parse(b.dataset.k);go(secOn('prayer')?'prayer':'habits');return true}
  if(a==='stcopy'){const done=()=>toast('اتنسخ الكشف');try{navigator.clipboard.writeText(stRepTxt).then(done,()=>{stRepShow=true;render()})}catch(_){stRepShow=true;render()}return true}
  if(a==='stcpyb'){try{navigator.clipboard.writeText(stBackup()).then(()=>toast('اتنسخت النسخة، احفظها في مكان أمين'),()=>{stBk=true;render()})}catch(_){stBk=true;render()}return true}
  if(a==='stexp'){const fn=`daftari-${key(new Date())}.json`,txt=stBackup();
    if(stDn){stDn.save({filename:fn,data:txt}).then(r=>{if(r&&r.status==='saved')toast('اتحفظت النسخة')},e=>{const c=e&&e.code;if(c==='declined')return;if(c==='rate_limited'){toast('استنى ثانية وجرّب تاني');return}stBk=true;render();toast('الحفظ مش متاح هنا، انسخ النسخة')});return true}
    try{const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=fn;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);toast('لو الملف ما نزلش، استخدم «انسخ النسخة»')}catch(_){stBk=true;render()}return true}
  if(a==='stpaste'){const x=document.getElementById('stpb');if(x&&x.value.trim())stParse(x.value.trim());return true}
  if(a==='stimpN'){stImp=null;render();return true}
  if(a==='stimpY'){if(!stImp||!ready)return true;const old=new Map(M),ks=stImp.ks,d=stImp.d;ks.forEach(k=>M.set(k,{...d[k],k}));stImp=null;render();ks.forEach(flush);
    undo=()=>{M=new Map(old);render();ks.forEach(flush)};toast(`اترجّع ${ar(ks.length)} عنصر`,true);return true}
  if(a==='stimp')return true;
  return false}
function stChange(r){const A=r.dataset.a;
  if(A==='stf'||A==='stt'){if(!r.value)return true;if(A==='stf')stF=r.value;else stT=r.value;const[f,t]=rng('custom',sa);if(t-f>3*366*864e5){stF=key(add(t,-3*366));toast('أقصى فترة ٣ سنين')}render();return true}
  if(A==='stw'){const c=stCfg();put('st-cfg',{...c,w:{...c.w,[r.dataset.x]:Math.max(0,Math.min(100,parseInt(r.value)||0))}});return true}
  if(A==='stg'){const c=stCfg();put('st-cfg',{...c,goal:Math.max(10,Math.min(100,parseInt(r.value)||80))});return true}
  if(A==='stimp'){const f=r.files&&r.files[0];if(!f)return true;const rd=new FileReader();rd.onload=()=>stParse(String(rd.result||''));rd.onerror=()=>toast('ما قدرتش أقرا الملف');rd.readAsText(f);r.value='';return true}
  return false}

const VT=(f,g)=>()=>{if(isNew())return vOnboard();const k=key(day),t=g(k);return (t?`<div class="grid gtop">${t}</div>`:'')+f()};
const V={home:vHome,guide:vGuide,ramadan:VT(vRamadan,k=>rmActive()?rmToday(k):''),qiyam:vQiyam,jannah:vJannah,today:vToday,quran:vQuran,reading:vReading,money:vMoney,study:vStudy,weight:VT(vWeight,k=>wSet()?vWeightToday(k):''),stats:vStats,prayer:VT(vPrayer,k=>wbCard(k)+pTodayCard(k)+jmCard(k)),habits:VT(vHabits,k=>secOn('habits')&&cfg().habits.length?vHabitsToday(k):''),tasks:vTasks,goals:vGoals};

const HCOL={ramadan:'#8a6d2f',jannah:'#3f8a5a',goals:'#a2558a',p:'#2f8f6b',q:'#1f7f7a',h:'#b8892e',t:'#3f6fa8',r:'#7a5ea8',s:'#5161ad',w:'#c0634a',qiyam:'#4a5494',money:'#3d8a55'};
function vHome(){
  if(isNew())return vOnboard();
  const now=new Date(),k=key(now),d=dayDoc(k),A=stAreas(k),sc=A.score,x=pNext(),hr=now.getHours();
  const hs=cfg().habits.filter(h=>hSch(h,now)),hd=hs.filter(h=>hDoneD(h,d,k)).length;
  const ts=(tBy()[k]||[]).filter(t=>t.done||!(t.t&&key(new Date(t.t))>=k)),td=ts.filter(t=>t.done).length;
  const pn=P.filter(([p])=>d.p&&d.p[p]).length;
  const sub={p:ar(pn)+' من ٥ صلوات',q:A.q!=null&&A.q>=100?'خلصت ورد النهارده':'ورد النهارده',
    h:hs.length?ar(hd)+' من '+ar(hs.length)+' عادات':'مفيش عادات النهارده',
    t:ts.length?ar(td)+' من '+ar(ts.length)+' مهام':'مفيش مهام النهارده',
    r:ar(rDay(k))+' من '+ar(RC().daily)+' صفحة',s:ar(sBy()[k]||0)+' من '+ar(SC().daily)+' دقيقة',w:'المية والمشي والأكل'};
  const NM={p:'الصلاة',q:'القرآن',h:'العادات',t:'المهام',r:'القراءة',s:'المذاكرة',w:'الوزن والصحة'};
  const tile=(v,id,name,st,val)=>`<a class="htile" href="#${v}" style="--hc:${HCOL[id]}"><span class="hti">${ico(v)}</span><span class="htx"><b>${esc(name)}</b><small>${esc(st)}</small></span>${val==null?'':`<span class="htb"><i><u style="width:${Math.round(val)}%"></u></i><em>${ar(Math.round(val))}٪</em></span>`}</a>`;
  const tiles=[];
  if(secOn('ramadan')&&rmActive())tiles.push(tile('ramadan','ramadan','رمضان','يومك في رمضان',null));
  STA.filter(([id])=>secOn(SECA[id])).forEach(([id])=>tiles.push(tile(SECA[id],id,NM[id],sub[id],A[id])));
  if(secOn('qiyam'))tiles.push(tile('qiyam','qiyam','قيام الليل','سجّل قيامك',null));
  if(secOn('jannah'))tiles.push(tile('jannah','jannah','ابني جنتك','أعمال النهارده',null));
  if(secOn('money'))tiles.push(tile('money','money','الفلوس','سجّل مصروف النهارده',null));
  if(secOn('goals'))tiles.push(tile('goals','goals','الأهداف','أهداف الأسبوع',null));
  return `<div class="hm0">
  <div class="hbar"><div class="hlogo"><span class="hlg" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 19l9-5 9 5"/><path d="M12 14V5.5C10 4 7 3.6 4 4.2v7.6c3-.5 6 0 8 1.7"/><path d="M12 14V5.5c2-1.5 5-1.9 8-1.3v7.6c-3-.5-6 0-8 1.7"/></svg></span><div><small>${hr<12?'صباح الخير':'مساء الخير'}</small><b>دفتري اليومي</b></div></div>
   <div class="hbtn"><button type="button" class="hib hth" aria-label="غيّر الوضع فاتح أو داكن">${THIC[thCur]}</button><a class="hib" href="#guide" aria-label="الدليل">${ico('guide')}</a><a class="hib" href="#stats" aria-label="الإحصائيات">${ico('stats')}</a></div></div>
  <section class="hhero"><div class="hh1"><div class="hdt"><small>النهارده</small><b>${esc(now.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}</b><small class="hj">${esc(hijF?hijF.format(now):'')}</small></div><div class="hpc"><b>${ar(sc)}٪</b><small>إنجاز النهارده</small></div></div>
   <div class="hbar2"><i style="width:${sc}%"></i></div>
   <a class="hnext" href="#prayer"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>الصلاة الجاية: <b data-pnext>${x.nm} بعد ${inTxt(x.in)}</b></span></a></section>
  <div class="hmg">${tiles.join('')}</div>
  ${startCard(k)?`<div class="hstart">${startCard(k)}</div>`:''}</div>`}
const DAYV=['prayer','habits','weight','qiyam','jannah','ramadan'];
function secBar(){const k=key(day),isT=k===key(new Date());
  return `<div class="sbar"><a class="sbk" href="#home" aria-label="رجوع للرئيسية"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><h1>${esc(VN[view]||'')}</h1><span></span></div>`+(DAYV.includes(view)?`<div class="sday"><button type="button" class="sdb" data-sd="p" aria-label="اليوم اللي قبله">›</button><button type="button" class="sdm" data-sd="t" ${isT?'tabindex="-1"':''}><b>${isT?'النهارده · ':''}${esc(day.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}</b><small>${esc(hijF?hijF.format(day):'')}${isT?'':' · دوس ترجع للنهارده'}</small></button><button type="button" class="sdb" data-sd="n" ${isT?'disabled':''} aria-label="اليوم اللي بعده">‹</button></div>`:'')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sd]');if(!b)return;const v=b.dataset.sd;if(v==='p')$('#prev').click();else if(v==='n'){if(key(day)<key(new Date()))$('#next').click()}else if(key(day)!==key(new Date()))$('#goToday').click()});
const POPF={habit:['عادة جديدة'],task2:['مهمة جديدة'],goal:['هدف جديد'],book:['كتاب جديد'],tx:['سجّل مصروف أو دخل','مصروف أو دخل'],fx:['مصروف أو دخل ثابت'],sv:['هدف ادخار جديد'],db:['دين أو سلفة'],gm:['جمعية جديدة'],ssess:['تسجيل وقت يدوي','سجّل وقت مذاكرة'],sx:['امتحان جديد'],splan:['خطة مذاكرة جديدة'],sph:['مرحلة جديدة'],quote:['اقتباس جديد'],nafl:['نافلة جديدة']};
let popOpen=null;
function popForms(){document.querySelectorAll('#main form[data-f]').forEach(f=>{const P=POPF[f.dataset.f];if(!P||f.closest('dialog'))return;
  const id=f.dataset.f+(f.dataset.p?'-'+f.dataset.p:'')+(f.dataset.id?'-'+f.dataset.id:'');const host=f.closest('details.hadd')||f;
  const b=document.createElement('button');b.type='button';b.className='btn popb';b.dataset.pop=id;b.textContent='+ '+P[0];
  const dl=document.createElement('dialog');dl.className='psheet';dl.dataset.pid=id;dl.innerHTML='<div class="psh"><b></b><button type="button" class="pcl" aria-label="اقفل">×</button></div>';dl.querySelector('b').textContent=P[1]||P[0];
  host.replaceWith(b);b.after(dl);dl.appendChild(f);
  const sec=b.closest('section.card');if(sec&&![...sec.children].some(c=>!c.matches('h2,dialog,.popb,p.note'))){sec.classList.add('popc');sec.dataset.pf=f.dataset.f}
  dl.addEventListener('close',()=>{if(popOpen===id)popOpen=null});
  if(popOpen===id)dl.showModal()})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pop],[data-popf]');
  if(b){const d=b.dataset.pop?document.querySelector('dialog[data-pid="'+b.dataset.pop+'"]'):document.querySelector('dialog[data-pid^="'+b.dataset.popf+'"]');if(d){popOpen=d.dataset.pid;d.showModal();if(matchMedia('(hover:hover)').matches){const i=d.querySelector('form input:not([type=hidden]),form select,form textarea');if(i)i.focus()}}return}
  const c=e.target.closest('.pcl');if(c){c.closest('dialog').close();return}
  if(e.target.matches&&e.target.matches('dialog.psheet'))e.target.close()});
$('#main').addEventListener('submit',e=>{if(e.target.closest('dialog.psheet'))popOpen=null},true);
function render(){stReset();document.body.dataset.v=view;
  if(ready){const u=get('ui');if(u&&u.theme&&u.theme!==thCur)thApply(u.theme)}
  const k=key(day),isT=k===key(new Date());
  $('#dTitle').textContent=isT?'النهارده':fmtD(day);
  $('#dSub').innerHTML=(isT?'<span>'+esc(fmtD(day))+'</span><i class="hsep"> · </i>':'')+'<span class="hj2">'+esc(hijF?hijF.format(day):'')+'</span>';
  $('#goToday').style.display=isT?'none':'';
  $('#next').disabled=isT;$('#next').style.opacity=isT?.35:1;
  const s=ready?dayScore(k):0;$('#ringN').textContent=ar(s)+'٪';if(UIREADY){drawDial(k,s);uiMini(k,s)}
  if(UIREADY)navSync();document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.hash==='#'+view));if(UIREADY){uiNav();const tb=document.getElementById('tmoreB');if(tb)tb.classList.toggle('on',!!document.querySelector('#tmore a.on'))}
  if(!ready)return;
  const sl=[...document.querySelectorAll('main .mg')].map(e=>e.scrollLeft),spot=view+mkey(month);
  const cardK=c=>{const h=c.querySelector('h2');return (h&&h.firstChild?h.firstChild.textContent.trim():'')},same=render.cs&&render.cs.v===view+key(day),cst={};
  if(same)document.querySelectorAll('main .card').forEach((c,i)=>{if(c.scrollTop)cst[cardK(c)+'|'+i]=c.scrollTop});const wy=scrollY;
  GMK=!MALE();let vh;try{vh=(view!=='home'?secBar():'')+V[view]()}finally{GMK=false}if(!MALE())vh=femT(vh);$('#main').innerHTML=vh+(window.__local?'<p class="note" id="ynote">'+esc(yNote())+'</p>':'')+resetBox();
  document.querySelectorAll('main .mg').forEach((g,i)=>{if(g.scrollWidth<=g.clientWidth)return;if(spot!==render.spot){const t=g.querySelector('thead ~ tbody .tod, tbody .tod');if(t)g.scrollLeft+=t.getBoundingClientRect().left-g.getBoundingClientRect().left-g.clientWidth/2}else if(sl[i]!=null)g.scrollLeft=sl[i]});
  document.querySelectorAll('main .hm').forEach(e=>e.scrollLeft=e.scrollWidth);
  $('#main').dataset.v=view;popForms();if(UIREADY){uiTitles();uiPop()}
  render.spot=spot;
  if(same){document.querySelectorAll('main .card').forEach((c,i)=>{const t=cst[cardK(c)+'|'+i];if(t)c.scrollTop=t});if(scrollY!==wy)scrollTo(0,wy)}render.cs={v:view+key(day)};if(UIREADY&&typeof cardScr==='function')setTimeout(cardScr,80);if(UIREADY&&typeof rmTick==='function')rmTick();
  if(wro){wro.disconnect();wro=null}
  if(view==='weight'){const sv=document.getElementById('wsvg');if(sv){drawW();wro=new ResizeObserver(drawW);wro.observe(sv)}}
}
function resetBox(){
  if(!askReset)return `<div class="reset"><button class="btn danger" data-a="reset">مسح كل البيانات</button></div>`;
  return `<div class="reset card" role="alertdialog" aria-labelledby="rq"><h2 id="rq">متأكد إنك عايز تمسح كل حاجة؟</h2><p>هيتمسح كل اللي علّمته في الصلاة والعادات، وكل المهام والأهداف، وعاداتك هترجع للقايمة الأولانية. هتقدر تتراجع خلال ٥ ثواني بس.</p><div class="add" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn danger" data-a="resetYes">أيوه، امسح كل حاجة</button><button class="btn ghost" data-a="resetNo">لأ، رجوع</button></div></div>`;
}
function resetAll(){
  const old=new Map(M),ks=[...old.keys()];
  askReset=false;M=new Map();render();ks.forEach(flush);
  undo=()=>{for(const[k,v]of old){M.set(k,v);flush(k)}render()};
  toast('اتمسحت كل البيانات',true);
}
