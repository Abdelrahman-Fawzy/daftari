import { Component, computed, inject, signal } from '@angular/core';
import { SettingsService } from '../../../core/settings/settings.service';
import { ToastService } from '../../../core/ui/toast.service';
import { arNum } from '../../../core/utils/number.utils';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { SheetComponent } from '../../../shared/components/sheet/sheet.component';
import { TxFormComponent } from '../../money/money.api';
import { ReadingRepository, ReadingTodayCardComponent } from '../../reading/reading.api';
import { TaskSheetComponent } from '../../tasks/tasks.api';
import { WeightRepository, cupsPerDay } from '../../weight/weight.api';
import { HomeClock } from '../data/home-clock';

/** "سجّل بسرعة": what is written many times a day, without leaving the home page. */
@Component({
  selector: 'div[appQuickLog]',
  host: { class: 'qlog', role: 'group', 'aria-label': 'سجّل بسرعة' },
  imports: [IconComponent, SheetComponent, TaskSheetComponent, TxFormComponent, ReadingTodayCardComponent],
  template: `
    @if (on('tasks')) {<button type="button" (click)="task.add()"><svg appIcon="tasks"></svg><span>مهمة</span></button>}
    @if (on('money')) {<button type="button" (click)="spending.set(true)"><svg appIcon="money"></svg><span>مصروف</span></button>}
    @if (hasBook()) {<button type="button" (click)="reading.set(true)"><svg appIcon="reading"></svg><span>قراءة</span></button>}
    @if (on('weight') && weight.isSet()) {<button type="button" (click)="drink()"><svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M12 3.5s6 6.4 6 10.7a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5z" /></svg><span>كوباية مية</span></button>}
    <app-task-sheet #task />
    <app-sheet title="مصروف أو دخل" [(open)]="spending">
      @if (spending()) {<form appTxForm [dayKey]="clock.todayKey()" (saved)="spending.set(false)"></form>}
    </app-sheet>
    <app-sheet title="قريت كام؟" [(open)]="reading">
      @if (reading()) {<section appReadingTodayCard [dayKey]="clock.todayKey()"></section>}
    </app-sheet>
  `,
})
export class QuickLogComponent {
  protected readonly clock = inject(HomeClock);
  protected readonly weight = inject(WeightRepository);
  private readonly settings = inject(SettingsService);
  private readonly books = inject(ReadingRepository);
  private readonly toast = inject(ToastService);

  protected readonly spending = signal(false);
  protected readonly reading = signal(false);
  protected readonly on = (id: Parameters<SettingsService['isSectionOn']>[0]) => this.settings.isSectionOn(id);
  protected readonly hasBook = computed(() => this.on('reading') && this.books.books().some((b) => b.status === 'reading'));

  /** One tap = one more cup today. */
  protected drink(): void {
    const k = this.clock.todayKey(), n = (this.weight.day(k)['cups'] || 0) + 1;
    this.weight.tapCup(k, n);
    // Tapping the last cup again takes it back.
    this.toast.show(`المية: ${arNum(n)} من ${arNum(cupsPerDay(this.weight.config()))} كوباية`, () => this.weight.tapCup(k, n));
  }
}
