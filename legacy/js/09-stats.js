/* ---------- stats ---------- */
let sp='month',sa=new Date();
const SPN={day:'يوم',week:'أسبوع',month:'شهر',hijri:'شهر هجري',year:'سنة',custom:'فترة'};
const SAME={day:'زي اليوم اللي قبله',week:'زي الأسبوع اللي فات',month:'زي الشهر اللي فات',year:'زي السنة اللي فاتت',hijri:'زي الشهر الهجري اللي فات',custom:'زي الفترة اللي قبلها'};
const SPREV={day:'عن اليوم اللي قبله',week:'عن الأسبوع اللي فات',month:'عن الشهر اللي فات',year:'عن السنة اللي فاتت',hijri:'عن الشهر الهجري اللي فات',custom:'عن الفترة اللي قبلها'};
function rng(p,a){const y=a.getFullYear(),m=a.getMonth();
  if(p==='day'){const d=new Date(y,m,a.getDate());return[d,d]}
  if(p==='week'){const s0=add(new Date(y,m,a.getDate()),-((a.getDay()+1)%7));return[s0,add(s0,6)]}
  if(p==='month')return[new Date(y,m,1),new Date(y,m+1,0)];
  if(p==='hijri')return hRange(a);
  if(p==='custom'){const t=stT?parse(stT):new Date(),f=stF?parse(stF):add(t,-29);return f<=t?[f,t]:[t,f]}
  return[new Date(y,0,1),new Date(y,11,31)]}
function shiftP(p,a,n){const y=a.getFullYear(),m=a.getMonth();if(p==='custom')return a;if(p==='hijri'){let d=a;for(let i=0;i<Math.abs(n);i++){const[f,t]=hRange(d);d=n<0?add(f,-1):add(t,1)}return d}return p==='day'?add(a,n):p==='week'?add(a,7*n):p==='month'?new Date(y,m+n,1):new Date(y+n,0,1)}
function rLabel(p,a){const[f,t]=rng(p,a);
  if(p==='day')return f.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  if(p==='week')return `من ${fD(f)} لـ ${fD(t)}`;
  if(p==='month')return fmtM(f);
  if(p==='hijri'){const h=hp(f);return h?`${HM[h.m-1]} ${ar(h.y).replace(/٬/g,'')} هـ`:fmtM(f)}
  if(p==='custom')return `من ${fD(f)}${f.getFullYear()!==t.getFullYear()?' '+ar(f.getFullYear()).replace(/٬/g,''):''} لـ ${fD(t)} ${ar(t.getFullYear()).replace(/٬/g,'')}`;
  return ar(f.getFullYear()).replace(/٬/g,'')}
function firstK(){let m=key(new Date());for(const k of M.keys())if(k.startsWith('d-')&&k.slice(2)<m)m=k.slice(2);return m}
function rDays(f,t){const out=[];for(let d=new Date(f);key(d)<=key(t);d=add(d,1))out.push(new Date(d));return out}
function pStats(f,t){
  const k0=firstK(),ds=rDays(f,t).filter(d=>!isFut(d)&&key(d)>=k0),L=ds.length,hs=cfg().habits,ns=NT();
  const docs=ds.map(d=>({d,k:key(d),x:dayDoc(key(d))})),cnt=fn=>docs.filter(fn).length,s={L,ds:docs};
  if(!L)return s;
  s.score=Math.round(docs.reduce((a,o)=>a+dayScore(o.k),0)/L);
  s.pr={};P.forEach(([p])=>s.pr[p]=cnt(o=>o.x.p[p]));
  s.pTot=P.reduce((a,[p])=>a+s.pr[p],0);
  s.mTot=docs.reduce((a,o)=>a+P.filter(([p])=>mosq(o.x,p)).length,0);
  s.full=cnt(o=>P.every(([p])=>o.x.p[p]));
  s.R=docs.reduce((a,o)=>a+sunR(o.x),0);
  s.n=ns.map(([id,n])=>({id,n,c:cnt(o=>nt(o.x,id))}));
  s.h=hs.map(h=>({name:h.name,id:h.id,n:cnt(o=>hSch(h,o.d)&&hDoneD(h,o.x,key(o.d))),s:h.per?Math.max(1,Math.round(L/7*h.per)):cnt(o=>hSch(h,o.d))}));
  s.hTot=s.h.reduce((a,h)=>a+h.n,0);s.hS=s.h.reduce((a,h)=>a+h.s,0);
  return s;
}
function dl(a,b){if(b==null||isNaN(b))return '';const x=a-b;if(!x)return `<span class="dl">${stSame()}</span>`;return `<span class="dl ${x>0?'up':'dn'}">${x>0?'+':'−'}${ar(Math.abs(x))}٪ ${stPT()}</span>`}