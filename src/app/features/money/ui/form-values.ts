import { FormValues } from '../data/money.repository';

/** Reads a submitted form like the old app's submit handler: preventDefault + FormData. */
export function readForm(e: Event): { form: HTMLFormElement; v: FormValues } {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  return { form, v: Object.fromEntries(new FormData(form)) as FormValues };
}
