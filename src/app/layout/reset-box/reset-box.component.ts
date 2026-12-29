import { Component, inject, signal } from '@angular/core';
import { StorageService, StoredRecord } from '../../core/storage/storage.service';
import { ToastService } from '../../core/ui/toast.service';

/** "مسح كل البيانات" at the bottom of the pages, with a confirm step and 5 seconds to undo. */
@Component({
  selector: 'app-reset-box',
  host: { style: 'display:contents' },
  template: `
    @if (!asking()) {
      <div class="reset"><button class="btn danger" (click)="asking.set(true)">مسح كل البيانات</button></div>
    } @else {
      <div class="reset card" role="alertdialog" aria-labelledby="rq">
        <h2 id="rq">متأكد إنك عايز تمسح كل حاجة؟</h2>
        <p>هيتمسح كل اللي علّمته في الصلاة والعادات، وكل المهام والأهداف، وعاداتك هترجع للقايمة الأولانية. هتقدر تتراجع خلال ٥ ثواني بس.</p>
        <div class="add" style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn danger" (click)="resetAll()">أيوه، امسح كل حاجة</button>
          <button class="btn ghost" (click)="asking.set(false)">لأ، رجوع</button>
        </div>
      </div>
    }
  `,
})
export class ResetBoxComponent {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);
  protected readonly asking = signal(false);

  protected resetAll(): void {
    const old = new Map(this.storage.all() as Map<string, StoredRecord>);
    const keys = [...old.keys()];
    this.asking.set(false);
    this.storage.replaceAll(new Map(), keys);
    this.toast.show('اتمسحت كل البيانات', () => this.storage.replaceAll(old, keys));
  }
}
