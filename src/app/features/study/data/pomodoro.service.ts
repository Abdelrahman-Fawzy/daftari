import { Injectable, computed, inject, signal } from '@angular/core';
import { ToastService } from '../../../core/ui/toast.service';
import { toDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { Pomodoro } from '../domain/study.models';
import { BREAK_MINUTES, POMODORO_LENGTHS, splitPhaseValue } from '../domain/study.rules';
import { StudyRepository } from './study.repository';

const MINUTE = 60_000;

/**
 * The Pomodoro timer. The running timer is saved in the "pomo" record (same as the
 * old app), so it survives a reload and shows on both the study page and the home card.
 *
 * A 1-second tick updates `now` (the countdown and the bar read it) and ends the
 * timer when its time is up [old setInterval + pomoEnd].
 */
@Injectable({ providedIn: 'root' })
export class PomodoroService {
  private readonly repo = inject(StudyRepository);
  private readonly toast = inject(ToastService);

  /** Current time, updated every second. */
  readonly now = signal(Date.now());
  /** Changes only when the day changes. */
  readonly todayKey = computed(() => toDayKey(new Date(this.now())));

  /** Length chosen for the next work session, in minutes [pomoLen] */
  readonly nextLength = signal(25);

  readonly current = this.repo.pomodoro;
  readonly isPaused = computed(() => this.current()?.pause != null);

  /** Milliseconds left (frozen while paused). */
  readonly remaining = computed(() => {
    const p = this.current();
    if (!p) return this.nextLength() * MINUTE;
    return p.pause != null ? p.pause : p.end - this.now();
  });

  /** Progress bar width, e.g. "42.0%". */
  readonly progress = computed(() => {
    const p = this.current();
    if (!p) return '0';
    const total = p.len * MINUTE;
    return (Math.min(100, Math.max(0, total - this.remaining()) / total * 100)).toFixed(1) + '%';
  });

  constructor() {
    setInterval(() => this.tick(), 1000);
  }

  /** "⏱ مدة الجلسة": 25 -> 50 -> 15 -> 25 [slen] */
  cycleLength(): void {
    const i = POMODORO_LENGTHS.indexOf(this.nextLength());
    this.nextLength.set(POMODORO_LENGTHS[(i + 1) % POMODORO_LENGTHS.length]);
  }

  /** "▶ ابدأ المذاكرة" [sSubmit 'pomo'] */
  start(lengthText: string, phaseValue: string): void {
    const len = POMODORO_LENGTHS.includes(+lengthText) ? +lengthText : 25;
    const [plan, ph] = splitPhaseValue(phaseValue);
    this.repo.rememberPhase(phaseValue);
    this.repo.savePomodoro({ plan, ph, mode: 'work', len, end: Date.now() + len * MINUTE });
    this.now.set(Date.now());
  }

  /** Pause keeps the remaining time; resume moves the end forward [spause] */
  togglePause(): void {
    const p = this.current();
    if (!p) return;
    if (p.pause != null) this.repo.savePomodoro({ ...p, end: Date.now() + p.pause, pause: null });
    else this.repo.savePomodoro({ ...p, pause: Math.max(0, p.end - Date.now()) });
  }

  /** "■ إنهاء": saves the minutes done so far [sstop] */
  stop(): void {
    const p = this.current();
    if (p) this.finish(p, true);
  }

  /** "اقفل الراحة" [scancel] */
  cancelBreak(): void {
    this.repo.clearPomodoro();
  }

  private tick(): void {
    this.now.set(Date.now());
    const p = this.current();
    if (p && p.pause == null && p.end - Date.now() <= 0) this.finish(p, false);
  }

  /**
   * [pomoEnd] A finished work session is saved as a study session. If it ended on
   * time (app open), a 5-minute break starts; a break that ends just closes.
   */
  private finish(p: Pomodoro, early: boolean): void {
    const now = Date.now();
    const started = p.end - p.len * MINUTE;
    if (p.mode === 'work') {
      const m = early ? Math.floor((p.pause != null ? p.len * MINUTE - p.pause : now - started) / MINUTE) : p.len;
      if (m >= 1) this.repo.addSession({ date: toDayKey(new Date(started)), min: m, plan: p.plan || '', ph: p.ph || '', note: 'بومودورو' });
      if (!early && now - p.end < BREAK_MINUTES * MINUTE) {
        this.repo.savePomodoro({ ...p, mode: 'break', len: BREAK_MINUTES, end: p.end + BREAK_MINUTES * MINUTE });
        beep();
        this.toast.show(`عاش! اتسجّل ${arNum(m)} دقيقة. خد ٥ دقايق راحة.`);
      } else {
        this.repo.clearPomodoro();
        if (m >= 1) this.toast.show(`اتسجّل ${arNum(m)} دقيقة`);
      }
    } else {
      this.repo.clearPomodoro();
      if (!early) {
        beep();
        this.toast.show('خلصت الراحة. يلا جلسة تانية؟');
      }
    }
  }
}

/** A short tone when a session or break ends [beep] */
function beep(): void {
  try {
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const Ctx = w.AudioContext || w.webkitAudioContext;
    if (!Ctx) return;
    const c = new Ctx(), o = c.createOscillator(), g = c.createGain();
    o.frequency.value = 880;
    o.connect(g);
    g.connect(c.destination);
    g.gain.setValueAtTime(0.2, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.8);
    o.start();
    o.stop(c.currentTime + 0.8);
  } catch {
    /* no sound available */
  }
}
