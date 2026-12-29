/* ---------- تعديل الأجزاء المحفوظة ---------- */
let qrJzOpen=false,wKcOpen=false;
function qrJuzCard(){const C=qrC();
  return `<section class="card" style="grid-column:1/-1"><details id="qrjz" ${qrJzOpen?'open':''}><summary><h2 style="display:inline">عدّل الأجزاء المحفوظة</h2></summary>
   <p class="note">علّم الأجزاء اللي حافظها كاملة، وشيل العلامة من أي جزء علّمته بالغلط، وبعدين دوس «احفظ التعديل». الجزء اللي حافظ بعضه مكتوب تحته «بعضه»، ولو علّمته هيتحسب محفوظ كله.</p>
   <form data-f="qrjuz"><div class="qjch">${[...Array(30)].map((_,i)=>{const j=i+1,[a,b]=qrJR(j);let m=0;for(let p=a;p<=b;p++)if(C.memSet.has(p))m++;const w=m===b-a+1?'f':m?'p':'n';
     return `<label class="${w==='p'?'qjp':''}"><input type="checkbox" name="j" value="${j}" data-w="${w}" ${w==='f'?'checked':''}><span>${ar(j)}${w==='p'?'<small>بعضه</small>':''}</span></label>`}).join('')}</div>
   <h3 class="sh3">أو من صفحة لصفحة، أو من سورة لسورة</h3>${qrRangeFields()}
   <label class="fld" style="max-width:320px"><span>الصفحات دي</span><select name="rs"><option value="2">حافظها</option><option value="0">مش حافظها (شيلها)</option></select></label>
   <div class="chips" style="margin-top:10px"><button class="btn">احفظ التعديل</button></div></form>
   </details></section>`}
addEventListener('toggle',e=>{const t=e.target;if(!t||!t.id)return;if(t.id==='qrjz')qrJzOpen=t.open;if(t.id==='wkc')wKcOpen=t.open},true);
