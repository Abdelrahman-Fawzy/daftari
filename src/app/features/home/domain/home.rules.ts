/**
 * Home page rules: tile colors, names and the start-card wording.
 * Plain TypeScript, no Angular (old 13-stats-v2.js vHome + 20-first-run startCard).
 */
import { arNum } from '../../../core/utils/number.utils';
import type { ViewId } from '../../../layout/navigation.service';

/** Ids of the home tiles: the score areas (p q h t r s w) plus the sections without a score. */
export type TileId = 'ramadan' | 'jannah' | 'goals' | 'qiyam' | 'qada' | 'money' | 'p' | 'q' | 'h' | 't' | 'r' | 's' | 'w';

/** Tile accent colors (old HCOL). */
export const TILE_COLORS: Record<TileId, string> = {
  ramadan: '#a8861c', jannah: '#3f8a5a', goals: '#a2558a', p: '#2f8f6b', q: '#1f7f7a', h: '#c99212',
  t: '#3f6fa8', r: '#7a5ea8', s: '#5161ad', w: '#c0634a', qiyam: '#4a5494', qada: '#2c7d8c', money: '#3d8a55',
};

/** Tile titles of the score areas (old NM inside vHome; differs from the stats names for w). */
export const AREA_TILE_NAMES = {
  p: 'الصلاة', q: 'القرآن', h: 'العادات', t: 'المهام', r: 'القراءة', s: 'المذاكرة', w: 'الوزن والصحة',
} as const;

/** One tile of the home grid. value = percent bar, null = no bar. */
export interface HomeTile {
  id: TileId;
  view: ViewId;
  name: string;
  sub: string;
  value: number | null;
}

/** One line of the "ابدأ من هنا" card: [page, name, hint]. */
export type StartStep = [ViewId, string, string];

/** "خطوة واحدة" / "خطوتين" / "٣ خطوات" (old startCard header). */
export function stepsLabel(n: number): string {
  return n === 1 ? 'خطوة واحدة' : n === 2 ? 'خطوتين' : arNum(n) + ' خطوات';
}

/** Old: hr<12 ? 'صباح الخير' : 'مساء الخير' */
export const greeting = (now: Date) => (now.getHours() < 12 ? 'صباح الخير' : 'مساء الخير');
