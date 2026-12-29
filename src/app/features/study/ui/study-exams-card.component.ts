import { Component, computed, inject } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { formatDay, fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { PomodoroService } from '../data/pomodoro.service';
import { StudyRepository } from '../data/study.repository';
import { Exam } from '../domain/study.models';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** An exam ready for the template. */
interface ExamView {
  exam: Exam;
  sub: string;
  left: string;
  bars: Array<{ height: number; title: string }>;
}

/** "الامتحانات والشهادات": exams with countdown and practice-test scores (part of vStudy). */
@Component({
  selector: 'section[appStudyExamsCard]',
  host: { class: 'card' },
  imports: [ZeroBadgeDirective, AddButtonComponent, RowActionsComponent, SheetComponent],
  template: `
    <h2>الامتحانات والشهادات<button appAdd="امتحان جديد" (click)="form.add()"></button></h2>
    @for (x of items(); track x.exam.k) {
      <div class="bk">
        <div class="bkh"><div><b data-u>{{ x.exam.name }}</b><small>{{ x.sub }}</small></div><span class="big" style="font-size:22px">{{ x.left }}</span></div>
        @if (x.bars.length > 1) {
          <div class="sco">
            @for (s of x.bars; track $index) {
              <i [style.height.%]="s.height" [title]="s.title"></i>
            }
          </div>
        }
        <form class="add" (submit)="addScore($event, x.exam.k)"><input type="number" name="s" min="0" max="100" placeholder="درجة امتحان تجريبي ٪" required aria-label="الدرجة" style="flex:1 1 150px"><button class="btn ghost">سجّل</button><app-row-actions [name]="x.exam.name" (edit)="form.edit(x.exam)" (remove)="repo.deleteExam(x.exam.k)" /></form>
      </div>
    } @empty {
      <div class="empty">ضيف الامتحان وميعاده.</div>
    }
    <app-sheet [title]="form.item() ? 'عدّل الامتحان' : 'امتحان جديد'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
        @let x = form.item();
        <form class="bform" (submit)="saveExam($event)">
          <label class="fld"><span>اسم الامتحان</span><input type="text" name="name" [value]="x?.name || ''" required maxlength="50"></label>
          <label class="fld"><span>الميعاد (اختياري)</span><input type="date" name="date" [value]="x?.date || ''"></label>
          @if (x?.scores?.length) {
            <p class="note" style="margin:0">درجات الامتحانات التجريبية ٪. فضّي الخانة عشان تمسح الدرجة.</p>
            <div class="cfg">@for (s of x!.scores; track $index) {<label class="fld"><span>{{ day(s.d) }}</span><input type="number" name="s" min="0" max="100" [value]="s.s"></label>}</div>
          }
          <button class="btn">{{ x ? 'احفظ' : 'ضيف' }}</button>
        </form>
      }
    </app-sheet>
  `,
})
export class StudyExamsCardComponent {
  protected readonly repo = inject(StudyRepository);
  private readonly pomo = inject(PomodoroService);
  protected readonly form = sheetState<Exam>();
  protected readonly day = (k: string) => fromDayKey(k).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

  protected readonly items = computed<ExamView[]>(() => {
    const today = fromDayKey(this.pomo.todayKey());
    return this.repo.exams().map((exam) => {
      const sc = exam.scores || [], last = sc[sc.length - 1];
      const dl = exam.date ? Math.round((+fromDayKey(exam.date) - +today) / 864e5) : null;
      const best = sc.length ? Math.max(...sc.map((s) => s.s)) : 0;
      return {
        exam,
        sub: (exam.date ? formatDay(fromDayKey(exam.date)) : 'من غير ميعاد') +
          (sc.length ? ` · آخر تجريبي ${arNum(last.s)}٪ · أحسن ${arNum(best)}٪` : ''),
        left: dl == null ? '' : dl > 0 ? `فاضل ${arNum(dl)} يوم` : dl === 0 ? 'النهارده!' : 'عدّى',
        bars: sc.map((s) => ({ height: s.s, title: `${fromDayKey(s.d).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}: ${arNum(s.s)}٪` })),
      };
    });
  });

  protected addScore(e: Event, examKey: string): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    this.repo.addExamScore(examKey, String(new FormData(form).get('s') ?? ''));
    form.reset();
  }

  protected saveExam(e: Event): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement), x = this.form.item();
    const name = String(v.get('name') ?? ''), date = String(v.get('date') ?? '');
    if (x) this.repo.editExam(x.k, name, date, v.getAll('s').map(String));
    else this.repo.addExam(name, date);
    this.form.close();
  }
}
