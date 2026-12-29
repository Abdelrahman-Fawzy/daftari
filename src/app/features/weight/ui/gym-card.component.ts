import { Component, computed, inject } from '@angular/core';
import { todayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { WeightViewState } from '../data/weight-view-state.service';
import { WeightRepository } from '../data/weight.repository';
import { exercise } from '../domain/meal-plan';
import { GYM } from '../domain/meal-plans.data';
import { planPosition, planWeeks } from '../domain/weight-plan';

/** "برنامج الحديد": 4 gym days a week with the weights lifted (old vWeight gym part, wEx, 'gw', 'wg', 'wlift'). */
@Component({
  selector: 'section[appGymCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  template: `
    <h2>برنامج الحديد <small>٤ أيام في الأسبوع · الأسبوع ده {{ ar(doneThisWeek()) }}/٤ · المجموع {{ ar(doneTotal()) }} من {{ ar(weeks() * 4) }}</small></h2>
    <div class="chips tabs">
      @for (w of weekList(); track w) {
        <button class="chip" [class.sel]="week() === w" (click)="state.gymWeek.set(w)">أسبوع {{ ar(w) }}</button>
      }
    </div>
    <div class="gyms">
      @for (d of days(); track $index) {
        <div class="gday"><div class="gh"><b>{{ d.name }}</b><button class="chk" [class.on]="d.done" [attr.aria-pressed]="d.done" [attr.aria-label]="'خلصت ' + d.name" (click)="repo.toggleDay('gym', d.key)">✓</button></div>
          @for (e of d.exercises; track e.id) {
            <div class="ex"><span>{{ e.name }}@if (e.tip) {<small class="exs" [class.up]="e.up">{{ e.tip }}</small>}</span><span class="exr">{{ e.sets }}@if (!e.bodyweight) {<label class="exw"><input type="number" inputmode="decimal" step="0.5" min="0" max="500" [value]="e.value" [placeholder]="e.placeholder"
              [attr.aria-label]="'الوزن في ' + e.name + ' النهارده بالكيلو'" (change)="repo.setLift(e.id, $any($event.target).value)"><small>كجم</small></label>}</span></div>
          }
        </div>
      }
    </div>
    <p class="note">الأيام المقترحة: السبت ١، الأحد ٢، الثلاثاء ٣، الخميس ٤، وسيب يوم راحة كامل بين كل يومين. سخّن ٥ دقايق قبل، ولو التكرار بقى سهل زوّد الوزن شوية كل أسبوعين. في أيام الحديد خلي المشي ١٥–٢٠ دقيقة بس.</p>
  `,
})
export class GymCardComponent {
  protected readonly repo = inject(WeightRepository);
  protected readonly state = inject(WeightViewState);
  protected readonly ar = arNum;
  protected readonly weeks = computed(() => planWeeks(this.repo.config()));
  protected readonly weekList = computed(() => Array.from({ length: this.weeks() }, (_, i) => i + 1));
  protected readonly week = computed(() => this.state.gymWeek() || (planPosition(this.repo.config())?.w ?? 1));

  protected readonly doneTotal = computed(() => Object.keys(this.repo.days().gym).filter((k) => +k.split('-')[0] <= this.weeks()).length);
  protected readonly doneThisWeek = computed(() => GYM.filter((_, i) => this.repo.days().gym[this.week() + '-' + i]).length);

  protected readonly days = computed(() => {
    const g = this.week(), dy = this.repo.days(), lifts = this.repo.lifts(), t = todayKey();
    return GYM.map((x, i) => ({
      name: x.d,
      key: g + '-' + i,
      done: !!dy.gym[g + '-' + i],
      exercises: x.x.map((e, j) => exercise(i, j, e, lifts[i + '-' + j] ?? [], t)),
    }));
  });
}
