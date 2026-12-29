/* ---------- sync between devices (only when hosted, e.g. on Vercel) ---------- */
const YK='daftari-sync',YSKIP=new Set(['pomo','ui']);
let Y=(()=>{try{return JSON.parse(localStorage.getItem(YK))||{}}catch(_){return{}}})();Y.u=Y.u||{};Y.sent=Y.sent||{};
let yBusy=false,yAgain=false,yT=0,yErr='',yPend=false;
const ySave=()=>{try{localStorage.setItem(YK,JSON.stringify(Y))}catch(_){}};
const yAvail=()=>!!window.__local&&/^https?:$/.test(location.protocol);
const yLeft=()=>Object.keys(Y.u).filter(k=>!(Y.sent[k]>=Y.u[k])).length;
/* end-to-end encryption: the code never leaves the device; the server gets an id and encrypted items */
const yTE=new TextEncoder(),yTD=new TextDecoder();let yKC=null;
const yHex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const yB64=u=>{let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(t)};
const yUnB64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function yKeys(){if(yKC&&yKC.code===Y.code)return yKC;const S=window.crypto&&crypto.subtle;if(!S)throw new Error('crypto');
  const base=await S.importKey('raw',yTE.encode(Y.code),'PBKDF2',false,['deriveBits']);
  const b=new Uint8Array(await S.deriveBits({name:'PBKDF2',salt:yTE.encode('daftari-sync-v2'),iterations:150000,hash:'SHA-256'},base,768));
  return yKC={code:Y.code,id:yHex(b.slice(64,96)),aes:await S.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),mac:await S.importKey('raw',b.slice(32,64),{name:'HMAC',hash:'SHA-256'},false,['sign']),hk:new Map()}}
async function yHK(K,k){let h=K.hk.get(k);if(!h){h=yHex(await crypto.subtle.sign('HMAC',K.mac,yTE.encode(k))).slice(0,32);K.hk.set(k,h)}return h}
async function yEnc(K,o){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},K.aes,yTE.encode(JSON.stringify(o)))),u=new Uint8Array(12+ct.length);u.set(iv);u.set(ct,12);return yB64(u)}
async function yDec(K,t){const u=yUnB64(t);return JSON.parse(yTD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},K.aes,u.slice(12))))}
function yGen(){const A='abcdefghjkmnpqrstuvwxyz23456789',x=crypto.getRandomValues(new Uint8Array(20));return [...x].map((v,i)=>(i&&i%4===0?'-':'')+A[v%A.length]).join('')}
function yNorm(c){c=c.trim();const t=c.replace(/[\s-]/g,'');return /^[a-z0-9]{20}$/i.test(t)?t.toLowerCase().match(/.{4}/g).join('-'):c}
function yMark(k){if(!Y.code||k==null||YSKIP.has(k))return;Y.u[k]=Date.now();ySave();clearTimeout(yT);yT=setTimeout(ySync,1200)}
const YERR={code:'الكود لازم يكون ٨ حروف أو أكتر.',badcode:'الكود ده مش متسجل في Vercel. اطلب من صاحب الموقع يضيفه.',full:'مساحة المزامنة بتاعتك اتملت.',crypto:'المتصفح ده قديم ومش بيدعم التشفير. حدّثه وجرّب تاني.',id:'حصلت مشكلة في الكود، جرّب تاني.',nodb:'قاعدة البيانات مش متوصلة بالمشروع في Vercel (Storage ← Upstash).',db:'قاعدة البيانات مش بترد دلوقتي، هجرب تاني لوحدي.','404':'ملف المزامنة مش مرفوع. ارفع الفولدر كله ومعاه فولدر api.',net:'مفيش نت دلوقتي. هيزامن لوحده أول ما النت يرجع.'};
const yErrTxt=()=>YERR[yErr]||('حصلت مشكلة: '+yErr);
const yTime=t=>new Date(t).toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'});
function yNote(){
  if(!yAvail()||!Y.code)return 'البيانات محفوظة على الجهاز ده بس.';
  if(yBusy)return 'بيزامن…';
  if(yErr)return yErr==='net'?YERR.net:'المزامنة واقفة: '+yErrTxt();
  return Y.last?'متزامن · آخر مزامنة '+yTime(Y.last):'لسه هيزامن…';
}
function yStat(){
  const n=yLeft();
  if(yBusy)return 'بيزامن دلوقتي…';
  if(yErr)return yErrTxt();
  return (Y.last?'آخر مزامنة الساعة '+yTime(Y.last)+'.':'لسه مازامنش.')+(n?' فيه '+ar(n)+' تغيير مستني يتبعت.':' كل حاجة متبعتة.');
}
function ySyncCard(){
  if(!yAvail())return '';
  if(!Y.code)return `<section class="card ysc"><h2>المزامنة <small>نفس بياناتك على كل أجهزتك</small></h2>
   <p class="note" style="margin-top:0">بياناتك بتتشفّر على جهازك قبل ما تتبعت، ومحدش يقدر يقراها من غير الكود بتاعك، ولا حتى صاحب الموقع.</p>
   <h3 class="sh3">أول مرة؟</h3><div class="chips"><button class="btn" data-a="ygen">اعمل كود مزامنة جديد</button></div>
   <h3 class="sh3">عندك كود من جهاز تاني؟</h3><div class="yrow"><input type="text" id="ycode" placeholder="xxxx-xxxx-xxxx-xxxx-xxxx" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr" aria-label="كود المزامنة"><button class="btn ghost" data-a="ylink">وصّل</button></div>
   ${yErr?`<p class="note yerr">${esc(yErrTxt())}</p>`:''}</section>`;
  return `<section class="card ysc"><h2>المزامنة <small>${yBusy?'بيزامن…':yErr&&yErr!=='net'?'فيه مشكلة':'شغّالة'}</small></h2>
   <p class="ystat${yErr&&yErr!=='net'?' bad':''}">${esc(yStat())}</p>
   <div class="ycode"><span>الكود بتاعك</span><code dir="ltr">${yShow?esc(Y.code):'••••-••••-••••'}</code><button class="btn ghost" data-a="yshow">${yShow?'اخفيه':'اعرضه'}</button>${yShow?'<button class="btn ghost" data-a="ycopy">انسخه</button>':''}</div>
   <p class="note">اكتب نفس الكود على أي جهاز تاني بتاعك. احتفظ بيه في مكان آمن، لأنه لو ضاع محدش يقدر يرجّعه. وما تديهوش لحد: اللي معاه الكود يشوف بياناتك.</p>
   <div class="chips"><button class="btn" data-a="ynow">زامن دلوقتي</button><button class="btn ghost" data-a="yoff">وقّف المزامنة على الجهاز ده</button></div>
   ${yOffAsk?`<div class="reset card" role="alertdialog" style="margin-top:14px"><h2>توقف المزامنة هنا؟</h2><p>بياناتك هتفضل على الجهاز ده وعلى السيرفر، بس الجهاز ده مش هيبعت ولا يستلم تاني لحد ما تكتب الكود من جديد. اتأكد إن الكود معاك الأول.</p><div class="chips"><button class="btn" data-a="yoffY">أيوه وقّفها</button><button class="btn ghost" data-a="yoffN">لأ</button></div></div>`:''}</section>`;
}
let yOffAsk=false,yShow=false;
function yRefresh(){
  const n=document.getElementById('ynote');if(n)n.textContent=yNote();
  const c=document.querySelector('#main .ysc');if(c){const t=document.createElement('div');t.innerHTML=ySyncCard();if(t.firstElementChild)c.replaceWith(t.firstElementChild)}
}
function ySafeRender(){
  const a=document.activeElement;
  if(a&&a.closest&&a.closest('#main')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){if(!yPend){yPend=true;a.addEventListener('blur',()=>{yPend=false;render()},{once:true})}}
  else render();
}
const yObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
// first join only: keep both devices' entries for the same item; the server's value wins where both set one
function yMerge(a,b){const o={...a};for(const k in b)o[k]=yObj(a[k])&&yObj(b[k])?yMerge(a[k],b[k]):b[k];return o}
async function ySync(){
  if(!yAvail()||!Y.code)return;
  if(yBusy){yAgain=true;return}
  if(!navigator.onLine){yErr='net';yRefresh();return}
  yBusy=true;yErr='';yRefresh();
  let changed=0;
  try{
    if(Y.v!==2){const c=Y.code;Y={code:c,v:2,u:{},sent:{},since:0};for(const k of M.keys())if(!YSKIP.has(k))Y.u[k]=-1;ySave()}
    const K=await yKeys();
    for(let round=0;round<30;round++){
      const ks=Object.keys(Y.u).filter(k=>!(Y.sent[k]>=Y.u[k])).slice(0,400);
      const changes={},us={};for(const k of ks){const h=await yHK(K,k),v=M.get(k);us[k]=Y.u[k];changes[h]={v:{e:await yEnc(K,{k,v:v===undefined?null:v})},u:us[k]}}
      let r;try{r=await fetch('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:K.id,v:2,since:Y.since||0,changes})})}catch(_){throw new Error('net')}
      const j=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(j.error||String(r.status));
      ks.forEach(k=>{Y.sent[k]=us[k]});
      const acc=new Set(j.acc||[]);
      for(const [h,row] of Object.entries(j.rows||{})){
        if(!row||typeof row.u!=='number'||acc.has(h)||!row.v||typeof row.v.e!=='string')continue;
        let d;try{d=await yDec(K,row.v.e)}catch(_){continue}
        const k=d&&d.k;if(typeof k!=='string'||YSKIP.has(k))continue;
        if(Y.u[k]!=null&&Y.u[k]>row.u)continue;
        const cur=M.get(k);let nv=d.v==null?undefined:{...d.v,k};
        if(Y.u[k]===-1&&yObj(cur)&&yObj(nv)){const mg=yMerge(cur,nv);if(JSON.stringify(mg)!==JSON.stringify(nv)){M.set(k,mg);Y.u[k]=Date.now();changed++;continue}}
        Y.u[k]=row.u;Y.sent[k]=row.u;
        if(JSON.stringify(cur)===JSON.stringify(nv))continue;
        if(nv===undefined)M.delete(k);else M.set(k,nv);changed++;
      }
      Y.since=Math.max(0,(j.now||0)-60000);Y.last=Date.now();ySave();
      if(!yLeft())break;
    }
  }catch(e){yErr=(e&&e.message)||'error'}
  yBusy=false;
  if(changed){lsave();ySafeRender()}
  yRefresh();
  if(yAgain){yAgain=false;setTimeout(ySync,300)}
}
function yEvent(a,b){
  if(a==='ylink'){
    const c=yNorm((document.getElementById('ycode')||{}).value||'');
    if(c.length<8){yErr='code';yRefresh();return true}
    Y={code:c,v:2,u:{},sent:{},since:0};
    for(const k of M.keys())if(!YSKIP.has(k))Y.u[k]=-1;
    ySave();yErr='';render();toast('المزامنة اشتغلت');ySync();return true}
  if(a==='ygen'){Y={code:yGen(),v:2,u:{},sent:{},since:0};for(const k of M.keys())if(!YSKIP.has(k))Y.u[k]=-1;ySave();yErr='';yShow=true;render();toast('اتعمل كود جديد. اكتبه على أجهزتك التانية');ySync();return true}
  if(a==='yshow'){yShow=!yShow;yRefresh();return true}
  if(a==='ycopy'){(navigator.clipboard?navigator.clipboard.writeText(Y.code):Promise.reject()).then(()=>toast('اتنسخ الكود'),()=>toast('ما عرفتش أنسخه، اكتبه بإيدك'));return true}
  if(a==='ynow'){ySync();return true}
  if(a==='yoff'){yOffAsk=true;render();return true}
  if(a==='yoffN'){yOffAsk=false;render();return true}
  if(a==='yoffY'){yOffAsk=false;yShow=false;Y={u:{},sent:{}};ySave();yErr='';render();toast('المزامنة وقفت على الجهاز ده');return true}
  return false;
}
addEventListener('visibilitychange',()=>{if(!document.hidden)ySync()});
addEventListener('online',()=>{if(yErr==='net')yErr='';ySync()});
setInterval(()=>{if(!document.hidden)ySync()},60000);
setTimeout(ySync,700);

