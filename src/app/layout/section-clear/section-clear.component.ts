import { Component, computed, inject, signal } from '@angular/core';
import { SectionId } from '../../core/settings/settings.service';
import { StorageService, StoredRecord } from '../../core/storage/storage.service';
import { ToastService } from '../../core/ui/toast.service';
import { SheetComponent } from '../../shared/components/sheet/sheet.component';
import { NavigationService, VIEW_NAMES } from '../navigation.service';
import { SECTION_DATA, clearedRecords } from './section-data';

/** "امسح بيانات القسم" at the end of every section, with a confirm step and an undo. */
@Component({
  selector: 'app-section-clear',
  imports: [SheetComponent],
  host: { style: 'display:contents' },
  template: `
    @if (section(); as s) {
      @if (changes().size) {
        <div class="sclr"><button type="button" (click)="asking.set(true)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>امسح بيانات {{ name() }}
        </button></div>
      }
      <app-sheet [title]="'تمسح بيانات ' + name() + '؟'" [(open)]="asking">
        <div class="sclb">
          <p><b>هيتمسح:</b> {{ s.gone }}</p>
          @if (s.stays) {<p class="note">{{ s.stays }}</p>}
          <p class="note">باقي الأقسام مش هتتأثر. هتقدر تتراجع خلال ٥ ثواني بس.</p>
          <div><button type="button" class="btn danger" (click)="clear()">أيوه، امسح</button><button type="button" class="btn ghost" (click)="asking.set(false)">لأ، رجوع</button></div>
        </div>
      </app-sheet>
    }
  `,
})
export class SectionClearComponent {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);
  private readonly nav = inject(NavigationService);

  protected readonly asking = signal(false);
  protected readonly name = computed(() => VIEW_NAMES[this.nav.view()]);
  /** Undefined on pages that aren't a section (home, stats, guide). */
  protected readonly section = computed(() => SECTION_DATA[this.nav.view() as SectionId]);
  /** Empty = nothing recorded, so there is no button. */
  protected readonly changes = computed(() =>
    this.section() ? clearedRecords(this.nav.view() as SectionId, this.storage.all()) : new Map<string, StoredRecord | null>());

  protected clear(): void {
    const changes = this.changes(), before = this.storage.all(), name = this.name();
    const old = new Map([...changes.keys()].map((k) => [k, before.get(k) ?? null]));
    this.asking.set(false);
    this.apply(changes);
    this.toast.show('اتمسحت بيانات ' + name, () => this.apply(old));
  }

  /** One write for everything, so the screen and sync update once. */
  private apply(changes: Map<string, StoredRecord | null>): void {
    const next = new Map(this.storage.all());
    changes.forEach((r, k) => (r ? next.set(k, r) : next.delete(k)));
    this.storage.replaceAll(next, [...changes.keys()]);
  }
}
