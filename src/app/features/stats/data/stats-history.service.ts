import { Injectable, computed, inject } from '@angular/core';
import { addDays, formatMonth, fromDayKey, toDayKey } from '../../../core/utils/date.utils';
import { arNum, arNum1 } from '../../../core/utils/number.utils';
import { HabitsService } from '../../habits/habits.api';
import { PrayerDay, PrayerHistoryService } from '../../prayer/prayer.api';
import { formatHours } from '../../study/study.api';
import { WeightRepository, ar1, planPosition, round1 } from '../../weight/weight.api';
import { shortDate } from '../domain/periods';
import { StatsSources } from './stats-sources.service';

/** A piece of a sentence; `b` = bold, `u` = text the user typed. */
export interface TextPart {
  t: string;
  b?: boolean;
  u?: boolean;
}

/** One square of the year map. No `k` = not a clickable day. */
export interface YearCell {
  cls: string;
  k?: string;
  title?: string;
  pad?: boolean;
}

export interface YearModel {
  cells: YearCell[];
  n: number;
  avg: number;
  hit: number;
}

/** [title, value, under, the under text was typed by the user] */
export type RecordRow = [string, string, string, boolean];

/** All-time numbers of the stats page: year map, correlations, records. */
@Injectable({ providedIn: 'root' })
export class StatsHistoryService {
  private readonly src = inject(StatsSources);
  private readonly habits = inject(HabitsService);
  private readonly prayerHistory = inject(PrayerHistoryService);
  private readonly weight = inject(WeightRepository);

  /** Old: stYear(Y). Every day of the year as a coloured square, by score. */
  year(Y: number, goal: number): YearModel {
    const s = new Date(Y, 0, 1), e = new Date(Y, 11, 31), tk = toDayKey(new Date()), st = this.src.firstKey(), pad = (s.getDay() + 1) % 7;
    const cells: YearCell[] = [];
    let n = 0, sum = 0, hit = 0;
    for (let i = 0; i < pad; i++) cells.push({ cls: 'off', pad: true });
    for (let d = new Date(s); d <= e; d = addDays(d, 1)) {
      const k = toDayKey(d);
      if (k > tk || k < st) { cells.push({ cls: k > tk ? 'fut' : 'off', title: shortDate(d) }); continue; }
      const v = this.src.score(k);
      n++; sum += v;
      if (v >= goal) hit++;
      const l = v >= goal ? 4 : v >= 60 ? 3 : v >= 35 ? 2 : v > 0 ? 1 : 0;
      cells.push({ cls: 'l' + l, k, title: `${shortDate(d)}: ${arNum(v)}٪` });
    }
    return { cells, n, avg: n ? Math.round(sum / n) : 0, hit };
  }

  /** Old: stCorr(). What goes together across sections in the last 120 days (top 3). */
  readonly correlations = computed<TextPart[][]>(() => {
    const st = this.src.firstKey(), c = this.weight.config(), dy = this.weight.days(), hasB = this.src.reading.hasBooks(), hasS = this.src.hasStudy();
    const X: Array<Record<string, boolean | number | null>> = [];
    for (let i = 0; i < 120; i++) {
      const k = toDayKey(addDays(new Date(), -i));
      if (k < st) break;
      const d = this.src.day(k), n = planPosition(c, k), kk = n ? n.w + '-' + n.d : null, a = this.src.areas(k);
      X.push({
        fm: this.src.inMosque(d, 'f'), sl: d['sl'] ? d['sl'] >= 7 : null, wk: n ? !!(d['wmin'] || dy.walk[kk!]) : null,
        rd: hasB ? this.src.pages(k) > 0 : null, sd: hasS ? this.src.studyMinutes(k) > 0 : null, ad: d['wa'] ? d['wa'] === 1 : null,
        hab: a.h, pr: this.src.prayedCount(d), smin: hasS ? this.src.studyMinutes(k) : null, pg: hasB ? this.src.pages(k) : null,
      });
    }
    const A: Array<[string, string, string]> = [
      ['fm', 'صليت الفجر في المسجد', 'p'], ['sl', 'نمت ٧ ساعات أو أكتر', 'w'], ['wk', 'مشيت', 'w'],
      ['rd', 'قريت', 'r'], ['sd', 'ذاكرت', 's'], ['ad', 'التزمت بالأكل', 'w'],
    ];
    const Bm: Array<[string, string, (x: number) => string, string, number]> = [
      ['hab', 'نسبة العادات اللي خلصتها', (x) => arNum(Math.round(x)) + '٪', 'h', 5],
      ['pr', 'عدد الفروض', (x) => arNum1(round1(x)), 'p', 0.3],
      ['smin', 'دقايق المذاكرة', (x) => arNum(Math.round(x)), 's', 10],
      ['pg', 'الصفحات اللي قريتها', (x) => arNum(Math.round(x)), 'r', 2],
    ];
    const out: Array<{ rel: number; t: TextPart[] }> = [];
    A.forEach(([a, an, aa]) => Bm.forEach(([b, bn, bf, ba, mn]) => {
      if (aa === ba) return;
      const yes = X.filter((o) => o[a] === true && o[b] != null), no = X.filter((o) => o[a] === false && o[b] != null);
      if (yes.length < 5 || no.length < 5) return;
      const m = (z: typeof X) => z.reduce((s, o) => s + (o[b] as number), 0) / z.length, y = m(yes), n = m(no);
      if (Math.abs(y - n) < mn) return;
      const rel = n ? ((y - n) / n) * 100 : 999;
      if (Math.abs(rel) < 15) return;
      out.push({ rel, t: [{ t: 'الأيام اللي ' }, { t: an, b: true }, { t: ` فيها: ${bn} ${y > n ? 'أعلى' : 'أقل'} (${bf(y)} مقابل ${bf(n)} في باقي الأيام).` }] });
    }));
    return out.sort((a, b) => Math.abs(b.rel) - Math.abs(a.rel)).slice(0, 3).map((o) => o.t);
  });

  /** Old: stRecords(). Best day/week/month and longest streaks, all time. */
  readonly records = computed<RecordRow[]>(() => {
    const st = this.src.firstKey(), tk = toDayKey(new Date()), wk: Record<string, number[]> = {}, mo: Record<string, number[]> = {};
    let bd: { k: string; v: number } | null = null, n100 = 0, mp = 0, mpk = '', ms = 0, msk = '', mw = 0, mwk = '', rs = 0, rc = 0, ss = 0, sc = 0;
    for (let d = fromDayKey(st); toDayKey(d) <= tk; d = addDays(d, 1)) {
      const k = toDayKey(d), v = this.src.score(k);
      if (!bd || v > bd.v || (v === bd.v && v < 100)) bd = { k, v };
      if (v === 100) n100++;
      const w = toDayKey(addDays(d, -((d.getDay() + 1) % 7)));
      (wk[w] = wk[w] || []).push(v);
      (mo[k.slice(0, 7)] = mo[k.slice(0, 7)] || []).push(v);
      const pg = this.src.pages(k);
      if (pg > mp) { mp = pg; mpk = k; }
      if (pg > 0) { rc++; rs = Math.max(rs, rc); } else rc = 0;
      const sm = this.src.studyMinutes(k);
      if (sm > ms) { ms = sm; msk = k; }
      if (sm > 0) { sc++; ss = Math.max(ss, sc); } else sc = 0;
      const wm = this.src.day(k)['wmin'] || 0;
      if (wm > mw) { mw = wm; mwk = k; }
    }
    const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    const top = (o: Record<string, number[]>) => Object.entries(o).map(([k, a]) => ({ k, v: Math.round(avg(a)), n: a.length }));
    const bw = top(wk).filter((o) => o.n >= 4).sort((a, b) => b.v - a.v)[0], bm = top(mo).filter((o) => o.n >= 10).sort((a, b) => b.v - a.v)[0];
    const hb = this.habits.habits().map((h) => ({ n: h.name, b: this.habits.bestById(h.id) })).sort((a, b) => b.b - a.b)[0];
    const wv = this.weight.values().filter((x): x is number => typeof x === 'number');
    const fk = (k: string) => shortDate(fromDayKey(k));
    const rules = this.prayerHistory.rules(), R: RecordRow[] = [];
    const best = (test: (d: PrayerDay) => boolean) => this.prayerHistory.best(test);
    if (bd?.v) R.push(['أحسن يوم', arNum(bd.v) + '٪', bd.v === 100 && n100 > 1 ? `${arNum(n100)} أيام وصلت فيها ١٠٠٪` : fk(bd.k), false]);
    if (bw?.v) R.push(['أحسن أسبوع', arNum(bw.v) + '٪', 'أسبوع ' + fk(bw.k), false]);
    if (bm?.v) R.push(['أحسن شهر', arNum(bm.v) + '٪', formatMonth(fromDayKey(bm.k + '-01')), false]);
    const five = best(rules.all[0]), fajr = best(rules.fm[0]);
    if (five) R.push(['الخمسة كاملين', arNum(five) + ' يوم', 'أطول سلسلة', false]);
    if (fajr) R.push(['الفجر في المسجد', arNum(fajr) + ' يوم', 'أطول سلسلة', false]);
    if (hb && hb.b) R.push(['أطول سلسلة عادة', arNum(hb.b) + ' يوم', hb.n, true]);
    if (mp) R.push(['أكتر صفحات في يوم', arNum(mp), fk(mpk) + ` · أطول سلسلة قراءة ${arNum(rs)} يوم`, false]);
    if (ms) R.push(['أطول مذاكرة في يوم', formatHours(ms), fk(msk) + ` · أطول سلسلة ${arNum(ss)} يوم`, false]);
    if (mw) R.push(['أطول مشي في يوم', arNum(mw) + ' دقيقة', fk(mwk), false]);
    if (wv.length > 1) R.push(['أقل وزن وصلته', ar1(Math.min(...wv)) + ' كجم', `من ${ar1(wv[0])} كجم`, false]);
    return R;
  });
}
