/* ---- wording ---- */
const jPl=(n,w)=>n===1?w[0]:n===2?w[1]:n<=10?ar(n)+' '+w[2]:ar(n)+' '+w[3];
const JW={tree:['شجرة','شجرتين','شجرات','شجرة'],palm:['نخلة','نخلتين','نخلات','نخلة'],house:['بيت','بيتين','بيوت','بيت'],palace:['قصر','قصرين','قصور','قصر'],kanz:['كنز','كنزين','كنوز','كنز'],nuzul:['نُزُل','نُزُلين','نُزُل','نُزُل'],gate:['باب','بابين','أبواب','باب'],fruit:['خُرفة','خُرفتين','خُرفات','خُرفة'],lamp:['فانوس','فانوسين','فوانيس','فانوس'],star:['علامة','علامتين','علامات','علامة'],has:['حسنة','حسنتين','حسنات','حسنة'],say:['سيئة','سيئتين','سيئات','سيئة'],dar:['درجة','درجتين','درجات','درجة']};
const JN={tree:'شجر',palm:'نخل',house:'بيوت',palace:'قصور',kanz:'كنوز',nuzul:'نُزُل',gate:'أبواب',fruit:'خُرفات',lamp:'فوانيس',star:'علامات'};
const JITEMS=['tree','palm','house','palace','kanz','nuzul','gate','fruit','lamp','star'];
function jSentence(T,lead){const a=[];
  if(T.fast)a.push('صمت '+(T.fast===1?'يومك':jPl(T.fast,['يوم','يومين','أيام','يوم'])));
  if(T.lamp)a.push('نوّرت '+jPl(T.lamp,['ليلة','ليلتين','ليالي','ليلة'])+' من العشر الأواخر');
  if(T.tree||T.palm)a.push('غرست '+[T.tree?jPl(T.tree,JW.tree):'',T.palm?jPl(T.palm,JW.palm):''].filter(Boolean).join(' و'));
  if(T.house||T.palace)a.push('اتبنالك '+[T.house?jPl(T.house,JW.house):'',T.palace?jPl(T.palace,JW.palace):''].filter(Boolean).join(' و'));
  if(T.kanz)a.push('كسبت '+jPl(T.kanz,JW.kanz)+' من كنوز الجنة');
  if(T.nuzul)a.push('اتجهّزلك نُزُل في الجنة '+(T.nuzul===1?'مرة':T.nuzul===2?'مرتين':ar(T.nuzul)+' مرات'));
  if(T.qln)a.push(T.qln===1?(T.qlb?'اتكتبت '+QLV[T.qlb][0]:'قمت الليل'):'قمت '+jPl(T.qln,['ليلة','ليلتين','ليالي','ليلة']));
  if(T.has)a.push('اتكتبتلك '+jPl(T.has,JW.has));
  if(T.dar)a.push('اترفعتلك '+jPl(T.dar,JW.dar));
  if(T.say)a.push('اتمحت عنك '+jPl(T.say,JW.say));
  if(T.sea)a.push('اتحطت خطاياك ولو مثل زبد البحر'+(T.sea>1?' ('+ar(T.sea)+' مرات)':''));
  if(T.qh)a.push('حوالي '+ar(Math.round(T.qh/100)*100)+' حسنة من القرآن');
  if(!a.length)return '';const last=a.pop();return lead+' '+(a.length?a.join('، ')+'، و'+last:last)+'.'}