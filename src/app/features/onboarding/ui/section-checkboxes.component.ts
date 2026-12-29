import { Component, input } from '@angular/core';
import { SECTIONS, SectionId } from '../../../core/settings/settings.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

/**
 * The section tick boxes (old secChips). Put it inside a <form>; the parent reads
 * the ticked ones with `new FormData(form).getAll('sec')`.
 * Used on the welcome screen and in the stats settings ("الأقسام").
 */
@Component({
  selector: 'app-section-checkboxes',
  imports: [IconComponent],
  host: { style: 'display:contents' },
  template: `
    <div class="onbs">
      @for (s of sections; track s[0]) {
        <label>
          <input type="checkbox" name="sec" [value]="s[0]" [checked]="isChecked()(s[0])">
          <span><svg [appIcon]="s[0]"></svg><b>{{ s[1] }}</b><small>{{ s[2] }}</small></span>
        </label>
      }
    </div>
  `,
})
export class SectionCheckboxesComponent {
  /** Which boxes start ticked. */
  readonly isChecked = input.required<(id: SectionId) => boolean>();
  protected readonly sections = SECTIONS;
}
