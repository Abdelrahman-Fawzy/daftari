import { Component, inject } from '@angular/core';
import { DEFAULT_SECTIONS, SECTIONS, SectionId, SettingsService } from '../../core/settings/settings.service';
import { ToastService } from '../../core/ui/toast.service';
import { PrayerLocationService } from '../prayer/data/prayer-location.service';
import { CITIES } from '../prayer/domain/prayer-times';
import { SectionCheckboxesComponent } from './ui/section-checkboxes.component';
import { SexRadiosComponent } from './ui/sex-radios.component';

/** Welcome screen on the first visit (old vOnboard + the "onb" form). */
@Component({
  selector: 'app-onboarding',
  imports: [SectionCheckboxesComponent, SexRadiosComponent],
  host: { style: 'display:contents' },
  template: `
    <div class="grid">
      <section class="card onb" style="grid-column:1/-1">
        <h2>أهلًا بيك في دفتري اليومي</h2>
        <p class="lead">دفتر بيساعدك تتابع صلاتك وقرآنك وعاداتك ومهامك ومصاريفك في مكان واحد. كل يوم بتعلّم اللي عملته، والدفتر يطلعلك نسبة يومك وإحصائيات أسبوعك وشهرك. مجاني ومن غير حساب، وبياناتك بتفضل على جهازك.</p>
        <form (submit)="start($event)">
          <h3 class="sh3">١. عايز تتابع إيه؟ <small>اختار اللي يهمك، وتقدر تغيّره بعدين من الإحصائيات</small></h3>
          <app-section-checkboxes [isChecked]="isDefault" />
          <h3 class="sh3">٢. إنت ولا إنتِ؟ <small>عشان نظبط أجزاء الصلاة</small></h3>
          <app-sex-radios [required]="true" />
          <h3 class="sh3">٣. مدينتك <small>عشان مواعيد الصلاة</small></h3>
          <label class="fld" style="max-width:320px"><span>المدينة</span>
            <select name="city">
              @for (c of cities; track c) {
                <option [selected]="c === location.location().city">{{ c }}</option>
              }
            </select>
          </label>
          <button class="btn" style="margin-top:18px">يلا نبدأ</button>
        </form>
      </section>
    </div>
  `,
})
export class OnboardingComponent {
  private readonly settings = inject(SettingsService);
  private readonly toast = inject(ToastService);
  protected readonly location = inject(PrayerLocationService);
  protected readonly cities = CITIES.map(([n]) => n);
  protected readonly isDefault = (id: SectionId) => DEFAULT_SECTIONS.includes(id);

  protected start(e: Event): void {
    e.preventDefault();
    const data = new FormData(e.target as HTMLFormElement);
    this.location.setCity(String(data.get('city')));
    const sex = data.get('sex');
    this.settings.update({
      sec: data.getAll('sec') as SectionId[],
      secSeen: SECTIONS.map(([id]) => id),
      ...(sex === 'm' || sex === 'f' ? { sex } : {}),
    });
    this.toast.show('بسم الله، يلا نبدأ');
  }
}
