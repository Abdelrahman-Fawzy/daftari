import { Component, computed, inject } from '@angular/core';
import { formatDay, fromDayKey } from '../../../../core/utils/date.utils';
import { arNum } from '../../../../core/utils/number.utils';
import { QadaService } from '../../data/qada.service';
import { daysCount, prayersCount } from '../../domain/qada';

/** "هتبدأ إمتى؟": the first day of making up; the days are counted from it. */
@Component({
  selector: 'section[appQadaStartCard]',
  host: { class: 'card' },
  template: `
    <h2>هتبدأ إمتى؟</h2>
    <label class="fld"><span>يوم البداية</span><input type="date" [value]="qada.start()" (change)="qada.setStart($any($event.target).value)"></label>
    @if (text(); as t) {
      <p class="rmbig" style="margin-top:10px">{{ t.title }}</p>
      <p class="note" style="margin-top:0">{{ t.note }}</p>
    } @else {
      <p class="note">اختار اليوم اللي هتبدأ فيه القضاء، والأيام هتتحسب من عنده.</p>
    }
  `,
})
export class QadaStartCardComponent {
  protected readonly qada = inject(QadaService);

  protected readonly text = computed(() => {
    const x = this.qada.sinceStart();
    if (!x) return null;
    if (x.day < 1) {
      return {
        title: `فاضل ${daysCount(1 - x.day)} على البداية`,
        note: `تسجيل القضاء هيفتح ${formatDay(fromDayKey(this.qada.start()))}.`,
      };
    }
    return {
      title: `النهارده اليوم رقم ${arNum(x.day)}`,
      note: x.prayers ? `من يوم البداية: قضيت ${prayersCount(x.prayers)} في ${daysCount(x.days)}.` : 'لسه مفيش قضاء متسجل من يوم البداية.',
    };
  });
}
