import { arNum } from '../../../core/utils/number.utils';
import { PrayerTimes, formatClock } from '../../prayer/domain/prayer-times';

export interface RamadanCountdown {
  /** "باقي على الفطار (أذان المغرب)" */
  lab: string;
  /** Clock time of the target, e.g. "٥:٠٦ م". */
  at: string;
  /** Time left, e.g. "٢ س ١٥ د". */
  txt: string;
  /** In the 45 minutes after maghrib (show the iftar dua). */
  iftarNow: boolean;
}

/**
 * Time left to the next fasting milestone: imsak (fajr), iftar (maghrib),
 * or after iftar the end of suhoor (tomorrow's fajr). Old: rmCD
 */
export function ramadanCountdown(now: Date, today: PrayerTimes, tomorrow: PrayerTimes): RamadanCountdown {
  const mn = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  let lab: string, tg: number, at: string;
  if (mn < today.f) {
    lab = 'باقي على الإمساك (أذان الفجر)'; tg = today.f; at = formatClock(today.f, now);
  } else if (mn < today.m) {
    lab = 'باقي على الفطار (أذان المغرب)'; tg = today.m; at = formatClock(today.m, now);
  } else {
    lab = 'باقي على آخر السحور (أذان الفجر)'; tg = tomorrow.f + 1440; at = formatClock(tomorrow.f, nextDay);
  }
  const left = Math.max(0, tg - mn), h = Math.floor(left / 60), m = Math.floor(left % 60);
  return { lab, at, txt: (h ? arNum(h) + ' س ' : '') + arNum(m) + ' د', iftarNow: mn >= today.m && mn < today.m + 45 };
}
