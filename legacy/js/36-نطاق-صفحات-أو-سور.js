/* ---------- نطاق صفحات أو سور ---------- */
const QSNL=()=>(typeof QSN==='string'?QSN.split('،'):QSN).map(x=>x.trim());
function qrRangeFields(pre){const N=QSNL(),opt=`<option value="">—</option>${N.map((n,i)=>`<option value="${i}">${ar(i+1)}. ${n}</option>`).join('')}`;
  return `<div class="cfg"><label class="fld"><span>${pre||''}من صفحة</span><input type="number" name="pa" min="1" max="604" inputmode="numeric"></label><label class="fld"><span>لـ صفحة</span><input type="number" name="pb" min="1" max="604" inputmode="numeric"></label></div>
   <div class="cfg"><label class="fld"><span>${pre||''}من سورة</span><select name="sa">${opt}</select></label><label class="fld"><span>لـ سورة</span><select name="sb">${opt}</select></label></div>`}
function qrRangePages(v){const n=x=>parseInt(String(x||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c))),L=new Set();let a=n(v.pa),b=n(v.pb);
  if(a>0||b>0){a=a||b;b=b||a;if(a>b)[a,b]=[b,a];for(let p=Math.max(1,a);p<=Math.min(QN,b);p++)L.add(p)}
  let x=v.sa===''||v.sa==null?NaN:+v.sa,y=v.sb===''||v.sb==null?NaN:+v.sb;
  if(!isNaN(x)||!isNaN(y)){if(isNaN(x))x=y;if(isNaN(y))y=x;if(x>y)[x,y]=[y,x];for(let p=QSP[x];p<=QSE[y];p++)L.add(p)}return [...L].sort((a,b)=>a-b)}
function qrAfter(d){d=Math.ceil(d);if(d<=1)return 'بكره';if(d<61)return `بعد ${ar(d)} يوم`;const m=Math.round(d/30.4);if(m<24)return `بعد ${ar(m)} شهر`;return `بعد ${arf(Math.round(d/36.5)/10)} سنة`}

function migRsp(){if(qcfg()&&!qst().rsp){const C=qrC(),c=qcfg(),cap=Math.max(1,c.cap||20),tk0=key(new Date()),L=C.mem.filter(p=>!C.P[p].l&&!C.P[p].m).sort((a,b)=>a-b),ch={};
  L.forEach((p,i)=>{ch[p]={...C.P[p],due:key(add(parse(tk0),Math.floor(i/cap)))}});if(L.length)qrSave(ch);qrSetSt({rsp:1});_qrC=null}}
function appMigr(){if(!ready)return;try{migQcut();migRsp()}catch(e){}}
appMigr();
UIREADY=true;render();
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='localhost')addEventListener('load',()=>navigator.serviceWorker&&navigator.serviceWorker.register('/sw.js').catch(()=>{}));
$('#thBtn').onclick=()=>{const t=THORD[(THORD.indexOf(thCur)+1)%THORD.length];thApply(t);try{localStorage.setItem(THK,t)}catch(_){}if(ready)put('ui',{...(get('ui')||{}),theme:t});toast('الوضع: '+THMN[t])};
$('#prev').onclick=()=>{day=add(day,-1);month=new Date(day.getFullYear(),day.getMonth(),1);render()};
$('#next').onclick=()=>{if(key(day)<key(new Date())){day=add(day,1);month=new Date(day.getFullYear(),day.getMonth(),1);render()}};
$('#goToday').onclick=()=>{day=new Date();month=new Date(day.getFullYear(),day.getMonth(),1);render()};
function go(h){const tm=document.getElementById('tmore');if(tm)tm.hidden=true;if(h==='today')h='home';view=V[h]?h:'home';render();scrollTo(0,0);try{history.replaceState(null,'','#'+view)}catch(_){}}
function route(){let h=location.hash.slice(1);if(h==='today')h='home';view=V[h]?h:'home';render()}
document.addEventListener('click',e=>{const l=e.target.closest('a[href^="#"]');if(!l||e.ctrlKey||e.metaKey)return;e.preventDefault();e.stopPropagation();go(l.getAttribute('href').slice(1))},true);
addEventListener('hashchange',route);route();
}
