import { Component, computed, inject } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { arNum } from '../../../core/utils/number.utils';
import { BackupService } from '../data/backup.service';
import { StatsViewState } from '../data/stats-view.state';
import { shortDate } from '../domain/periods';

/** "نسخة احتياطية": download, copy, restore from a file or pasted text (old stBackupCard0 without the sync card). */
@Component({
  selector: 'section[appStatsBackupCard]',
  host: { class: 'card' },
  template: `
    <h2>نسخة احتياطية <small>{{ ar(count()) }} عنصر</small></h2><p class="note" style="margin-top:0">نزّل نسخة كل فترة، عشان لو غيّرت الجهاز أو المتصفح ترجّع كل حاجة.</p>
    <div class="chips"><button class="btn" (click)="backup.download()">نزّل نسخة</button><button class="btn ghost" (click)="backup.copy()">انسخ النسخة</button><label class="btn ghost" style="display:inline-flex;align-items:center;cursor:pointer">رجّع من ملف<input type="file" accept=".json,application/json" hidden (change)="fromFile($event)"></label></div>
    @if (state.showBackupText()) {<textarea class="sttx" readonly [value]="text()"></textarea><p class="note">النسخ التلقائي مش متاح هنا: علّم على النص كله وانسخه، واحفظه في ملف.</p>}
    <details style="margin-top:10px"><summary class="note" style="cursor:pointer">أو الصق نسخة متنسخة</summary><textarea class="sttx" id="stpb" placeholder="الصق النسخة هنا" #pasted></textarea><button class="btn ghost" style="margin-top:8px" (click)="paste(pasted.value)">رجّعها</button></details>
    @if (state.pendingImport(); as imp) {
      <div class="reset card" role="alertdialog" aria-labelledby="stq" style="margin-top:14px"><h2 id="stq">ترجّع النسخة دي؟</h2><p>فيها {{ ar(imp.ks.length) }} عنصر{{ takenOn() }}. العناصر اللي ليها نفس الاسم هتتبدل باللي في النسخة، والباقي هيفضل زي ما هو. هتقدر تتراجع خلال ٥ ثواني.</p><div class="chips"><button class="btn" (click)="backup.confirmImport()">أيوه رجّعها</button><button class="btn ghost" (click)="state.pendingImport.set(null)">لأ</button></div></div>
    }
  `,
})
export class StatsBackupCardComponent {
  protected readonly backup = inject(BackupService);
  protected readonly state = inject(StatsViewState);
  private readonly storage = inject(StorageService);
  protected readonly ar = arNum;
  /** The backup as text, made again only when data changes. */
  protected readonly text = computed(() => this.backup.backupText());
  /** Old: M.size */
  protected readonly count = computed(() => this.storage.all().size);

  /** " متاخدة يوم ..." when the backup has a valid date. */
  protected readonly takenOn = computed(() => {
    const at = this.state.pendingImport()?.at;
    return at && !isNaN(new Date(at).getTime()) ? ` متاخدة يوم ${shortDate(new Date(at))}` : '';
  });

  /** Old: stimp */
  protected fromFile(e: Event): void {
    const input = e.target as HTMLInputElement, f = input.files && input.files[0];
    if (!f) return;
    this.backup.readFile(f);
    input.value = '';
  }

  /** Old: stpaste */
  protected paste(text: string): void {
    if (text.trim()) this.backup.parse(text.trim());
  }
}
