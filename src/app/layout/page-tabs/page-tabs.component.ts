import { Component, inject } from '@angular/core';
import { PageTabsService } from './page-tabs.service';

/** The dividers under a page's title. Which ones: PAGE_TABS in page-tabs.service.ts. */
@Component({
  selector: 'app-page-tabs',
  host: { style: 'display:contents' },
  template: `
    @if (tabs.tabs().length) {
      <div class="ptabs" role="tablist" aria-label="أجزاء الصفحة">
        @for (t of tabs.tabs(); track t.id) {
          <button type="button" role="tab" [class.on]="tabs.is(t.id)" [attr.aria-selected]="tabs.is(t.id)" (click)="tabs.select(t.id)">{{ t.name }}</button>
        }
      </div>
    }
  `,
})
export class PageTabsComponent {
  protected readonly tabs = inject(PageTabsService);
}
