import { Component, computed, inject } from '@angular/core';
import { percent } from '../../../../core/utils/number.utils';
import { ArNumPipe } from '../../../../shared/pipes/ar-num.pipe';
import { AddButtonComponent } from '../../../../shared/components/add-button/add-button.component';
import { RowActionsComponent } from '../../../../shared/components/row-actions/row-actions.component';
import { sheetState } from '../../../../shared/components/sheet/sheet-state';
import { SheetComponent } from '../../../../shared/components/sheet/sheet.component';
import { NaflService } from '../../data/nafl.service';
import { PrayerDayService } from '../../data/prayer-day.service';
import { PrayerHistoryService } from '../../data/prayer-history.service';
import { PrayerMonthService } from '../../data/prayer-month.service';
import { NAFL_SUGGESTIONS, naflDone } from '../../domain/prayer.rules';
import { ZeroBadgeDirective } from '../../../../shared/directives/zero-badge.directive';

/** Old: "النوافل" card of vPrayer: month numbers, day-by-day table, the list and adding. */
@Component({
  selector: 'section[appNaflMonthCard]',
  host: { class: 'card', style: 'grid-column:1/-1' },
  imports: [ZeroBadgeDirective, AddButtonComponent, ArNumPipe, RowActionsComponent, SheetComponent],
  template: `
    <h2>النوافل <small>زي الوتر وقيام الليل والضحى</small></h2>
    <div class="kpis">
      @for (x of stats(); track x.id) {
        <div><small data-u>{{ x.name }}</small><span class="big">{{ x.c | arNum }}</span> من {{ L() | arNum }} يوم · {{ pc(x.c, L()) | arNum }}٪<br><small>دلوقتي {{ x.streak | arNum }} يوم ورا بعض{{ x.rakahs ? ' · ' + (x.rakahs | arNum) + ' ركعة الشهر ده' : '' }}</small></div>
      }
      @if (stats().length > 1) {
        <div><small>أيام صليت فيها كلهم</small><span class="big">{{ allDays() | arNum }}</span></div>
      }
    </div>
    @if (stats().length) {
      <div class="mg" style="margin-top:16px"><table><thead><tr><th></th>@for (d of month.allDays(); track $index) {<th>{{ d.getDate() | arNum }}</th>}</tr></thead><tbody>
        @for (x of stats(); track x.id) {
          <tr><th data-u>{{ x.name }}</th>
            @for (d of month.allDays(); track $index) {
              <td><button [class.mos]="done(d, x.id)" [class.fut]="month.isFuture(d)" [class.tod]="month.isToday(d)" [disabled]="month.isFuture(d)" [attr.aria-label]="x.name + ' ' + (d.getDate() | arNum)" (click)="day.toggleNafl(month.key(d), x.id)"></button></td>
            }
          </tr>
        }
      </tbody></table></div>
    }
    <h3 class="msh">نوافلك<button appAdd="نافلة جديدة" (click)="form.add()"></button></h3>
    @for (x of nafl.list(); track x.id) {
      <div class="row"><span class="t" data-u>{{ x.name }}</span><app-row-actions [name]="x.name" (edit)="form.edit(x)" (remove)="nafl.remove($index)" /></div>
    } @empty {
      <div class="empty">مفيش نوافل لسه.</div>
    }
    <app-sheet [title]="form.item() ? 'عدّل النافلة' : 'نافلة جديدة'" [open]="form.isOpen()" (openChange)="form.change($event)">
      @if (form.isOpen()) {<form class="bform" (submit)="save($event)"><label class="fld"><span>اسم النافلة</span><input type="text" name="name" [value]="form.item()?.name || ''" placeholder="مثلًا: صلاة الضحى" required maxlength="30"></label><button class="btn">{{ form.item() ? 'احفظ' : 'ضيف' }}</button></form>}
    </app-sheet>
    <div class="chips" style="margin-top:10px">
      @for (s of suggestions(); track s.name) {
        <button class="chip" [class.on]="s.has" [disabled]="s.has" (click)="nafl.add(s.name)">{{ s.has ? '✓ ' : '+ ' }}{{ s.name }}</button>
      }
    </div>
    <p class="note">لو مسحت نافلة، اللي علّمته فيها قبل كده بيفضل محفوظ لو رجعت ضفتها بنفس الاسم.</p>
  `,
})
export class NaflMonthCardComponent {
  protected readonly month = inject(PrayerMonthService);
  protected readonly nafl = inject(NaflService);
  protected readonly day = inject(PrayerDayService);
  private readonly history = inject(PrayerHistoryService);
  protected readonly pc = percent;
  /** The nafl popup. */
  protected readonly form = sheetState<{ id: string; name: string }>();

  private readonly docs = computed(() => this.month.past().map((d) => this.month.doc(d)));
  protected readonly L = computed(() => this.docs().length);

  protected readonly stats = computed(() =>
    this.nafl.list().map((x) => ({
      ...x,
      c: this.docs().filter((d) => naflDone(d, x.id)).length,
      streak: this.history.naflStreak(x.id),
      rakahs: this.docs().reduce((a, d) => a + (d.nr?.[x.id] || 0), 0),
    })),
  );
  protected readonly allDays = computed(() =>
    this.docs().filter((d) => this.nafl.list().every((x) => naflDone(d, x.id))).length,
  );
  protected readonly suggestions = computed(() =>
    NAFL_SUGGESTIONS.map((name) => ({ name, has: this.nafl.list().some((x) => x.name === name) })),
  );

  protected done(d: Date, id: string): boolean {
    return naflDone(this.month.doc(d), id);
  }

  /** Old: submit of data-f="nafl". */
  protected save(e: Event): void {
    e.preventDefault();
    const name = String(new FormData(e.target as HTMLFormElement).get('name') ?? '').trim(), x = this.form.item();
    if (x) this.nafl.rename(x.id, name);
    else this.nafl.add(name);
    this.form.close();
  }
}
