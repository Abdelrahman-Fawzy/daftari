/* ---------- UI: icons, day dial, bottom bar, compact bar, tap feedback ---------- */
const ICO={today:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 prayer:'<path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z"/><path d="M18.5 6.5l.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.2.7.2-1.4-1-1 1.4-.2z"/>',
 habits:'<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4.5h-4.5"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 weight:'<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M7.5 10a6 6 0 0 1 9 0"/><path d="M12 10.5l1.6-2.2"/>',
 reading:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5V20"/>',
 study:'<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5V16c1.5 1.4 3.5 2.2 5.5 2.2s4-.8 5.5-2.2v-4.5"/><path d="M21.5 9.5V15"/>',
 money:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.5h18"/><path d="M16 14.5h2"/>',
 tasks:'<path d="M10 6.5h10M10 12h10M10 17.5h10"/><path d="M3.8 6.5l1.2 1.2 2.2-2.4M3.8 12l1.2 1.2 2.2-2.4M3.8 17.5l1.2 1.2 2.2-2.4"/>',
 goals:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
 stats:'<path d="M3.5 20h17"/><path d="M6.5 20v-6M11 20V6M15.5 20v-9M20 20V9.5"/>',
 quran:'<path d="M3 19l9-5 9 5"/><path d="M12 14V5.5C10 4 7 3.6 4 4.2v7.6c3-.5 6 0 8 1.7"/><path d="M12 14V5.5c2-1.5 5-1.9 8-1.3v7.6c-3-.5-6 0-8 1.7"/>',
 guide:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6"/><path d="M12 16.8h.01"/>',
 ramadan:'<path d="M15 3.5a7.5 7.5 0 1 0 6 11.6A6 6 0 0 1 15 3.5z"/><path d="M7 12.5V15"/><path d="M5.3 15h3.4l.8 4-2.5 2-2.5-2z"/>',
 qiyam:'<path d="M9 4h6M12 2v2"/><path d="M8.2 7h7.6l.9 8.6A3 3 0 0 1 13.7 19h-3.4a3 3 0 0 1-3-3.4z"/><path d="M12 10.5c-1 1.2-1.4 2.2-1.4 3a1.4 1.4 0 0 0 2.8 0c0-.8-.4-1.8-1.4-3z"/><path d="M10 22h4"/>',
 jannah:'<path d="M12 21v-6.5"/><path d="M12 14.5c-4.2 0-7-2.6-7-5.8S7.8 3 12 3s7 2.5 7 5.7-2.8 5.8-7 5.8z"/><path d="M7.5 21h9"/><path d="M12 11l-2.2-2M12 9.5l2-2"/>',
 home:'<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
 more:'<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>'};
const ico=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]||''}</svg>`;
const VN={home:'الرئيسية',guide:'الدليل',ramadan:'رمضان',qiyam:'القيام',jannah:'جنتك',today:'اليوم',prayer:'الصلاة',quran:'القرآن',habits:'العادات',weight:'الوزن',reading:'القراءة',study:'المذاكرة',money:'الفلوس',tasks:'المهام',goals:'الأهداف',stats:'الإحصائيات'};
let BMAIN=['today','prayer','habits','stats'],BMORE=['quran','weight','reading','study','money','tasks','goals'];
const H2I={'القرآن':'quran','ورد النهارده':'quran','خريطة المصحف':'quran','الصلاة':'prayer','سنن الجمعة':'prayer','العادات':'habits','المهام':'tasks','الأهداف':'goals','أهدافك':'goals','الفلوس':'money','المذاكرة':'study','القراءة':'reading','الوزن والصحة':'weight'};
document.body.insertAdjacentHTML('beforeend',`<div id="btabs" role="navigation" aria-label="الأقسام">${BMAIN.map(v=>`<a href="#${v}">${ico(v)}<span>${VN[v]}</span></a>`).join('')}<button type="button" id="bmoreB" aria-expanded="false" aria-controls="bmore">${ico('more')}<span>المزيد</span></button></div>
<div id="bmore" hidden>${BMORE.map(v=>`<a href="#${v}">${ico(v)}<span>${VN[v]}</span></a>`).join('')}</div>
<div id="tmini" aria-hidden="true"><b id="tmT"></b><span><i><b id="tmB"></b></i><em id="tmN" style="font-style:normal"></em></span></div>`);
function bmoreSet(open){const m=$('#bmore'),b=$('#bmoreB');m.hidden=!open;b.setAttribute('aria-expanded',String(open))}
$('#bmoreB').onclick=e=>{e.stopPropagation();bmoreSet($('#bmore').hidden)};
document.addEventListener('click',e=>{if(!$('#bmore').hidden&&!e.target.closest('#bmore,#bmoreB'))bmoreSet(false)});
function uiNav(){document.querySelectorAll('#btabs a,#bmore a').forEach(a=>a.classList.toggle('on',a.hash==='#'+view));
  const b=$('#bmoreB'),inM=BMORE.includes(view);b.classList.toggle('on',inM);b.innerHTML=inM?`${ico(view)}<span>${VN[view]}</span>`:`${ico('more')}<span>المزيد</span>`;bmoreSet(false)}
/* compact bar */
function uiMini(k,s){$('#tmT').textContent=$('#dTitle').textContent;$('#tmN').textContent=ar(s)+'٪';$('#tmB').style.width=s+'%'}
addEventListener('scroll',()=>{const h=document.querySelector('.top');$('#tmini').classList.toggle('show',scrollY>h.offsetHeight-30)},{passive:true});
/* day dial: 24h clock, noon at top, prayer dots, score arc */
function drawDial(k,s){const sv=document.getElementById('dial');if(!sv)return;const dt=parse(k),d=dayDoc(k),t=pTimes(dt),cx=100,cy=100,R=84;
  const A=m=>m/1440*2*Math.PI+Math.PI/2,Q=(m,r)=>[cx+Math.cos(A(m))*r,cy+Math.sin(A(m))*r],f=n=>n.toFixed(1);
  const arc=(m1,m2,r)=>{let dm=m2-m1;if(dm<0)dm+=1440;const[x1,y1]=Q(m1,r),[x2,y2]=Q(m2,r);return `M${f(x1)} ${f(y1)}A${r} ${r} 0 ${dm>720?1:0} 1 ${f(x2)} ${f(y2)}`};
  let g=`<circle cx="100" cy="100" r="${R}" fill="none" stroke="#ffffff1c" stroke-width="12"/><path d="${arc(t.sr,t.m,R)}" fill="none" stroke="#e2b65c" stroke-opacity=".3" stroke-width="12"/>`;
  for(let h=0;h<24;h++){const big=h%6===0,[x1,y1]=Q(h*60,R+9),[x2,y2]=Q(h*60,R+(big?15:12));g+=`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#fff" stroke-opacity="${big?.75:.3}" stroke-width="${big?1.8:1}" stroke-linecap="round"/>`}
  const C=2*Math.PI*62;g+=`<circle cx="100" cy="100" r="62" fill="none" stroke="#ffffff14" stroke-width="6"/>`;
  if(s>0)g+=`<circle cx="100" cy="100" r="62" fill="none" stroke="#e2b65c" stroke-width="6" stroke-linecap="round" stroke-dasharray="${f(C*s/100)} ${f(C)}" transform="rotate(-90 100 100)"/>`;
  if(k===key(new Date())){const n=new Date(),nm=n.getHours()*60+n.getMinutes(),[x1,y1]=Q(nm,R-10),[x2,y2]=Q(nm,R+10);g+=`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#fff" stroke-width="3" stroke-linecap="round"><title>دلوقتي</title></line>`}
  const lab=[];P.forEach(([p,n])=>{const[x,y]=Q(t[p],R),on=!!(d.p&&d.p[p]),mq=mosq(d,p);lab.push(`${n} ${mq?'في المسجد':on?'صليتها':'لسه'}`);
    g+=`<circle cx="${f(x)}" cy="${f(y)}" r="8" fill="${mq?'#e2b65c':on?'#f4f8f5':'var(--teal)'}" stroke="${mq?'#e2b65c':'#f4f8f5'}" stroke-width="2.2"><title>${n} ${fMin(t[p],dt)}: ${mq?'في المسجد':on?'صليتها':'لسه'}</title></circle>`});
  sv.innerHTML=g;sv.setAttribute('aria-label',`ساعة اليوم: ${lab.join('، ')}. نسبة اليوم ${s}%`)}
setInterval(()=>{if(ready)drawDial(key(day),dayScore(key(day)))},60000);
/* icons on today card titles */
function uiTitles(){if(view!=='today')return;document.querySelectorAll('main section.card > h2').forEach(h=>{const tn=h.firstChild;if(!tn||tn.nodeType!==3)return;const tx=tn.textContent.trim(),n=H2I[tx];if(!n)return;const sp=document.createElement('span');sp.className='h2t';sp.innerHTML=ico(n);sp.appendChild(document.createTextNode(tx));h.replaceChild(sp,tn);h.insertBefore(document.createTextNode(' '),sp.nextSibling)})}
/* tap feedback: pop the re-rendered control, light buzz on toggles */
let popSig=null;
$('#main').addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b||b.disabled)return;popSig={t:Date.now(),sel:[...b.attributes].filter(x=>x.name.startsWith('data-')).map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join('')};
  if((b.hasAttribute('aria-pressed')||b.classList.contains('cup'))&&!matchMedia('(prefers-reduced-motion: reduce)').matches){try{if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(12)}catch(_){}}},true);
function uiPop(){if(!popSig||Date.now()-popSig.t>900){popSig=null;return}const el=popSig.sel&&document.querySelector('main '+'button'+popSig.sel);popSig=null;if(el){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}}

