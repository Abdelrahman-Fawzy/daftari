import { Component, computed, inject, signal } from '@angular/core';
import { ToastService } from '../../../core/ui/toast.service';
import { arNum } from '../../../core/utils/number.utils';
import { ArNumPipe } from '../../../shared/pipes/ar-num.pipe';
import { RamadanStore } from '../data/ramadan.store';
import { drawRamadanImage, shareOrDownload } from './ramadan-image';
import { ZeroBadgeDirective } from '../../../shared/directives/zero-badge.directive';

/** "رمضانك": totals, and a picture to save or share. Old: rmSumCard + rmimg */
@Component({
  selector: 'section[appRmSummaryCard]',
  host: { class: 'card rmsum' },
  imports: [ZeroBadgeDirective, ArNumPipe],
  template: `
    @let S = stats();
    <h2>{{ done() ? 'رمضانك' : 'رمضانك لحد دلوقتي' }}</h2>
    <div class="kpis rmk"><div><small>صيام</small><span class="big">{{ S.fast | arNum }}</span> من {{ S.len | arNum }}</div><div><small>قرآن</small><span class="big">{{ S.pg | arNum }}</span> صفحة{{ khatmas() }}</div><div><small>قيام</small><span class="big">{{ S.qn | arNum }}</span> ليلة</div><div><small>آيات القيام</small><span class="big">{{ S.qa | arNum }}</span></div><div><small>العشر الأواخر</small><span class="big">{{ S.ten | arNum }}</span> ليلة</div><div><small>صدقة</small><span class="big">{{ S.sd | arNum }}</span> جنيه</div><div><small>فطّرت</small><span class="big">{{ S.tf | arNum }}</span> صائم</div></div>
    <button class="btn" style="margin-top:12px" [disabled]="busy()" (click)="saveImage()">{{ busy() ? 'بجهّز الصورة…' : 'احفظ صورة رمضانك' }}</button>
    <p class="note">صورة تتحفظ على جهازك أو تبعتها لأهلك وصحابك.</p>
  `,
})
export class RamadanSummaryCardComponent {
  private readonly store = inject(RamadanStore);
  private readonly toast = inject(ToastService);

  protected readonly stats = computed(() => this.store.stats()!);
  protected readonly done = computed(() => this.store.info()?.phase === 'post');
  protected readonly khatmas = computed(() => {
    const kh = this.stats().kh;
    return kh ? ' · ' + (kh === 1 ? 'ختمة' : arNum(kh) + ' ختمات') : '';
  });
  protected readonly busy = signal(false);

  protected async saveImage(): Promise<void> {
    const R = this.store.info()!;
    this.busy.set(true);
    try {
      const canvas = await drawRamadanImage(R.y, this.stats());
      await shareOrDownload(canvas, 'ramadan-' + (R.test ? 'test' : R.y) + '.png');
      this.toast.show('الصورة جاهزة');
    } catch {
      /* share cancelled */
    }
    this.busy.set(false);
  }
}
