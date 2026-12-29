import { Injectable, computed, inject } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { fromDayKey, pad, toDayKey, toMonthKey } from '../../../core/utils/date.utils';
import { uid } from '../../../core/utils/number.utils';
import {
  Debt, FixedItem, Gameya, HijriDate, MoneyConfig, PaidMap, SavingGoal, Transaction, ZakatRecord,
} from '../domain/money.models';
import {
  BudgetRow, DEFAULT_MONEY_CONFIG, DEFAULT_ZAKAT, EXPENSE_CATEGORIES, INCOME_CATEGORIES, MonthPlan,
  between, budgetRows, daysInMonth, monthPlan, ofMonth, pounds, positive, sumWhere,
} from '../domain/money.rules';
import { calculateZakat, toHijri } from '../domain/zakat';

/** Form values as read by `Object.fromEntries(new FormData(form))`. */
export type FormValues = Record<string, string>;

/**
 * All reads and writes of the money section (old 11-money.js: mEvent, mSubmit, mChange).
 * Everything is a computed() over StorageService, so the page updates by itself.
 */
@Injectable({ providedIn: 'root' })
export class MoneyRepository {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);

  /** [txs] */
  readonly transactions = computed(() => this.storage.list<Transaction>('x-'));
  readonly fixedItems = computed(() => this.storage.list<FixedItem>('fx-').sort((x, y) => (x.day || 1) - (y.day || 1)));
  readonly gameyat = computed(() => this.storage.list<Gameya>('gm-').sort((x, y) => x.t - y.t));
  /** Lessons to review are saved under "sv-" too (old keys), and only a goal has a target. */
  readonly savingGoals = computed(() => this.storage.list<SavingGoal>('sv-').filter((x) => x.target !== undefined).sort((x, y) => x.t - y.t));
  readonly debts = computed(() =>
    this.storage.list<Debt>('db-').sort((x, y) => (x.due || '9').localeCompare(y.due || '9')),
  );
  /** [MC] */
  readonly config = computed<MoneyConfig>(() => ({ ...DEFAULT_MONEY_CONFIG, ...(this.storage.get<Partial<MoneyConfig>>('mcfg') ?? {}) }));
  /** [ZK] */
  readonly zakat = computed<ZakatRecord>(() => ({ ...DEFAULT_ZAKAT, ...(this.storage.get<Partial<ZakatRecord>>('zk') ?? {}) }));

  /** [txIn] */
  txIn(from: string, to: string): Transaction[] {
    return between(this.transactions(), from, to);
  }

  /** Money put aside for a goal so far [saved] */
  saved(goal: SavingGoal): number {
    return sumWhere(this.transactions(), (x) => x.type === 'save' && x.g === goal.k);
  }

  /** A linked transaction still exists (it may have been deleted from the list). */
  exists(key: string): boolean {
    return !!this.storage.get(key);
  }

  /** Key of the transaction that paid this item in month mk, or '' [paidOf] */
  paidOf(o: { paid?: PaidMap }, mk: string): string {
    const id = (o.paid || {})[mk];
    return id && this.exists(id) ? id : '';
  }

  /** [mPlan] */
  plan(mk: string): MonthPlan {
    return monthPlan({
      mk,
      all: this.transactions(),
      fixed: this.fixedItems(),
      gameyat: this.gameyat(),
      config: this.config(),
      isPaid: (o) => !!this.paidOf(o, mk),
    });
  }

  /** Budget rows of a month. Fixed expenses count in their category as soon as they are written (not in past months). */
  budget(mk: string): BudgetRow[] {
    const due = mk < toMonthKey(new Date()) ? [] : this.fixedItems().filter((x) => x.type !== 'in' && !this.paidOf(x, mk));
    return budgetRows(ofMonth(this.transactions(), mk), this.config().bud, due);
  }

  /** [addTx] */
  addTx(o: Omit<Transaction, 'k'>): string {
    const id = 'x-' + uid();
    this.storage.put(id, { t: Date.now(), ...o });
    return id;
  }

  /** Delete with "تراجع" in the toast [del] */
  remove(key: string, label: string): void {
    const old = this.storage.get(key);
    if (!old) return;
    this.storage.remove(key);
    this.toast.show('اتمسح: ' + label, () => this.storage.put(key, old));
  }

  /* ---------- transactions ---------- */

  /** The "سجّل" form [mSubmit tx]. Returns false when nothing was saved. */
  addFromForm(v: FormValues, fallbackDay: string): boolean {
    const amt = positive(v['amt']);
    if (!amt) return false;
    this.addTx({ type: v['type'] === 'in' ? 'in' : 'out', amt, cat: v['cat'], note: (v['note'] || '').trim(), date: v['date'] || fallbackDay });
    this.toast.show('اتسجل ' + pounds(amt));
    return true;
  }

  /** "عدّل" on a transaction. Money put aside keeps its type and goal. */
  editTx(id: string, v: FormValues): boolean {
    const o = this.storage.get<Transaction>(id), amt = positive(v['amt']);
    if (!o || !amt) return false;
    const kind = o.type === 'save' ? {} : { type: v['type'] === 'in' ? 'in' : 'out', cat: v['cat'], note: (v['note'] || '').trim() };
    this.storage.put(id, { ...o, ...kind, amt, date: v['date'] || o.date });
    this.toast.show('اتحفظ');
    return true;
  }

  /** [xdel] */
  removeTx(x: Transaction): void {
    this.remove(x.k, (x.type === 'save' ? 'ادخار' : x.cat) + ' ' + pounds(x.amt));
  }

  /* ---------- fixed items and جمعيات ---------- */

  /** Mark paid / not paid this month: adds or removes its transaction [fxpay / gmpay]. */
  togglePaid(kind: 'fixed' | 'gameya', id: string, mk: string): void {
    const o = this.storage.get<FixedItem & Gameya>(id);
    if (!o) return;
    const p = { ...(o.paid || {}) }, was = this.paidOf(o, mk);
    if (was) {
      this.storage.remove(was);
      delete p[mk];
    } else {
      // This month: today. Another month: the item's day in that month.
      const now = new Date();
      const dk = mk === toMonthKey(now) ? toDayKey(now) : mk + '-' + pad(Math.min(o.day || 1, daysInMonth(mk)));
      p[mk] = this.addTx(
        kind === 'gameya'
          ? { type: 'out', amt: +o.amt, cat: 'جمعية', note: o.name, date: dk, fix: 1 }
          : { type: o.type === 'in' ? 'in' : 'out', amt: +o.amt, cat: o.cat, note: o.name, date: dk, fix: 1 },
      );
    }
    this.storage.put(id, { ...o, paid: p });
  }

  /** "قبضت الجمعية" on/off [gmgot] */
  toggleGameyaGot(id: string): void {
    const o = this.storage.get<Gameya>(id);
    if (!o) return;
    let g = o.got && this.storage.get(o.got) ? o.got : '';
    if (g) {
      this.storage.remove(g);
      g = '';
    } else {
      g = this.addTx({ type: 'in', amt: o.amt * o.n, cat: 'جمعية', note: o.name, date: toDayKey(new Date()) });
    }
    this.storage.put(id, { ...o, got: g });
  }

  /** [mSubmit fx] */
  addFixed(v: FormValues): void {
    this.storage.put('fx-' + uid(), { ...this.fixedFields(v), paid: {}, t: Date.now() });
  }

  /** "عدّل": also corrects this month's payment (mk) when it is already ticked. */
  editFixed(id: string, v: FormValues, mk: string): void {
    const o = this.storage.get<FixedItem>(id);
    if (!o) return;
    const f = this.fixedFields(v), paidId = this.paidOf(o, mk), tx = paidId ? this.storage.get<Transaction>(paidId) : undefined;
    this.storage.putMany([
      [id, { ...o, ...f }],
      ...(tx ? [[paidId, { ...tx, type: f.type, amt: f.amt, cat: f.cat, note: f.name }] as [string, object]] : []),
    ]);
    this.toast.show('اتحفظ');
  }

  private fixedFields(v: FormValues): Pick<FixedItem, 'name' | 'amt' | 'type' | 'cat' | 'day'> {
    const kind = v['kind'] === 'in' ? 'in' : 'out';
    const cat = kind === 'in'
      ? (INCOME_CATEGORIES.includes(v['cat']) ? v['cat'] : INCOME_CATEGORIES[0])
      : (EXPENSE_CATEGORIES.includes(v['cat']) ? v['cat'] : 'الترفيه والطوارئ');
    return {
      name: v['name'].trim(), amt: positive(v['amt']), type: kind, cat,
      day: Math.min(31, Math.max(1, parseInt(v['day']) || 1)),
    };
  }

  /** [mSubmit gm] */
  addGameya(v: FormValues): void {
    this.storage.put('gm-' + uid(), { ...this.gameyaFields(v), paid: {}, got: '', t: Date.now() });
  }

  /** "عدّل": also corrects this month's installment (mk) and the collected amount when they are already ticked. */
  editGameya(id: string, v: FormValues, mk: string): void {
    const o = this.storage.get<Gameya>(id);
    if (!o) return;
    const f = this.gameyaFields(v), paidId = this.paidOf(o, mk), writes: Array<[string, object]> = [[id, { ...o, ...f }]];
    const tx = paidId ? this.storage.get<Transaction>(paidId) : undefined, got = o.got ? this.storage.get<Transaction>(o.got) : undefined;
    if (tx) writes.push([paidId, { ...tx, amt: f.amt, note: f.name }]);
    if (got) writes.push([o.got!, { ...got, amt: f.amt * f.n, note: f.name }]);
    this.storage.putMany(writes);
    this.toast.show('اتحفظ');
  }

  private gameyaFields(v: FormValues): Pick<Gameya, 'name' | 'amt' | 'n' | 'turn' | 'start'> {
    const n = Math.max(2, parseInt(v['n']) || 10);
    return {
      name: v['name'].trim(), amt: positive(v['amt']), n,
      turn: Math.min(n, Math.max(1, parseInt(v['turn']) || 1)), start: v['start'] || toMonthKey(new Date()),
    };
  }

  /* ---------- saving goals ---------- */

  /** [mSubmit sv] */
  addSavingGoal(v: FormValues): void {
    this.storage.put('sv-' + uid(), { name: v['name'].trim(), target: positive(v['target']), due: v['due'] || '', t: Date.now() });
  }

  /** The new name also goes on what was already put aside for it. */
  editSavingGoal(id: string, v: FormValues): void {
    const o = this.storage.get<SavingGoal>(id), name = v['name'].trim();
    if (!o) return;
    this.storage.putMany([
      [id, { ...o, name, target: positive(v['target']), due: v['due'] || '' }],
      ...this.transactions().filter((x) => x.g === id).map((x): [string, object] => [x.k, { ...x, note: name }]),
    ]);
    this.toast.show('اتحفظ');
  }

  /** "حوّش" [mSubmit svadd]. Returns false when nothing was saved. */
  addToGoal(id: string, amount: string): boolean {
    const g = this.storage.get<SavingGoal>(id), amt = positive(amount);
    if (!g || !amt) return false;
    const before = this.saved(g);
    this.addTx({ type: 'save', amt, cat: 'ادخار', note: g.name, g: g.k, date: toDayKey(new Date()) });
    this.toast.show(before < g.target && before + amt >= g.target ? 'مبروك! وصلت لهدف «' + g.name + '»' : 'اتحوّش ' + pounds(amt));
    return true;
  }

  /* ---------- debts ---------- */

  /** [mSubmit db] */
  addDebt(v: FormValues): void {
    this.storage.put('db-' + uid(), {
      who: v['who'].trim(), amt: positive(v['amt']), dir: v['dir'], due: v['due'] || '',
      note: (v['note'] || '').trim(), paid: 0, t: Date.now(),
    });
  }

  editDebt(id: string, v: FormValues): void {
    const o = this.storage.get<Debt>(id);
    if (!o) return;
    const amt = positive(v['amt']), paid = Math.min(amt, positive(v['paid']));
    this.storage.put(id, { ...o, who: v['who'].trim(), amt, dir: v['dir'], due: v['due'] || '', note: (v['note'] || '').trim(), paid, done: paid >= amt });
    this.toast.show('اتحفظ');
  }

  /** [mSubmit dbpart]. Returns false when nothing was saved. */
  payDebtPart(id: string, amount: string): boolean {
    const d = this.storage.get<Debt>(id), amt = positive(amount);
    if (!d || !amt) return false;
    const p = Math.min(d.amt, (d.paid || 0) + amt);
    this.storage.put(d.k, { ...d, paid: p, done: p >= d.amt });
    return true;
  }

  /** [dbdone] */
  markDebtDone(d: Debt): void {
    this.storage.put(d.k, { ...d, paid: d.amt, done: true });
  }

  /* ---------- budget and sadaqa goal ---------- */

  /** [mChange mb] */
  setBudget(cat: string, value: string): void {
    const c = this.config(), bud = { ...c.bud }, x = positive(value);
    if (x) bud[cat] = x;
    else delete bud[cat];
    this.storage.put('mcfg', { ...c, bud });
  }

  /** "هتصرف كام الشهر ده؟": for this month and the ones after it, until it is changed. */
  setSpendingAmount(mk: string, value: string): void {
    const c = this.config();
    this.storage.put('mcfg', { ...c, sp: { ...c.sp, [mk]: positive(value) } });
  }

  /** [mChange ms] */
  setSadaqaGoal(value: string): void {
    this.storage.put('mcfg', { ...this.config(), sad: Math.min(100, positive(value)) });
  }

  /* ---------- zakat ---------- */

  /** [mChange mz] */
  setZakatField(f: string, value: string): void {
    this.storage.put('zk', { ...this.zakat(), [f]: f === 'hawl' ? value : positive(value) });
  }

  /** One of the hijri day/month/year selects [mChange mzh] */
  setHawlPart(part: keyof HijriDate, value: string): void {
    const z = this.zakat(), t = toHijri(new Date()) || { y: 1448, m: 1, d: 1 };
    const h = { ...(z.hawlH || (z.hawl ? toHijri(fromDayKey(z.hawl)) : null) || t) };
    const x = parseInt(value);
    if (!x) return;
    h[part] = x;
    this.storage.put('zk', { ...z, hawlH: h, hawl: '' });
  }

  /** [mSubmit za] */
  addZakatAsset(v: FormValues): void {
    const z = this.zakat(), val = positive(v['val']);
    if (val) this.storage.put('zk', { ...z, assets: [...(z.assets || []), { name: v['name'].trim(), val, use: v['use'] === 'trade' ? 'trade' : 'own' }] });
  }

  editZakatAsset(i: number, v: FormValues): void {
    const z = this.zakat(), val = positive(v['val']);
    if (!val) return;
    this.storage.put('zk', { ...z, assets: (z.assets || []).map((x, j) => (j === i ? { name: v['name'].trim(), val, use: v['use'] === 'trade' ? 'trade' : 'own' } : x)) });
    this.toast.show('اتحفظ');
  }

  /** [zadel] */
  removeZakatAsset(i: number): void {
    const z = this.zakat(), old = z.assets || [];
    this.storage.put('zk', { ...z, assets: old.filter((_, j) => j !== i) });
    this.toast.show('اتمسح: ' + old[i]?.name, () => this.storage.put('zk', { ...this.zakat(), assets: old }));
  }

  /** "طلّعت الزكاة": records the expense and moves the hawl one hijri year [zkpay] */
  payZakat(): void {
    const z = calculateZakat(this.zakat());
    if (!z.due) return;
    this.addTx({ type: 'out', amt: Math.round(z.due), cat: 'زكاة', note: 'زكاة المال', date: toDayKey(new Date()), fix: 1 });
    const h0 = z.hh ? { ...z.hh, y: z.hh.y + 1 } : toHijri(new Date());
    this.storage.put('zk', { ...z.z, hawlH: h0, hawl: '' });
    this.toast.show('تقبّل الله');
  }
}
