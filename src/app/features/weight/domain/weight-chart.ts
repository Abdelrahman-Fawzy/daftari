/** The weight curve (old drawW), as plain numbers for the SVG template. */
import { arNum } from '../../../core/utils/number.utils';
import { WeightConfig, ar1, planWeeks, round1, targetAt } from './weight-plan';

export interface WeightChart {
  /** Horizontal kg lines with their labels. */
  grid: Array<{ y: number; label: string }>;
  /** Week numbers under the chart. */
  weeks: Array<{ x: number; label: string }>;
  left: number;
  right: number;
  height: number;
  /** Dashed target line from start to goal. */
  target: { x1: number; y1: number; x2: number; y2: number };
  /** Dotted forecast at the current pace, or null. */
  forecast: { x1: number; y1: number; x2: number; y2: number } | null;
  /** "x,y x,y" of the actual weights (2+ points), or ''. */
  line: string;
  dots: Array<{ x: number; y: number; title: string }>;
  last: { x: number; y: number; anchor: string; label: string } | null;
}

/** Old drawW: Wd/H = the svg size in pixels. */
export function weightChart(c: WeightConfig, v: Array<number | undefined>, Wd: number, H: number): WeightChart {
  const W = planWeeks(c), nums = v.filter((x): x is number => typeof x === 'number'), vals = [c.start, c.goal, ...nums];
  const hi = Math.ceil(Math.max(...vals) + 2), lo = Math.floor(Math.min(...vals) - 2), l = 40, r = 16, t = 14, b = 28;
  const X = (w: number) => l + ((Wd - l - r) * w) / W, Y = (x: number) => t + ((H - t - b) * (hi - x)) / (hi - lo);

  const grid: WeightChart['grid'] = [];
  const st = Math.max(1, Math.round((hi - lo) / 5));
  for (let g = lo; g <= hi; g += st) grid.push({ y: Y(g), label: arNum(g) });

  const weeks: WeightChart['weeks'] = [];
  const ws = Math.max(1, Math.ceil(W / (Wd < 520 ? 4 : 8)));
  for (let w = 0; w <= W; w += ws) weeks.push({ x: X(w), label: arNum(w) });

  const pts: Array<[number, number, number, number]> = [];
  for (let i = 0; i <= W; i++) if (typeof v[i] === 'number') pts.push([X(i), Y(v[i] as number), v[i] as number, i]);

  let forecast: WeightChart['forecast'] = null;
  if (pts.length > 1) {
    const L = pts[pts.length - 1], pc = (c.start - L[2]) / L[3];
    if (pc > 0 && L[2] > c.goal && L[3] < W) {
      const e = Math.min(W, L[3] + (L[2] - c.goal) / pc);
      forecast = { x1: L[0], y1: L[1], x2: X(e), y2: Y(L[2] - pc * (e - L[3])) };
    }
  }

  const lp = pts[pts.length - 1];
  return {
    grid, weeks, left: l, right: Wd - r, height: H,
    target: { x1: X(0), y1: Y(c.start), x2: X(W), y2: Y(c.goal) },
    forecast,
    line: pts.length > 1 ? pts.map((p) => p[0] + ',' + p[1]).join(' ') : '',
    dots: pts.map((p) => ({
      x: p[0], y: p[1],
      title: `${p[3] ? 'أسبوع ' + arNum(p[3]) : 'البداية'}: ${ar1(p[2])} كجم (المستهدف ${ar1(round1(targetAt(c, p[3])))})`,
    })),
    last: lp ? { x: Math.min(lp[0], Wd - r - 4), y: lp[1] - 10, anchor: lp[0] > Wd / 2 ? 'end' : 'start', label: ar1(lp[2]) } : null,
  };
}
