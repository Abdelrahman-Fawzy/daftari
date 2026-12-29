import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SettingsService } from '../../../core/settings/settings.service';
import { todayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { AREAS, AREA_SECTION, AreaId, DayScoreService } from '../data/day-score.service';
import { LEVELS, dayPoints } from '../domain/score-levels';

/** What completes each area. */
const FULL: Record<AreaId, string> = {
  p: 'الفروض الخمسة متعلّمة إنك صليتها. المسجد أو البيت مش بيفرقوا هنا.',
  q: 'ورد الحفظ لو بتحفظ، ومجموعة مراجعة واحدة على الأقل، وورد التلاوة لو مشغّله. الاستراحة، والأيام اللي مفيش فيها ختمة شغالة، مش بتتحسب عليك.',
  h: 'كل العادات المطلوبة في اليوم.',
  t: 'كل المهام اللي تاريخها اليوم. المهمة اللي ضفتها في نفس اليوم ولسه ماخلصتش مش بتتحسب عليك.',
  r: 'عدد الصفحات اللي حددته كهدف يومي.',
  s: 'عدد الدقايق اللي حددته كهدف يومي.',
  w: 'المية والمشي للهدف. ولو سجّلت الأكل والنوم: «التزمت بالخطة» و٧ ساعات نوم.',
};

/** One row per section: today's points out of its share, and how important it is. */
@Component({
  selector: 'div[appScoreBreakdown]',
  imports: [RouterLink],
  template: `
    <p class="lvsum">نسبة النهارده <b>{{ ar(today().score) }} من {{ ar(100) }}</b></p>
    @for (r of today().rows; track r.id) {
      <div class="qmr"><p class="qtx"><b><a [routerLink]="'/' + r.link">{{ r.name }}</a></b><br><small class="note">{{ r.text }}</small></p>
        <select class="lvsel" [attr.aria-label]="'أهمية ' + r.name" (change)="setLevel(r.id, $event)">@for (l of levels; track l.value) {<option [value]="l.value" [selected]="l.value === r.level">{{ l.name }}</option>}</select></div>
    }
    <details class="lvhow"><summary>إزاي أكمّل كل قسم؟</summary>
      @for (r of today().rows; track r.id) {<p class="note"><b>{{ r.name }}:</b>{{ ' ' + r.full }}</p>}
    </details>
  `,
})
export class ScoreBreakdownComponent {
  private readonly scores = inject(DayScoreService);
  private readonly settings = inject(SettingsService);
  protected readonly ar = arNum;
  protected readonly levels = LEVELS;

  protected readonly today = computed(() => {
    const day = this.scores.areas(todayKey()), w = this.scores.config().w;
    const shown = AREAS.filter(([a]) => this.settings.isSectionOn(AREA_SECTION[a]));
    const counted = shown.map(([a]) => a).filter((a) => day[a] != null && w[a] > 0);
    const points = dayPoints(counted.map((a) => ({ weight: w[a], percent: day[a]! })), day.score);
    const rows = shown.map(([id, name]) => {
      const p = points[counted.indexOf(id)];
      const text = !w[id] ? 'مش داخل في النسبة'
        : !p ? 'مفيش مطلوب منك النهارده'
        : `${arNum(p.got)} من ${arNum(p.of)}${day[id]! >= 100 ? ' ✓' : ''}`;
      return { id, name, text, level: w[id], link: AREA_SECTION[id], full: FULL[id] };
    });
    return { score: day.score, rows };
  });

  protected setLevel(id: AreaId, e: Event): void {
    this.scores.setLevel(id, Number((e.target as HTMLSelectElement).value));
  }
}
