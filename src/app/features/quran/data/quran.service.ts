import { Injectable, computed, inject } from '@angular/core';
import { DayRecordRepository } from '../../../core/day/day-record.repository';
import { SettingsService } from '../../../core/settings/settings.service';
import { ToastService } from '../../../core/ui/toast.service';
import { addDays, fromDayKey, toDayKey, todayKey } from '../../../core/utils/date.utils';
import { arNum, arNum1 } from '../../../core/utils/number.utils';
import {
  LINES_PER_PAGE as QL, MUSHAF_PAGES as QN, SURAH_END_PAGE, SURAH_NAMES, SURAH_START_PAGE,
} from '../../../shared/data/quran.data';
import {
  afterText, daysBetween, dayLabel, divideKhatma, juzOf, juzRange, shortDateYear, startLabel, linesText, memorizationOrder, pageList, pagesText, rangeFormPages,
  SurahTail, surahTails, surahTailText,
} from '../domain/mushaf';
import {
  DEFAULT_CONFIG, GroupId, GroupSnapshot, KhatmaProgress, PageRecord, QuranConfig, QuranDay, QuranStatus, RATING_NAMES, REVIEW_SYSTEMS, SPLIT_NAMES,
} from '../domain/quran.models';
import {
  ReviewGroup, isWeak, khatmaState, markKhatmaWird, markPreviousWird, unmarkKhatmaWird, noKhatmaOn, earliestStart, restartKhatma, startKhatma, newMemorizationPlan, quranDayScore, ratePage, reviewGroups,
  reviewKhatmaDay, reviewKhatmaLength,
} from '../domain/review-plan';
import { Wird, WirdKind, WirdSchedule, reviewSchedule, tilawaSchedule } from '../domain/wird-schedule';
import { QuranRepository } from './quran.repository';

/** Default nafl prayers when the user has not changed the list (old NDEF). */
const DEFAULT_NAFL = [{ id: 'w', name: 'الوتر' }, { id: 'q', name: 'قيام الليل' }];

/** Form values as read by FormData (old `v` of the data-f handlers). */
export type FormValues = Record<string, string>;

/**
 * The Quran section's reads (today's plan, streaks) and actions (memorize, review,
 * khatma wirds, settings). Ports of the old qr* functions; each says which one.
 */
@Injectable({ providedIn: 'root' })
export class QuranService {
  readonly repo = inject(QuranRepository);
  private readonly days = inject(DayRecordRepository);
  private readonly settings = inject(SettingsService);
  private readonly toast = inject(ToastService);

  readonly config = this.repo.config;
  readonly status = this.repo.status;
  readonly index = this.repo.index;

  /** Nafl prayers the user follows: [id, name] (old NT()). TODO(api): use prayer.api.ts */
  readonly nafl = computed<Array<[string, string]>>(() => {
    const list = (this.settings.settings()['nafl'] as Array<{ id: string; name: string }> | undefined) || DEFAULT_NAFL;
    return list.map((x) => [x.id, x.name]);
  });

  /* ---------- reads ---------- */

  /** Old qrGroups(c, k) */
  groups(k: string): ReviewGroup[] {
    const c = this.config();
    return c ? reviewGroups(this.index(), c, this.status(), this.repo.day(k), k) : [];
  }

  /** The dated wirds of the review or the tilawa: missed, today's and the coming ones. */
  schedule(kind: WirdKind): WirdSchedule | null {
    const c = this.config(), tk = todayKey();
    if (!c || (kind === 'tilawa' && !c.tl)) return null;
    return kind === 'tilawa'
      ? tilawaSchedule(c, this.status(), tk)
      : reviewSchedule(this.index(), c, this.status(), this.repo.day(tk), tk);
  }

  /** The saved khatma of the review or the tilawa, and its number of wirds; null when it is not used. */
  private khatma(kind: WirdKind) {
    const c = this.config(), st = this.status();
    if (!c) return null;
    if (kind === 'tilawa') return c.tl ? { saved: st.t, N: c.td } : null;
    return c.sys === 'khatm' && this.index().mem.length ? { saved: st.kh, N: reviewKhatmaLength(this.index(), c) } : null;
  }

  /** The khatma's state when none is running (finished, or its days passed), else null. */
  stoppedKhatma(kind: WirdKind) {
    const x = this.khatma(kind), tk = todayKey();
    if (!x) return null;
    const K = khatmaState(x.saved, x.N, tk);
    return K.ended || K.over ? { ended: !!K.ended, n: K.n, behind: K.behind, min: earliestStart(x.saved, x.N, tk), from: K.ended && K.s > tk ? K.s : tk } : null;
  }

  /** The coming day the user chose for the khatma to start, or ''. */
  plannedStart(kind: WirdKind): string {
    const x = this.khatma(kind);
    if (!x) return '';
    const K = khatmaState(x.saved, x.N, todayKey());
    return K.planned ? K.s : '';
  }

  /** "ابدأ النهارده" for a khatma planned for a coming day. */
  startPlannedNow(kind: WirdKind): void {
    const x = this.khatma(kind), tk = todayKey();
    if (!x || !this.plannedStart(kind)) return;
    const save = (o: KhatmaProgress | undefined) => this.repo.saveStatus(kind === 'review' ? { kh: o } : { t: o });
    save(restartKhatma(x.saved, tk, tk));
    this.toast.show('بسم الله، الختمة بدأت النهارده', () => save(x.saved));
  }

  /** What "هتبدأ إمتى؟" shows in the settings: the khatma's start, today for a new one, '' when it is finished. */
  startDay(kind: WirdKind): string {
    const c = this.config(), st = this.status(), tk = todayKey(), review = kind === 'review';
    if (!c) return tk;
    const active = review ? c.sys === 'khatm' : !!c.tl;
    const K = khatmaState(review ? st.kh : st.t, review ? reviewKhatmaLength(this.index(), c) : c.td, tk);
    if (K.ended || (K.over && active)) return '';
    return K.over || (!active && !K.dn.length) ? tk : K.s;
  }

  /** "ابدأ ختمة جديدة" */
  startKhatma(kind: WirdKind, from?: string): void {
    const x = this.khatma(kind), tk = todayKey(), next = x && startKhatma(x.saved, x.N, tk, from || tk);
    if (!next) return;
    const save = (o: KhatmaProgress | undefined) => this.repo.saveStatus(kind === 'review' ? { kh: o } : { t: o });
    save(next);
    this.toast.show(`بسم الله، ختمة ${kind === 'review' ? 'المراجعة' : 'التلاوة'} الجديدة تبدأ ${startLabel(next.s!, tk)}`, () => save(x.saved));
  }

  /** Old qrNewPlan(c) */
  newPlan() {
    const c = this.config();
    return c ? newMemorizationPlan(this.index(), c, this.status()) : null;
  }

  /** Days in a row with new memorization; rest days do not break it (old qrStreak) */
  streak(): number {
    let d = new Date(), n = 0;
    if (!((this.repo.day(toDayKey(d)).nw || 0) > 0)) d = addDays(d, -1);
    for (let i = 0; i < 2000; i++) {
      const x = this.repo.day(toDayKey(d));
      if ((x.nw || 0) > 0) n++;
      else if (!x.rn) break;
      d = addDays(d, -1);
    }
    return n;
  }

  /** Old qrBestStreak */
  bestStreak(): number {
    const ks = this.repo.daysWithQuran().filter((x) => (x.q.nw || 0) > 0).map((x) => x.k.slice(2)).sort();
    let b = 0, c = 0, prev: string | null = null;
    ks.forEach((k) => {
      c = prev && daysBetween(prev, k) === 1 ? c + 1 : 1;
      b = Math.max(b, c);
      prev = k;
    });
    return b;
  }

  /** Average new lines a day over the last 30 days (old qrPace) */
  pace(): number {
    let s = 0;
    const t = new Date();
    for (let i = 0; i < 30; i++) s += this.repo.day(toDayKey(addDays(t, -i))).nw || 0;
    return s / 30;
  }

  /**
   * "توقّع الختم" numbers: when the current juz and the whole Quran will be memorized,
   * from the last 30 days' pace or the planned amount (old qrPredCard). null = nothing to predict.
   */
  readonly prediction = computed(() => {
    const c = this.config(), C = this.index();
    if (!c) return null;
    const left = (QN - C.mem.length) * QL - C.lrn.map((p) => C.P[p].ln || 0).reduce((a, b) => a + b, 0);
    if (!left || c.dir === 'none') return null;
    const pace = this.pace(), real = pace > 0, v = real ? pace : c.amt, t = new Date();
    const dt = (x: number) => ({ date: shortDateYear(addDays(t, Math.ceil(x))), after: afterText(x) });
    const NP = this.newPlan(), cj = NP ? juzOf(NP.segs[0].p) : null;
    let jl = 0;
    if (cj) {
      const [a, b] = juzRange(cj);
      for (let p = a; p <= b; p++) if (!C.memSet.has(p)) jl += QL - ((C.P[p] && C.P[p].s === 1 && C.P[p].ln) || 0);
    }
    const more = c.amt < QL ? QL : c.amt * 2;
    return {
      real, paceText: arNum1(Math.round(pace * 10) / 10), pagesLeft: Math.ceil(left / QL), perDay: Math.round(v),
      juz: cj && jl ? { j: cj, d: dt(jl / v) } : null,
      all: dt(left / v),
      faster: v < more ? { amount: more === QL ? 'وش في اليوم' : arNum(more) + ' سطر', d: dt(left / more) } : null,
    };
  });

  /** Old qrScore(k) */
  dayScore(k: string): number | null {
    const free = (kind: WirdKind) => { const x = this.khatma(kind); return !!x && noKhatmaOn(x.saved, x.N, k); };
    return quranDayScore(this.config(), this.days.get(k)['q'], this.index().mem.length, k, { review: free('review'), tilawa: free('tilawa') });
  }

  /* ---------- memorization ---------- */

  /** Toast when a juz, a surah or the whole Quran just got completed (old qrToastDone) */
  private toastCompleted(before: Set<number>): void {
    const C = this.index();
    for (let j = 1; j <= 30; j++) {
      const [a, b] = juzRange(j);
      let all = true, was = true;
      for (let p = a; p <= b; p++) { if (!C.memSet.has(p)) all = false; if (!before.has(p)) was = false; }
      if (all && !was) { this.toast.show(`ما شاء الله! ختمت حفظ الجزء ${arNum(j)} 🎉`); return; }
    }
    for (let i = 0; i < 114; i++) {
      let all = true, was = true;
      for (let p = SURAH_START_PAGE[i]; p <= SURAH_END_PAGE[i]; p++) { if (!C.memSet.has(p)) all = false; if (!before.has(p)) was = false; }
      if (all && !was) { this.toast.show(`ما شاء الله! ختمت حفظ سورة ${SURAH_NAMES[i]}`); return; }
    }
    if (C.mem.length === QN && before.size < QN) this.toast.show('ألف مبروك! ختمت حفظ القرآن كله 🎉');
  }

  /** Records n new lines from the saved position (old qrLearn) */
  learn(k: string, n: number): void {
    const c = this.config();
    if (!c || !(n > 0)) return;
    const C = this.index(), before = new Set(C.memSet), ord = memorizationOrder(c.dir === 'none' ? 'back' : c.dir), st = this.status();
    let cur = st.cur && !C.memSet.has(st.cur.p) ? { ...st.cur } : null;
    if (!cur) {
      const p = ord.find((x) => !C.memSet.has(x));
      if (!p) { this.toast.show('إنت حافظ المصحف كله، ما شاء الله'); return; }
      cur = { p, l: (C.P[p] && C.P[p].ln) || 0 };
    }
    const ch: Record<number, PageRecord> = {};
    let i = ord.indexOf(cur.p), l = cur.l, left = n;
    while (left > 0 && i < ord.length) {
      const p = ord[i], take = Math.min(left, QL - l);
      left -= take;
      l += take;
      if (l >= QL) {
        ch[p] = { ...(C.P[p] || {}), s: 2, m: k, l: k, iv: 1, due: toDayKey(addDays(fromDayKey(k), 1)), ln: QL };
        i++;
        while (i < ord.length && C.memSet.has(ord[i])) i++;
        l = 0;
      } else ch[p] = { ...(C.P[p] || {}), s: 1, ln: l };
    }
    this.repo.savePages(ch);
    this.repo.saveStatus({ cur: i < ord.length ? { p: ord[i], l } : null });
    const q = this.repo.day(k);
    q.nw = (q.nw || 0) + n;
    this.repo.saveDay(k, q);
    this.toast.show(`اتسجّل ${linesText(n)} حفظ`);
    this.toastCompleted(before);
  }

  /** Sets the state of pages: 0 not memorized, 1 learning, 2 memorized (old qrMark) */
  markPages(pages: number[], s: number, k: string): void {
    const C = this.index(), before = new Set(C.memSet), ch: Record<number, PageRecord | null> = {};
    const c = this.config() || DEFAULT_CONFIG;
    pages.forEach((p, i) => {
      if (s === 0) { ch[p] = null; return; }
      const o: PageRecord = { ...(C.P[p] || {}) };
      o.s = s;
      if (s === 2) {
        if (!o.m) o.m = '';
        o.ln = QL;
        if (!o.due) {
          o.iv = o.iv || 3;
          o.due = toDayKey(addDays(fromDayKey(k), Math.floor(i / Math.max(1, c.cap || 20))));
        }
      } else o.ln = o.ln && o.ln < QL ? o.ln : 0;
      ch[p] = o;
    });
    this.repo.savePages(ch);
    const st = this.status();
    if (st.cur && pages.includes(st.cur.p)) this.repo.saveStatus({ cur: null });
    if (s === 2) this.toastCompleted(before);
  }

  /** Pages of the juz and ranges chosen in a form. */
  formPages(v: FormValues, juz: number[]): Set<number> {
    return new Set([...juz.flatMap((j) => pageList(...juzRange(j))), ...rangeFormPages(v)]);
  }

  /** Surah ends marked with their juz while the surah's beginning is not: the user is asked about them. */
  readonly openTails = computed<SurahTail[]>(() => {
    const c = this.config(), C = this.index(), known = this.status().tails || [];
    if (c?.mode !== 'hifz') return [];
    // Pages memorized day by day have a date, only marked ones do not.
    return surahTails((p) => C.memSet.has(p) && !C.P[p].m).filter((t) => !C.memSet.has(t.a - 1) && !known.includes(t.i));
  });

  /** The answer about a surah's end: known, or taken out of the memorized pages. */
  answerTail(t: SurahTail, known: boolean): void {
    if (known) {
      this.repo.saveStatus({ tails: [...(this.status().tails || []), t.i] });
      return;
    }
    const pages = pageList(t.a, t.b), old = Object.fromEntries(pages.map((p) => [p, this.repo.page(p) || null]));
    this.markPages(pages, 0, todayKey());
    this.toast.show(`اتشال ${surahTailText(t)} من محفوظك`, () => this.repo.savePages(old));
  }

  /** Old 'qrjm': the whole juz memorized */
  markJuz(j: number): void {
    const [a, b] = juzRange(j);
    this.markPages(pageList(a, b), 2, todayKey());
  }

  /** Old 'qrsm': the whole surah memorized */
  markSurah(i: number): void {
    this.markPages(pageList(SURAH_START_PAGE[i], SURAH_END_PAGE[i]), 2, todayKey());
  }

  /** Old 'qrnote': saves the page note (empty removes it) */
  saveNote(p: number, text: string): void {
    const n: PageRecord = { ...(this.repo.page(p) || { s: 0 }) };
    const t = text.trim();
    if (t) n.note = t;
    else delete n.note;
    this.repo.savePages({ [p]: n });
    this.toast.show('اتحفظت الملاحظة');
  }

  /* ---------- review ---------- */

  /** Saves a review group; pages not picked are «متقنة» (old qrCommit). picked = page -> rating. */
  commitGroup(k: string, gid: GroupId, picked: Record<number, number>): void {
    const c = this.config();
    if (!c) return;
    const g = reviewGroups(this.index(), c, this.status(), this.repo.day(k), k).find((x) => x.id === gid);
    if (!g || g.done) return;
    const q = this.repo.day(k);
    q.g = q.g || {};
    q.rv = q.rv || {};
    const rv = q.rv;
    const ch: Record<number, PageRecord> = {};
    // Snapshot for "دوس تلغيها" (undo): the pages and the positions this save changes.
    const sn: GroupSnapshot = { p: {} };
    g.pages.forEach((p) => { if (!rv[p]) sn.p[p] = this.repo.page(p) || null; });
    const S = this.status();
    if (gid === 'k') sn.kh = structuredClone(S.kh || {});
    if (gid === 'f') sn.st = { fpp: S.fpp, fcn: S.fcn, fch: S.fch };
    q.gu = { ...(q.gu || {}), [gid]: sn };

    g.pages.forEach((p) => {
      if (rv[p]) return;
      const r = picked[p] || 1;
      rv[p] = r;
      ch[p] = ratePage(this.repo.page(p), r, k);
    });
    if (gid === 'k') {
      q.g.k = { i: g.i!, p: g.pages };
      const m = markKhatmaWird(this.status().kh, reviewKhatmaLength(this.index(), c), k, g.i!);
      if (m) {
        this.repo.saveStatus({ kh: m.next });
        if (m.finished) setTimeout(() => this.toast.show(`ختمة مراجعة كاملة! دي رقم ${arNum(this.status().kh?.n || 0)} 🎉`), 50);
      }
    } else q.g[gid] = g.pages;
    if (gid === 'f' && g.pages.length) {
      const last = g.wrap ? g.pages[g.pages.length - 1] : Math.max(...g.pages);
      const o: Partial<QuranStatus> = { fpp: last };
      if (g.wrap) {
        o.fcn = (this.status().fcn || 0) + 1;
        o.fch = [...(this.status().fch || []), k];
        setTimeout(() => this.toast.show(`خلصت دورة مراجعة كاملة لمحفوظك! دي رقم ${arNum(o.fcn!)}`), 50);
      }
      this.repo.saveStatus(o);
    }
    this.repo.savePages(ch);
    this.repo.saveDay(k, q);
    const bad = g.pages.filter((p) => rv[p] > 1).length;
    this.toast.show(bad ? `اتسجّلت المراجعة · ${pagesText(bad)} هترجعلك قريب` : 'اتسجّلت المراجعة، بارك الله فيك');
  }

  /** "✓ اتراجعت · دوس تلغيها": puts the group back as it was (old qrUncommit) */
  uncommitGroup(k: string, gid: GroupId): void {
    const q = this.repo.day(k), sn = (q.gu || {})[gid];
    if (gid === 'k' && !sn?.kh) {
      // Marked from the schedule, before or after its day.
      const w = this.schedule('review')?.round.find((x) => x.day === k && x.status === 'done');
      if (w) { this.unmarkWird(w); return; }
    }
    if (!sn) { this.toast.show('المراجعة دي اتسجّلت قبل التحديث، مش هينفع تتلغي'); return; }
    const ch: Record<number, PageRecord | null> = {};
    for (const p in sn.p) {
      ch[+p] = sn.p[p];
      if (q.rv) delete q.rv[p];
    }
    this.repo.savePages(ch);
    const wasIndex = q.g?.k?.i;
    if (q.g) delete q.g[gid];
    if (sn.kh) {
      // Same round: take out only this wird, so missed wirds marked after it stay marked.
      const now = this.status().kh || {}, N = reviewKhatmaLength(this.index(), this.config()!), i = wasIndex;
      const same = now.s === khatmaState(sn.kh, N, k).s;
      this.repo.saveStatus({ kh: same && i != null ? { ...now, dn: (now.dn || []).filter((x) => x !== i) } : sn.kh });
    }
    if (sn.st) this.repo.saveStatus(sn.st);
    delete q.gu![gid];
    this.repo.saveDay(k, q);
    this.toast.show('اتلغت، المراجعة رجعت زي ما كانت');
  }

  /** Rates one page from its details (old qrRateNow) */
  rateNow(k: string, p: number, r: number): void {
    const q = this.repo.day(k);
    q.rv = q.rv || {};
    q.rv[p] = r;
    this.repo.savePages({ [p]: ratePage(this.repo.page(p), r, k) });
    this.repo.saveDay(k, q);
    this.toast.show(`صفحة ${arNum(p)}: ${RATING_NAMES[r]}`);
  }

  /** Pages read in a nafl prayer: reviewed as «متقنة» and the nafl is ticked (old qrInPrayer) */
  reviewInPrayer(k: string, id: string, pages: number[]): void {
    const q = this.repo.day(k);
    const rv = (q.rv = q.rv || {});
    q.pr = [...(q.pr || []), ...pages];
    const ch: Record<number, PageRecord> = {};
    pages.forEach((p) => { if (!rv[p]) { rv[p] = 1; ch[p] = ratePage(this.repo.page(p), 1, k); } });
    this.repo.savePages(ch);
    this.repo.saveDay(k, q, (d) => { d['n'] = { ...(d['n'] || {}), [id]: true }; });
    const nm = (this.nafl().find(([i]) => i === id) || [])[1] || 'الصلاة';
    this.toast.show(`اتسجّلت مراجعة في ${nm}`);
  }

  /** Rest today from new memorization ('n') or from review ('r'), or take it back (old 'qrrest') */
  toggleRest(kind: 'n' | 'r'): void {
    const tk = todayKey(), q = this.repo.day(tk), f = kind === 'n' ? 'rn' : 'rr', on = !q[f];
    if (on) q[f] = 1;
    else delete q[f];
    if (f === 'rr') {
      const st = this.status();
      if (st.kh) {
        const R = new Set(st.kh.rest || []);
        if (on) R.add(tk);
        else R.delete(tk);
        this.repo.saveStatus({ kh: { ...st.kh, rest: [...R] } });
      }
    }
    this.repo.saveDay(tk, q);
    this.toast.show(on ? (f === 'rn' ? 'تمام، استراحة من الحفظ النهارده' : 'تمام، استراحة من المراجعة النهارده') : 'رجعناه تاني');
  }

  /** "خلصته" in the schedule. picked = page -> rating, used for today's review. */
  markWird(w: Wird, picked: Record<number, number>): void {
    if (w.kind === 'review' && w.day === todayKey()) this.commitGroup(w.day, w.group ?? 'k', picked);
    else this.markWirdOn(w, true);
  }

  /** Takes a done wird back: its day, its pages' ratings and the khatma return to how they were. */
  unmarkWird(w: Wird): void {
    const c = this.config(), tk = todayKey();
    if (!c) return;
    if (w.group) { this.uncommitGroup(tk, w.group); return; }
    const review = w.kind === 'review', st = this.status(), own = this.repo.day(w.day);
    if (review && own.g?.k?.i === w.j && own.gu?.k?.kh && w.day === tk) { this.uncommitGroup(tk, 'k'); return; }

    if (review ? own.g?.k?.i === w.j : own.td?.includes(w.j)) {
      if (review) {
        this.restorePages(own, 'k', w.day < tk ? w.day : tk);
        delete own.g!.k;
      } else own.td = this.without(own.td, w.j);
      this.repo.saveDay(w.day, own);
    } else {
      // Made up on a later day: find it.
      const from = this.schedule(w.kind)?.round[0]?.day ?? tk;
      for (let d = new Date(); toDayKey(d) >= from; d = addDays(d, -1)) {
        const k = toDayKey(d), q = this.repo.day(k);
        if (!(review ? q.mk : q.tmk)?.includes(w.j)) continue;
        if (review) {
          this.restorePages(q, `m${w.j}`, k);
          q.mk = this.without(q.mk, w.j);
        } else q.tmk = this.without(q.tmk, w.j);
        this.repo.saveDay(k, q);
        break;
      }
    }
    const next = unmarkKhatmaWird(review ? st.kh : st.t, review ? reviewKhatmaLength(this.index(), c) : c.td, tk, w.j);
    this.repo.saveStatus(review ? { kh: next } : { t: next });
    this.toast.show(`اتشالت العلامة من ورد ${dayLabel(fromDayKey(w.day))}`);
  }

  /** The list without j; nothing instead of an empty list. */
  private without(list: number[] | undefined, j: number): number[] | undefined {
    const left = (list || []).filter((x) => x !== j);
    return left.length ? left : undefined;
  }

  /** Puts back the pages a schedule mark rated on day `rated`, except the ones reviewed again since. Changes q. */
  private restorePages(q: QuranDay, id: 'k' | `m${number}`, rated: string): void {
    const sn = q.gu?.[id];
    if (!sn) return;
    const ch: Record<number, PageRecord | null> = {};
    for (const p in sn.p) {
      if (this.repo.page(+p)?.l === rated) ch[+p] = sn.p[p];
      if (id === 'k' && q.rv) delete q.rv[p];
    }
    this.repo.savePages(ch);
    delete q.gu![id];
  }

  /**
   * Marks a wird that is not today's review (old 'qrkm' and the j part of qrTil).
   *  - onItsDay: its own day gets it (and its percentage): done and not marked, or read ahead;
   *  - otherwise it was made up today.
   */
  markWirdOn(w: Wird, onItsDay: boolean): void {
    const c = this.config();
    if (!c) return;
    const review = w.kind === 'review', tk = todayKey(), k = onItsDay ? w.day : tk, st = this.status();
    const N = review ? reviewKhatmaLength(this.index(), c) : c.td, old = review ? st.kh : st.t;
    const m = (w.previous ? markPreviousWird : markKhatmaWird)(old, N, tk, w.j);
    if (!m) return;

    const q = this.repo.day(k), before = this.repo.day(k), pagesBefore: Record<number, PageRecord | null> = {};
    if (review) {
      // A wird read ahead was reviewed today, not on its date.
      const rated = k < tk ? k : tk, ch: Record<number, PageRecord> = {}, sn: GroupSnapshot = { p: {} };
      w.pages.forEach((p) => { if (!onItsDay || !q.rv?.[p]) sn.p[p] = this.repo.page(p); });
      w.pages.forEach((p) => {
        const o = this.repo.page(p);
        // Its rating is not known here, so a page that needs fixing stays in "صفحات بتتعبك";
        // and a newer review of the page wins.
        if (!isWeak(o) && (!o?.l || o.l <= rated)) { pagesBefore[p] = o; ch[p] = ratePage(o, 1, rated); }
      });
      q.gu = { ...(q.gu || {}), [onItsDay ? 'k' : `m${w.j}`]: sn };
      this.repo.savePages(ch);
      if (onItsDay) {
        q.g = { ...(q.g || {}), k: { i: w.j, p: w.pages } };
        q.rv = q.rv || {};
        for (const p of w.pages) { const o = this.repo.page(p); q.rv[p] ||= isWeak(o) ? o!.r! : 1; }
      } else q.mk = [...(q.mk || []), w.j];
    } else if (onItsDay) q.td = [...(q.td || []), w.j];
    else q.tmk = [...(q.tmk || []), w.j];
    this.repo.saveDay(k, q);
    if (!review && onItsDay && k <= tk && c.hab) this.markLinkedHabit(k, c.hab);
    this.repo.saveStatus(review ? { kh: m.next } : { t: m.next });

    // A finished khatma leaves the schedule, so its last mark can only be taken back here.
    const undo = m.finished ? () => {
      this.repo.savePages(pagesBefore);
      this.repo.saveDay(k, before);
      this.repo.saveStatus(review ? { kh: old } : { t: old });
    } : undefined;
    const day = dayLabel(fromDayKey(w.day));
    this.toast.show(m.finished ? `ختمة ${review ? 'مراجعة' : 'تلاوة'} كاملة! دي رقم ${arNum(m.next.n || 0)} 🎉`
      : onItsDay ? `اتعلّم ورد ${day} إنه خلص` : `اتسجّل إنك عوّضت ورد ${day} النهارده`, undo);
  }

  /* ---------- tilawa khatma ---------- */

  /**
   * Old qrTil(k, pg, j):
   *  - no args: today's tilawa wird done;
   *  - pg: "وقفت عند صفحة" (just remembers the page unless it is the wird's end).
   * Other days' wirds: markWirdOn().
   */
  tilawa(k: string, pg?: number): void {
    const c = this.config();
    if (!c) return;
    const N = c.td, D = divideKhatma(N, c.tm), T = khatmaState(this.status().t, N, k);
    if (T.wait || T.over) return;
    const idx = T.i, [, b] = D[idx];
    if (pg != null && pg < b) {
      const o = { ...(this.status().t || {}), s: T.s, dn: T.dn, pg };
      delete o.pos;
      this.repo.saveStatus({ t: o });
      return;
    }
    const q = this.repo.day(k);
    q.td = [...(q.td || []), idx];
    const m = markKhatmaWird(this.status().t, N, k, idx, { pg: 0 });
    if (m) this.repo.saveStatus({ t: m.next });
    this.repo.saveDay(k, q);
    if (c.hab) this.markLinkedHabit(k, c.hab);
    this.toast.show(m?.finished ? `ختمة تلاوة كاملة! دي رقم ${arNum(this.status().t?.n || 0)} 🎉` : 'تقبّل الله، خلصت ورد التلاوة');
  }

  /**
   * Ticks the habit linked to the tilawa wird (old: if(!hDone) hSetV(k, id, h.n||1)).
   * TODO(api): use habits.api.ts (the old hSetV also showed streak toasts, hidden right away by ours).
   */
  private markLinkedHabit(k: string, id: string): void {
    const h = this.settings.settings().habits.find((x) => x.id === id) as { id: string; n?: number; type?: string } | undefined;
    if (!h) return;
    const raw = this.days.get(k).h[id], v = raw === true ? 1 : +(raw as number) || 0, n = h.n || 1;
    const done = h.type === 'quit' ? v === 2 : v >= n;
    if (!done) this.days.update(k, (d) => { d.h[id] = n; });
  }

  /* ---------- forms ---------- */

  /** Old 'qrnew': "سجّل كمية تانية" */
  learnLines(n: number): void {
    if (n > 0) this.learn(todayKey(), n);
  }

  /** Old 'qrbulk': mark a page range at once */
  bulkMark(v: FormValues): void {
    let a = parseInt(v['pa']), b = parseInt(v['pb']);
    if (!(a > 0 && b > 0)) return;
    if (a > b) [a, b] = [b, a];
    a = Math.max(1, a);
    b = Math.min(QN, b);
    const L = pageList(a, b);
    this.markPages(L, +v['s'], todayKey());
    this.toast.show(`اتعلّم ${arNum(L.length)} صفحة`);
  }

  /**
   * Old 'qrjuz': juz checkboxes (checked = memorized) plus an optional page/surah range.
   * juz = [juz, wasState('f' full, 'p' part, 'n' none), checked]. Returns false when nothing changed.
   */
  editJuz(juz: Array<[number, string, boolean]>, v: FormValues): boolean {
    const tk = todayKey(), C = this.index();
    let add: number[] = [], rem: number[] = [];
    juz.forEach(([j, w, checked]) => {
      const [a, b] = juzRange(j);
      if (checked && w !== 'f') { for (let p = a; p <= b; p++) if (!C.memSet.has(p)) add.push(p); }
      else if (!checked && w === 'f') for (let p = a; p <= b; p++) rem.push(p);
    });
    const RG = rangeFormPages(v);
    if (RG.length) {
      const A = new Set(add), Rm = new Set(rem);
      RG.forEach((p) => {
        if (v['rs'] === '0') { A.delete(p); if (C.memSet.has(p)) Rm.add(p); }
        else { Rm.delete(p); if (!C.memSet.has(p)) A.add(p); }
      });
      add = [...A];
      rem = [...Rm];
    }
    if (!add.length && !rem.length) { this.toast.show('مفيش تغيير'); return false; }
    if (rem.length) this.markPages(rem, 0, tk);
    if (add.length) this.markPages(add, 2, tk);
    this.toast.show(`اتحفظ: ${add.length ? 'زوّدنا ' + arNum(add.length) + ' صفحة' : ''}${add.length && rem.length ? ' و' : ''}${rem.length ? 'شيلنا ' + arNum(rem.length) + ' صفحة' : ''}`);
    return true;
  }

  /** Reads the settings form (old qrRead). tl = the tilawa checkbox. */
  readForm(v: FormValues, tl: boolean): Omit<QuranConfig, 'since'> {
    const n = (x: string | undefined, d: number, lo: number, hi: number) => {
      const y = parseInt(x as string);
      return isNaN(y) ? d : Math.max(lo, Math.min(hi, y));
    };
    const o: Omit<QuranConfig, 'since'> = {
      mode: v['mode'] === 'khatim' ? 'khatim' : 'hifz',
      dir: (['back', 'fwd', 'none'].includes(v['dir']) ? v['dir'] : 'back') as QuranConfig['dir'],
      amt: n(v['amt'], 8, 1, 600),
      sys: (v['sys'] in REVIEW_SYSTEMS ? v['sys'] : 'tri') as QuranConfig['sys'],
      near: n(v['near'], 7, 0, 40),
      far: n(v['far'], 5, 1, 200),
      cap: n(v['cap'], 20, 1, 300),
      wk: n(v['wk'], 5, 0, 40),
      cyc: n(v['cycx'], n(v['cyc'], 7, 1, 120), 1, 120),
      kd: n(v['kdx'], n(v['kd'], 7, 1, 120), 1, 120),
      km: (v['km'] in SPLIT_NAMES ? v['km'] : 'auto') as QuranConfig['km'],
      tl: tl ? 1 : 0,
      td: n(v['tdx'], n(v['td'], 30, 1, 120), 1, 120),
      tm: (v['tm'] in SPLIT_NAMES ? v['tm'] : 'auto') as QuranConfig['tm'],
      hab: v['hab'] || '',
      kt: (['slide', 'ends', 'fix'].includes(v['kt']) ? v['kt'] : 'div') as QuranConfig['kt'],
      kw: n(v['kw'], 4, 1, 10),
      kf: n(v['kf'], 7, 1, 30),
      kr: v['kr'] === '1' ? 1 : 0,
      rt: n(v['rt'], 0, 0, 20),
    };
    if (o.mode === 'khatim') {
      o.dir = 'none';
      o.sys = v['kt'] === 'srs' ? 'srs' : 'khatm';
      if (o.sys === 'srs') o.cap = n(v['kcap'], 20, 1, 300);
    }
    return o;
  }

  /**
   * Old 'qrcfg': saves the settings. A changed khatma restarts from today, unless it is finished
   * (then it waits for the user), and so does one turned on after its days passed.
   * A new start day ("هتبدأ إمتى؟") starts it over on that day.
   */
  saveSettings(v: FormValues, tl: boolean): void {
    const tk = todayKey(), o = this.readForm(v, tl), old: Partial<QuranConfig> = this.config() || {}, st = this.status();
    const ch: Partial<QuranStatus> = {};
    const restart = (x: KhatmaProgress | undefined, N: number, changed: boolean, turnedOn: boolean, from: string): KhatmaProgress | null => {
      const K = khatmaState(x, N, tk);
      if (from && (K.ended || K.over)) {
        const next = startKhatma(x, N, tk, from);
        return next && (changed || turnedOn) ? { ...next, pv: undefined } : next;
      }
      if (from && from !== K.s) return restartKhatma(x, tk, from);
      if (!changed && !(turnedOn && K.over)) return null;
      const clean = { ...(x || {}), pos: 0, dn: [], rest: [], pg: 0, pv: undefined };
      return K.wait ? clean : { ...clean, s: tk, go: 1 };
    };
    // A strengthening juz beside the khatma does not change its days.
    const split = (x: Partial<QuranConfig>) => (x.kt === 'fix' ? 'div' : x.kt);
    const kh = restart(st.kh, old.sys ? reviewKhatmaLength(this.index(), old as QuranConfig) : 1,
      o.kd !== old.kd || o.km !== old.km || split(o) !== split(old) || o.kw !== old.kw || o.kr !== old.kr, o.sys === 'khatm' && old.sys !== 'khatm', o.sys === 'khatm' ? v['ks'] : '');
    const t = restart(st.t, old.td || 1, o.td !== old.td || o.tm !== old.tm, !!o.tl && !old.tl, o.tl ? v['ts'] : '');
    if (kh) ch.kh = kh;
    if (t) ch.t = t;
    if (Object.keys(ch).length) this.repo.saveStatus(ch);
    this.repo.saveConfig(o);
    if (o.mode === 'khatim' && this.index().mem.length < QN) this.markPages(pageList(1, QN), 2, tk);
    this.toast.show('اتحفظت الإعدادات');
  }

  /** Old 'qrsetup': first setup. juz = checked juz numbers. */
  setup(v: FormValues, tl: boolean, juz: number[], knownTails: number[] = []): void {
    const tk = todayKey(), o = this.readForm(v, tl), who = o.mode === 'khatim' ? 'all' : v['who'] || 'new', L = new Set<number>();
    if (who === 'all') for (let p = 1; p <= QN; p++) L.add(p);
    else if (who === 'part') {
      this.formPages(v, juz).forEach((p) => L.add(p));
      for (const t of surahTails((p) => L.has(p))) if (!knownTails.includes(t.i)) pageList(t.a, t.b).forEach((p) => L.delete(p));
    }
    if (who === 'all') {
      o.dir = 'none';
      if (o.sys !== 'srs' && o.sys !== 'cycle') o.sys = 'khatm';
    }
    this.repo.saveConfig({ ...o, since: tk }, true);
    this.repo.saveStatus({ kh: restartKhatma({ n: 0, h: [] }, tk, v['ks'] || tk), t: restartKhatma({ n: 0, h: [] }, tk, v['ts'] || tk), fpp: 0, cur: null, tails: knownTails });
    if (L.size) this.markPages([...L].sort((a, b) => a - b), 2, tk);
    this.toast.show(who === 'all' ? 'ما شاء الله، ربنا يثبّتك' : 'بسم الله، يلا نبدأ');
  }
}
