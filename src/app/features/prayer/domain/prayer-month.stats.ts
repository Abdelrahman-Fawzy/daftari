/**
 * Month numbers for the prayer page (old vPrayerExtra, qInfo, pHeat).
 * Pure functions: they get the day records already read.
 */
import { arNum, percent } from '../../../core/utils/number.utils';
import { WEEKDAY_NAMES, WEEKDAY_ORDER } from '../../../core/utils/date.utils';
import { PRAYERS, PrayerDay, PrayerId, inMosque, prayedCount } from './prayer.rules';

export interface DatedDay { d: Date; x: PrayerDay; }

/** One prayer's quality numbers for the month (old: st in vPrayerExtra). */
export interface PrayerQuality {
  p: PrayerId;
  n: string;
  /** times prayed */
  pr: number;
  /** times with a timing set */
  tmS: number;
  /** not qada */
  onT: number;
  /** early */
  ea: number;
  az: number;
  /** in the mosque */
  mq: number;
  tk: number;
  /** average khushu (0 = never set) */
  kh: number;
}

export function qualityStats(docs: DatedDay[], male: boolean): PrayerQuality[] {
  return PRAYERS.map(([p, n]) => {
    const pr = docs.filter((o) => o.x.p?.[p]);
    const tmS = pr.filter((o) => o.x.tm?.[p]);
    const mq = pr.filter((o) => inMosque(o.x, p, male));
    const kh = pr.map((o) => o.x.kh?.[p]).filter((v): v is number => !!v);
    return {
      p, n,
      pr: pr.length,
      tmS: tmS.length,
      onT: tmS.filter((o) => o.x.tm![p] !== 'qada').length,
      ea: tmS.filter((o) => o.x.tm![p] === 'early').length,
      az: pr.filter((o) => o.x.az?.[p]).length,
      mq: mq.length,
      tk: mq.filter((o) => o.x.tk?.[p]).length,
      kh: kh.length ? kh.reduce((a, b) => a + b, 0) / kh.length : 0,
    };
  });
}

export const sumOf = (st: PrayerQuality[], f: keyof Omit<PrayerQuality, 'p' | 'n'>) => st.reduce((a, x) => a + x[f], 0);

/**
 * The "ملاحظات" card lines (old: ins in vPrayerExtra). Returns small HTML strings
 * (only <b>, and only our own words and prayer/day names: no user text).
 * `prevDocs` = the previous month's past days.
 */
export function prayerInsights(docs: DatedDay[], st: PrayerQuality[], male: boolean, prevDocs: PrayerDay[]): string[] {
  const ins: string[] = [];
  const S = (f: keyof Omit<PrayerQuality, 'p' | 'n'>) => sumOf(st, f);
  const L = docs.length, tPr = S('pr');
  if (!(L >= 5 && tPr)) return ins;

  const lm = st.filter((x) => x.pr).map((x) => ({ ...x, r: percent(x.mq, x.pr) })).sort((a, b) => a.r - b.r)[0];
  if (lm && S('mq')) ins.push(`أكتر صلاة بتفوتك في المسجد: <b>${lm.n}</b> (${arNum(lm.r)}٪ من مرات صلاتها).`);

  const wk = WEEKDAY_ORDER.map((i) => {
    const o = docs.filter((z) => z.d.getDay() === i);
    return {
      i, s: o.length,
      v: o.length ? percent(o.filter((z) => z.x.p?.['f']).length, o.length) : 0,
      m: o.length ? percent(o.filter((z) => inMosque(z.x, 'f', male)).length, o.length) : 0,
    };
  }).filter((w) => w.s >= 2);
  if (wk.length >= 3) {
    const w = wk.reduce((a, b) => (b.v < a.v ? b : a));
    if (w.v < 100) ins.push(`الفجر بيفوتك أكتر يوم <b>${WEEKDAY_NAMES[w.i]}</b> (صليته ${arNum(w.v)}٪ من المرات).`);
    const wm = wk.reduce((a, b) => (b.m < a.m ? b : a)), bm = wk.reduce((a, b) => (b.m > a.m ? b : a));
    if (S('mq') && bm.m > wm.m) ins.push(`الفجر في المسجد أعلى يوم <b>${WEEKDAY_NAMES[bm.i]}</b> وأقل يوم <b>${WEEKDAY_NAMES[wm.i]}</b>.`);
  }

  const tt = st.filter((x) => x.tmS >= 3).map((x) => ({ ...x, r: percent(x.onT, x.tmS) })).sort((a, b) => a.r - b.r)[0];
  if (tt && tt.r < 100) ins.push(`أكتر صلاة بتتأخر عليك: <b>${tt.n}</b> (في وقتها ${arNum(tt.r)}٪).`);

  const az = st.filter((x) => x.pr >= 3).map((x) => ({ ...x, r: percent(x.az, x.pr) })).sort((a, b) => a.r - b.r)[0];
  if (az && S('az') && az.r < 100) ins.push(`الأذكار بتفوتك أكتر بعد <b>${az.n}</b> (${arNum(az.r)}٪).`);

  const kh = st.filter((x) => x.kh).sort((a, b) => b.kh - a.kh);
  if (kh.length > 1) ins.push(`أكتر صلاة بتبقى فيها مركز: <b>${kh[0].n}</b>، وأقلهم <b>${kh[kh.length - 1].n}</b>.`);

  if (prevDocs.length >= 5) {
    const a = percent(tPr, L * 5);
    const b = percent(prevDocs.reduce((s, d) => s + prayedCount(d), 0), prevDocs.length * 5);
    if (a !== b) ins.push(a > b
      ? `صلاتك الشهر ده أحسن من اللي فات بـ ${arNum(a - b)} نقطة. الحمد لله.`
      : `صلاتك الشهر ده أقل من اللي فات بـ ${arNum(b - a)} نقطة. ابدأ بصلاة واحدة تثبّتها.`);
  }
  return ins;
}

/* ---------- year heatmap ---------- */

/** Old: pHeat cell class: mq5 all in mosque, on all five, pt some, miss none, off/fut outside. */
export function heatClass(x: PrayerDay, male: boolean): string {
  const n = prayedCount(x), m = PRAYERS.filter(([p]) => inMosque(x, p, male)).length;
  return m === 5 ? 'mq5' : n === 5 ? 'on' : n ? 'pt' : 'miss';
}
