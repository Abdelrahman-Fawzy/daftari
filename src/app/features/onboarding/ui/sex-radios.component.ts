import { Component, inject, input } from '@angular/core';
import { SettingsService } from '../../../core/settings/settings.service';

/** "ذكر / أنثى" choice (old sexChips). Put it inside a <form>; read FormData 'sex'. */
@Component({
  selector: 'app-sex-radios',
  host: { style: 'display:contents' },
  template: `
    <div class="onbs onbx" role="radiogroup" aria-label="النوع">
      @for (o of options; track o[0]) {
        <label>
          <input type="radio" name="sex" [value]="o[0]" [checked]="settings.settings().sex === o[0]" [required]="required()">
          <span><b>{{ o[1] }}</b><small>{{ o[2] }}</small></span>
        </label>
      }
    </div>
  `,
})
export class SexRadiosComponent {
  readonly required = input(false);
  protected readonly settings = inject(SettingsService);
  protected readonly options: Array<[string, string, string]> = [
    ['m', 'ذكر', 'المسجد وتكبيرة الإحرام وسنن الجمعة'],
    ['f', 'أنثى', 'الصلاة في البيت، وأيام العذر ما بتنزّلش نسبة يومك'],
  ];
}
