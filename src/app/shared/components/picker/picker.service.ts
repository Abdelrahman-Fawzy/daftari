import { Injectable, signal } from '@angular/core';

export type PickerType = 'date' | 'month' | 'time' | 'duration';

export interface PickerRequest {
  type: PickerType;
  title: string;
  /** Same formats as the browser's inputs: "2026-12-17", "2026-12", "14:30", or ''. A duration is minutes: "90". */
  value: string;
  min: string;
  max: string;
  /** The field may be emptied. */
  clearable: boolean;
  pick: (value: string) => void;
}

/** Opens the app's date / month / time / duration picker (<app-picker>, once in the app frame). */
@Injectable({ providedIn: 'root' })
export class PickerService {
  readonly request = signal<PickerRequest | null>(null);
}
