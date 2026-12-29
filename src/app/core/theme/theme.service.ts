import { Injectable, effect, inject, signal } from '@angular/core';
import { StorageService } from '../storage/storage.service';

export type ThemeMode = 'auto' | 'light' | 'dark';

const THEME_KEY = 'daftari-theme';
const ORDER: ThemeMode[] = ['auto', 'dark', 'light'];
export const THEME_ICON: Record<ThemeMode, string> = { auto: '◐', light: '☀', dark: '☾' };
export const THEME_NAME: Record<ThemeMode, string> = { auto: 'تلقائي', light: 'فاتح', dark: 'داكن' };

/**
 * Light / dark / follow-the-device, like the old app:
 * kept in localStorage for this device and in the "ui" record so it syncs.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storage = inject(StorageService);
  readonly mode = signal<ThemeMode>(this.readLocal());

  constructor() {
    this.apply(this.mode());
    // A theme chosen on another device arrives in the "ui" record.
    effect(() => {
      const synced = this.storage.get<{ theme?: ThemeMode }>('ui')?.theme;
      if (synced && ORDER.includes(synced) && synced !== this.mode()) {
        this.mode.set(synced);
        this.apply(synced);
      }
    });
  }

  next(): void {
    const mode = ORDER[(ORDER.indexOf(this.mode()) + 1) % ORDER.length];
    this.mode.set(mode);
    this.apply(mode);
    try { localStorage.setItem(THEME_KEY, mode); } catch { /* ignore */ }
    this.storage.put('ui', { ...(this.storage.get('ui') ?? {}), theme: mode });
  }

  private apply(mode: ThemeMode): void {
    const root = document.documentElement;
    if (mode === 'auto') delete root.dataset['theme'];
    else root.dataset['theme'] = mode;
  }

  private readLocal(): ThemeMode {
    try {
      const saved = localStorage.getItem(THEME_KEY) as ThemeMode | null;
      return saved && ORDER.includes(saved) ? saved : 'auto';
    } catch {
      return 'auto';
    }
  }
}
