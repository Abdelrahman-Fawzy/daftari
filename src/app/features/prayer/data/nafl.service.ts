import { Injectable, computed, inject } from '@angular/core';
import { SettingsService } from '../../../core/settings/settings.service';
import { ToastService } from '../../../core/ui/toast.service';
import { DEFAULT_NAFL, NaflDef, naflId } from '../domain/prayer.rules';

/** The user's list of nafl prayers, saved in settings as `nafl` (old NT / addNafl / ndel). */
@Injectable({ providedIn: 'root' })
export class NaflService {
  private readonly settings = inject(SettingsService);
  private readonly toast = inject(ToastService);

  /** Old: cfg().nafl || NDEF */
  readonly list = computed<NaflDef[]>(() => (this.settings.settings()['nafl'] as NaflDef[] | undefined) ?? DEFAULT_NAFL);

  /** Old: addNafl */
  add(name: string): void {
    if (!name) return;
    const nl = this.list();
    if (nl.some((x) => x.name === name)) { this.toast.show('موجودة بالفعل'); return; }
    this.settings.update({ nafl: [...nl, { id: naflId(name), name }] });
    this.toast.show('اتضافت: ' + name);
  }

  /** Same id, so what was marked before stays with the new name. */
  rename(id: string, name: string): void {
    const nl = this.list();
    if (!name) return;
    if (nl.some((x) => x.name === name && x.id !== id)) { this.toast.show('موجودة بالفعل'); return; }
    this.settings.update({ nafl: nl.map((x) => (x.id === id ? { ...x, name } : x)) });
    this.toast.show('اتحفظ');
  }

  /** Old: data-a="ndel". Marks on past days stay saved under the nafl's id. */
  remove(index: number): void {
    const old = this.settings.settings()['nafl'] as NaflDef[] | undefined;
    const nl = [...this.list()];
    const [x] = nl.splice(index, 1);
    this.settings.update({ nafl: nl });
    this.toast.show('اتمسحت: ' + x.name, () => this.settings.update({ nafl: old ?? DEFAULT_NAFL }));
  }
}
