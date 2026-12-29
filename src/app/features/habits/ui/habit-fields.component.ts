import { Component, input } from '@angular/core';
import { WEEKDAY_NAMES, WEEKDAY_ORDER } from '../../../core/utils/date.utils';
import { HabitFormValue } from '../data/habits.service';
import { HABIT_CATEGORIES, HABIT_TIMES, HABIT_TIME_ORDER, Habit } from '../domain/habit.model';

/**
 * The fields of the add / edit habit form. Old: hFields(h)
 * Values are set as HTML attributes (attr.*) so form.reset() goes back to them.
 */
@Component({
  selector: 'app-habit-fields',
  host: { style: 'display:contents' },
  template: `
    <input type="text" name="name" [attr.value]="h().name || ''" placeholder="العادة، مثلًا: أذكار الصباح" required maxlength="40" aria-label="اسم العادة">
    <div class="cfg"><select name="type" aria-label="النوع"><option value="do">عادة عايز أعملها</option><option value="quit" [attr.selected]="h().type === 'quit' ? '' : null">عادة عايز أبطّلها</option></select><select name="cat" aria-label="التصنيف"><option value="">من غير تصنيف</option>@for (c of cats; track c) {<option [attr.selected]="h().cat === c ? '' : null">{{ c }}</option>}</select></div>
    <div class="cfg"><label class="fld"><span>العدد في اليوم</span><input type="number" name="n" min="1" max="100000" [attr.value]="h().n || 1"></label><label class="fld"><span>الوحدة (اختياري)</span><input type="text" name="unit" maxlength="15" [attr.value]="h().unit || ''" placeholder="كوباية، صفحة، خطوة"></label></div>
    <div class="fld"><span>الأيام</span><div class="dchips">@for (i of dayOrder; track i) {<label><input type="checkbox" name="days" [attr.value]="i" [attr.checked]="days().includes(i) ? '' : null"><span>{{ dayNames[i] }}</span></label>}</div></div>
    <div class="cfg"><label class="fld"><span>أو عدد مرات في الأسبوع</span><input type="number" name="per" min="0" max="6" [attr.value]="h().per || ''" placeholder="مثلًا 3 للجيم"></label><label class="fld"><span>الوقت</span><select name="time">@for (t of timeOrder; track t) {<option [attr.value]="t" [attr.selected]="(h().time || '') === t ? '' : null">{{ times[t] }}</option>}</select></label></div>
  `,
})
export class HabitFieldsComponent {
  /** The habit being edited; empty for a new one. */
  readonly habit = input<Partial<Habit>>({});

  protected readonly cats = HABIT_CATEGORIES;
  protected readonly times = HABIT_TIMES;
  protected readonly timeOrder = HABIT_TIME_ORDER;
  protected readonly dayOrder = WEEKDAY_ORDER;
  protected readonly dayNames = WEEKDAY_NAMES;

  protected h = () => this.habit();
  protected days = () => this.habit().days || [0, 1, 2, 3, 4, 5, 6];
}

/** Read the add / edit form. Old: hRead(f, v) */
export function readHabitForm(form: HTMLFormElement): HabitFormValue {
  const data = new FormData(form);
  const v = (name: string) => String(data.get(name) ?? '');
  const days = data.getAll('days').map(Number);
  const per = Math.max(0, Math.min(6, parseInt(v('per')) || 0));
  const quit = v('type') === 'quit';
  return {
    name: v('name').trim(),
    type: quit ? 'quit' : 'do',
    cat: v('cat') || '',
    n: quit ? 1 : Math.max(1, parseInt(v('n')) || 1),
    unit: v('unit').trim(),
    days: days.length ? days : [0, 1, 2, 3, 4, 5, 6],
    per: per || 0,
    time: HABIT_TIMES[v('time')] != null ? v('time') : '',
  };
}
