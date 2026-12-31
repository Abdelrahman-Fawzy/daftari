import { Injectable, computed, inject, signal } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { addDays, toDayKey, todayKey } from '../../../core/utils/date.utils';
import { uid } from '../../../core/utils/number.utils';
import { PRAYERS, PrayerDay, PrayerId } from '../domain/prayer.rules';
import { QadaCalendar, QadaInfo, QadaInput, QadaPeriod, QadaRecord, dayNumber, finishQada, prayersCount, qadaDays, qadaInfo, reopenQada } from '../domain/qada';

/** Missed prayers to make up: the "qada" record + the qd counts saved on each day (old QD / qDone / qInfo). */
@Injectable({ providedIn: 'root' })
export class QadaService {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);

  constructor() {
    // Counts finished in an older version start over too.
    queueMicrotask(() => {
      const last = this.madeUpDays().at(-1);
      if (last && !this.record().open) this.finish(last);
    });
  }

  /** Old: QD() */
  readonly record = computed<QadaRecord>(() => ({ init: {}, ...(this.storage.get<QadaRecord>('qada') ?? {}) }));
  readonly periods = computed(() => this.record().per ?? []);
  readonly plan = computed(() => this.record().plan || 1);

  /** The chosen first day of making up, or ''. */
  readonly start = computed(() => this.record().start || '');

  /** Nothing is recorded before the start day. */
  isBeforeStart(day: string): boolean {
    return !!this.start() && day < this.start();
  }

  /** Today's number since the start (0 or less = not started), and what was made up since. Null without a start day. */
  readonly sinceStart = computed(() => {
    const start = this.start();
    if (!start) return null;
    const counts = this.madeUpDays().filter((d) => d >= start)
      .map((d) => PRAYERS.reduce((n, [p]) => n + this.doneOn(d, p), 0)).filter((n) => n > 0);
    return { day: dayNumber(start, todayKey()), days: counts.length, prayers: counts.reduce((a, b) => a + b, 0) };
  });

  /** The calendar for showing what is left: the one all the periods were typed in. */
  readonly calendar = computed<QadaCalendar>(() => {
    const L = this.periods();
    return L.length && L.every((x) => x.cal === 'h' && !x.from) ? 'h' : 'g';
  });

  /** All qada ever made up, per prayer. Old: qDone */
  private readonly done = computed(() => {
    const done: Record<string, number> = {};
    for (const d of this.storage.list<PrayerDay>('d-')) {
      for (const [p, v] of Object.entries(d.qd ?? {})) done[p] = (done[p] || 0) + v;
    }
    return done;
  });
  /** Days with qada made up, oldest first. */
  private madeUpDays(): string[] {
    return this.storage.list<PrayerDay & { k?: string }>('d-')
      .filter((d) => Object.keys(d.qd ?? {}).length).map((d) => d.k!.slice(2)).sort();
  }

  /** Prayers made up on a day for the current count; the ones of a finished count are left out. */
  doneOn(day: string, p: string): number {
    const all = this.storage.get<PrayerDay>('d-' + day)?.qd?.[p] || 0;
    return Math.max(0, all - (this.record().baseOn?.[day]?.[p] || 0));
  }

  readonly lastFinished = computed(() => this.record().fin?.at(-1) ?? null);

  /** Old: qInfo() */
  readonly info = computed<QadaInfo>(() => {
    const last30 = Array.from({ length: 30 }, (_, i) =>
      this.storage.get<PrayerDay>('d-' + toDayKey(addDays(new Date(), -i))) ?? { p: {} });
    return qadaInfo(this.record(), this.done(), last30, this.start() ? dayNumber(this.start(), todayKey()) : null);
  });

  /** Single missed prayers. Old: data-a="qinit" (change). */
  setSingles(p: PrayerId, value: string): void {
    this.save({ init: { ...this.record().init, [p]: Math.max(0, parseInt(value) || 0) } });
  }

  addPeriod(x: QadaInput): void {
    const days = qadaDays(x), before = this.record();
    if (!days || !x.ps.length) return;
    this.save({ per: [...this.periods(), { ...x, id: uid(), days }] });
    this.toast.show(`اتضاف ${prayersCount(days * x.ps.length)} على اللي عليك`, () => this.save({ per: before.per ?? [] }));
  }

  /** The period loaded in the calculator to be changed. */
  readonly editing = signal<QadaPeriod | null>(null);

  editPeriod(id: string, x: QadaInput): void {
    const days = qadaDays(x), before = this.periods();
    if (!days || !x.ps.length) return;
    this.save({ per: before.map((p) => (p.id === id ? { ...x, id, days } : p)) });
    this.editing.set(null);
    this.toast.show('اتحفظ التعديل', () => this.save({ per: before }));
  }

  removePeriod(id: string): void {
    if (this.editing()?.id === id) this.editing.set(null);
    const before = this.periods();
    this.save({ per: before.filter((x) => x.id !== id) });
    this.toast.show('اتمسحت الفترة', () => this.save({ per: before }));
  }

  /** Nothing is left: starts over from zero. Returns the undo, or null when something is still owed. */
  finish(day: string): (() => void) | null {
    const before = this.record(), q = this.info();
    if (!q.tot || q.left) return null;
    const recent = this.madeUpDays().slice(-60);
    const baseOn = Object.fromEntries(recent.map((d) => [d, { ...this.storage.get<PrayerDay>('d-' + d)!.qd }]));
    this.save(finishQada(before, this.done(), day, baseOn));
    return () => this.storage.put('qada', before);
  }

  /** "رجّع الحساب ده" */
  reopen(): void {
    const before = this.record();
    this.save(reopenQada(before));
    this.toast.show('رجع الحساب زي ما كان', () => this.storage.put('qada', before));
  }

  /** Changing it never drops what was made up before. */
  setStart(day: string): void {
    this.save({ start: day });
  }

  setPlan(perDay: number): void {
    this.save({ plan: perDay });
  }

  private save(changes: Partial<QadaRecord>): void {
    this.storage.put('qada', { ...this.record(), ...changes });
  }
}
