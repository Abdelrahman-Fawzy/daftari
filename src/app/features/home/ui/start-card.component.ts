import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { HomeSummaryService } from '../data/home-summary.service';
import { stepsLabel } from '../domain/home.rules';

/** "ابدأ من هنا": sections still to set up (old startCard). Show it only when there are steps. */
@Component({
  selector: 'section[appStartCard]',
  host: { class: 'card stc', style: 'grid-column:1/-1' },
  imports: [RouterLink, IconComponent],
  template: `<h2>ابدأ من هنا <small>{{ label() }} وتبقى جاهز</small></h2>
   <div class="stl">@for (s of summary.startSteps(); track s[0]) {<a class="sti" [routerLink]="'/' + s[0]"><svg [appIcon]="s[0]"></svg><span><b>{{ s[1] }}</b><small>{{ s[2] }}</small></span><i aria-hidden="true">‹</i></a>}</div>`,
})
export class StartCardComponent {
  protected readonly summary = inject(HomeSummaryService);
  protected readonly label = computed(() => stepsLabel(this.summary.startSteps().length));
}
