/* ---------- رمضان ---------- */
let hijN=null;try{hijN=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'})}catch(_){}
function hijP(d){if(!hijN)return null;const o={};hijN.formatToParts(new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)).forEach(p=>{if(p.type!=='literal')o[p.type]=parseInt(p.value)});return {y:o.year,m:o.month,d:o.day}}
const RMH={
 sawm:['«من صام رمضان إيمانًا واحتسابًا غُفر له ما تقدّم من ذنبه»','البخاري (٣٨) ومسلم (٧٦٠)'],
 qiyam:['«من قام رمضان إيمانًا واحتسابًا غُفر له ما تقدّم من ذنبه»','البخاري (٣٧) ومسلم (٧٥٩)'],
 qadr:['«من قام ليلة القدر إيمانًا واحتسابًا غُفر له ما تقدّم من ذنبه»','البخاري (١٩٠١) ومسلم (٧٦٠)'],
 witr:['«تحرّوا ليلة القدر في الوتر من العشر الأواخر من رمضان»','البخاري (٢٠١٧)'],
 afw:['قالت عائشة: يا رسول الله، أرأيت إن علمت أي ليلة ليلة القدر ما أقول فيها؟ قال: «قولي: اللهم إنك عفوٌّ تحب العفو فاعفُ عني»','الترمذي (٣٥١٣)، وصححه الألباني'],
 iftar:['«ذهب الظمأ، وابتلّت العروق، وثبت الأجر إن شاء الله»','أبو داود (٢٣٥٧)، وحسّنه الألباني'],
 suhoor:['«تسحّروا فإن في السحور بركة»','البخاري (١٩٢٣) ومسلم (١٠٩٥)'],
 tafteer:['«من فطّر صائمًا كان له مثل أجره، غير أنه لا يَنقص من أجر الصائم شيئًا»','الترمذي (٨٠٧)، وصححه الألباني'],
 umrah:['«عمرة في رمضان تعدل حجة»','البخاري (١٧٨٢) ومسلم (١٢٥٦)'],
 fitr:['«فرض رسول الله ﷺ زكاة الفطر صاعًا من تمر أو صاعًا من شعير… وأمر بها أن تؤدّى قبل خروج الناس إلى الصلاة»','البخاري (١٥٠٣) ومسلم (٩٨٤)'],
 shawwal:['«من صام رمضان ثم أتبعه ستًّا من شوال كان كصيام الدهر»','مسلم (١١٦٤)']};
const rmSrc=id=>{const s=RMH[id];return s?`<details class="jsrc"><summary>الحديث</summary><p>${s[0]}</p><small>${s[1]}</small></details>`:''};
const rmCfg=()=>get('rm-cfg')||{};
let rmC=null;
function rmInfo(){const tk=key(new Date()),c=rmCfg(),sig=tk+JSON.stringify(c);if(rmC&&rmC.sig===sig)return rmC.v;let v;
  if(c.test){const T=c.test,len=30;let st;if(T==='pre')st=key(add(new Date(),12));else if(T==='post')st=key(add(new Date(),-35));else st=key(add(new Date(),-(parseInt(T)-1)));v={y:'T',start:st,len,test:T}}
  else{const h=hijP(new Date());if(!h){rmC={sig,v:null};return null}
    const tgtY=h.m<=9?h.y:h.y,back=h.m>=9;let st=null;
    for(let i=0;i<400;i++){const d=add(new Date(),back?-i:i),p=hijP(d);if(p.y===tgtY&&p.m===9&&p.d===1){st=d;break}}
    if(!st){rmC={sig,v:null};return null}
    let len=0;while(len<31){const p=hijP(add(st,len));if(p.m!==9)break;len++}
    st=add(st,c.adj||0);if(c.len&&c.y===tgtY)len=c.len;v={y:tgtY,start:key(st),len}}
  v.end=key(add(parse(v.start),v.len-1));v.eid=key(add(parse(v.start),v.len));
  const dn=qlDays(v.start,tk)+1;v.dayN=dn>=1&&dn<=v.len?dn:0;v.toStart=qlDays(tk,v.start);
  const since=qlDays(v.eid,tk);v.shw=since>=0&&since<29?since+1:0;
  v.phase=v.dayN?'ram':v.toStart>0&&v.toStart<=35?'pre':v.shw?'post':'off';
  rmC={sig,v};return v}
const rmDN=(R,k)=>{const n=qlDays(R.start,k)+1;return n>=1&&n<=R.len?n:0};
const rd=k=>get('rd-'+k)||{};
function rdSet(k,fn){const o={...rd(k)};fn(o);put('rd-'+k,o)}
const rmG=R=>get('rm-'+R.y)||{};
function rmGset(R,ch){put('rm-'+R.y,{...rmG(R),...ch})}
const rmDays=R=>{const a=[];for(let i=0;i<R.len;i++)a.push(key(add(parse(R.start),i)));return a};
const rmEve=(R,n)=>key(add(parse(R.start),n-2));/* ليلة n = مسا اليوم n-1 */
function rmQada(R){const owed=rmDays(R).filter(k=>rd(k).f==='x').length;let made=0;for(const k of M.keys())if(k.startsWith('rd-')&&k.slice(3)>R.end&&get(k).qd)made++;return {owed,made,left:Math.max(0,owed-made)}}
function rmActive(){try{const R=rmInfo();if(!R)return false;return R.phase!=='off'||rmQada(R).left>0}catch(_){return false}}
const rmNum=v=>parseInt(String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9]/g,''))||0;
const rmPl=(n,w)=>n===0?'ولا '+w[0]:n===1?(w[4]||w[0]):n===2?w[1]:n<=10?ar(n)+' '+w[2]:ar(n)+' '+w[3];
const RW={day:['يوم','يومين','أيام','يوم','يوم واحد'],night:['ليلة','ليلتين','ليالي','ليلة','ليلة واحدة'],page:['صفحة','صفحتين','صفحات','صفحة','صفحة واحدة']};