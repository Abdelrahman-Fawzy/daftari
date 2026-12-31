import { Component, ElementRef, computed, effect, inject, viewChild } from '@angular/core';
import { ClockPickerComponent } from './clock-picker.component';
import { CalendarPickerComponent } from './calendar-picker.component';
import { DurationPickerComponent } from './duration-picker.component';
import { PickerService } from './picker.service';

/** The popup that holds the calendar or the clock. */
@Component({
  selector: 'app-picker',
  imports: [CalendarPickerComponent, ClockPickerComponent, DurationPickerComponent],
  host: { style: 'display:contents' },
  template: `
    <dialog #dialog class="psheet dpk" (close)="closed()" (click)="closeOnBackdrop($event)">
      @if (picker.request(); as r) {
        <div class="psh"><b>{{ r.title }}</b><button type="button" class="pcl" aria-label="اقفل" (click)="picker.request.set(null)">×</button></div>
        <div class="dpb">
          @if (r.type === 'time') {
            <app-clock-picker [value]="r.value" (picked)="choose($event)" />
          } @else if (r.type === 'duration') {
            <app-duration-picker [value]="r.value" [max]="r.max" (picked)="choose($event)" />
          } @else {
            <app-calendar-picker [value]="r.value" [monthsOnly]="r.type === 'month'" [min]="r.min" [max]="r.max" (picked)="choose($event)" />
          }
          @if (r.clearable && r.value) {
            <button type="button" class="btn ghost dpclr" (click)="choose('')">{{ r.type === 'time' ? 'من غير ساعة' : r.type === 'duration' ? 'من غير مدة' : 'من غير تاريخ' }}</button>
          }
        </div>
      }
    </dialog>
  `,
})
export class PickerComponent {
  protected readonly picker = inject(PickerService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly isOpen = computed(() => !!this.picker.request());

  constructor() {
    effect(() => {
      const d = this.dialog().nativeElement;
      if (this.isOpen() && !d.open) d.showModal();
      if (!this.isOpen() && d.open) d.close();
    });
  }

  protected choose(value: string): void {
    const r = this.picker.request();
    this.picker.request.set(null);
    r?.pick(value);
  }

  /** The event can come late, after another field opened the picker. */
  protected closed(): void {
    if (!this.dialog().nativeElement.open) this.picker.request.set(null);
  }

  protected closeOnBackdrop(e: MouseEvent): void {
    if (e.target === this.dialog().nativeElement) this.picker.request.set(null);
  }
}
