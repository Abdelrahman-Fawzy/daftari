import { Injectable, computed, inject } from '@angular/core';
import { DayRecord } from '../../../core/day/day-record.repository';
import { SettingsService } from '../../../core/settings/settings.service';
import { addDays, isFuture, toDayKey } from '../../../core/utils/date.utils';
import { arNum, arNum1, percent as PC } from '../../../core/utils/number.utils';
import { GoalsRepository, goalOf, goalProgress, goalsAverage } from '../../goals/goals.api';
import { HabitsService } from '../../habits/habits.api';
import { EXPENSE_CATEGORIES, MoneyRepository, pounds, summarize } from '../../money/money.api';
import { PRAYERS } from '../../prayer/prayer.api';
import { TasksRepository } from '../../tasks/tasks.api';
import { formatHours } from '../../study/study.api';
import { WeightRepository, ar1, cupsPerDay, round1, walkBurn } from '../../weight/weight.api';
import { Delta, DonutModel, RadarModel, delta, donutModel, radarModel } from '../domain/charts';
import {
  Bucket, PREV_TEXT, Period, compareText, periodBuckets, periodLabel, periodRange, previousRange, rangeDays, sameText, shiftPeriod,
} from '../domain/periods';
import { ReportModel, buildReport } from '../domain/report';
import { AREAS, AreaId, DayScoreService } from './day-score.service';
import { StatsHistoryService, TextPart } from './stats-history.service';
import { StatsSources } from './stats-sources.service';
import { StatsViewState } from './stats-view.state';

/* ---------- types of what the cards show ---------- */

export interface DayDoc { d: Date; k: string; x: DayRecord }

/** Old: pStats(f, t) result. */
export interface PeriodStats {
  L: number;
  ds: DayDoc[];
  score: number;
  pr: Record<string, number>;
  pTot: number;
  mTot: number;
  full: number;
  R: number;
  n: Array<{ id: string; n: string; c: number }>;
  h: Array<{ name: string; id: string; n: number; s: number }>;
  hTot: number;
  hS: number;
}

/** One number box (old kp(ti, v, u, sub, d)). `ut` = the title was typed by the user. */
export interface Kpi {
  t: string;
  v: string;
  u?: string;
  sub?: string;
  d?: Delta | null;
  ut?: boolean;
}

export interface AreaRow { x: AreaId; n: string; v: number; pv: number | null; c: string }

export interface HeadModel {
  label: string;
  nextDisabled: boolean;
  showNow: boolean;
  fromKey: string;
  toKey: string;
  prevChip: string;
}

export interface DayChart {
  areas: Array<{ c: string; text: string }>;
  prayers: Array<{ cls: string; text: string }>;
  nafl: Array<{ on: boolean; name: string; text: string }>;
  rawatib: { on: boolean; text: string };
  habits: Array<{ on: boolean; name: string; text: string }>;
}

export interface ColsChart {
  cls: string;
  aria: string;
  cols: Array<{ fut: boolean; tod: boolean; tip: string; h: string; lab: string }>;
  goalY: number;
  ma: string | null;
  unit: string;
}

export interface MiniChart {
  n: string;
  total: string;
  bars: Array<{ tip: string; h: string }>;
  first: string;
  top: string;
  last: string;
}

export interface StatsModel {
  head: HeadModel;
  /** Set when the period has no recorded days: the page shows only this. */
  empty: string | null;
  isDay: boolean;
  /** Something was recorded in the period. Without it there are only zeros: no grade and no notes. */
  active: boolean;
  goal: number;
  score: { value: number; delta: Delta | null; hit: number; L: number };
  dayChart: DayChart | null;
  colsChart: ColsChart | null;
  wheel: { rows: Array<AreaRow & { d: number | null }>; radar: RadarModel | null; prevLegend: string | null } | null;
  report: (ReportModel & { label: string }) | null;
  notes: { ins: TextPart[][]; cor: TextPart[][] };
  prayer: {
    kpis: Kpi[];
    donuts: DonutModel[] | null;
    rows: Array<{ n: string; sub: string; aria: string; segs: Array<{ flex: number; c: string; tip: string }>; pct: string }> | null;
  };
  habits: {
    pH: number;
    rows: Array<{ name: string; sub: string; v: number; warn: boolean; val: string }>;
    week: Array<{ n: string; w: number; best: boolean; val: string }> | null;
  };
  minis: { title: string; items: MiniChart[] } | null;
  moneyStudy: DonutModel[] | null;
  numbers: Kpi[];
  year: number;
  from: Date;
  to: Date;
}

/** Old: WD (by getDay()) */
const WEEKDAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];

/** Everything the stats page shows for the chosen period (old vStats). */
@Injectable({ providedIn: 'root' })
export class PeriodStatsService {
  private readonly state = inject(StatsViewState);
  private readonly src = inject(StatsSources);
  private readonly history = inject(StatsHistoryService);
  private readonly settings = inject(SettingsService);
  private readonly habits = inject(HabitsService);
  private readonly money = inject(MoneyRepository);
  private readonly tasks = inject(TasksRepository);
  private readonly goals = inject(GoalsRepository);
  private readonly weight = inject(WeightRepository);

  /** Old: pStats(f, t). Totals of the recorded days of a range (future days and days before the first record left out). */
  periodStats(f: Date, t: Date): PeriodStats {
    const k0 = this.src.firstKey(), ds = rangeDays(f, t).filter((d) => !isFuture(d) && toDayKey(d) >= k0), L = ds.length;
    const docs: DayDoc[] = ds.map((d) => ({ d, k: toDayKey(d), x: this.src.day(toDayKey(d)) }));
    const cnt = (fn: (o: DayDoc) => boolean) => docs.filter(fn).length;
    const s: PeriodStats = { L, ds: docs, score: 0, pr: {}, pTot: 0, mTot: 0, full: 0, R: 0, n: [], h: [], hTot: 0, hS: 0 };
    if (!L) return s;
    s.score = Math.round(docs.reduce((a, o) => a + this.src.score(o.k), 0) / L);
    PRAYERS.forEach(([p]) => (s.pr[p] = cnt((o) => !!o.x.p?.[p])));
    s.pTot = PRAYERS.reduce((a, [p]) => a + s.pr[p], 0);
    s.mTot = docs.reduce((a, o) => a + PRAYERS.filter(([p]) => this.src.inMosque(o.x, p)).length, 0);
    s.full = cnt((o) => PRAYERS.every(([p]) => o.x.p?.[p]));
    s.R = docs.reduce((a, o) => a + this.src.sunnahRakahs(o.x), 0);
    s.n = this.src.naflList().map(([id, n]) => ({ id, n, c: cnt((o) => this.src.naflDone(o.x, id)) }));
    s.h = this.habits.habits().map((h) => ({
      name: h.name, id: h.id,
      n: cnt((o) => this.habits.isScheduled(h, o.d) && this.habits.isDoneOnDay(h, o.x as never, toDayKey(o.d))),
      s: h.per ? Math.max(1, Math.round((L / 7) * h.per)) : cnt((o) => this.habits.isScheduled(h, o.d)),
    }));
    s.hTot = s.h.reduce((a, h) => a + h.n, 0);
    s.hS = s.h.reduce((a, h) => a + h.s, 0);
    return s;
  }

  /** The stats config (weights and goal). Old: stCfg() */
  private readonly cf = inject(DayScoreService).config;

  readonly model = computed<StatsModel>(() => this.build());

  private build(): StatsModel {
    const sp = this.state.period(), sa = this.state.anchor(), custom = this.state.custom(), cmp = this.state.compare();
    const todayK = toDayKey(new Date()), [f, t] = periodRange(sp, sa, custom), [pf, pt] = previousRange(sp, cmp, sa, custom, f, t);
    const s = this.periodStats(f, t), pv = this.periodStats(pf, pt), L = s.L, cf = this.cf();
    const nx = sp === 'custom' ? addDays(t, 1) : periodRange(sp, shiftPeriod(sp, sa, 1), custom)[0], lab = periodLabel(sp, sa, custom);
    const isDay = sp === 'day';
    const head: HeadModel = {
      label: lab,
      nextDisabled: toDayKey(nx) > todayK,
      showNow: sp !== 'custom' && (toDayKey(t) < todayK || toDayKey(f) > todayK),
      fromKey: toDayKey(f),
      toKey: toDayKey(t),
      prevChip: PREV_TEXT[sp].replace('عن ', ''),
    };
    const Y = Math.min(t.getFullYear(), new Date().getFullYear());
    const base = { head, isDay, goal: cf.goal, year: Y, from: f, to: t };
    if (!L) {
      return {
        ...base,
        empty: toDayKey(f) > todayK ? 'الفترة دي لسه مابدأتش.' : 'مفيش بيانات متسجلة في الفترة دي. الإحصائيات بتبدأ من أول يوم علّمت فيه حاجة.',
      } as StatsModel;
    }
    const active = s.ds.some((o) => this.src.recorded(o.k)), has = pv.ds.some((o) => this.src.recorded(o.k)), fk = toDayKey(f), tk = toDayKey(t);
    const same = sameText(sp, cmp), prevT = compareText(sp, cmp);
    const dl = (a: number, b: number | null) => delta(a, b, same, prevT);
    const avgA = (ds: DayDoc[], x: AreaId) => {
      const v = ds.map((o) => this.src.areas(o.k)[x]).filter((v): v is number => v != null);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
    };
    const AR: AreaRow[] = AREAS.map(([x, n], i) => ({ x, n, v: avgA(s.ds, x) as number, pv: has ? avgA(pv.ds, x) : null, c: `var(--c${i + 1})` }))
      .filter((o) => o.v != null && cf.w[o.x] > 0);
    const hit = s.ds.filter((o) => this.src.score(o.k) >= cf.goal).length, B = isDay ? null : periodBuckets(sp, f, t);

    /* hero chart */
    let dayChart: DayChart | null = null, colsChart: ColsChart | null = null;
    if (isDay) {
      const x = s.ds[0].x;
      dayChart = {
        areas: AR.map((o) => ({ c: o.c, text: `${o.n}: ${arNum(Math.round(o.v))}٪` })),
        prayers: PRAYERS.map(([p, n]) => {
          const m = this.src.inMosque(x, p), h = !!x.p?.[p];
          return { cls: m ? 'm' : h ? 'h' : '', text: `${n}: ${m ? 'في المسجد' : h ? 'في البيت' : 'ماصليتهاش'}` };
        }),
        nafl: s.n.map((o) => ({ on: !!o.c, name: o.n, text: `: ${o.c ? 'صليتها' : 'لأ'}` })),
        rawatib: { on: !!s.R, text: `الرواتب: ${arNum(s.R)} من ١٢` },
        habits: s.h.map((h) => ({ on: !!h.n, name: h.name, text: `: ${h.n ? 'عملتها' : 'لأ'}` })),
      };
    } else colsChart = this.colsChart(B!, todayK, cf.goal, sp);

    /* insights */
    const wk = [6, 0, 1, 2, 3, 4, 5].map((i) => {
      const o = s.ds.filter((x) => x.d.getDay() === i);
      return { n: WEEKDAYS[i], v: o.length ? Math.round(o.reduce((a, x) => a + this.src.score(x.k), 0) / o.length) : null };
    });
    const wv = wk.filter((x): x is { n: string; v: number } => x.v != null);
    const bD = wv.reduce((a, b) => (b.v > a.v ? b : a), wv[0]), wD = wv.reduce((a, b) => (b.v < a.v ? b : a), wv[0]);
    const pr = PRAYERS.map(([p, n]) => ({ p, n, v: PC(s.pr[p], L) })), minP = pr.reduce((a, b) => (b.v < a.v ? b : a), pr[0]);
    const hr = s.h
      .map((h) => ({ ...h, v: Math.min(100, PC(h.n, h.s)), st: this.habits.streakById(h.id), b: this.habits.bestById(h.id) }))
      .sort((a, b) => b.v - a.v);
    const ins: TextPart[][] = [];
    if (!isDay && L >= 7 && bD && wD && bD.v !== wD.v)
      ins.push([{ t: 'أحسن يوم في الأسبوع ليك هو ' }, { t: bD.n, b: true }, { t: ` (${arNum(bD.v)}٪)، وأضعفهم ` }, { t: wD.n, b: true }, { t: ` (${arNum(wD.v)}٪).` }]);
    if (!isDay && s.pTot && minP.v < 100)
      ins.push([{ t: 'أكتر صلاة بتفوتك في الفترة دي: ' }, { t: minP.n, b: true }, { t: `، صليتها ${arNum(minP.v)}٪ من الأيام.` }]);
    if (!isDay && hr.length && hr[0].v > 0) {
      ins.push([{ t: 'أكتر عادة ثابت عليها: ' }, { t: hr[0].name, b: true, u: true }, { t: ` (${arNum(hr[0].v)}٪).` }]);
      const lo = hr[hr.length - 1];
      if (hr.length > 1 && lo.v < 50 && lo.v < hr[0].v)
        ins.push([{ t: 'العادة اللي محتاجة زقّة: ' }, { t: lo.name, b: true, u: true }, { t: ` (${arNum(lo.v)}٪).` }]);
    }
    if (has) {
      const d = s.score - pv.score, c = prevT.replace('عن ', 'من ');
      ins.push([{ t: d > 0 ? `نسبتك أحسن ${c} بـ ${arNum(d)} نقطة. كمّل كده.` : d < 0 ? `نسبتك أقل ${c} بـ ${arNum(-d)} نقطة. ابدأ بحاجة واحدة صغيرة النهارده.` : `نسبتك ${same}.` }]);
    }
    const cor = active ? this.history.correlations() : [];
    if (!active) ins.length = 0;

    /* prayer quality */
    const tmN: Record<string, number> = { early: 0, on: 0, late: 0, qada: 0 };
    let prN = 0, mqN = 0, azN = 0, khS = 0, khN = 0, tkN = 0, qdN = 0;
    s.ds.forEach((o) => {
      const d = o.x;
      PRAYERS.forEach(([p]) => {
        if (!d.p?.[p]) return;
        prN++;
        const tm = (d['tm'] || {})[p];
        if (tm && tmN[tm] != null) tmN[tm]++;
        if ((d['az'] || {})[p]) azN++;
        const kh = (d['kh'] || {})[p];
        if (kh) { khS += kh; khN++; }
        if (this.src.inMosque(d, p)) { mqN++; if ((d['tk'] || {})[p]) tkN++; }
      });
      qdN += Object.values<unknown>(d['qd'] || {}).reduce<number>((a, b) => a + (+(b as number) || 0), 0);
    });
    const tmR = tmN['early'] + tmN['on'] + tmN['late'] + tmN['qada'], pP = PC(prN, L * 5), pM = PC(mqN, prN), pR = PC(s.R, L * 12), pH = Math.min(100, PC(s.hTot, s.hS));

    /* money / study / health */
    const tx = this.money.txIn(fk, tk), out = tx.filter((x) => x.type === 'out'), byC: Record<string, number> = {};
    let oth = 0;
    out.forEach((x) => { if (EXPENSE_CATEGORIES.includes(x.cat as never)) byC[x.cat!] = (byC[x.cat!] || 0) + (+x.amt || 0); else oth += +x.amt || 0; });
    const spBy: Record<string, number> = {};
    out.filter((x) => !x.fix).forEach((x) => (spBy[x.date] = (spBy[x.date] || 0) + (+x.amt || 0)));
    const ss = this.src.study.sessions().filter((x) => x.date >= fk && x.date <= tk), pls = this.src.study.plans(), byP: Record<number, number> = {};
    let sOth = 0;
    ss.forEach((x) => { const i = pls.findIndex((p) => p.k === x.plan); if (i >= 0 && i < 7) byP[i] = (byP[i] || 0) + (+x.min || 0); else sOth += +x.min || 0; });
    const kg = this.weight.currentKg(), c = this.weight.config();
    let aN = 0, aS = 0, cuN = 0, cuS = 0, wmS = 0, kcS = 0, slN = 0, slS = 0;
    s.ds.forEach((o) => {
      const d = o.x;
      if (d['wa']) { aN++; aS += d['wa'] === 1 ? 1 : d['wa'] === 2 ? 0.5 : 0; }
      if (d['cups']) { cuN++; cuS += d['cups']; }
      wmS += d['wmin'] || 0;
      kcS += walkBurn(d as { wmin?: number; wstp?: number }, kg);
      if (d['sl']) { slN++; slS += d['sl']; }
    });
    const ts = this.tasks.all().filter((x) => x.date && x.date >= fk && x.date <= tk), td = ts.filter((x) => x.done).length;
    const gs = this.goals.all().filter((g) => { const o = goalOf(g); return o.pk >= fk && o.pk <= tk; }), ga = goalsAverage(gs), gd = gs.filter((g) => goalProgress(g) >= 100).length;
    const v = this.weight.values();
    let li = 0;
    for (let i = v.length - 1; i >= 0; i--) if (typeof v[i] === 'number') { li = i; break; }
    const vl = v[li] as number;
    const pg = s.ds.reduce((a, o) => a + this.src.pages(o.k), 0), dr = s.ds.filter((o) => this.src.pages(o.k) > 0).length;
    const bdn = this.src.reading.books().filter((b) => b.finished && b.finished >= fk && b.finished <= tk).length;
    const smin = ss.reduce((a, x) => a + (+x.min || 0), 0), S = summarize(tx);

    /* report rows */
    const rrows: Array<[string, string]> = [['الصلاة', `${arNum(prN)} من ${arNum(L * 5)} فرض (${arNum(mqN)} في المسجد)`]];
    if (hr.length) rrows.push(['العادات', `${arNum(pH)}٪`]);
    if (pg) rrows.push(['القراءة', `${arNum(pg)} صفحة`]);
    if (smin) rrows.push(['المذاكرة', formatHours(smin)]);
    if (out.length) rrows.push(['المصروف', pounds(S.out)]);
    if (ts.length) rrows.push(['المهام', `${arNum(td)} من ${arNum(ts.length)}`]);
    if (li) rrows.push(['الوزن', `${ar1(vl)} كجم`]);

    const minis = B ? this.minis(B, [
      { n: 'الصفحات اللي قريتها', agg: 'sum', f: (k) => (this.src.reading.hasBooks() ? this.src.pages(k) : null), fmt: (x) => arNum(Math.round(x)) + ' صفحة' },
      { n: 'المذاكرة', agg: 'sum', f: (k) => (this.src.hasStudy() ? this.src.studyMinutes(k) : null), fmt: (x) => formatHours(Math.round(x)) },
      { n: 'المصروف اليومي', agg: 'sum', f: (k) => (out.length ? spBy[k] || 0 : null), fmt: (x) => pounds(x) },
      { n: 'المية', agg: 'avg', f: (k) => this.src.day(k)['cups'] || null, fmt: (x) => arNum1(round1(x)) + ' كوباية' },
      { n: 'المشي', agg: 'sum', f: (k) => this.src.day(k)['wmin'] || 0, fmt: (x) => arNum(Math.round(x)) + ' دقيقة' },
      { n: 'النوم', agg: 'avg', f: (k) => this.src.day(k)['sl'] || null, fmt: (x) => arNum1(round1(x)) + ' ساعة' },
    ]) : [];
    const dMoney = donutModel(
      [...EXPENSE_CATEGORIES.map((n, i) => ({ n, v: byC[n] || 0, c: `var(--c${i + 1})` })), { n: 'حاجات تانية', v: oth, c: 'var(--cg)' }],
      { title: 'المصروف حسب التصنيف', center: S.out >= 10000 ? arNum(Math.round(S.out / 1000)) + ' ألف' : arNum(Math.round(S.out)), sub: 'جنيه', fmt: pounds },
    );
    const dStudy = donutModel(
      [...pls.slice(0, 7).map((p, i) => ({ n: p.name || 'خطة', v: byP[i] || 0, c: `var(--c${i + 1})`, u: true })), { n: 'مذاكرة عامة وتانية', v: sOth, c: 'var(--cg)' }],
      { title: 'المذاكرة حسب الخطة', center: arNum1(round1(smin / 60)), sub: 'ساعة', fmt: (x) => formatHours(Math.round(x)) },
    );

    /* prayer card */
    const pk: Kpi[] = [
      { t: 'الفروض', v: arNum(pP) + '٪', sub: `${arNum(prN)} من ${arNum(L * 5)}`, d: has ? dl(pP, PC(pv.pTot, pv.L * 5)) : null },
      { t: 'في المسجد', v: arNum(pM) + '٪', sub: `${arNum(mqN)} صلاة`, d: has ? dl(pM, PC(pv.mTot, pv.pTot)) : null },
    ];
    if (!isDay) pk.push({ t: 'أيام كاملة', v: arNum(s.full), sub: `من ${arNum(L)} يوم` });
    pk.push({ t: 'السنن الرواتب', v: arNum(pR) + '٪', sub: `${arNum(s.R)} ركعة من ${arNum(L * 12)}`, d: has ? dl(pR, PC(pv.R, pv.L * 12)) : null });
    s.n.forEach((o) => {
      const po = has ? pv.n.find((x) => x.id === o.id) : null;
      pk.push({
        t: o.n, ut: true,
        v: isDay ? (o.c ? '✓' : '—') : arNum(o.c),
        u: isDay ? '' : ' يوم',
        sub: isDay ? '' : `${arNum(PC(o.c, L))}٪ من الأيام`,
        d: po && !isDay ? dl(PC(o.c, L), PC(po.c, pv.L)) : null,
      });
    });
    if (prN) {
      pk.push(
        { t: 'في وقتها', v: tmR ? arNum(PC(tmN['early'] + tmN['on'], tmR)) + '٪' : '—', sub: tmR ? `من ${arNum(tmR)} صلاة متسجّل وقتها` : 'سجّل الوقت من صفحة النهارده' },
        { t: 'أذكار بعد الصلاة', v: arNum(PC(azN, prN)) + '٪', sub: `${arNum(azN)} من ${arNum(prN)}` },
      );
      if (khN) pk.push({ t: 'الخشوع', v: arNum1(round1(khS / khN)), u: ' / ٣', sub: `متوسط ${arNum(khN)} صلاة` });
      if (mqN) pk.push({ t: 'تكبيرة الإحرام', v: arNum(PC(tkN, mqN)) + '٪', sub: 'من صلوات المسجد' });
    }
    if (qdN) pk.push({ t: 'قضيت', v: arNum(qdN), u: ' صلاة', sub: 'في الفترة دي' });
    const male = this.settings.isMale();
    const prayerRows = isDay ? null : PRAYERS.map(([p, n]) => {
      const m = s.ds.filter((o) => this.src.inMosque(o.x, p)).length, h = s.pr[p] - m, x = L - s.pr[p];
      const segs = ([[m, 'var(--c1)', 'في المسجد'], [h, 'var(--c3)', 'في البيت'], [x, 'var(--cg)', 'ماصليتهاش']] as Array<[number, string, string]>)
        .filter(([v2]) => v2).map(([v2, cl, nm]) => ({ flex: v2, c: cl, tip: `${nm}: ${arNum(v2)}` }));
      return {
        n, sub: male ? `مسجد ${arNum(m)} · بيت ${arNum(h)}` : `صليتها ${arNum(h)}`,
        aria: `${n}: مسجد ${m}، بيت ${h}، فاتت ${x}`, segs, pct: `${arNum(PC(s.pr[p], L))}٪`,
      };
    });
    const prayerDonuts = prN ? [
      donutModel([{ n: 'في المسجد', v: mqN, c: 'var(--c1)' }, { n: 'في البيت', v: prN - mqN, c: 'var(--c3)' }, { n: 'ماصليتهاش', v: L * 5 - prN, c: 'var(--cg)' }],
        { title: 'الفروض', center: arNum(pP) + '٪', sub: 'صليت', fmt: (x) => arNum(x) + ' فرض' }),
      donutModel([{ n: 'أول الوقت', v: tmN['early'], c: 'var(--q4)' }, { n: 'في وقتها', v: tmN['on'], c: 'var(--q3)' }, { n: 'آخر الوقت', v: tmN['late'], c: 'var(--q2)' }, { n: 'قضاء', v: tmN['qada'], c: 'var(--q1)' }],
        { title: 'وقت الصلاة', center: tmR ? arNum(PC(tmN['early'] + tmN['on'], tmR)) + '٪' : '—', sub: 'في وقتها', fmt: (x) => arNum(x) + ' صلاة', empty: 'سجّل وقت كل صلاة من صفحة النهارده وهيظهر هنا.' }),
    ].filter((d): d is DonutModel => !!d) : null;

    /* other numbers */
    const nums: Kpi[] = [
      { t: 'صفحات قريتها', v: arNum(pg), sub: isDay ? `هدفك ${arNum(this.src.reading.config().daily)}` : `قريت ${arNum(dr)} من ${arNum(L)} يوم` },
      { t: 'كتب خلصتها', v: arNum(bdn), sub: 'في الفترة دي' },
    ];
    if (smin) nums.push({ t: 'ذاكرت', v: arNum1(smin / 60), u: ' ساعة', sub: `${arNum(new Set(ss.map((x) => x.date)).size)} يوم` });
    if (tx.length) nums.push(
      { t: 'صرفت', v: arNum(Math.round(S.out)), u: ' جنيه' },
      { t: 'صدقة وزكاة', v: arNum(Math.round(S.sad + S.zak)), u: ' جنيه' },
    );
    if (S.inc) nums.push({ t: 'دخلك', v: arNum(Math.round(S.inc)), u: ' جنيه' });
    if (S.sav) nums.push({ t: 'حوّشت', v: arNum(Math.round(S.sav)), u: ' جنيه' });
    nums.push({ t: 'المهام', v: arNum(td), u: ` من ${arNum(ts.length)}`, sub: ts.length ? `${arNum(PC(td, ts.length))}٪ خلصت` : 'المهام اللي ليها تاريخ في الفترة دي' });
    if (aN) nums.push({ t: 'الالتزام بالأكل', v: arNum(Math.round((aS / aN) * 100)) + '٪', sub: `${arNum(aN)} يوم متسجّل` });
    if (cuN) nums.push({ t: 'المية', v: arNum1(round1(cuS / cuN)), u: ' كوباية', sub: `متوسط اليوم من ${arNum(cupsPerDay(c))}` });
    if (wmS) nums.push({ t: 'المشي', v: arNum(wmS), u: ' دقيقة', sub: `≈ ${arNum(kcS)} سعرة اتحرقت` });
    if (slN) nums.push({ t: 'النوم', v: arNum1(round1(slS / slN)), u: ' ساعة', sub: 'متوسط الليلة' });
    if (this.weight.isSet()) nums.push({ t: 'الوزن دلوقتي', v: ar1(vl), u: ' كجم', sub: `نزلت ${ar1(round1(c.start - vl))} · فاضل ${ar1(Math.max(0, round1(vl - c.goal)))}` });
    nums.push(
      { t: 'الأهداف', v: gs.length ? arNum(gd) + ' من ' + arNum(gs.length) : '—', sub: gs.length ? `متوسط التقدّم ${arNum(ga)}٪` : 'مفيش أهداف بدأت في الفترة دي' },
    );

    const cmpYear = cmp === 'year' && sp !== 'year';
    const radar = AR.length >= 3 ? radarModel(AR, has) : null;
    return {
      ...base,
      empty: null,
      active,
      score: { value: s.score, delta: has ? dl(s.score, pv.score) : null, hit, L },
      dayChart,
      colsChart,
      wheel: AR.length ? {
        rows: AR.map((o) => ({ ...o, d: o.pv == null ? null : Math.round(o.v) - Math.round(o.pv) })),
        radar,
        prevLegend: radar?.prev ? (cmpYear ? 'نفس الفترة السنة اللي فاتت' : 'الفترة اللي قبلها') + ' (منقّط)' : null,
      } : null,
      report: active ? { ...buildReport(lab, s.score, AR, rrows), label: lab } : null,
      notes: { ins, cor },
      prayer: { kpis: pk, donuts: prayerDonuts, rows: prayerRows },
      habits: {
        pH,
        rows: hr.map((h) => ({
          name: h.name, sub: `دلوقتي ${arNum(h.st)} · أحسن ${arNum(h.b)}`, v: h.v, warn: h.v < 50,
          val: isDay ? (h.n ? '✓' : '—') : arNum(h.v) + '٪',
        })),
        week: sp !== 'day' && sp !== 'week' ? wk.map((x) => ({ n: x.n, w: x.v || 0, best: x === bD, val: x.v == null ? '—' : arNum(x.v) + '٪' })) : null,
      },
      minis: minis.length ? { title: `الأقسام ${B![0].m ? 'شهر بشهر' : 'يوم بيوم'}`, items: minis } : null,
      moneyStudy: dMoney || dStudy ? [dMoney, dStudy].filter((d): d is DonutModel => !!d) : null,
      numbers: nums,
    };
  }

  /** Old: the period bar chart part of vStats. */
  private colsChart(B: Bucket[], todayK: string, goal: number, sp: Period): ColsChart {
    const st = this.src.firstKey();
    const cols = B.map((b) => {
      const ks = b.ks.filter((k) => k <= todayK && k >= st);
      return { ...b, v: ks.length ? Math.round(ks.reduce((a, k) => a + this.src.score(k), 0) / ks.length) : null };
    });
    const n = cols.length;
    let ma: string | null = null;
    if (!B[0].m && n >= 10) {
      const pts: string[] = [];
      cols.forEach((c, i) => {
        const w = cols.slice(Math.max(0, i - 6), i + 1).map((x) => x.v).filter((v): v is number => v != null);
        if (c.v != null && w.length) pts.push(`${(100 - ((i + 0.5) / n) * 100).toFixed(2)},${(100 - w.reduce((a, b) => a + b, 0) / w.length).toFixed(2)}`);
      });
      if (pts.length > 1) ma = pts.join(' ');
    }
    return {
      cls: B[0].m ? 'year' : sp === 'week' ? 'week' : '',
      aria: `نسبة كل ${B[0].m ? 'شهر' : 'يوم'} في الفترة`,
      cols: cols.map((c) => ({
        fut: c.v == null, tod: c.cur, tip: `${c.tip}: ${c.v == null ? '—' : arNum(c.v) + '٪'}`,
        h: `${c.v == null ? 0 : Math.max(2, c.v)}%`, lab: c.show ? c.lab : '',
      })),
      goalY: 100 - goal,
      ma,
      unit: B[0].m ? 'الشهر' : 'اليوم',
    };
  }

  /** Old: stMini(B, defs). One small bar chart per section, each on its own scale. */
  private minis(B: Bucket[], defs: Array<{ n: string; agg: 'sum' | 'avg'; f: (k: string) => number | null; fmt: (x: number) => string }>): MiniChart[] {
    const tk = toDayKey(new Date()), st = this.src.firstKey(), out: MiniChart[] = [];
    for (const df of defs) {
      const vals = B.map((b) => {
        const xs = b.ks.filter((k) => k <= tk && k >= st).map(df.f).filter((v): v is number => v != null);
        if (!xs.length) return null;
        const s = xs.reduce((a, c) => a + c, 0);
        return df.agg === 'avg' ? s / xs.length : s;
      });
      const all = vals.filter((v): v is number => v != null);
      if (!all.some((v) => v > 0)) continue;
      const mx = Math.max(...all), tot = all.reduce((a, b) => a + b, 0);
      out.push({
        n: df.n,
        total: df.agg === 'sum' ? 'المجموع ' + df.fmt(tot) : 'المتوسط ' + df.fmt(tot / all.length),
        bars: vals.map((v, i) => ({ tip: `${B[i].tip}: ${v == null ? '—' : df.fmt(v)}`, h: `${v ? Math.max(3, (v / mx) * 100) : 0}%` })),
        first: B[0].tip,
        top: 'أعلى ' + df.fmt(mx),
        last: B[B.length - 1].tip,
      });
    }
    return out;
  }
}
