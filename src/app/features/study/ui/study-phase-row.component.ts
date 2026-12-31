import { Component, computed, inject, input, model } from '@angular/core';
import { RowActionsComponent } from '../../../shared/components/row-actions/row-actions.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { sheetState } from '../../../shared/components/sheet/sheet-state';
import { fromDayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { StudyRepository } from '../data/study.repository';
import { StudyPhase, StudyPlan } from '../domain/study.models';
import { formatHours, nextReview, phaseMinutes, phasePercent, plannedMinutes } from '../domain/study.rules';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

const fD = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

/**
 * One phase of a plan [phCard]: tap to open its resources, lessons (with review
 * dates). Only one phase is open at a time on the page (`openId`).
 */
@Component({
  selector: 'div[appStudyPhaseRow]',
  host: { class: 'trow' },
  imports: [ZeroBadgeDirective, RowActionsComponent, SheetComponent],
  template: `
    <div class="row"><button class="t tt" [attr.aria-expanded]="isOpen()" (click)="toggle()"><b data-u>{{ phase().n }}</b><small>{{ summary() }}</small><span class="bar"><span [style.width.%]="pct()"></span></span></button><span class="big" style="font-size:20px;margin-inline-end:auto">{{ ar(pct()) }}٪</span><app-row-actions [name]="phase().n" (edit)="form.edit({ kind: 'phase', i: 0, a: phase().n, b: planned(phase()) || '' })" (remove)="repo.deletePhase(plan().k, phase().id)" /></div>
    @if (isOpen()) {
      <div class="tdet" style="padding-inline-start:0">
        @if ((phase().res || []).length) {
          <div class="chips" style="margin-bottom:8px">
            @for (r of phase().res; track $index) {
              <span class="res"><a [href]="r.u" target="_blank" rel="noopener" data-u>{{ r.t }} ↗</a><app-row-actions [name]="r.t" (edit)="form.edit({ kind: 'res', i: $index, a: r.t, b: r.u })" (remove)="repo.deleteResource(plan().k, phase().id, $index)" /></span>
            }
          </div>
        }
        @for (l of lessons(); track $index) {
          <div class="row sub" [class.done]="!!l.lesson.done"><button class="chk" [class.on]="!!l.lesson.done" [attr.aria-pressed]="!!l.lesson.done" aria-label="خلصت الدرس" (click)="repo.toggleLesson(plan().k, phase().id, $index)">✓</button><span class="t"><span data-u>{{ l.lesson.n }}</span><small>{{ l.note }}</small></span><app-row-actions [name]="l.lesson.n" (edit)="form.edit({ kind: 'lesson', i: $index, a: l.lesson.n, b: '' })" (remove)="repo.deleteLesson(plan().k, phase().id, $index)" /></div>
        }
        <form class="add" (submit)="addLesson($event)"><input type="text" name="n" placeholder="درس جديد" required maxlength="80" aria-label="درس جديد" style="flex:1 1 160px"><button class="btn ghost">ضيف درس</button></form>
        <form class="add" (submit)="addResource($event)"><input type="text" name="t" placeholder="اسم المصدر" required maxlength="60" aria-label="اسم المصدر" style="flex:1 1 120px"><input type="url" name="u" placeholder="https://" required aria-label="اللينك" style="flex:2 1 160px"><button class="btn ghost">ضيف مصدر</button></form>
      </div>
    }
    <app-sheet [title]="titles[form.item()?.kind ?? 'phase']" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.item(); as x) {
        <form class="bform" (submit)="saveEdit($event)">
          <label class="fld"><span>الاسم</span><input type="text" name="a" [value]="x.a" required maxlength="80"></label>
          @if (x.kind === 'phase') {<label class="fld"><span>الساعات</span><input type="number" data-duration name="b" max="59940" [value]="x.b"></label>}
          @if (x.kind === 'res') {<label class="fld"><span>اللينك</span><input type="url" name="b" [value]="x.b" required dir="ltr"></label>}
          <button class="btn">احفظ</button>
        </form>
      }
    </app-sheet>
  `,
})
export class StudyPhaseRowComponent {
  readonly plan = input.required<StudyPlan>();
  readonly phase = input.required<StudyPhase>();
  /** "<planKey>|<phaseId>" of the open phase, shared by all rows [sOpen] */
  readonly openId = model<string | null>(null);

  protected readonly repo = inject(StudyRepository);
  protected readonly ar = arNum;
  protected readonly planned = plannedMinutes;

  /** What is being edited: the phase, or lesson / resource number i. a = name, b = minutes or link. */
  protected readonly form = sheetState<{ kind: 'phase' | 'lesson' | 'res'; i: number; a: string; b: string | number }>();
  protected readonly titles = { phase: 'عدّل المرحلة', lesson: 'عدّل الدرس', res: 'عدّل المصدر' };

  private readonly id = computed(() => this.plan().k + '|' + this.phase().id);
  protected readonly isOpen = computed(() => this.openId() === this.id());
  protected readonly pct = computed(() => phasePercent(this.repo.sessions(), this.plan().k, this.phase()));

  protected readonly summary = computed(() => {
    const x = this.phase(), ls = x.lessons || [], ld = ls.filter((l) => l.done).length;
    const m = phaseMinutes(this.repo.sessions(), this.plan().k, x.id);
    return `${formatHours(m)} من ${formatHours(plannedMinutes(x))}` + (ls.length ? ` · ${arNum(ld)}/${arNum(ls.length)} درس` : '');
  });

  /** Each lesson with its "خلصته ... · مراجعة ..." line. */
  protected readonly lessons = computed(() =>
    (this.phase().lessons || []).map((lesson) => {
      if (!lesson.done) return { lesson, note: '' };
      const n = nextReview(lesson);
      const after = n ? ` · مراجعة ${arNum((lesson.rv || 0) + 1)} يوم ${fD(n)}` : (lesson.rv || 0) >= 4 ? ' · راجعته ٤ مرات ✓' : '';
      return { lesson, note: `خلصته ${fD(fromDayKey(lesson.done))}${after}` };
    }),
  );

  protected toggle(): void {
    this.openId.set(this.isOpen() ? null : this.id());
  }

  protected saveEdit(e: Event): void {
    e.preventDefault();
    const v = new FormData(e.target as HTMLFormElement), x = this.form.item()!, plan = this.plan().k, phase = this.phase().id;
    const a = String(v.get('a') ?? '').trim(), b = String(v.get('b') ?? '');
    if (!a) return;
    if (x.kind === 'phase') this.repo.editPhase(plan, phase, a, b);
    else if (x.kind === 'lesson') this.repo.changeLesson(plan, phase, x.i, (l) => ({ ...l, n: a }));
    else if (!this.repo.editResource(plan, phase, x.i, a, b)) return;
    this.form.close();
  }

  protected addLesson(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    this.repo.addLesson(this.plan().k, this.phase().id, String(new FormData(form).get('n') ?? ''));
    form.reset();
  }

  protected addResource(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement, v = new FormData(form);
    if (this.repo.addResource(this.plan().k, this.phase().id, String(v.get('t') ?? ''), String(v.get('u') ?? ''))) form.reset();
  }
}
