import { RamadanStore } from '../data/ramadan.store';

/** Saves a number typed in a field (old [data-rmi] change handler) and shows the cleaned value. */
export function saveNumberField(store: RamadanStore, k: string, field: 'pg' | 'sd', e: Event): void {
  const el = e.target as HTMLInputElement;
  const v = store.setNumber(k, field, el.value);
  el.value = v ? String(v) : '';
}

/** Enter in those fields only commits the value (old keydown handler). */
export function blurOnEnter(e: Event): void {
  e.preventDefault();
  (e.target as HTMLElement).blur();
}
