import { Component, computed, inject } from '@angular/core';
import { arNum } from '../../../core/utils/number.utils';
import { PomodoroService } from '../data/pomodoro.service';
import { StudyRepository } from '../data/study.repository';
import { formatClock, phaseName } from '../domain/study.rules';

/**
 * The green Pomodoro card [pomoBox]: a start form when idle, the countdown with
 * pause / stop (or "close break") while running. Shown on the study page and the home card.
 */
@Component({
  selector: 'app-pomodoro-box',
  host: { style: 'display:contents' },
  template: `
    @if (pomo.current(); as p) {
      <div class="pmc {{ p.mode }}" [class.pz]="pomo.isPaused()">
        <small class="pmt">{{ p.mode === 'work' ? 'جلسة تركيز' : 'راحة' }}@if (p.mode === 'work' && p.ph) {<span data-u>{{ ' · ' + label() }}</span>}{{ pomo.isPaused() ? ' · واقفة' : '' }}</small>
        <b class="pmn" data-pomo>{{ clock() }}</b>
        <div class="pmb"><i data-pomobar [style.width]="pomo.progress()"></i></div>
        <div class="pma">
          @if (p.mode === 'work') {
            <button class="pmx" (click)="pomo.togglePause()">{{ pomo.isPaused() ? '▶ كمّل' : '❚❚ إيقاف مؤقت' }}</button>
            <button class="pmx" (click)="pomo.stop()">■ إنهاء</button>
          } @else {
            <button class="pmx" (click)="pomo.cancelBreak()">اقفل الراحة</button>
          }
        </div>
        <p class="pmh">{{ p.mode === 'work' ? ar(p.len) + ' دقيقة تركيز ثم ٥ دقايق راحة · الدقايق بتتسجل لوحدها' : 'خد نفسك، وبعدها جلسة تانية' }}</p>
      </div>
    } @else {
      <form class="pmc" (submit)="start($event)">
        <small class="pmt">مؤقّت التركيز</small>
        <b class="pmn">{{ clock() }}</b>
        <div class="pmb"><i style="width:0"></i></div>
        <input type="hidden" name="len" [value]="pomo.nextLength()">
        <select name="ph" class="pms" aria-label="بتذاكر إيه">
          <option value="">مذاكرة عامة</option>
          @for (p of repo.plans(); track p.k) {
            <optgroup [label]="p.name" data-u>
              @for (x of p.phases || []; track x.id) {
                <option data-u [value]="p.k + '|' + x.id" [attr.selected]="repo.lastPhase() === p.k + '|' + x.id ? '' : null">{{ x.n }}</option>
              }
            </optgroup>
          }
        </select>
        <div class="pma"><button class="pmx pmgo">▶ ابدأ المذاكرة</button></div>
        <p class="pmh">{{ ar(pomo.nextLength()) }} دقيقة تركيز ثم ٥ دقايق راحة · الدقايق بتتسجل لوحدها</p>
      </form>
    }
  `,
})
export class PomodoroBoxComponent {
  protected readonly pomo = inject(PomodoroService);
  protected readonly repo = inject(StudyRepository);
  protected readonly ar = arNum;

  protected readonly clock = computed(() => formatClock(this.pomo.remaining()));
  protected readonly label = computed(() => {
    const p = this.pomo.current();
    return p ? phaseName(this.repo.plans(), p.plan, p.ph) : '';
  });

  protected start(e: Event): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement);
    this.pomo.start(String(v.get('len') ?? ''), String(v.get('ph') ?? ''));
  }
}
