import { Injectable, computed, inject } from '@angular/core';
import { StorageService } from '../../../core/storage/storage.service';
import { CITIES, CalcMethodId, DEFAULT_LOCATION, PrayerLocation } from '../domain/prayer-times';

/** The saved city for prayer times (record "ptc"), old PTC(). */
@Injectable({ providedIn: 'root' })
export class PrayerLocationService {
  private readonly storage = inject(StorageService);

  readonly location = computed<PrayerLocation>(() => ({
    ...DEFAULT_LOCATION,
    ...(this.storage.get<Partial<PrayerLocation>>('ptc') ?? {}),
  }));

  setCity(name: string): void {
    const c = CITIES.find(([n]) => n === name);
    if (!c) return;
    this.storage.put('ptc', { ...this.location(), city: c[0], lat: c[1], lng: c[2], meth: c[3] });
  }

  /** Old: data-a="pmeth" */
  setMethod(meth: CalcMethodId): void {
    this.storage.put('ptc', { ...this.location(), meth });
  }

  /** Old: data-a="pgeo". Returns the message to show. */
  useMyPosition(): Promise<string> {
    if (!navigator.geolocation) return Promise.resolve('المتصفح مش بيدعم تحديد الموقع');
    return new Promise((done) =>
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.storage.put('ptc', {
            ...this.location(), city: 'موقعي',
            lat: +pos.coords.latitude.toFixed(4), lng: +pos.coords.longitude.toFixed(4),
          });
          done('اتحدّد موقعك');
        },
        () => done('ماقدرتش أوصل لموقعك. اختار المدينة من القايمة.'),
        { timeout: 10000 },
      ),
    );
  }
}
