import { arNum } from '../../../core/utils/number.utils';
import { GardenItem, JannahTotals } from './jannah.models';

/**
 * Arabic counting words: 1 → "شجرة", 2 → "شجرتين", 3-10 → "٣ شجرات", 11+ → "١١ شجرة". (old jPl)
 * w = [one, two, 3-10, 11+]
 */
export const plural = (n: number, w: string[]) =>
  n === 1 ? w[0] : n === 2 ? w[1] : n <= 10 ? arNum(n) + ' ' + w[2] : arNum(n) + ' ' + w[3];

/** Counting words of each thing (old JW). */
export const ITEM_WORDS: Record<GardenItem | 'has' | 'say' | 'dar', string[]> ={tree:['شجرة','شجرتين','شجرات','شجرة'],palm:['نخلة','نخلتين','نخلات','نخلة'],house:['بيت','بيتين','بيوت','بيت'],palace:['قصر','قصرين','قصور','قصر'],kanz:['كنز','كنزين','كنوز','كنز'],nuzul:['نُزُل','نُزُلين','نُزُل','نُزُل'],gate:['باب','بابين','أبواب','باب'],fruit:['خُرفة','خُرفتين','خُرفات','خُرفة'],lamp:['فانوس','فانوسين','فوانيس','فانوس'],star:['علامة','علامتين','علامات','علامة'],has:['حسنة','حسنتين','حسنات','حسنة'],say:['سيئة','سيئتين','سيئات','سيئة'],dar:['درجة','درجتين','درجات','درجة']};

/** Group names (old JN). */
export const ITEM_GROUP_NAME: Record<GardenItem, string> ={tree:'شجر',palm:'نخل',house:'بيوت',palace:'قصور',kanz:'كنوز',nuzul:'نُزُل',gate:'أبواب',fruit:'خُرفات',lamp:'فوانيس',star:'علامات'};

/** Things drawn in the garden, in legend order (old JITEMS). */
export const GARDEN_ITEMS: GardenItem[] =['tree','palm','house','palace','kanz','nuzul','gate','fruit','lamp','star'];

/**
 * Qiyam level names (old QLV[i][0]).
 * TODO(api): use qiyam.api.ts when the qiyam section exports it.
 */
export const QIYAM_LEVEL_NAMES = ['قمت الليل', 'من غير الغافلين', 'من القانتين', 'من المقنطرين'];

/**
 * What the totals planted, one short text each (from the old jSentence) e.g. "غرست ٣ شجرات ونخلة", "اتكتبتلك ١٠٠ حسنة".
 */
export function gardenParts(T: JannahTotals): string[] {
  const a: string[] = [];
  const W = ITEM_WORDS, ar = arNum, jPl = plural, QLV = QIYAM_LEVEL_NAMES;
  if(T.fast)a.push('صمت '+(T.fast===1?'يومك':jPl(T.fast,['يوم','يومين','أيام','يوم'])));
  if(T.lamp)a.push('نوّرت '+jPl(T.lamp,['ليلة','ليلتين','ليالي','ليلة'])+' من العشر الأواخر');
  if(T.tree||T.palm)a.push('غرست '+[T.tree?jPl(T.tree,W.tree):'',T.palm?jPl(T.palm,W.palm):''].filter(Boolean).join(' و'));
  if(T.house||T.palace)a.push('اتبنالك '+[T.house?jPl(T.house,W.house):'',T.palace?jPl(T.palace,W.palace):''].filter(Boolean).join(' و'));
  if(T.kanz)a.push('كسبت '+jPl(T.kanz,W.kanz)+' من كنوز الجنة');
  if(T.nuzul)a.push('اتجهّزلك نُزُل في الجنة '+(T.nuzul===1?'مرة':T.nuzul===2?'مرتين':ar(T.nuzul)+' مرات'));
  if(T.qln)a.push(T.qln===1?(T.qlb?'اتكتبت '+QLV[T.qlb]:'قمت الليل'):'قمت '+jPl(T.qln,['ليلة','ليلتين','ليالي','ليلة']));
  if(T.has)a.push('اتكتبتلك '+jPl(T.has,W.has));
  if(T.dar)a.push('اترفعتلك '+jPl(T.dar,W.dar));
  if(T.say)a.push('اتمحت عنك '+jPl(T.say,W.say));
  if(T.sea)a.push('اتحطت خطاياك ولو مثل زبد البحر'+(T.sea>1?' ('+ar(T.sea)+' مرات)':''));
  if(T.qh)a.push('حوالي '+ar(Math.round(T.qh/100)*100)+' حسنة من القرآن');
  return a;
}
