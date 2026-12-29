import { arNum } from '../../../core/utils/number.utils';

/** Hadith shown under the cards: [text, source]. Old: RMH */
export const RAMADAN_HADITH = {
  sawm: ['«من صام رمضان إيمانًا واحتسابًا غُفر له ما تقدّم من ذنبه»', 'البخاري (٣٨) ومسلم (٧٦٠)'],
  qiyam: ['«من قام رمضان إيمانًا واحتسابًا غُفر له ما تقدّم من ذنبه»', 'البخاري (٣٧) ومسلم (٧٥٩)'],
  qadr: ['«من قام ليلة القدر إيمانًا واحتسابًا غُفر له ما تقدّم من ذنبه»', 'البخاري (١٩٠١) ومسلم (٧٦٠)'],
  witr: ['«تحرّوا ليلة القدر في الوتر من العشر الأواخر من رمضان»', 'البخاري (٢٠١٧)'],
  afw: ['قالت عائشة: يا رسول الله، أرأيت إن علمت أي ليلة ليلة القدر ما أقول فيها؟ قال: «قولي: اللهم إنك عفوٌّ تحب العفو فاعفُ عني»', 'الترمذي (٣٥١٣)، وصححه الألباني'],
  iftar: ['«ذهب الظمأ، وابتلّت العروق، وثبت الأجر إن شاء الله»', 'أبو داود (٢٣٥٧)، وحسّنه الألباني'],
  suhoor: ['«تسحّروا فإن في السحور بركة»', 'البخاري (١٩٢٣) ومسلم (١٠٩٥)'],
  tafteer: ['«من فطّر صائمًا كان له مثل أجره، غير أنه لا يَنقص من أجر الصائم شيئًا»', 'الترمذي (٨٠٧)، وصححه الألباني'],
  umrah: ['«عمرة في رمضان تعدل حجة»', 'البخاري (١٧٨٢) ومسلم (١٢٥٦)'],
  fitr: ['«فرض رسول الله ﷺ زكاة الفطر صاعًا من تمر أو صاعًا من شعير… وأمر بها أن تؤدّى قبل خروج الناس إلى الصلاة»', 'البخاري (١٥٠٣) ومسلم (٩٨٤)'],
  shawwal: ['«من صام رمضان ثم أتبعه ستًّا من شوال كان كصيام الدهر»', 'مسلم (١١٦٤)'],
} as const;

export type RamadanHadithId = keyof typeof RAMADAN_HADITH;

/** Word forms for counting: [none, two, 3-10, 11+, one]. Old: RW */
export const RAMADAN_WORDS = {
  day: ['يوم', 'يومين', 'أيام', 'يوم', 'يوم واحد'],
  night: ['ليلة', 'ليلتين', 'ليالي', 'ليلة', 'ليلة واحدة'],
  page: ['صفحة', 'صفحتين', 'صفحات', 'صفحة', 'صفحة واحدة'],
};

/** Arabic counting: 0 → "ولا يوم", 2 → "يومين", 5 → "٥ أيام". Old: rmPl */
export function countText(n: number, w: string[]): string {
  if (n === 0) return 'ولا ' + w[0];
  if (n === 1) return w[4] || w[0];
  if (n === 2) return w[1];
  return arNum(n) + ' ' + (n <= 10 ? w[2] : w[3]);
}

/** Digits typed by the user (Arabic or Latin) → whole number, 0 if none. Old: rmNum */
export function parseWholeNumber(v: unknown): number {
  return parseInt(String(v || '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^0-9]/g, '')) || 0;
}

/** "ختمة واحدة" / "ختمتين" / "٣ ختمات" */
export const khatmaCountText = (n: number) => (n === 1 ? 'ختمة واحدة' : n === 2 ? 'ختمتين' : arNum(n) + ' ختمات');

/** Qiyam levels [name, ayat]. TODO(api): use qiyam.api.ts (old QLV) */
export const QIYAM_LEVELS: Array<[string, number]> = [
  ['قمت الليل', 0], ['من غير الغافلين', 10], ['من القانتين', 100], ['من المقنطرين', 1000],
];

/** "١٤٤٨", or "(تجربة)" in test mode (the Y of the old vRamadan). */
export const ramadanYearLabel = (y: number | 'T') => (y === 'T' ? '(تجربة)' : arNum(y));
