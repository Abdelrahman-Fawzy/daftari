import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SECTIONS, SectionId, SettingsService } from '../../../core/settings/settings.service';
import { ToastService } from '../../../core/ui/toast.service';
import { arNum } from '../../../core/utils/number.utils';
import { SectionCheckboxesComponent } from '../../onboarding/ui/section-checkboxes.component';
import { SexRadiosComponent } from '../../onboarding/ui/sex-radios.component';
import { RamadanStore } from '../../ramadan/ramadan.api';
import { DayScoreService } from '../data/day-score.service';
import { ScoreBreakdownComponent } from './score-breakdown.component';

/** "إعدادات النسبة": how important each section is, and the score that makes a good day. */
@Component({
  selector: 'section[appStatsSettingsCard]',
  imports: [ScoreBreakdownComponent],
  host: { class: 'card' },
  template: `
    <h2>إعدادات النسبة <small>إيه المهم عندك؟</small></h2>
    <p class="note" style="margin-top:0">يومك من ١٠٠، والتطبيق بيقسمهم على أقسامك. اختار كل قسم مهم قد إيه، والأهم بياخد نصيب أكبر.</p>
    <div appScoreBreakdown></div>
    <div class="qmr lvgoal"><p class="qtx"><b>اليوم يبقى ناجح من</b></p>
      <select class="lvsel" aria-label="اليوم يبقى ناجح من" (change)="setGoal($event)">@for (g of goals(); track g) {<option [value]="g" [selected]="g === scores.config().goal">{{ ar(g) }}٪</option>}</select></div>
  `,
})
export class StatsSettingsCardComponent {
  protected readonly scores = inject(DayScoreService);
  protected readonly ar = arNum;

  /** The usual goals, plus the saved one if it was typed in an older version. */
  protected readonly goals = computed(() =>
    [...new Set([50, 60, 70, 80, 90, 100, this.scores.config().goal])].sort((a, b) => a - b));

  protected setGoal(e: Event): void {
    this.scores.setGoal(Number((e.target as HTMLSelectElement).value));
  }
}

/** "الأقسام اللي بتتابعه": sections on/off and male/female (old secCard + obSubmit 'secs' + rmtest). */
@Component({
  selector: 'section[appStatsSectionsCard]',
  imports: [SectionCheckboxesComponent, SexRadiosComponent],
  host: { class: 'card' },
  template: `
    <h2>الأقسام <small>اللي بتتابعه</small></h2><form (submit)="save($event)"><app-section-checkboxes [isChecked]="isOn" /><h3 class="sh3" style="margin-top:14px">النوع</h3><app-sex-radios /><button class="btn ghost" style="margin-top:12px">احفظ</button></form><p class="note">القسم اللي بتشيله بيختفي من القوايم ومن نسبة اليوم، وبياناته بتفضل محفوظة لو رجّعته.</p>@if (settings.isSectionOn('ramadan')) {<button class="btn ghost" style="margin-top:6px" (click)="tryRamadan()">جرّب وضع رمضان</button>}
  `,
})
export class StatsSectionsCardComponent {
  protected readonly settings = inject(SettingsService);
  private readonly toast = inject(ToastService);
  private readonly ramadan = inject(RamadanStore);
  private readonly router = inject(Router);
  protected readonly isOn = (id: SectionId) => this.settings.isSectionOn(id);

  /** Old: obSubmit 'secs' */
  protected save(e: Event): void {
    e.preventDefault();
    const data = new FormData(e.target as HTMLFormElement), v = data.get('sex');
    const sx = v === 'f' || v === 'm' ? v : this.settings.settings().sex;
    this.settings.update({ sec: data.getAll('sec') as SectionId[], secSeen: SECTIONS.map(([i]) => i), ...(sx ? { sex: sx } : {}) });
    this.toast.show('اتحفظت الأقسام');
  }

  /** Old: rmtest with data-v = the saved test day or 15. */
  protected tryRamadan(): void {
    this.ramadan.setTest(String(this.ramadan.config().test || '15'));
    this.router.navigateByUrl('/ramadan');
  }
}
