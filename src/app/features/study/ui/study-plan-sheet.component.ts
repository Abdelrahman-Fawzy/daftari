import { Component, inject } from '@angular/core';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { StudyRepository } from '../data/study.repository';
import { StudyPlan } from '../domain/study.models';

/**
 * The study plan popup, to add or edit (name and deadline):
 *   <button appAdd="خطة جديدة" (click)="plans.add()"></button>
 *   <app-study-plan-sheet #plans />
 */
@Component({
  selector: 'app-study-plan-sheet',
  host: { style: 'display:contents' },
  imports: [SheetComponent],
  template: `
    <app-sheet [title]="form.item() ? 'عدّل الخطة' : 'خطة مذاكرة جديدة'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {
        <form class="bform" (submit)="save($event)">
          <label class="fld"><span>اسم الخطة</span><input type="text" name="name" [value]="form.item()?.name || ''" placeholder="مثلًا: إنجليزي، شرعي، كورس شغل" required maxlength="50"></label>
          <label class="fld"><span>ميعاد عايز تخلص فيه (اختياري)</span><input type="date" name="due" [value]="form.item()?.due || ''"></label>
          <button class="btn">{{ form.item() ? 'احفظ' : 'ضيف' }}</button>
        </form>
      }
    </app-sheet>
  `,
})
export class StudyPlanSheetComponent {
  private readonly repo = inject(StudyRepository);
  protected readonly form = sheetState<StudyPlan>();

  add(): void {
    this.form.add();
  }

  edit(p: StudyPlan): void {
    this.form.edit(p);
  }

  protected save(e: Event): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement), p = this.form.item();
    const name = String(v.get('name') ?? '').trim(), due = String(v.get('due') ?? '');
    if (!name) return;
    if (p) this.repo.editPlan(p.k, name, due);
    else this.repo.addPlan(name, due);
    this.form.close();
  }
}
