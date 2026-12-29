import { Component, inject, signal } from '@angular/core';
import { SyncService } from '../../../core/sync/sync.service';
import { ToastService } from '../../../core/ui/toast.service';

/**
 * The sync card shown in the stats page (old ySyncCard + yEvent).
 * Use as <section appSyncCard></section>. Shows nothing when sync isn't available
 * (app opened from a file).
 */
@Component({
  selector: 'section[appSyncCard]',
  host: { class: 'card ysc', '[hidden]': '!sync.available' },
  template: `
    @if (!sync.code()) {
      <h2>المزامنة <small>نفس بياناتك على كل أجهزتك</small></h2>
      <p class="note" style="margin-top:0">بياناتك بتتشفّر على جهازك قبل ما تتبعت، ومحدش يقدر يقراها من غير الكود بتاعك، ولا حتى صاحب الموقع.</p>
      <h3 class="sh3">أول مرة؟</h3><div class="chips"><button class="btn" (click)="generate()">اعمل كود مزامنة جديد</button></div>
      <h3 class="sh3">عندك كود من جهاز تاني؟</h3><div class="yrow"><input #code type="text" id="ycode" placeholder="xxxx-xxxx-xxxx-xxxx-xxxx" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr" aria-label="كود المزامنة"><button class="btn ghost" (click)="link(code.value)">وصّل</button></div>
      @if (sync.error()) {
        <p class="note yerr">{{ sync.errorText() }}</p>
      }
    } @else {
      <h2>المزامنة <small>{{ sync.busy() ? 'بيزامن…' : hasProblem() ? 'فيه مشكلة' : 'شغّالة' }}</small></h2>
      <p class="ystat" [class.bad]="hasProblem()">{{ sync.status() }}</p>
      <div class="ycode"><span>الكود بتاعك</span><code dir="ltr" data-u>{{ showCode() ? sync.code() : '••••-••••-••••' }}</code><button class="btn ghost" (click)="showCode.set(!showCode())">{{ showCode() ? 'اخفيه' : 'اعرضه' }}</button>@if (showCode()) {<button class="btn ghost" (click)="copy()">انسخه</button>}</div>
      <p class="note">اكتب نفس الكود على أي جهاز تاني بتاعك. احتفظ بيه في مكان آمن، لأنه لو ضاع محدش يقدر يرجّعه. وما تديهوش لحد: اللي معاه الكود يشوف بياناتك.</p>
      <div class="chips"><button class="btn" (click)="sync.sync()">زامن دلوقتي</button><button class="btn ghost" (click)="askOff.set(true)">وقّف المزامنة على الجهاز ده</button></div>
      @if (askOff()) {
        <div class="reset card" role="alertdialog" style="margin-top:14px"><h2>توقف المزامنة هنا؟</h2><p>بياناتك هتفضل على الجهاز ده وعلى السيرفر، بس الجهاز ده مش هيبعت ولا يستلم تاني لحد ما تكتب الكود من جديد. اتأكد إن الكود معاك الأول.</p><div class="chips"><button class="btn" (click)="stop()">أيوه وقّفها</button><button class="btn ghost" (click)="askOff.set(false)">لأ</button></div></div>
      }
    }
  `,
})
export class SyncCardComponent {
  protected readonly sync = inject(SyncService);
  private readonly toast = inject(ToastService);

  /** Old yShow / yOffAsk */
  protected readonly showCode = signal(false);
  protected readonly askOff = signal(false);

  protected hasProblem(): boolean {
    return !!this.sync.error() && this.sync.error() !== 'net';
  }

  /** Old: ygen */
  protected generate(): void {
    this.sync.generate();
    this.showCode.set(true);
    this.toast.show('اتعمل كود جديد. اكتبه على أجهزتك التانية');
  }

  /** Old: ylink */
  protected link(typed: string): void {
    if (this.sync.link(typed)) this.toast.show('المزامنة اشتغلت');
  }

  /** Old: ycopy */
  protected copy(): void {
    (navigator.clipboard ? navigator.clipboard.writeText(this.sync.code()) : Promise.reject()).then(
      () => this.toast.show('اتنسخ الكود'),
      () => this.toast.show('ما عرفتش أنسخه، اكتبه بإيدك'),
    );
  }

  /** Old: yoffY */
  protected stop(): void {
    this.askOff.set(false);
    this.showCode.set(false);
    this.sync.stop();
    this.toast.show('المزامنة وقفت على الجهاز ده');
  }
}
