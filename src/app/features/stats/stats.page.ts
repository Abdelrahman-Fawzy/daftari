import { Component, inject } from '@angular/core';
import { PageTabsService } from '../../layout/page-tabs/page-tabs.service';
import { QuranApi, QuranStatsCardComponent } from '../quran/quran.api';
import { SyncCardComponent, SyncService } from '../sync/sync.api';
import { PeriodStatsService } from './data/period-stats.service';
import { StatsHistoryService } from './data/stats-history.service';
import { StatsBackupCardComponent } from './ui/backup-card.component';
import { StatsHabitsCardComponent } from './ui/habits-card.component';
import { StatsRecordsCardComponent, StatsYearCardComponent } from './ui/history-cards.components';
import { StatsNotesCardComponent } from './ui/notes-card.component';
import { StatsMinisCardComponent, StatsMoneyStudyCardComponent, StatsNumbersCardComponent } from './ui/period-cards.components';
import { StatsPrayerCardComponent } from './ui/prayer-card.component';
import { StatsReportCardComponent } from './ui/report-card.component';
import { StatsScoreCardComponent } from './ui/score-card.component';
import { StatsSectionsCardComponent, StatsSettingsCardComponent } from './ui/settings-cards.components';
import { StatsHeadComponent } from './ui/stats-head.component';
import { StatsWheelCardComponent } from './ui/wheel-card.component';

/** The stats page (old vStats). The cards come in the same order as the old page. */
@Component({
  selector: 'app-stats-page',
  imports: [
    StatsHeadComponent, StatsScoreCardComponent, StatsWheelCardComponent, StatsReportCardComponent, StatsNotesCardComponent,
    StatsPrayerCardComponent, QuranStatsCardComponent, StatsHabitsCardComponent, StatsMinisCardComponent, StatsMoneyStudyCardComponent,
    StatsNumbersCardComponent, StatsYearCardComponent, StatsRecordsCardComponent, StatsSettingsCardComponent,
    StatsSectionsCardComponent, SyncCardComponent, StatsBackupCardComponent,
  ],
  host: { style: 'display:contents' },
  template: `
    @let m = stats.model();
    @if (tabs.is('settings')) {
      <div class="grid">
        <section appStatsSectionsCard></section>
        <section appStatsSettingsCard></section>
        @if (sync.available) {<section appSyncCard></section>}
        <section appStatsBackupCard></section>
      </div>
    } @else {
      <app-stats-head [head]="m.head" />
      @if (m.empty) {
        <div class="card empty">{{ m.empty }}</div>
      } @else {
        @switch (tabs.current()) {
          @case ('details') {
            <div class="grid">
              <section appStatsPrayerCard [prayer]="m.prayer"></section>
              @if (quran.isSetUp()) {<section appQuranStatsCard [from]="m.from" [to]="m.to"></section>}
              <section appStatsHabitsCard [habits]="m.habits" [isDay]="m.isDay"></section>
              @if (m.minis) {<section appStatsMinisCard [minis]="m.minis"></section>}
              @if (m.moneyStudy) {<section appStatsMoneyStudyCard [donuts]="m.moneyStudy"></section>}
              <section appStatsNumbersCard [kpis]="m.numbers"></section>
            </div>
          }
          @case ('year') {
            <div class="grid">
              <section appStatsYearCard [year]="m.year" [goal]="m.goal"></section>
              @if (history.records().length) {<section appStatsRecordsCard></section>}
            </div>
          }
          @default {
            <section appStatsScoreCard [model]="m"></section>
            <div class="grid" style="margin-top:14px">
              @if (m.wheel) {<section appStatsWheelCard [wheel]="m.wheel"></section>}
              @if (m.report; as r) {<section appStatsReportCard [report]="r"></section>}
              @if (m.notes.ins.length || m.notes.cor.length) {<section appStatsNotesCard [notes]="m.notes"></section>}
            </div>
          }
        }
      }
    }
  `,
})
export class StatsPage {
  protected readonly tabs = inject(PageTabsService);
  protected readonly stats = inject(PeriodStatsService);
  protected readonly history = inject(StatsHistoryService);
  protected readonly quran = inject(QuranApi);
  protected readonly sync = inject(SyncService);
}
