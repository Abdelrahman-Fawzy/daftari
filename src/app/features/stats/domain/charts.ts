/**
 * Geometry of the stats charts (old donut / radar / dl). Pure functions:
 * they return numbers and strings, the templates draw the same SVG as the old app.
 */
import { arNum } from '../../../core/utils/number.utils';

/* ---------- difference with the period before (old dl) ---------- */

export interface Delta {
  cls: '' | 'up' | 'dn';
  text: string;
}

/** Old: dl(a, b). null = nothing to show. */
export function delta(a: number, b: number | null | undefined, same: string, prevText: string): Delta | null {
  if (b == null || isNaN(b)) return null;
  const x = a - b;
  if (!x) return { cls: '', text: same };
  return { cls: x > 0 ? 'up' : 'dn', text: `${x > 0 ? '+' : '−'}${arNum(Math.abs(x))}٪ ${prevText}` };
}

/* ---------- donut (old donut) ---------- */

export interface DonutItem {
  n: string;
  v: number;
  c: string;
  /** The name was typed by the user (e.g. a study plan name). */
  u?: boolean;
}

export interface DonutOptions {
  title: string;
  center?: string;
  sub?: string;
  fmt: (v: number) => string;
  /** Shown instead of the chart when there is nothing to draw. */
  empty?: string;
}

export interface DonutModel {
  title: string;
  /** Set when there is nothing to draw: show this note instead. */
  empty: string | null;
  aria: string;
  center: string;
  sub: string;
  segs: Array<{ c: string; dash: string; offset: string; tip: string }>;
  legend: Array<{ c: string; n: string; v: string; pct: string; u: boolean }>;
}

/** Old: donut(items, o). null = the old function returned '' (draw nothing). */
export function donutModel(items: DonutItem[], o: DonutOptions): DonutModel | null {
  const it = items.filter((x) => x.v > 0), tot = it.reduce((a, x) => a + x.v, 0);
  if (!tot) return o.empty ? { title: o.title, empty: o.empty, aria: '', center: '', sub: '', segs: [], legend: [] } : null;
  const R = 42, C = 2 * Math.PI * R, gap = it.length > 1 ? 1.4 : 0;
  let off = 0;
  const pct = (v: number) => arNum(Math.round((v / tot) * 100)) + '٪';
  const segs = it.map((x) => {
    const len = (x.v / tot) * C;
    const s = {
      c: x.c,
      dash: `${Math.max(0.5, len - gap).toFixed(2)} ${C.toFixed(2)}`,
      offset: (-off).toFixed(2),
      tip: `${x.n}: ${o.fmt(x.v)} (${pct(x.v)})`,
    };
    off += len;
    return s;
  });
  return {
    title: o.title,
    empty: null,
    aria: `${o.title}: ${it.map((x) => x.n + ' ' + Math.round((x.v / tot) * 100) + '%').join('، ')}`,
    center: o.center ?? '',
    sub: o.sub || '',
    segs,
    legend: it.map((x) => ({ c: x.c, n: x.n, v: o.fmt(x.v), pct: pct(x.v), u: !!x.u })),
  };
}

/* ---------- radar, "عجلة الحياة" (old radar) ---------- */

export interface RadarArea {
  n: string;
  v: number;
  pv: number | null;
}

export interface RadarModel {
  grid: string[];
  axes: Array<{ x2: string; y2: string; lx: string; ly: string; anchor: string; label: string }>;
  prev: string | null;
  main: string;
  dots: Array<{ x: string; y: string; tip: string }>;
  aria: string;
}

/** Old: radar(A, has). `withPrev` = there is a period to compare with. */
export function radarModel(A: RadarArea[], withPrev: boolean): RadarModel {
  const N = A.length, cx = 190, cy = 125, R = 88;
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
    return [cx + (Math.cos(a) * R * v) / 100, cy + (Math.sin(a) * R * v) / 100];
  };
  const poly = (fn: (o: RadarArea) => number) => A.map((o, i) => pt(i, fn(o)).map((n) => n.toFixed(1)).join(',')).join(' ');
  const grid = [25, 50, 75, 100].map((r) => A.map((o, i) => pt(i, r).map((n) => n.toFixed(1)).join(',')).join(' '));
  const axes = A.map((o, i) => {
    const [x, y] = pt(i, 100), [lx, ly] = pt(i, 118);
    return {
      x2: x.toFixed(1), y2: y.toFixed(1), lx: lx.toFixed(1),
      ly: (ly + (ly > cy + 5 ? 10 : ly < cy - 5 ? -2 : 4)).toFixed(1),
      anchor: Math.abs(lx - cx) < 8 ? 'middle' : lx > cx ? 'end' : 'start',
      label: `${o.n} ${arNum(Math.round(o.v))}٪`,
    };
  });
  const hasPrev = withPrev && A.every((o) => o.pv != null);
  return {
    grid,
    axes,
    prev: hasPrev ? poly((o) => o.pv!) : null,
    main: poly((o) => o.v),
    dots: A.map((o, i) => {
      const [x, y] = pt(i, o.v);
      return {
        x: x.toFixed(1), y: y.toFixed(1),
        tip: `${o.n}: ${arNum(Math.round(o.v))}٪${o.pv != null ? ' (قبل كده ' + arNum(Math.round(o.pv)) + '٪)' : ''}`,
      };
    }),
    aria: `عجلة الحياة: ${A.map((o) => o.n + ' ' + Math.round(o.v) + '%').join('، ')}`,
  };
}
