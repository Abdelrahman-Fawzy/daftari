
var UIREADY=false;const THK='daftari-theme',THMN={auto:'تلقائي',light:'فاتح',dark:'داكن'},THIC={auto:'◐',light:'☀',dark:'☾'},THORD=['auto','dark','light'];let thCur='auto';
function thApply(t){t=THMN[t]?t:'auto';thCur=t;const r=document.documentElement;if(t==='auto')delete r.dataset.theme;else r.dataset.theme=t;const b=document.getElementById('thBtn');if(b){b.innerHTML=`<span aria-hidden="true">${THIC[t]}</span>${THMN[t]}`;b.setAttribute('aria-label',`الوضع: ${THMN[t]}. دوس عشان تغيّره`);b.title=t==='auto'?'الوضع زي إعدادات جهازك':''}}
try{thApply(localStorage.getItem(THK)||'auto')}catch(_){thApply('auto')}
{
const $=s=>document.querySelector(s);
let GMK=false;const esc=s=>GMK?'\u2060'+esc0(s)+'\u2063':esc0(s);const esc0=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const mkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}`;
const parse=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d||1)};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const ar=n=>Number(n).toLocaleString('ar-EG',{maximumFractionDigits:0});
const pc=(a,b)=>b?Math.round(a/b*100):0;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fmtD=d=>d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
const fmtM=d=>d.toLocaleDateString('ar-EG',{month:'long',year:'numeric'});
let hijF;try{hijF=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'})}catch{}
const P=[['f','الفجر'],['z','الظهر'],['a','العصر'],['m','المغرب'],['i','العشاء']];
const SN={f:[['fb','قبلية',2]],z:[['zb','قبلية',4],['za','بعدية',2]],a:[],m:[['ma','بعدية',2]],i:[['ia','بعدية',2]]};
const rk=r=>r===2?'ركعتين':ar(r)+' ركعات';
const SNL=P.flatMap(([p,n])=>SN[p].map(([id,w,r])=>({id,r,name:w+' '+n})));
const AREAS=['الدين','الصحة','الأسرة','الشغل','الفلوس','التعلّم','العلاقات','النفس','المجتمع','المتعة'];
const SUG=[
 ['الروح والإيمان',['ورد قرآن','أذكار الصباح والمساء','استغفار ١٠٠ مرة','صدقة ولو بسيطة','دعاء لحد بظهر الغيب','صلاة الضحى','قيام الليل ولو ركعتين']],
 ['الجسم والصحة',['مشي ٣٠ دقيقة','رياضة ٢٠ دقيقة','شرب ٨ كوبايات مية','نوم ٧ ساعات','نوم قبل ١٢','صحيان بدري','أكل خضار وفاكهة','يوم من غير سكر']],
 ['العقل والتعلّم',['قراءة ١٠ صفحات','تعلّم حاجة جديدة ١٥ دقيقة','سماع بودكاست مفيد','كتابة اللي اتعلمته']],
 ['التركيز والتنظيم',['تخطيط اليوم الصبح','أهم مهمة أول حاجة','ساعة شغل من غير موبايل','ترتيب المكان ١٠ دقايق','مراجعة اليوم قبل النوم','سوشيال ميديا أقل من ساعة']],
 ['النفس والهدوء',['٣ حاجات شاكر عليها','١٠ دقايق هدوء وتفكّر','من غير شاشات قبل النوم بساعة','كتابة اليوميات']],
 ['الناس والعلاقات',['كلّم أهلك','وقت مع العيلة من غير موبايل','رسالة لصاحب','كلمة حلوة أو شكر لحد','مساعدة حد']],
 ['الفلوس',['تحويش مبلغ ولو صغير','يوم من غير صرف مش ضروري']]
];
const DEF={habits:[{id:'h1',name:'ورد قرآن'},{id:'h2',name:'قراءة ١٠ صفحات'},{id:'h3',name:'رياضة ٢٠ دقيقة'},{id:'h4',name:'نوم قبل ١٢'}],budget:{},cats:['أكل','مواصلات','فواتير','بيت','صحة','ترفيه','صدقة','أخرى']};

let askReset=false,M=new Map(),ready=false,C=null,undo=null,view='home',day=new Date(),month=new Date();
const get=k=>M.get(k);
const cfg=()=>get('cfg')||DEF;
const dayDoc=k=>get('d-'+k)||{p:{},h:{}};
const list=pre=>[...M.entries()].filter(([k])=>k.startsWith(pre)).map(([,v])=>v);
