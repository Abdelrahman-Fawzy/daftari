/* ---------- events ---------- */
$('#main').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,k=key(day);
  if(a==='wvw'){const n=wNow(wc()),W=WN();wWW=Math.min(W,Math.max(0,(wWW??(n?Math.max(0,n.w-1):0))+ +b.dataset.v));render();return}
if(a==='wdw'){const n=wNow(wc());wDW=Math.min(WN(),Math.max(1,(wDW||(n?n.w:1))+ +b.dataset.v));render();return}
  if(kcEvent(a,b)||gdEvent(a,b)||g58Event(a,b)||rmEvent(a,b)||qlEvent(a,b)||jEvent(a,b)||yEvent(a,b)||qrEvent(a,b)||stEvent(a,b)||pEvent(a,b)||wEvent(a,b)||hEvent(a,b)||sEvent(a,b)||rEvent(a,b)||mEvent(a,b)||gEvent(a,b)||tEvent(a,b))return;
  if(a==='p')toggleP(k,b.dataset.p);
  else if(a==='m')toggleM(k,b.dataset.p);
  else if(a==='s')toggleS(k,b.dataset.s);
  else if(a==='n')toggleN(k,b.dataset.n);
  else if(a==='h')toggleH(k,b.dataset.h);
  else if(a==='pk')cycleP(b.dataset.k,b.dataset.p);
  else if(a==='nk')toggleN(b.dataset.k,b.dataset.n);
  else if(a==='sk')toggleS(b.dataset.k,b.dataset.s);
  else if(a==='ndel'){const nl=[...(cfg().nafl||NDEF)],[x]=nl.splice(+b.dataset.i,1),old=cfg().nafl;saveCfg({nafl:nl});undo=()=>saveCfg({nafl:old||NDEF});toast('اتمسحت: '+x.name,true)}
  else if(a==='nsug')addNafl(b.dataset.n);
  else if(a==='hk')toggleH(b.dataset.k,b.dataset.h);
  else if(a==='t'){const t=get(b.dataset.k);put(t.k,{...t,done:!t.done})}
  else if(a==='del'){const v=get(b.dataset.k);del(b.dataset.k,v.title||v.cat||'')}
  else if(a==='hdel'){const hs=[...cfg().habits],[h]=hs.splice(+b.dataset.i,1);const old=cfg();saveCfg({habits:hs});undo=()=>saveCfg({habits:old.habits});toast('اتمسحت العادة: '+h.name,true)}
  else if(a==='sug'){const hs=cfg().habits,n=b.dataset.n;if(hs.some(h=>h.name===n))return;if(hs.length>=20){toast('وصلت لـ ٢٠ عادة، امسح واحدة الأول');return}saveCfg({habits:[...hs,{id:'h'+uid(),name:n}]});toast('اتضافت: '+n)}
  else if(a==='wd')wToggle(b.dataset.t,b.dataset.k);
  else if(a==='wg')wToggle('gym',b.dataset.k);
  else if(a==='pw'){pw=+b.dataset.i;render()}
  else if(a==='pi'){pi=+b.dataset.i;render()}
  else if(a==='ti'){ti=+b.dataset.i;render()}
  else if(a==='gw'){gw=+b.dataset.w;render()}
  else if(a==='wreset'){if(ready){wAsk=true;render()}}
  else if(a==='wresetNo'){wAsk=false;render()}
  else if(a==='wresetYes'){if(!ready)return;wAsk=false;const ol=get('w-log'),od=get('w-days');M.delete('w-log');M.delete('w-days');render();flush('w-log');flush('w-days');undo=()=>{if(ol)put('w-log',ol);if(od)put('w-days',od)};toast('اتمسحت الأوزان والأيام',true)}
  else if(a==='sp'){sp=b.dataset.p;render()}
  else if(a==='sprev'){sa=shiftP(sp,sa,-1);render()}
  else if(a==='snext'){sa=shiftP(sp,sa,1);render()}
  else if(a==='snow'){sa=new Date();render()}
  else if(a==='reset'){if(ready){askReset=true;render();$('[data-a=resetNo]').focus()}}
  else if(a==='resetNo'){askReset=false;render()}
  else if(a==='resetYes'){if(ready)resetAll()}
  else if(a==='mprev'){month=new Date(month.getFullYear(),month.getMonth()-1,1);render()}
  else if(a==='mnext'){month=new Date(month.getFullYear(),month.getMonth()+1,1);render()}
});
$('#main').addEventListener('change',e=>{const r=e.target;
  if(qrChange(r)||mChange(r)||hChange(r)||sChange(r)||pChange(r)||wChange(r)||stChange(r))return;
  if(r.dataset.a==='rc'){const x=parseInt(r.value);if(x>0)put('rcfg',{...RC(),[r.dataset.f]:x});return}
  if(r.dataset.a==='wv'){const x=parseFloat(r.value);wSetLog(+r.dataset.w,isNaN(x)||x<=0?null:x);return}
  if(r.dataset.a==='wc'){const f=r.dataset.f,x=parseFloat(r.value);let val;
    if(f==='gym')val=r.checked;else if(f==='startDate'){if(!r.value)return;val=r.value}
    else if(f==='height')val=isNaN(x)||x<=0?0:x;
    else if(f==='weeks')val=Math.max(1,Math.min(104,Math.round(isNaN(x)||x<=0?WDEF.weeks:x)));
    else val=isNaN(x)||x<=0?WDEF[f]:x;
    if(f==='weeks'||f==='startDate')gw=null;
    wSetCfg({[f]:val});return}if(r.dataset.a==='gp'){const g=get(r.dataset.k);put(g.k,{...g,pct:+r.value})}});
$('#main').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),t=Date.now();
  if(rmSubmit(f,v)||obSubmit(f,v)||qrSubmit(f,v)||hSubmit(f,v)||sSubmit(f,v)||rSubmit(f,v)||mSubmit(f,v)||tSubmit(f,v))return;
  if(f.dataset.f==='task')put('t-'+uid(),{title:v.title.trim(),date:key(day),done:false,t});
  if(f.dataset.f==='task2')put('t-'+uid(),{title:v.title.trim(),date:v.date||'',done:false,t});
  if(f.dataset.f==='habit'){const hs=cfg().habits;if(hs.length<20)saveCfg({habits:[...hs,{id:'h'+uid(),name:v.name.trim()}]})}
  if(f.dataset.f==='nafl')addNafl(v.name.trim());
  if(f.dataset.f==='goal')put('g-'+uid(),{title:v.title.trim(),area:v.area,n:Math.max(1,parseInt(v.n)||1),cur:0,p:gP,pk:gPk(gP,gA),t});
});