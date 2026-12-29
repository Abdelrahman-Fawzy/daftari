import { Component, computed, inject } from '@angular/core';
import { AddButtonComponent } from '../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { arNum } from '../../../core/utils/number.utils';
import { PomodoroService } from '../data/pomodoro.service';
import { StudyRepository } from '../data/study.repository';
import { ReviewItem } from '../domain/study.models';
import { dueReviews, inDaysText } from '../domain/study.rules';

/** "المراجعة": lessons due for spaced review, the coming ones, and how to get a lesson here. */
@Component({
  selector: 'section[appStudyReviewCard]',
  host: { class: 'card' },
  imports: [AddButtonComponent, RowActionsComponent, SheetComponent],
  template: `
    <h2>المراجعة <small>{{ due().length ? ar(due().length) + ' النهارده' : '' }}</small><button appAdd="درس للمراجعة" (click)="form.add()"></button></h2>
    @for (o of due(); track o.id) {
      <div class="row"><span class="t"><span data-u>{{ o.lesson.n }}</span><small>@if (o.from) {<span data-u>{{ o.from }}</span> · }مراجعة {{ ar((o.lesson.rv || 0) + 1) }} من ٤</small></span><button class="btn ghost" (click)="repo.markReviewed(o)">راجعته</button>@if (!o.inPlan) {<app-row-actions [name]="o.lesson.n" (edit)="form.edit(o)" (remove)="repo.deleteLooseLesson(o)" />}</div>
    }
    @if (!due().length && coming().length) {
      <div class="empty">مفيش مراجعات النهارده.</div>
    }
    @if (coming().length) {
      <h3 class="msh">اللي جاي</h3>
      @for (o of coming().slice(0, 5); track o.id) {
        <div class="row"><span class="t"><span data-u>{{ o.lesson.n }}</span>@if (o.from) {<small data-u>{{ o.from }}</small>}</span><small class="srw">{{ when(o.next) }}</small>@if (!o.inPlan) {<app-row-actions [name]="o.lesson.n" (edit)="form.edit(o)" (remove)="repo.deleteLooseLesson(o)" />}</div>
      }
      @if (coming().length > 5) {
        <p class="note">و{{ ar(coming().length - 5) }} كمان بعدهم.</p>
      }
    }
    @if (!due().length && !coming().length) {
      <p class="note" style="margin-top:0">هنا بيرجعلك اللي ذاكرته عشان ماتنسهوش. عشان درس ينزل هنا:</p>
      <ol class="srh"><li>ضيفه للمراجعة على طول من + فوق.</li><li>أو من خطة: افتح المرحلة، ضيف الدرس، وعلّم عليه ✓ لما تخلصه.</li></ol>
    }
    <app-sheet [title]="form.item() ? 'عدّل الدرس' : 'درس للمراجعة'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
      <form class="bform" (submit)="save($event)">
        <label class="fld"><span>ذاكرت إيه؟</span><input type="text" name="n" [value]="form.item()?.lesson?.n || ''" required maxlength="80"></label>
        <label class="fld"><span>ذاكرته يوم</span><input type="date" name="d" required [value]="form.item()?.lesson?.done || pomo.todayKey()" [max]="pomo.todayKey()"></label>
        <button class="btn">{{ form.item() ? 'احفظ' : 'ضيف' }}</button>
      </form>
      }
    </app-sheet>
    <p class="note">كل درس بيرجعلك ٤ مرات: بعد يوم، وبعدها ٣ أيام، وبعدها أسبوع، وبعدها شهر. دوس «راجعته» عشان تتحسب ويتحدد ميعاد اللي بعدها.</p>
  `,
})
export class StudyReviewCardComponent {
  protected readonly repo = inject(StudyRepository);
  protected readonly pomo = inject(PomodoroService);
  protected readonly ar = arNum;
  protected readonly form = sheetState<ReviewItem>();

  protected readonly due = computed(() => dueReviews(this.repo.reviews(), this.pomo.todayKey()));
  protected readonly coming = computed(() => this.repo.reviews().slice(this.due().length));
  protected when(d: Date): string {
    return inDaysText(d, this.pomo.todayKey());
  }

  protected save(e: Event): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement), o = this.form.item();
    const name = String(v.get('n') ?? '').trim(), day = String(v.get('d') ?? '');
    if (!name) return;
    if (o) this.repo.editLooseLesson(o.id, name, day);
    else this.repo.addLooseLesson(name, day);
    this.form.close();
  }
}
