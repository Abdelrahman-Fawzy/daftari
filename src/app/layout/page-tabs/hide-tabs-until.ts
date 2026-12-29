import { DestroyRef, effect, inject } from '@angular/core';
import { PageTabsService } from './page-tabs.service';

/** For pages with a first setup screen. In the page's constructor: hideTabsUntil(() => this.repo.isSet()); */
export function hideTabsUntil(ready: () => boolean): void {
  const tabs = inject(PageTabsService);
  effect(() => tabs.hidden.set(!ready()));
  inject(DestroyRef).onDestroy(() => tabs.hidden.set(false));
}
