import { Injectable, computed, inject } from '@angular/core';
import { SettingsService } from '../../../core/settings/settings.service';
import { toDayKey } from '../../../core/utils/date.utils';
import { arNum, formatDuration, percent } from '../../../core/utils/number.utils';
import { GoalsRepository } from '../../goals/goals.api';
import { HabitsService } from '../../habits/habits.api';
import { PRAYERS, PrayerDayService, QadaService } from '../../prayer/prayer.api';
import { QuranApi } from '../../quran/quran.api';
import { RamadanStatusService } from '../../ramadan/ramadan.api';
import { ReadingRepository } from '../../reading/reading.api';
import { AREAS, AREA_SECTION, DayScoreService } from '../../stats/data/day-score.service';
import { StudyRepository } from '../../study/study.api';
import { TasksRepository } from '../../tasks/tasks.api';
import { WeightRepository } from '../../weight/weight.api';
import { AREA_TILE_NAMES, HomeTile, StartStep } from '../domain/home.rules';
import { HomeClock } from './home-clock';

/** Everything the home page shows about today (old vHome + startCard). */
@Injectable()
export class HomeSummaryService {
  private readonly clock = inject(HomeClock);
  private readonly settings = inject(SettingsService);
  private readonly scores = inject(DayScoreService);
  private readonly prayer = inject(PrayerDayService);
  private readonly qada = inject(QadaService);
  private readonly habits = inject(HabitsService);
  private readonly tasks = inject(TasksRepository);
  private readonly reading = inject(ReadingRepository);
  private readonly study = inject(StudyRepository);
  private readonly quran = inject(QuranApi);
  private readonly goals = inject(GoalsRepository);
  private readonly weight = inject(WeightRepository);
  private readonly ramadan = inject(RamadanStatusService);

  /** Old: A = stAreas(k) for today. */
  readonly areas = computed(() => this.scores.areas(this.clock.todayKey()));
  readonly score = computed(() => this.areas().score);

  /** The small line under each area tile (old `sub` in vHome). */
  private readonly areaSubs = computed<Record<keyof typeof AREA_TILE_NAMES, string>>(() => {
    const k = this.clock.todayKey(), A = this.areas();
    const d = this.prayer.get(k);
    const prayed = PRAYERS.filter(([p]) => d.p?.[p]).length;
    const h = this.habits.dayCounts(k);
    // Same filter as the day score: a task moved to a later day doesn't count today.
    const ts = (this.tasks.tasksByDay()[k] ?? []).filter((t) => t.done || !(t.t && toDayKey(new Date(t.t)) >= k));
    const td = ts.filter((t) => t.done).length, studied = this.study.minutesByDay()[k] || 0;
    return {
      p: arNum(prayed) + ' من ٥ صلوات',
      q: A.q != null && A.q >= 100 ? 'خلصت ورد النهارده' : 'ورد النهارده',
      h: h.total ? arNum(h.done) + ' من ' + arNum(h.total) + ' عادات' : 'مفيش عادات النهارده',
      t: ts.length ? arNum(td) + ' من ' + arNum(ts.length) + ' مهام' : 'مفيش مهام النهارده',
      r: arNum(this.reading.pagesOn(k)) + ' من ' + arNum(this.reading.config().daily) + ' صفحة',
      s: (studied ? formatDuration(studied) : arNum(0)) + ' من ' + formatDuration(this.study.config().daily),
      w: 'المية والمشي والأكل',
    };
  });

  /** The section tiles, in the old order. */
  readonly tiles = computed<HomeTile[]>(() => {
    const on = (id: Parameters<SettingsService['isSectionOn']>[0]) => this.settings.isSectionOn(id);
    const A = this.areas(), sub = this.areaSubs();
    const tiles: HomeTile[] = [];
    if (on('ramadan') && this.ramadan.active())
      tiles.push({ id: 'ramadan', view: 'ramadan', name: 'رمضان', sub: 'يومك في رمضان', value: null });
    for (const [id] of AREAS) {
      if (on(AREA_SECTION[id])) tiles.push({ id, view: AREA_SECTION[id], name: AREA_TILE_NAMES[id], sub: sub[id], value: A[id] });
    }
    if (on('qiyam')) tiles.push({ id: 'qiyam', view: 'qiyam', name: 'قيام الليل', sub: 'سجّل قيامك', value: null });
    if (on('qada')) {
      const q = this.qada.info();
      tiles.push({
        id: 'qada', view: 'qada', name: 'الصلوات الفائتة',
        sub: !q.tot ? (this.qada.lastFinished() ? 'خلصتها، تقبّل الله' : 'احسب اللي عليك') : q.left ? 'فاضل ' + arNum(q.left) : 'خلصتها، تقبّل الله',
        value: q.tot ? percent(q.tot - q.left, q.tot) : null,
      });
    }
    if (on('jannah')) tiles.push({ id: 'jannah', view: 'jannah', name: 'ابني جنتك', sub: 'أعمال النهارده', value: null });
    if (on('money')) tiles.push({ id: 'money', view: 'money', name: 'الفلوس', sub: 'سجّل مصروف النهارده', value: null });
    if (on('goals')) tiles.push({ id: 'goals', view: 'goals', name: 'الأهداف', sub: 'أهداف الأسبوع', value: null });
    return tiles;
  });

  /** Old startCard(k): sections the user turned on but hasn't set up yet. */
  readonly startSteps = computed<StartStep[]>(() => {
    const on = (id: Parameters<SettingsService['isSectionOn']>[0]) => this.settings.isSectionOn(id);
    const k = this.clock.todayKey();
    const L: StartStep[] = [];
    if (on('quran') && !this.quran.isSetUp()) L.push(['quran', 'القرآن', 'قولّنا بتحفظ ولا خاتم وعايز تراجع، ويطلعلك وردك كل يوم']);
    if (on('habits') && !this.habits.habits().length) L.push(['habits', 'العادات', 'ضيف أول عادة عايز تلتزم بيها']);
    if (on('goals') && !this.goals.weekCount()) L.push(['goals', 'الأهداف', 'حط هدف أو اتنين للأسبوع ده']);
    if (on('study') && this.study.isEmpty(k)) L.push(['study', 'المذاكرة', 'ابدأ خطة مذاكرة أو شغّل التايمر']);
    if (on('reading') && !this.reading.hasBooks()) L.push(['reading', 'القراءة', 'ضيف الكتاب اللي بتقراه']);
    if (on('weight') && !this.weight.isSet()) L.push(['weight', 'الوزن والصحة', 'اكتب وزنك دلوقتي وهدفك']);
    return L;
  });
}
