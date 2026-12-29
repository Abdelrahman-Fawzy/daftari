import { Injectable, inject } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { ToastService } from '../../../core/ui/toast.service';
import { todayKey } from '../../../core/utils/date.utils';
import { arNum } from '../../../core/utils/number.utils';
import { StatsViewState } from './stats-view.state';

/** Download, copy and restore a backup of all the data (old stBackup / stParse / stexp / stimpY). */
@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);
  private readonly state = inject(StatsViewState);

  /** Old: stBackup(). Same file format as the old app. */
  backupText(): string {
    return JSON.stringify({ app: 'daftari', v: 1, at: new Date().toISOString(), data: Object.fromEntries(this.storage.all()) });
  }

  /** Old: stParse(txt). Reads a backup and asks before restoring it. */
  parse(txt: string): void {
    try {
      const o = JSON.parse(txt), d = o && o.data;
      if (!d || typeof d !== 'object') throw 0;
      const ks = Object.keys(d).filter((k) => d[k] && typeof d[k] === 'object');
      if (!ks.length) throw 0;
      this.state.pendingImport.set({ d, ks, at: o.at });
    } catch {
      this.toast.show('ده مش نسخة احتياطية من الدفتر');
    }
  }

  /** Old: stimp (file input change). */
  readFile(file: File): void {
    const rd = new FileReader();
    rd.onload = () => this.parse(String(rd.result || ''));
    rd.onerror = () => this.toast.show('ما قدرتش أقرا الملف');
    rd.readAsText(file);
  }

  /** Old: stimpY. Records with the same key are replaced, the rest stay; undo for 5 seconds. */
  confirmImport(): void {
    const imp = this.state.pendingImport();
    if (!imp) return;
    const old = new Map(this.storage.all()), ks = imp.ks;
    this.state.pendingImport.set(null);
    this.storage.putMany(ks.map((k) => [k, imp.d[k]]));
    this.toast.show(`اترجّع ${arNum(ks.length)} عنصر`, () => this.storage.replaceAll(old, ks));
  }

  /** Old: stexp. Downloads the backup as a file. */
  download(): void {
    const fn = `daftari-${todayKey()}.json`, txt = this.backupText();
    try {
      const u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })), l = document.createElement('a');
      l.href = u;
      l.download = fn;
      document.body.appendChild(l);
      l.click();
      l.remove();
      setTimeout(() => URL.revokeObjectURL(u), 3000);
      this.toast.show('لو الملف ما نزلش، استخدم «انسخ النسخة»');
    } catch {
      this.state.showBackupText.set(true);
    }
  }

  /** Old: stcpyb. Copies the backup, or shows it as text when copying isn't allowed. */
  copy(): void {
    try {
      navigator.clipboard.writeText(this.backupText()).then(
        () => this.toast.show('اتنسخت النسخة، احفظها في مكان أمين'),
        () => this.state.showBackupText.set(true),
      );
    } catch {
      this.state.showBackupText.set(true);
    }
  }
}
