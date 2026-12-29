import { Component, computed, inject } from '@angular/core';
import { PrayerLocationService } from '../data/prayer-location.service';
import { CITIES } from '../domain/prayer-times';

/**
 * The city options of the old pTimesBar / vPrayerExtra selects (data-a="pcity").
 * Put it on the <select> itself so the markup stays the same:
 *   <select class="pcsel" appCitySelect aria-label="..."></select>
 */
@Component({
  selector: 'select[appCitySelect]',
  host: { '(change)': 'pick($event)' },
  template: `
    @for (c of cities; track c[0]) {
      <option [selected]="city() === c[0]">{{ c[0] }}</option>
    }
    @if (!known()) {
      <option selected>{{ city() }}</option>
    }
  `,
})
export class CitySelectComponent {
  private readonly loc = inject(PrayerLocationService);
  protected readonly cities = CITIES;
  protected readonly city = computed(() => this.loc.location().city);
  /** A position from "استخدم موقعي" is not in the list: it gets its own option. */
  protected readonly known = computed(() => CITIES.some(([n]) => n === this.city()));

  protected pick(e: Event): void {
    this.loc.setCity((e.target as HTMLSelectElement).value);
  }
}
