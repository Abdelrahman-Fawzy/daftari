import type { SectionId } from '../../core/settings/settings.service';
import type { StoredRecord } from '../../core/storage/storage.service';

type Fields = Record<string, any>;

/** What belongs to a section, so that clearing it never touches another one. */
export interface SectionData {
  /** What will be deleted, and what stays (shown before clearing). */
  gone: string;
  stays?: string;
  /** Records that belong to the section as a whole. */
  owns?: (key: string, record: Fields) => boolean;
  /** Its fields inside the day record "d-<day>": changes the copy it gets. */
  day?: (d: Fields) => void;
  /** Its fields inside "rd-<day>" (Ramadan, excused days and fasting share it). */
  extra?: (d: Fields) => void;
  /** Its fields inside the settings record "cfg". */
  settings?: (c: Fields) => void;
}

const drop = (o: Fields, ...names: string[]) => names.forEach((n) => delete o[n]);
const starts = (...prefixes: string[]) => (key: string) => prefixes.some((p) => key.startsWith(p));

/** Qiyam and witr are saved with the nafl prayers, but they belong to the qiyam section. */
const onlyKeys = (o: Fields | undefined, keep: string[]) =>
  Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => keep.includes(k)));

export const SECTION_DATA: Record<SectionId, SectionData> = {
  prayer: {
    gone: 'كل الصلوات والسنن والنوافل اللي علّمتها وتفاصيلها، والنوافل اللي ضفتها.',
    stays: 'القيام والوتر والفوائت ومدينتك هيفضلوا زي ما هم.',
    day: (d) => {
      d['p'] = {};
      d['n'] = onlyKeys(d['n'], ['q', 'w']);
      d['nr'] = onlyKeys(d['nr'], ['q', 'w']);
      drop(d, 'm', 's', 'tm', 'az', 'tk', 'kh', 'jm');
    },
    extra: (d) => drop(d, 'ex'),
    settings: (c) => drop(c, 'nafl'),
  },
  qada: {
    gone: 'كل الفترات والصلوات اللي حسبتها، وكل اللي قضيته منها.',
    owns: (k) => k === 'qada',
    day: (d) => drop(d, 'qd'),
  },
  qiyam: {
    gone: 'كل ليالي القيام: الآيات والركعات والوتر.',
    day: (d) => {
      drop(d, 'ql');
      drop(d['n'] ?? {}, 'q', 'w');
      drop(d['nr'] ?? {}, 'q', 'w');
    },
  },
  jannah: { gone: 'كل الأذكار والأعمال اللي سجّلتها.', stays: 'الصلاة والقرآن ليهم أقسامهم ومش هيتأثروا.', owns: starts('j-') },
  quran: {
    gone: 'الحفظ والمراجعة والتلاوة والختمات وإعدادات القرآن.',
    owns: starts('q-', 'qp-'),
    day: (d) => drop(d, 'q'),
  },
  habits: {
    gone: 'كل عاداتك والأيام اللي علّمتها وملاحظات اليوم.',
    day: (d) => { d['h'] = {}; drop(d, 'note'); },
    settings: (c) => { c['habits'] = []; },
  },
  tasks: { gone: 'كل المهام، اللي خلصت واللي لسه.', owns: starts('t-') },
  goals: { gone: 'كل أهداف الأسابيع والشهور والسنين.', stays: 'المهام المرتبطة بيها هتفضل موجودة.', owns: starts('g-') },
  money: {
    gone: 'المصاريف والدخل والميزانية والادخار والديون والجمعيات والزكاة.',
    owns: (k, r) => starts('x-', 'fx-', 'gm-', 'db-')(k) || k === 'mcfg' || k === 'zk' || (k.startsWith('sv-') && r['target'] !== undefined),
    settings: (c) => { c['budget'] = {}; },
  },
  study: {
    gone: 'الخطط والدروس والمراجعات والامتحانات ووقت المذاكرة.',
    // "sv-" is used by saving goals too; a lesson to review is the one with a name in `n`.
    owns: (k, r) => starts('sp-', 'ss-', 'ex-')(k) || k === 'scfg' || k === 'slast' || k === 'pomo' || (k.startsWith('sv-') && r['n'] !== undefined),
  },
  reading: { gone: 'كل الكتب والصفحات والملاحظات وهدف القراءة.', owns: (k) => starts('b-', 'r-')(k) || k === 'rcfg' },
  weight: {
    gone: 'الخطة والأوزان والأكل والمية والمشي والنوم والتمرين.',
    owns: starts('w-'),
    day: (d) => drop(d, 'wa', 'cups', 'sl', 'wmin', 'wstp'),
    extra: (d) => drop(d, 'fs'),
  },
  ramadan: {
    gone: 'الصيام والقضاء والختمة والصدقة وأهداف رمضان.',
    stays: 'ضبط بداية الشهر هيفضل زي ما هو.',
    owns: (k) => k.startsWith('rm-') && k !== 'rm-cfg',
    extra: (d) => {
      for (const f of Object.keys(d)) if (!['k', 'ex', 'fs'].includes(f)) delete d[f];
    },
  },
};

/** Nothing recorded: every field is off, zero or empty. */
const isEmpty = (v: unknown): boolean => !v || (typeof v === 'object' && Object.values(v).every(isEmpty));
const isEmptyRecord = (r: Fields) => Object.entries(r).every(([k, v]) => k === 'k' || isEmpty(v));

/** Records that change when the section is cleared: the new record, or null = deleted. */
export function clearedRecords(id: SectionId, all: ReadonlyMap<string, StoredRecord>): Map<string, StoredRecord | null> {
  const section = SECTION_DATA[id], out = new Map<string, StoredRecord | null>();
  for (const [key, record] of all) {
    if (section.owns?.(key, record)) { out.set(key, null); continue; }
    const strip = key.startsWith('d-') ? section.day : key.startsWith('rd-') ? section.extra : key === 'cfg' ? section.settings : undefined;
    if (!strip) continue;
    const next = structuredClone(record);
    strip(next);
    if (sameData(record, next)) continue;
    out.set(key, key !== 'cfg' && isEmptyRecord(next) ? null : next);
  }
  return out;
}

/** Compares what is recorded only: {n: {}} and {} are the same. */
function sameData(a: unknown, b: unknown): boolean {
  if (isEmpty(a) && isEmpty(b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return a === b;
  const x = a as Fields, y = b as Fields;
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].every((k) => sameData(x[k], y[k]));
}
