import { Component, computed, inject, signal } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { ToastService } from '../../../core/ui/toast.service';
import { formatDay, fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { PomodoroService } from '../data/pomodoro.service';
import { StudyRepository } from '../data/study.repository';
import { StudySession } from '../domain/study.models';
import { formatHours, phaseName, positiveNumber, splitPhaseValue } from '../domain/study.rules';

const SHOWN = 5;

/** "وقت المذاكرة": every session (timer or typed), newest first, and logging one by hand [sSubmit 'ssess']. */
@Component({
  selector: 'section[appStudySessionCard]',
  host: { class: 'card' },
  imports: [AddButtonComponent, RowActionsComponent, SheetComponent],
  template: `
    <h2>وقت المذاكرة <small>{{ rows().length ? ar(rows().length) : '' }}</small><button appAdd="سجّل وقت مذاكرة" (click)="form.add()"></button></h2>
    @for (x of shown(); track x.s.k) {
      <div class="row"><span class="t"><span data-u>{{ x.name }}</span><small>{{ x.day }}@if (x.s.note) { · <span data-u>{{ x.s.note }}</span>}</small></span><b class="srw">{{ x.time }}</b><app-row-actions [name]="x.time" (edit)="form.edit(x.s)" (remove)="repo.deleteSession(x.s.k)" /></div>
    } @empty {
      <div class="empty">شغّل المؤقت، أو دوس + وسجّل وقت ذاكرته.</div>
    }
    @if (rows().length > limit) {
      <button type="button" class="gtm" (click)="all.set(!all())">{{ all() ? 'أقل' : 'كل الجلسات (' + ar(rows().length) + ')' }}</button>
    }
    <app-sheet [title]="form.item() ? 'عدّل وقت المذاكرة' : 'سجّل وقت مذاكرة'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
        @let s = form.item();
        <form class="bform" (submit)="save($event)">
          <label class="fld"><span>بتذاكر إيه</span><select name="ph">
            <option value="">مذاكرة عامة</option>
            @for (p of repo.plans(); track p.k) {
              <optgroup [label]="p.name" data-u>
                @for (x of p.phases || []; track x.id) {
                  <option data-u [value]="p.k + '|' + x.id" [selected]="(s ? s.plan + '|' + s.ph : repo.lastPhase()) === p.k + '|' + x.id">{{ x.n }}</option>
                }
              </optgroup>
            }
          </select></label>
          <div class="cfg">
            <label class="fld"><span>المدة (دقايق)</span><input type="number" name="min" min="1" max="1440" inputmode="numeric" required [value]="s?.min ?? ''" placeholder="90"></label>
            <label class="fld"><span>اليوم</span><input type="date" name="date" [value]="s?.date ?? pomo.todayKey()" [max]="pomo.todayKey()"></label>
          </div>
          <label class="fld"><span>ملاحظة (اختياري)</span><input type="text" name="note" maxlength="140" [value]="s?.note || ''" placeholder="فهمت إيه؟ محتاج تراجع إيه؟"></label>
          <button class="btn">{{ s ? 'احفظ' : 'سجّل' }}</button>
        </form>
      }
    </app-sheet>
  `,
})
export class StudySessionCardComponent {
  protected readonly repo = inject(StudyRepository);
  protected readonly pomo = inject(PomodoroService);
  private readonly toast = inject(ToastService);
  protected readonly ar = arNum;
  protected readonly limit = SHOWN;
  protected readonly all = signal(false);
  protected readonly form = sheetState<StudySession>();

  protected readonly rows = computed(() =>
    [...this.repo.sessions()].sort((a, b) => b.date.localeCompare(a.date) || (b.t || 0) - (a.t || 0)),
  );
  protected readonly shown = computed(() =>
    (this.all() ? this.rows() : this.rows().slice(0, SHOWN)).map((s) => ({
      s, day: formatDay(fromDayKey(s.date)), time: formatHours(s.min), name: phaseName(this.repo.plans(), s.plan, s.ph),
    })),
  );

  protected save(e: Event): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement), s = this.form.item(), min = Math.round(positiveNumber(v.get('min')));
    if (!min) return;
    const phValue = String(v.get('ph') ?? ''), [plan, ph] = splitPhaseValue(phValue);
    const fields = { date: String(v.get('date') || '') || this.pomo.todayKey(), min, plan, ph, note: String(v.get('note') ?? '').trim() };
    if (s) this.repo.editSession(s.k, fields);
    else {
      this.repo.addSession(fields);
      this.repo.rememberPhase(phValue);
      this.toast.show('اتسجّل ' + formatHours(min));
    }
    this.form.close();
  }
}
