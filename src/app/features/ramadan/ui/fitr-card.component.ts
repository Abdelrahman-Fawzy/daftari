import { Component, computed, inject } from '@angular/core';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { RamadanHadithComponent } from './hadith.component';

/** "زكاة الفطر": family size × amount, and "paid". Old: rmFitrCard + rmSubmit('rmfitr') */
@Component({
  selector: 'section[appRmFitrCard]',
  host: { class: 'card', '[class.rmwarn]': 'late() && !fitr().paid' },
  imports: [ArNumPipe, RamadanHadithComponent],
  template: `
    @let f = fitr();
    <h2>زكاة الفطر <small>{{ f.paid ? '✓ طلّعتها' : late() ? 'قبل صلاة العيد' : '' }}</small></h2>
    <form class="rmgf" (submit)="save($event)">
      <label class="fld"><span>عدد أفراد البيت (اللي بتطلّع عنهم)</span><input type="text" inputmode="numeric" name="n" [value]="f.n || ''" placeholder="مثلًا 4"></label>
      <label class="fld"><span>المبلغ عن الفرد (جنيه)</span><input type="text" inputmode="numeric" name="amt" [value]="f.amt || ''" placeholder="اللي أعلنته دار الإفتاء السنة دي"></label><button class="btn ghost">احسب</button>
    </form>
    @if (total()) {
      <p class="rmbig">{{ total() | arNum }} جنيه</p><button class="jb qlw" [class.on]="f.paid" [attr.aria-pressed]="!!f.paid"
        (click)="store.toggleFitrPaid()">{{ f.paid ? '✓ طلّعتها' : 'طلّعتها؟' }}</button>
    }
    <p class="note">دار الإفتاء بتعلن الحد الأدنى للمبلغ كل سنة، اكتبه هنا. وبتطلع قبل صلاة العيد.</p><details appRmHadith="fitr"></details>
  `,
})
export class RamadanFitrCardComponent {
  protected readonly store = inject(RamadanStore);
  protected readonly fitr = computed(() => this.store.goals().fitr || {});
  protected readonly total = computed(() => (this.fitr().n || 0) * (this.fitr().amt || 0));
  /** Last days of Ramadan or Eid day: remind before the Eid prayer. */
  protected readonly late = computed(() => {
    const R = this.store.info()!;
    return (R.phase === 'ram' && R.dayN >= R.len - 5) || (R.phase === 'post' && R.shw <= 1);
  });

  protected save(e: Event): void {
    e.preventDefault();
    this.store.saveFitr(Object.fromEntries(new FormData(e.target as HTMLFormElement)));
  }
}
