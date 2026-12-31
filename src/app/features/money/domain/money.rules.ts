import { arNum } from '../../../core/utils/number.utils';
import { toDayKey, toMonthKey } from '../../../core/utils/date.utils';
import { FixedItem, Gameya, MoneyConfig, Transaction, ZakatRecord } from './money.models';

/** Expense categories [XO]. */
export const EXPENSE_CATEGORIES = [
  'مشتريات اللحمة', 'مشتريات الفراخ', 'مشتريات الخضار والفاكهة', 'الفواتير',
  'البنزين والمواصلات', 'السوبرماركت والعطارة والفرن', 'مشتريات الألبان', 'الترفيه والطوارئ',
];
/** Income categories [XI]. */
export const INCOME_CATEGORIES = ['دخل الشهر', 'مرتب', 'شغل إضافي', 'مكافأة', 'هدية', 'أخرى'];

/** Categories of the "سجّل" select [catSel]. */
export const categoriesFor = (type: string) =>
  type === 'in' ? INCOME_CATEGORIES : [...EXPENSE_CATEGORIES, 'صدقة', 'زكاة'];

/** Defaults of the "mcfg" record [MC]. */
export const DEFAULT_MONEY_CONFIG: MoneyConfig = { sad: 2.5, bud: {} };

/** Defaults of the "zk" record [ZK]. */
export const DEFAULT_ZAKAT: ZakatRecord = { cash: 0, gold: 0, gold24: 0, p21: 0, p24: 0, recv: 0, debt: 0, hawl: '', assets: [] };

/** 1234 -> "١٬٢٣٤ جنيه" [eg] */
export const pounds = (n: number) => `${arNum(Math.round(n))} جنيه`;

/** "١٧ ديسمبر" [fD] */
export const shortDay = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

/** A typed amount, never negative [pnum] */
export const positive = (v: unknown) => Math.max(0, parseFloat(String(v ?? '')) || 0);

/** Sum of the amounts that match [sumT] */
export const sumWhere = (a: Transaction[], fn: (x: Transaction) => boolean) =>
  a.filter(fn).reduce((s, x) => s + (+x.amt || 0), 0);

/** Transactions between two day keys, both included [txIn] */
export const between = (a: Transaction[], from: string, to: string) => a.filter((x) => x.date >= from && x.date <= to);

/** Transactions of a month key [mOf] */
export const ofMonth = (a: Transaction[], mk: string) => a.filter((x) => (x.date || '').startsWith(mk));

export interface MoneySummary {
  inc: number;
  out: number;
  /** صدقة */
  sad: number;
  /** زكاة */
  zak: number;
  /** put aside for saving goals */
  sav: number;
  left: number;
}

/** Totals of a list of transactions [mSum] */
export function summarize(a: Transaction[]): MoneySummary {
  const inc = sumWhere(a, (x) => x.type === 'in');
  const out = sumWhere(a, (x) => x.type === 'out');
  const sad = sumWhere(a, (x) => x.type === 'out' && x.cat === 'صدقة');
  const zak = sumWhere(a, (x) => x.type === 'out' && x.cat === 'زكاة');
  const sav = sumWhere(a, (x) => x.type === 'save');
  return { inc, out, sad, zak, sav, left: inc - out - sav };
}

/** The amount the user plans to spend in month mk, 0 = not written. */
export function spendingAmount(c: MoneyConfig, mk: string): number {
  const last = Object.keys(c.sp || {}).filter((k) => k <= mk).sort().pop();
  return last ? +c.sp![last] || 0 : 0;
}

export interface BudgetRow {
  /** Category name. */
  n: string;
  /** Spent this month. */
  s: number;
  /** Fixed expenses of the category not paid yet this month: they count from now. */
  d: number;
  /** Budget (0 = none). */
  b: number;
}

/** Spending (paid + fixed items still due) vs budget per expense category, most spent first [vMoney cats] */
export function budgetRows(monthTx: Transaction[], bud: Record<string, number>, due: FixedItem[] = []): BudgetRow[] {
  const by: Record<string, number> = {};
  monthTx
    .filter((x) => x.type === 'out' && EXPENSE_CATEGORIES.includes(x.cat || ''))
    .forEach((x) => (by[x.cat!] = (by[x.cat!] || 0) + +x.amt));
  const dueBy: Record<string, number> = {};
  due.forEach((x) => (dueBy[x.cat] = (dueBy[x.cat] || 0) + +x.amt));
  return EXPENSE_CATEGORIES
    .map((n) => ({ n, s: by[n] || 0, d: dueBy[n] || 0, b: +(bud[n] || 0) }))
    .sort((x, y) => y.s + y.d - (x.s + x.d) || y.b - x.b);
}

/* ---------- month keys ---------- */

/** Months from a to b ("2026-01" → "2026-03" = 2) [mdiff] */
export function monthDiff(a: string, b: string): number {
  const [ay, am] = a.split('-').map(Number), [by, bm] = b.split('-').map(Number);
  return (by - ay) * 12 + bm - am;
}

/** [madd] */
export function addMonths(mk: string, n: number): string {
  const [y, m] = mk.split('-').map(Number);
  return toMonthKey(new Date(y, m - 1 + n, 1));
}

/** [daysIn] */
export function daysInMonth(mk: string): number {
  const [y, m] = mk.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

/** "2026-12" -> Date of its first day (for formatMonth). */
export const monthDate = (mk: string) => new Date(+mk.slice(0, 4), +mk.slice(5, 7) - 1, 1);

/* ---------- جمعيات ---------- */

/** Which installment of the جمعية falls in month mk (0-based) [gmIdx] */
export const gameyaIndex = (g: Gameya, mk: string) => monthDiff(g.start, mk);

/** [gmActive] */
export const gameyaActive = (g: Gameya, mk: string) => {
  const i = gameyaIndex(g, mk);
  return i >= 0 && i < g.n;
};

/* ---------- month plan ---------- */

export interface MonthPlan {
  S: MoneySummary;
  /** The amount to spend this month (0 = not written: then the income is used). */
  amount: number;
  /** Left of the amount, or of the income. */
  left: number;
  /** There is an amount or an income to count from. */
  known: boolean;
  /** Transactions of the month. */
  a: Transaction[];
  /** It is the current month. */
  cur: boolean;
  /** Fixed income not received yet. */
  expIn: number;
  /** Fixed expenses + جمعية installments not paid yet. */
  dueOut: number;
  /** Days left, today included. */
  dl: number;
  free: number;
  /**
   * How much can be spent per day: the month's money spread evenly over all its days,
   * or less when the days left can't afford that. Late in the month it never grows to "all that is left today".
   */
  perDay: number;
  /** Days of the month when perDay is the even share, 0 when it is what is left over the days left. */
  spread: number;
  /** Spent today (no fixed items). */
  tSp: number;
  sadGoal: number;
}

/**
 * What is left for the month and how much can be spent per day [mPlan].
 * `isPaid(item)` says if a fixed item / جمعية has a payment for this month.
 */
export function monthPlan(p: {
  mk: string;
  all: Transaction[];
  fixed: FixedItem[];
  gameyat: Gameya[];
  config: MoneyConfig;
  isPaid: (o: FixedItem | Gameya) => boolean;
  now?: Date;
}): MonthPlan {
  const now = p.now ?? new Date(), mk = p.mk, cur = mk === toMonthKey(now);
  const a = ofMonth(p.all, mk), S = summarize(a);
  const expIn = p.fixed.filter((x) => x.type === 'in' && !p.isPaid(x)).reduce((s, x) => s + +x.amt, 0);
  const dueOut =
    p.fixed.filter((x) => x.type !== 'in' && !p.isPaid(x)).reduce((s, x) => s + +x.amt, 0) +
    p.gameyat.filter((g) => gameyaActive(g, mk) && !p.isPaid(g)).reduce((s, g) => s + +g.amt, 0);
  const dl = cur ? daysInMonth(mk) - now.getDate() + 1 : 0;
  const tSp = sumWhere(a, (x) => x.type === 'out' && !x.fix && x.date === toDayKey(now));
  const amount = spendingAmount(p.config, mk), left = amount ? amount - S.out : S.left;
  const free = left + (amount ? 0 : expIn) - dueOut;
  const daily = sumWhere(a, (x) => x.type === 'out' && !x.fix), days = daysInMonth(mk);
  const share = (free + daily) / days, byLeft = dl ? (free + tSp) / dl : 0;
  const perDay = cur ? Math.min(share, byLeft) : 0, spread = cur && share <= byLeft ? days : 0;
  return {
    S, amount, left, known: !!(amount || S.inc || expIn), a, cur, expIn, dueOut, dl, free, perDay, spread, tSp,
    sadGoal: ((S.inc + expIn || amount) * p.config.sad) / 100,
  };
}
