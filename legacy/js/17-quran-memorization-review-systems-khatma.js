/* ---------- quran: memorization, review systems, khatmas (Madani mushaf, 604 pages, 15 lines) ---------- */
const QSN='الفاتحة،البقرة،آل عمران،النساء،المائدة،الأنعام،الأعراف،الأنفال،التوبة،يونس،هود،يوسف،الرعد،إبراهيم،الحجر،النحل،الإسراء،الكهف،مريم،طه،الأنبياء،الحج،المؤمنون،النور،الفرقان،الشعراء،النمل،القصص،العنكبوت،الروم،لقمان،السجدة،الأحزاب،سبأ،فاطر،يس،الصافات،ص،الزمر،غافر،فصلت،الشورى،الزخرف،الدخان،الجاثية،الأحقاف،محمد،الفتح،الحجرات،ق،الذاريات،الطور،النجم،القمر،الرحمن،الواقعة،الحديد،المجادلة،الحشر،الممتحنة،الصف،الجمعة،المنافقون،التغابن،الطلاق،التحريم،الملك،القلم،الحاقة،المعارج،نوح،الجن،المزمل،المدثر،القيامة،الإنسان،المرسلات،النبأ،النازعات،عبس،التكوير،الانفطار،المطففين،الانشقاق،البروج،الطارق،الأعلى،الغاشية،الفجر،البلد،الشمس،الليل،الضحى،الشرح،التين،العلق،القدر،البينة،الزلزلة،العاديات،القارعة،التكاثر،العصر،الهمزة،الفيل،قريش،الماعون،الكوثر،الكافرون،النصر،المسد،الإخلاص،الفلق،الناس'.split('،');
const QSP=[1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
const QJP=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
const QL=15,QN=604,QSE=QSP.map((s,i)=>i<113?Math.max(s,QSP[i+1]-1):QN);
const QSAH=[0,4,9,16,25,36,49];// فمي بشوق: الفاتحة، المائدة، يونس، الإسراء، الشعراء، الصافات، ق
const qrLn=n=>n===1?'سطر واحد':n===2?'سطرين':n<=10?ar(n)+' سطور':ar(n)+' سطر';
const qrDN=n=>n===1?'يوم':n===2?'يومين':n<=10?ar(n)+' أيام':ar(n)+' يوم';
const qrPgN=n=>n===1?'صفحة واحدة':n===2?'صفحتين':n<=10?ar(n)+' صفحات':ar(n)+' صفحة';
const QRT={1:'متقنة',2:'فيها غلطات',3:'نسيتها'};
const QSYS={tri:['الجديد والقريب والبعيد','كل يوم: الجديد، وآخر صفحات حفظتها، وجزء من المحفوظ القديم بالدور. طريقة حلقات التحفيظ.'],
 srs:['المراجعة الذكية','كل صفحة ليها ميعاد على حسب إتقانك: المتقنة ميعادها بيبعد، واللي نسيتها بترجع بكرة.'],
 cycle:['دورة ثابتة','محفوظك كله يتراجع كل عدد أيام تختاره، مقسوم بالتساوي، ومعاه القريب كل يوم.'],
 khatm:['ختمة مراجعة (للخاتمين)','المصحف كله كل عدد أيام تختاره، ومعاه تثبيت الصفحات الضعيفة.']};
const QKD=[3,5,6,7,10,14,15,20,30];
const QAMT=[[3,'٣ سطور'],[5,'٥ سطور'],[8,'نص وش (٨ سطور)'],[15,'وش (صفحة)'],[23,'وش ونص'],[30,'وشين'],[45,'٣ أوجه'],[60,'٤ أوجه']];
const QDEF={dir:'back',amt:8,sys:'tri',near:7,far:5,cap:20,cyc:7,kd:7,km:'auto',tl:1,td:30,tm:'auto',hab:'',wk:5,kt:'div',kw:4,kr:0,rt:0};
const qcfg=()=>{const c=get('q-cfg');return c&&c.since?{...QDEF,mode:c.dir==='none'&&c.sys==='khatm'?'khatim':'hifz',...c}:null};
const qst=()=>get('q-st')||{};
let _qrC=null,qrOpen=null,qrSel={},qrSetOpen=false,qrMapOpen=false;
const qrJ=p=>{let j=30;while(j>1&&QJP[j-1]>p)j--;return j};
const qrJR=j=>[QJP[j-1],j<30?QJP[j]-1:QN];
function qrSur(p){const o=[];for(let i=0;i<114;i++){if(QSP[i]>p)break;if(QSE[i]>=p||QSP[i]===p)o.push(i)}return o}
const qrPN=p=>qrSur(p).map(i=>QSN[i]).join('، ');
function qrRN(a,b){const s=qrSur(a)[0],e=qrSur(b).slice(-1)[0];return s===e?QSN[s]:`${QSN[s]} لـ ${QSN[e]}`}
function qrJN(a,b){const x=qrJ(a),y=qrJ(b);return x===y?`الجزء ${ar(x)}`:`الأجزاء ${ar(x)}–${ar(y)}`}
const qrDays=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const _qo={};
function qrOrder(dir){if(_qo[dir])return _qo[dir];const o=[],seen=new Set(),idx=[...Array(114).keys()];if(dir!=='fwd')idx.reverse();
  idx.forEach(i=>{for(let p=QSP[i];p<=QSE[i];p++)if(!seen.has(p)){seen.add(p);o.push(p)}});return _qo[dir]=o}
function qrC(){if(_qrC)return _qrC;const P={};for(let j=1;j<=30;j++){const d=get('qp-'+j);if(d&&d.p)for(const p in d.p)P[p]=d.p[p]}
  const ks=Object.keys(P).map(Number),mem=ks.filter(p=>P[p].s===2).sort((a,b)=>a-b);
  return _qrC={P,mem,memSet:new Set(mem),lrn:ks.filter(p=>P[p].s===1)}}
const qrPg=p=>qrC().P[p]||null;
const qrWeak=o=>!!o&&o.s===2&&(o.r===3||o.r===2);
function qrSave(ch){const by={};for(const p in ch){const j=qrJ(+p);(by[j]=by[j]||{})[p]=ch[p]}
  for(const j in by){const id='qp-'+j,d=get(id)||{p:{}},np={...d.p};for(const p in by[j]){if(by[j][p])np[p]=by[j][p];else delete np[p]}M.set(id,{p:np,k:id});flush(id)}_qrC=null}
const qrDay=k=>{const d=dayDoc(k);return d.q?JSON.parse(JSON.stringify(d.q)):{}};
function qrSetDay(k,q,extra){const x=dd(k);x.q=q;if(extra)extra(x);M.set('d-'+k,{...x,k:'d-'+k});flush('d-'+k)}
function qrSetSt(o){M.set('q-st',{...qst(),...o,k:'q-st'});flush('q-st')}
function qrRate(p,r,k){const o={...(qrPg(p)||{})},iv=o.iv||1;o.s=2;
  o.iv=r===1?Math.min(90,Math.max(2,Math.round(iv*2.2))):r===2?Math.max(1,Math.round(iv*.5)):1;
  o.l=k;o.due=key(add(parse(k),o.iv));o.r=r;o.ok=(o.ok||0)+(r===1?1:0);o.bad=(o.bad||0)+(r===2?1:0);o.miss=(o.miss||0)+(r===3?1:0);return o}
/* khatma division: by surah (فمي بشوق) for 7 days, by juz when the days divide 30, else equal pages */
function qrDiv(N,m){N=Math.max(1,Math.min(120,N|0));const a=[];
  if((m==='sahaba'||m==='auto')&&N===7)QSAH.forEach((s,i)=>a.push([QSP[s],i<6?QSP[QSAH[i+1]]-1:QN]));
  else if((m==='juz'||m==='auto')&&30%N===0){const g=30/N;for(let i=0;i<N;i++)a.push([QJP[i*g],i<N-1?QJP[(i+1)*g]-1:QN])}
  else for(let i=0;i<N;i++)a.push([1+Math.round(i*QN/N),Math.round((i+1)*QN/N)]);return a}
const QKM={auto:'تلقائي',sahaba:'تحزيب الصحابة «فمي بشوق» (٧ أيام)',juz:'بالأجزاء',pages:'صفحات متساوية'};
function qrKmName(N,m){const x=m==='auto'?(N===7?'sahaba':30%N===0?'juz':'pages'):m;return x==='sahaba'&&N!==7?'صفحات متساوية':x==='juz'&&30%N?'صفحات متساوية':QKM[x]}
function qrKState(o,N,k){o=o||{};N=Math.max(1,N);let s=o.s||k,dn=Array.isArray(o.dn)?[...o.dn]:[...Array(Math.min(N,o.pos||0)).keys()];const R=new Set(o.rest||[]),dates=[];let i=0;
  if(s>k)return{s,i:0,pos:0,dn:[],miss:[],dates:[],behind:0,today:true,wait:true,rest:false,n:o.n||0,h:o.h||[]};
  for(let x=parse(s);key(x)<k;x=add(x,1)){const kx=key(x);if(R.has(kx))continue;dates[i]=kx;i++;if(i>=N){s=key(add(x,1));i=0;dn=[];dates.length=0}}
  dates[i]=k;const miss=[];for(let j=0;j<i;j++)if(!dn.includes(j))miss.push(j);
  return{s,i,pos:i,dn,miss,dates,behind:miss.length,today:dn.includes(i),rest:R.has(k),n:o.n||0,h:o.h||[]}}
function qrKMark(f,N,k,j,ex){const st=qst(),K=qrKState(st[f],N,k);if(K.wait)return false;const dn=[...new Set([...K.dn,j])];let o={...(st[f]||{}),...(ex||{}),s:K.s,dn};delete o.pos;let fin=false;
  if(dn.length>=N){o={s:key(add(parse(k),1)),dn:[],pg:0,n:(K.n||0)+1,h:[...K.h,k],rest:[]};fin=true}qrSetSt({[f]:o});return fin}
const qrDayLbl=k=>parse(k).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
function qrMissHtml(c,K){return `<div class="qg qmiss"><div class="qgh"><b>أوراد فاتتك</b><small>${K.miss.length===1?'ورد واحد':ar(K.miss.length)+' أوراد'} من الختمة دي</small></div>${K.miss.map(j=>{const D=qrKDay(c,j,K);return `<div class="qmr"><p class="qtx"><b>ورد ${qrDayLbl(K.dates[j])}</b><br>${D.txt}</p><button class="btn ghost" data-a="qrkm" data-i="${j}">راجعته ✓</button></div>`}).join('')}<p class="note" style="margin-top:6px">كل يوم ليه ورده: ورد النهارده فوق، واللي فاتك هنا تعوّضه وقت ما تقدر.</p></div>`}
function qrSplit(a,b){const n=b-a+1;if(n<5)return null;return P.map(([p,nm],i)=>{const x=a+Math.round(i*n/5),y=a+Math.round((i+1)*n/5)-1;return[nm,x,y]})}
/* the plan for a day */
function qrNear(c,k){const C=qrC(),L=C.mem.filter(p=>C.P[p].m&&C.P[p].m<k).sort((a,b)=>C.P[b].m<C.P[a].m?-1:C.P[b].m>C.P[a].m?1:b-a).slice(0,c.near);
  if(L.length<c.near&&C.mem.length){const S=new Set(L),ord=qrOrder(c.dir==='fwd'?'fwd':'back'),fr=ord.find(p=>!C.memSet.has(p));
    const cand=fr==null?[...C.mem]:c.dir==='fwd'?C.mem.filter(p=>p<fr).sort((a,b)=>b-a):C.mem.filter(p=>p>fr).sort((a,b)=>a-b);
    for(const p of cand){if(L.length>=c.near)break;if(!S.has(p)&&!(C.P[p].m&&C.P[p].m>=k)){L.push(p);S.add(p)}}}
  return L.sort((a,b)=>a-b)}
function qrFarList(c,k){const nr=new Set(qrNear(c,k));return qrC().mem.filter(p=>!nr.has(p))}
function qrFar(c,k){const L=qrFarList(c,k);if(!L.length)return{pages:[],L,wrap:false};const n=c.sys==='cycle'?Math.ceil(L.length/Math.max(1,c.cyc)):Math.min(L.length,c.far);
  let i=L.findIndex(p=>p>(qst().fpp||0));if(i<0)i=0;const pages=[];for(let x=0;x<n;x++)pages.push(L[(i+x)%L.length]);return{pages,L,wrap:i+n>=L.length}}
function qrSrs(c,k){const C=qrC(),nr=new Set(qrNear(c,k)),due=C.mem.filter(p=>!nr.has(p)&&(C.P[p].due||k)<=k).sort((a,b)=>(C.P[a].due||'')<(C.P[b].due||'')?-1:(C.P[a].due||'')>(C.P[b].due||'')?1:a-b);
  return{pages:due.slice(0,c.cap),more:Math.max(0,due.length-c.cap)}}
function qrWeakDue(c,k,skip){const C=qrC();return C.mem.filter(p=>qrWeak(C.P[p])&&(C.P[p].due||k)<=k&&!skip.has(p)).slice(0,c.wk)}
function qrNewPlan(c){if(c.dir==='none'||!c.amt)return null;const C=qrC(),ord=qrOrder(c.dir),st=qst();
  let cur=st.cur&&!C.memSet.has(st.cur.p)?{...st.cur}:null;
  if(!cur){const p=ord.find(x=>!C.memSet.has(x));if(!p)return null;cur={p,l:(C.P[p]&&C.P[p].s===1&&C.P[p].ln)||0}}
  const segs=[];let i=ord.indexOf(cur.p),l=cur.l,left=c.amt;
  while(left>0&&i>=0&&i<ord.length){const p=ord[i],take=Math.min(left,QL-l);segs.push({p,a:l+1,b:l+take});left-=take;l+=take;
    if(l>=QL){i++;while(i<ord.length&&C.memSet.has(ord[i]))i++;l=0}}
  return segs.length?{segs,lines:c.amt-left}:null}
const QJU=20;
function qrUnits(c){const C=qrC();let U;if(C.mem.length===QN)U=[...Array(30)].map((_,j)=>{const [a,b]=qrJR(j+1),L=[];for(let p=a;p<=b;p++)L.push(p);return L});else{U=[];for(let i=0;i<C.mem.length;i+=QJU)U.push(C.mem.slice(i,i+QJU))}return c.kr?U.reverse():U}
function qrKN(c){return c.kt==='slide'?Math.max(1,qrUnits(c).length):c.kd}
function qrKDesc(c){return c.kt==='slide'?`${ar(c.kw)} أجزاء في اليوم بالتكرار · الختمة في ${qrDN(qrKN(c))}`:`ختمة كل ${qrDN(c.kd)} · ${qrKmName(c.kd,c.km)}`}
function qrKDay(c,i,K){const C=qrC(),full=C.mem.length===QN,N=qrKN(c);i=i%N;
  if(c.kt==='slide'){const U=qrUnits(c),n=U.length,W=Math.min(Math.max(1,c.kw),n),ids=[];for(let x=0;x<W;x++)ids.push((i+x)%n);
    const nm=x=>full?ar(qrJ(U[x][0])):ar(x+1),w=full?'الجزء':'المجموعة';
    let txt=`${full?'الأجزاء':'المجموعات'} ${ids.map(nm).join(' و')}`;if(!full)txt+=` (صفحات ${ids.map(x=>ar(U[x][0])+'–'+ar(U[x][U[x].length-1])).join('، ')})`;
    if(W>1&&((K&&K.n)||i>=W-1))txt+=`<br><small class="note">${w} ${nm(ids[W-1])} داخل جديد، و${w} ${nm(ids[0])} آخر مرة ليه في الختمة دي</small>`;
    return{pages:ids.flatMap(x=>U[x]),txt,sub:`${ar(i+1)} من ${ar(N)} · التكرار: ${ar(W)} ${W<=10?'أجزاء':'جزء'} في اليوم`}}
  const ii=c.kr?N-1-i:i;let a,b,pages=[];
  if(full){[a,b]=qrDiv(N,c.km)[ii];for(let p=a;p<=b;p++)pages.push(p)}else{const L=C.mem,x=Math.round(ii*L.length/N),y=Math.round((ii+1)*L.length/N);pages=L.slice(x,y);a=pages[0];b=pages[pages.length-1]}
  return{pages,txt:pages.length?qrRangeTxt(pages)+' · '+qrJN(a,b):'',sub:`${ar(i+1)} من ${ar(N)} · ${full?qrKmName(N,c.km):'محفوظك مقسوم بالتساوي'}`}}
function qrSplitL(L){if(L.length<5)return null;return P.map(([p,nm],i)=>[nm,L[Math.round(i*L.length/5)],L[Math.round((i+1)*L.length/5)-1]])}
function qrRand(k,n,L){let h=0;for(const ch of k)h=(h*31+ch.charCodeAt(0))>>>0;const A=[...L],o=[];while(o.length<n&&A.length){h=(h*1103515245+12345)>>>0;o.push(A.splice(h%A.length,1)[0])}return o.sort((a,b)=>a-b)}
function qrGroups(c,k){const G=[],C=qrC(),q=qrDay(k),done=q.g||{};
  if(c.sys!=='khatm'){const nr=qrNear(c,k);if(nr.length)G.push({id:'q',t:'القريب',sub:`آخر ${qrPgN(nr.length)} حفظتها`,pages:done.q||nr})}
  if(c.sys==='tri'||c.sys==='cycle'){const F=qrFar(c,k);if(F.pages.length||done.f)G.push({id:'f',t:c.sys==='cycle'?'دورة المراجعة':'البعيد',sub:c.sys==='cycle'?`محفوظك كله كل ${qrDN(c.cyc)}`:`${qrPgN(c.far)} بالدور`,pages:done.f||F.pages,wrap:F.wrap})}
  if(c.sys==='srs'){const S=qrSrs(c,k);if(S.pages.length||done.s)G.push({id:'s',t:'المراجعة الذكية',sub:S.more?`فيه ${qrPgN(S.more)} متأخرة كمان`:'الصفحات اللي جه ميعادها',pages:done.s||S.pages})}
  if(c.sys==='khatm'&&C.mem.length){const N=qrKN(c),K=qrKState(qst().kh,N,k),dk0=done.k,dk=dk0&&(K.wait||dk0.i%N===K.i)?dk0:null;
    if(K.wait&&!dk)G.push({id:'k',t:'ورد المراجعة',sub:'الختمة الجاية تبدأ بكره',pages:[],txt:'ختمت ختمة المراجعة، ربنا يتقبّل.',i:0,big:true,K,dn:true});
    else{const i=dk?dk.i%N:K.i,D=qrKDay(c,i,K);G.push({id:'k',t:'ورد المراجعة',sub:D.sub,pages:dk?dk.p:D.pages,txt:D.txt,i,big:true,K,dn:!!dk})}}
  const used=new Set(G.flatMap(g=>g.pages));
  if(c.rt>0&&C.mem.length){const pk=done.r||qrRand(k,c.rt,C.mem.filter(p=>!used.has(p)));if(pk.length){G.push({id:'r',t:'تسميع عشوائي',sub:'سمّع من غير ما تبص، أو خلّي حد يسمّعلك',pages:pk,txt:pk.map(p=>'صفحة '+ar(p)+' ('+esc(qrPN(p))+')').join('، ')});pk.forEach(p=>used.add(p))}}
  if(c.sys!=='srs'){const w=done.w||qrWeakDue(c,k,used);if(w.length)G.push({id:'w',t:'تثبيت الضعيف',sub:'صفحات غلطت فيها أو نسيتها',pages:w})}
  G.forEach(g=>g.done=g.id==='k'?!!g.dn:!!done[g.id]);return G}
/* actions */
function qrToastDone(before){const C=qrC();
  for(let j=1;j<=30;j++){const [a,b]=qrJR(j);let all=true,was=true;for(let p=a;p<=b;p++){if(!C.memSet.has(p))all=false;if(!before.has(p))was=false}if(all&&!was){toast(`ما شاء الله! ختمت حفظ الجزء ${ar(j)} 🎉`);return}}
  for(let i=0;i<114;i++){let all=true,was=true;for(let p=QSP[i];p<=QSE[i];p++){if(!C.memSet.has(p))all=false;if(!before.has(p))was=false}if(all&&!was){toast(`ما شاء الله! ختمت حفظ سورة ${QSN[i]}`);return}}
  if(C.mem.length===QN&&before.size<QN)toast('ألف مبروك! ختمت حفظ القرآن كله 🎉')}
function qrLearn(k,n){const c=qcfg();if(!c||!(n>0))return;const C=qrC(),before=new Set(C.memSet),ord=qrOrder(c.dir==='none'?'back':c.dir),st=qst();
  let cur=st.cur&&!C.memSet.has(st.cur.p)?{...st.cur}:null;
  if(!cur){const p=ord.find(x=>!C.memSet.has(x));if(!p){toast('إنت حافظ المصحف كله، ما شاء الله');return}cur={p,l:(C.P[p]&&C.P[p].ln)||0}}
  const ch={};let i=ord.indexOf(cur.p),l=cur.l,left=n;
  while(left>0&&i<ord.length){const p=ord[i],take=Math.min(left,QL-l);left-=take;l+=take;
    if(l>=QL){ch[p]={...(C.P[p]||{}),s:2,m:k,l:k,iv:1,due:key(add(parse(k),1)),ln:QL};i++;while(i<ord.length&&C.memSet.has(ord[i]))i++;l=0}
    else ch[p]={...(C.P[p]||{}),s:1,ln:l}}
  qrSave(ch);qrSetSt({cur:i<ord.length?{p:ord[i],l}:null});
  const q=qrDay(k);q.nw=(q.nw||0)+n;qrSetDay(k,q);render();
  toast(`اتسجّل ${qrLn(n)} حفظ`);qrToastDone(before)}
function qrCommit(k,gid){const c=qcfg();if(!c)return;const g=qrGroups(c,k).find(x=>x.id===gid);if(!g||g.done)return;
  const q=qrDay(k);q.g=q.g||{};q.rv=q.rv||{};const ch={};
  {const sn={p:{}};g.pages.forEach(p=>{if(!q.rv[p])sn.p[p]=qrPg(p)||null});const S=qst();if(gid==='k')sn.kh=JSON.parse(JSON.stringify(S.kh||{}));if(gid==='f')sn.st={fpp:S.fpp,fcn:S.fcn,fch:S.fch};q.gu={...(q.gu||{}),[gid]:sn}}
  g.pages.forEach(p=>{if(q.rv[p])return;const r=qrSel[p]||1;q.rv[p]=r;ch[p]=qrRate(p,r,k);delete qrSel[p]});
  if(gid==='k'){q.g.k={i:g.i,p:g.pages};if(qrKMark('kh',qrKN(c),k,g.i))setTimeout(()=>toast(`ختمة مراجعة كاملة! دي رقم ${ar(qst().kh.n)} 🎉`),50)}
  else q.g[gid]=g.pages;
  if(gid==='f'&&g.pages.length){const last=g.wrap?g.pages[g.pages.length-1]:Math.max(...g.pages);const o={fpp:last};
    if(g.wrap){o.fcn=(qst().fcn||0)+1;o.fch=[...(qst().fch||[]),k];setTimeout(()=>toast(`خلصت دورة مراجعة كاملة لمحفوظك! دي رقم ${ar(o.fcn)}`),50)}qrSetSt(o)}
  qrSave(ch);qrSetDay(k,q);render();const bad=g.pages.filter(p=>q.rv[p]>1).length;toast(bad?`اتسجّلت المراجعة · ${qrPgN(bad)} هترجعلك قريب`:'اتسجّلت المراجعة، بارك الله فيك')}
function qrUncommit(k,gid){const q=qrDay(k),sn=(q.gu||{})[gid];if(!sn){toast('المراجعة دي اتسجّلت قبل التحديث، مش هينفع تتلغي');return}
  const ch={};for(const p in sn.p){ch[p]=sn.p[p];if(q.rv)delete q.rv[p]}qrSave(ch);
  if(q.g)delete q.g[gid];if(sn.kh)qrSetSt({kh:sn.kh});if(sn.st)qrSetSt(sn.st);delete q.gu[gid];qrSetDay(k,q);stReset();render();toast('اتلغت، المراجعة رجعت زي ما كانت')}
function qrRateNow(k,p,r){const q=qrDay(k);q.rv=q.rv||{};q.rv[p]=r;qrSave({[p]:qrRate(p,r,k)});qrSetDay(k,q);render();toast(`صفحة ${ar(p)}: ${QRT[r]}`)}
function qrInPrayer(k,id,pages){const q=qrDay(k);q.rv=q.rv||{};q.pr=[...(q.pr||[]),...pages];const ch={};pages.forEach(p=>{if(!q.rv[p]){q.rv[p]=1;ch[p]=qrRate(p,1,k)}});
  qrSave(ch);qrSetDay(k,q,x=>{x.n={...(x.n||{}),[id]:true}});render();const nm=(NT().find(([i])=>i===id)||[])[1]||'الصلاة';toast(`اتسجّلت مراجعة في ${nm}`)}
function qrTil(k,pg,j){const c=qcfg();if(!c)return;const N=c.td,D=qrDiv(N,c.tm),T=qrKState(qst().t,N,k);if(T.wait)return;const idx=j!=null?j:T.i,[a,b]=D[idx];
  if(j==null&&pg!=null&&pg<b){const o={...(qst().t||{}),s:T.s,dn:T.dn,pg};delete o.pos;qrSetSt({t:o});render();return}
  const q=qrDay(k);if(j==null)q.td=[...(q.td||[]),idx];else q.tmk=[...(q.tmk||[]),idx];
  const fin=qrKMark('t',N,k,idx,j==null?{pg:0}:{});qrSetDay(k,q);
  if(c.hab&&j==null){const h=hById(c.hab);if(h&&!hDone(h,k))hSetV(k,h.id,h.n||1)}
  render();toast(fin?`ختمة تلاوة كاملة! دي رقم ${ar(qst().t.n)} 🎉`:j==null?'تقبّل الله، خلصت ورد التلاوة':'تقبّل الله، اتسجّل الورد اللي فاتك')}
function qrMark(pages,s,k){const C=qrC(),before=new Set(C.memSet),ch={},c=qcfg()||QDEF,spread=Math.max(1,Math.ceil(pages.length/Math.max(1,c.cap||20)));
  pages.forEach((p,i)=>{if(s===0){ch[p]=null;return}const o={...(C.P[p]||{})};o.s=s;if(s===2){if(!o.m)o.m='';o.ln=QL;if(!o.due){o.iv=o.iv||3;o.due=key(add(parse(k),Math.floor(i/Math.max(1,c.cap||20))))}}else{o.ln=o.ln&&o.ln<QL?o.ln:0}ch[p]=o});
  qrSave(ch);const st=qst();if(st.cur&&pages.includes(st.cur.p))qrSetSt({cur:null});render();if(s===2)qrToastDone(before)}
/* numbers for the page and stats */
function qrStreak(){let d=new Date(),n=0;if(!(qrDay(key(d)).nw>0))d=add(d,-1);for(let i=0;i<2000;i++){const x=qrDay(key(d));if(x.nw>0)n++;else if(!x.rn)break;d=add(d,-1)}return n}
function qrBestStreak(){const ks=list('d-').filter(x=>x.q&&x.q.nw>0).map(x=>x.k.slice(2)).sort();let b=0,c=0,prev=null;ks.forEach(k=>{c=prev&&qrDays(prev,k)===1?c+1:1;b=Math.max(b,c);prev=k});return b}
function qrPace(){let s=0;const t=new Date();for(let i=0;i<30;i++)s+=qrDay(key(add(t,-i))).nw||0;return s/30}
function qrScore(k){const c=qcfg();if(!c||k<c.since)return null;const q=dayDoc(k).q||{},a=[];
  if(c.dir!=='none'&&c.amt&&qrC().mem.length<QN&&!q.rn)a.push(Math.min(100,(q.nw||0)/c.amt*100));
  if(!q.rr)a.push(q.g&&Object.keys(q.g).length?100:q.rv&&Object.keys(q.rv).length?60:0);
  if(c.tl)a.push(q.td&&q.td.length?100:0);if(!a.length)return null;return a.reduce((x,y)=>x+y,0)/a.length}