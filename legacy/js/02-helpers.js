/* ---------- helpers ---------- */
function monthDays(m){const y=m.getFullYear(),mo=m.getMonth(),n=new Date(y,mo+1,0).getDate();return Array.from({length:n},(_,i)=>new Date(y,mo,i+1))}
const isFut=d=>key(d)>key(new Date());
const dd=k=>{const d=dayDoc(k);return{...d,p:{...d.p},h:{...d.h},m:{...(d.m||{})},s:{...(d.s||{})},n:{...(d.n||{})}}};
const NDEF=[{id:'w',name:'الوتر'},{id:'q',name:'قيام الليل'}];
const NSUG=['الوتر','قيام الليل','صلاة الضحى','صلاة الإشراق','سنة الوضوء','تحية المسجد','صلاة التوبة','صلاة الاستخارة','صلاة الحاجة'];
const NT=()=>(cfg().nafl||NDEF).map(x=>[x.id,x.name]);
const nt=(d,id)=>!!(d.n&&d.n[id]);
function addNafl(n){if(!n)return;const nl=cfg().nafl||NDEF;if(nl.some(x=>x.name===n)){toast('موجودة بالفعل');return}const d=NDEF.find(x=>x.name===n);saveCfg({nafl:[...nl,{id:d?d.id:'n'+[...n].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7).toString(36),name:n}]});toast('اتضافت: '+n)}
function toggleN(k,id){const x=dd(k);x.n[id]=!x.n[id];put('d-'+k,x)}
function ntStreak(id){let d=new Date(),n=0;if(!nt(dayDoc(key(d)),id))d=add(d,-1);while(nt(dayDoc(key(d)),id)){n++;d=add(d,-1)}return n}
const sun=(d,id)=>!!(d.s&&d.s[id]);
const sunR=d=>SNL.reduce((t,x)=>t+(sun(d,x.id)?x.r:0),0);
function toggleS(k,id){const x=dd(k);x.s[id]=!x.s[id];put('d-'+k,x)}
const mosq=(d,p)=>MALE()&&!!(d.p[p]&&d.m&&d.m[p]);
function toggleP(k,p){const x=dd(k);if(x.p[p]){x.p[p]=false;x.m[p]=false}else x.p[p]=true;put('d-'+k,x)}
function toggleM(k,p){const x=dd(k);x.m[p]=!mosq(x,p);if(x.m[p])x.p[p]=true;put('d-'+k,x)}
function cycleP(k,p){const x=dd(k);if(!x.p[p]){x.p[p]=true;x.m[p]=false}else if(!x.m[p])x.m[p]=true;else{x.p[p]=false;x.m[p]=false}put('d-'+k,x)}
function toggleH(k,h){const x=dd(k);x.h[h]=!x.h[h];put('d-'+k,x)}
function saveCfg(ch){put('cfg',{...cfg(),...ch})}
function toast(msg,withUndo){if(!MALE())msg=femTxt(String(msg));$('#tmsg').textContent=msg;$('#tundo').style.display=withUndo?'':'none';$('#toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>{$('#toast').classList.remove('show');undo=null},5000)}
$('#tundo').onclick=()=>{if(undo)undo();undo=null;$('#toast').classList.remove('show')};
const mhead=(t)=>`<div class="mhead"><h2>${t} ${esc(fmtM(month))}</h2><button data-a="mprev" aria-label="الشهر اللي قبله">›</button><button data-a="mnext" aria-label="الشهر اللي بعده">‹</button></div>`;
