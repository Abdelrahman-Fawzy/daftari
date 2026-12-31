import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { SettingsService } from '../../../../core/settings/settings.service';
import { arNum } from '../../../../core/utils/number.utils';
import { FormValues, QuranService } from '../../data/quran.service';
import { SurahTail, daysText, surahTailText, surahTails } from '../../domain/mushaf';
import {
  DEFAULT_CONFIG, KHATMA_DAY_CHOICES, NEW_AMOUNTS, QuranConfig, REVIEW_SYSTEMS, SPLIT_NAMES,
} from '../../domain/quran.models';
import { WirdKind } from '../../domain/wird-schedule';
import { QuranRangeFieldsComponent } from './range-fields.component';

/**
 * The Quran setup / settings form (old qrForm(c, setup) + the 'qrsetup' / 'qrcfg' handlers).
 * Which fields show for which system is done by the old CSS (.qform:has(...)).
 *   <form appQuranSettingsForm [config]="c" (saved)="..."></form>
 *   <form appQuranSettingsForm [setup]="true"></form>
 */
@Component({
  selector: 'form[appQuranSettingsForm]',
  imports: [NgTemplateOutlet, QuranRangeFieldsComponent],
  host: { class: 'qform', '(submit)': 'submit($event)' },
  template: `
    @let c = cfg();
    <div class="fld"><span>{{ setup() ? 'عايز تعمل إيه؟' : 'إنت' }}</span><div class="qsys qmode" role="radiogroup"><label><input type="radio" name="mode" value="hifz" [checked]="c.mode === 'hifz'"><span><b>عايز أحفظ</b><small>حفظ جديد كل يوم، ومراجعة اللي حفظته بنظام تختاره</small></span></label><label><input type="radio" name="mode" value="khatim" [checked]="c.mode === 'khatim'"><span><b>خاتم وعايز أراجع</b><small>٥ طرق للمراجعة تختار منهم، وتثبيت الصفحات الضعيفة، من غير زحمة</small></span></label></div></div>
    @if (setup()) {
      <div class="qhifz"><div class="fld"><span>إنت حافظ قد إيه دلوقتي؟</span><div class="seg qwho" role="radiogroup"><label><input type="radio" name="who" value="new" checked><span>لسه هبدأ</span></label><label><input type="radio" name="who" value="part"><span>حافظ أجزاء</span></label></div></div>
      <details class="qdt qknown" open (change)="findTails($event)"><summary>علّم الأجزاء اللي حافظها</summary><div class="qjch">@for (j of juzNumbers; track j) {<label><input type="checkbox" name="j" [value]="j"><span>{{ ar(j) }}</span></label>}</div>
      <p class="note" style="margin:4px 0">أو حدّد بالصفحات أو بالسور (تقدر تستخدم الاتنين مع الأجزاء):</p><app-quran-range-fields />
      @if (tails().length) {
        <div class="qtails"><b>فيه سور بتبدأ في جزء وتخلص في اللي بعده</b><p class="note">أول الأجزاء اللي علّمتها فيه آخر السور دي، وأولها في جزء إنت مش معلّمه. علّم اللي حافظ آخره، واللي مش هتعلّمه مش هيدخل في مراجعتك.</p>@for (t of tails(); track t.i) {<label class="cbx"><input type="checkbox" name="tail" [value]="t.i"><span>حافظ {{ tailText(t) }}</span></label>}</div>
      }
      </details></div>
      <details class="qdt qmore"><summary>إعدادات تانية (اختياري، تقدر تغيّرها بعدين)</summary><ng-container *ngTemplateOutlet="body" /></details>
    } @else {
      <ng-container *ngTemplateOutlet="body" />
    }
    <button class="btn" style="margin-top:12px">{{ setup() ? 'ابدأ' : 'احفظ الإعدادات' }}</button>

    <ng-template #body>
      <div class="qhifz">
      <h3 class="sh3">الحفظ الجديد</h3>
      <div class="cfg"><label class="fld"><span>بتحفظ منين</span><select name="dir">@for (o of dirs; track o[0]) {<option [value]="o[0]" [selected]="c.dir === o[0]">{{ o[1] }}</option>}</select></label>
      <label class="fld"><span>وردك في اليوم</span><select name="amt">@for (o of amounts; track o[0]) {<option [value]="o[0]" [selected]="c.amt === o[0]">{{ o[1] }}</option>}</select></label></div>
      <h3 class="sh3">نظام المراجعة</h3>
      <div class="qsys qsysp">@for (s of systems; track s[0]) {<label><input type="radio" name="sys" [value]="s[0]" [checked]="c.sys === s[0]"><span><b>{{ s[1][0] }}</b><small>{{ s[1][1] }}</small></span></label>}</div>
      <p class="qwill qf s-tri">ورد النهارده هيجيبلك: <b>الجديد</b> + <b>القريب</b> (آخر صفحات حفظتها) + <b>البعيد</b> (عدد صفحات من القديم بالدور).</p><p class="qwill qf s-srs">ورد النهارده هيجيبلك: <b>الجديد</b> + <b>القريب</b> + <b>المراجعة الذكية</b> (الصفحات اللي جه ميعادها، بحد أقصى العدد اللي تحدده).</p><p class="qwill qf s-cycle">ورد النهارده هيجيبلك: <b>الجديد</b> + <b>القريب</b> + <b>دورة المراجعة</b> (محفوظك كله مقسوم على عدد الأيام اللي تختاره).</p><p class="qwill qf s-khatm">ورد النهارده هيجيبلك: <b>الجديد</b> + <b>ورد ختمة المراجعة</b> + <b>تثبيت الضعيف</b>.</p>
      <div class="cfg"><label class="fld qf s-tri s-srs s-cycle"><span>القريب: آخر كام صفحة</span><input type="number" name="near" min="0" max="40" [value]="c.near" inputmode="numeric"></label>
      <label class="fld qf s-tri"><span>البعيد: كام صفحة في اليوم</span><input type="number" name="far" min="1" max="200" [value]="c.far" inputmode="numeric"></label>
      <label class="fld qf s-srs"><span>المراجعة الذكية: أقصى عدد في اليوم</span><input type="number" name="cap" min="1" max="300" [value]="c.cap" inputmode="numeric"></label></div>
      <div class="cfg qf s-cycle"><ng-container *ngTemplateOutlet="daysSel; context: { name: 'cyc', v: c.cyc, lab: 'الدورة الثابتة: محفوظك كله يتراجع كل' }" /></div>
      </div>
      <div class="qf s-khatm"><h3 class="sh3">طريقة المراجعة</h3>
      <div class="qsys"><label><input type="radio" name="kt" value="div" [checked]="c.kt === 'div' && !smart()"><span><b>أقسم الختمة على أيام</b><small>تختار تختم في كام يوم، وكل يوم ليه ورد مختلف لحد ما المصحف يخلص.</small></span></label><label><input type="radio" name="kt" value="slide" [checked]="c.kt === 'slide' && !smart()"><span><b>التكرار (النافذة المتحركة)</b><small>كل يوم عدد أجزاء ثابت، وكل يوم يدخل جزء جديد ويخرج أقدم جزء. كل جزء بيتراجع كذا يوم ورا بعض، والختمة في شهر.</small></span></label><label><input type="radio" name="kt" value="ends" [checked]="c.kt === 'ends' && !smart()"><span><b>من الطرفين</b><small>كل يوم ورد من أول المصحف وورد من آخره، لحد ما يتقابلوا في النص. السور الطويلة بتيجي مع القصيرة، فالورد بيبقى متوازن.</small></span></label><label><input type="radio" name="kt" value="fix" [checked]="c.kt === 'fix' && !smart()"><span><b>ختمة وجزء تثبيت</b><small>ورد الختمة زي ما هو، ومعاه جزء واحد بيتكرر كل يوم لحد ما يثبت، وبعدها ييجي الجزء اللي بعده.</small></span></label><label class="qksrs"><input type="radio" name="kt" value="srs" [checked]="smart()"><span><b>المراجعة الذكية</b><small>من غير ختمة: كل صفحة ليها ميعاد على حسب إتقانك. المتقنة ميعادها بيبعد، واللي نسيتها بترجع بكره.</small></span></label></div>
      <div class="cfg qkdiv"><ng-container *ngTemplateOutlet="daysSel; context: { name: 'kd', v: c.kd, lab: 'أختم مراجعة كل' }" /><label class="fld qksplit"><span>التقسيم</span><select name="km"><ng-container *ngTemplateOutlet="splitOpts; context: { v: c.km }" /></select></label></div>
      <div class="cfg qkfix"><label class="fld"><span>أكرر الجزء كام يوم</span><select name="kf">@for (x of fixDays; track x) {<option [value]="x" [selected]="c.kf === x">{{ daysText(x) }}</option>}</select></label></div>
      <div class="cfg qkcap"><label class="fld"><span>أقصى عدد صفحات في اليوم</span><input type="number" name="kcap" min="1" max="300" [value]="c.cap" inputmode="numeric"></label></div>
      <div class="cfg qkslide"><label class="fld"><span>كام جزء في اليوم</span><select name="kw">@for (x of windowSizes; track x) {<option [value]="x" [selected]="c.kw === x">{{ ar(x) }} أجزاء (كل جزء يتكرر {{ ar(x) }} أيام)</option>}</select></label></div>
      <div class="qkst"><div class="cfg"><label class="fld qkfrom"><span>تبدأ الختمة منين</span><select name="kr"><option value="0" [selected]="!c.kr">من الفاتحة</option><option value="1" [selected]="c.kr === 1">من الناس (بالعكس)</option></select></label><label class="fld"><span>هتبدأ إمتى؟</span><input type="date" name="ks" [value]="start('review')" [required]="!!start('review')"></label></div>@if (!setup()) {<p class="note">{{ startNote }}</p>}</div></div>
      <h3 class="sh3">إضافات للمراجعة</h3><div class="cfg"><label class="fld qf s-tri s-cycle s-khatm qkweak"><span>تثبيت الضعيف: كام صفحة في اليوم</span><input type="number" name="wk" min="0" max="40" [value]="c.wk" inputmode="numeric"></label><label class="fld"><span>تسميع عشوائي: كام صفحة في اليوم (صفر = لأ)</span><input type="number" name="rt" min="0" max="20" [value]="c.rt" inputmode="numeric"></label></div>
      <h3 class="sh3">ختمة التلاوة</h3>
      <div class="cfg"><label class="fld qcb"><input type="checkbox" name="tl" [checked]="!!c.tl"><span>عايز ختمة تلاوة غير الحفظ</span></label></div>
      <!-- shown only while the checkbox is on (.qtl in styles.css); hidden fields keep their values -->
      <div class="qtl">
      <div class="cfg"><ng-container *ngTemplateOutlet="daysSel; context: { name: 'td', v: c.td, lab: 'أختم كل' }" /><label class="fld"><span>التقسيم</span><select name="tm"><ng-container *ngTemplateOutlet="splitOpts; context: { v: c.tm }" /></select></label></div>
      <div class="cfg"><label class="fld"><span>علّم عادة لما أخلص ورد التلاوة</span><select name="hab"><option value="">لأ</option>@for (h of habits(); track h.id) {<option [value]="h.id" [selected]="c.hab === h.id" data-u>{{ h.name }}</option>}</select></label><label class="fld"><span>هتبدأ إمتى؟</span><input type="date" name="ts" [value]="start('tilawa')" [required]="!!start('tilawa')"></label></div>@if (!setup()) {<p class="note">{{ startNote }}</p>}
      </div>
      <p class="note qsplitn">«تلقائي» في التقسيم: أسبوع = تحزيب الصحابة «فمي بشوق»، و٣ أو ٥ أو ٦ أو ١٠ أو ١٥ أو ٣٠ يوم = أجزاء كاملة، وغير كده صفحات متساوية.</p>
    </ng-template>

    <!-- old qrDaysSel(name, v, label) -->
    <ng-template #daysSel let-name="name" let-v="v" let-lab="lab">
      <label class="fld"><span>{{ lab }}</span><select [attr.name]="name">@for (x of dayChoices(v); track x) {<option [value]="x" [selected]="x === v">كل {{ daysText(x) }}{{ x === 7 ? ' (أسبوع)' : x === 30 ? ' (جزء في اليوم)' : '' }}</option>}</select></label><label class="fld"><span>أو عدد أيام تاني</span><input type="number" [attr.name]="name + 'x'" min="1" max="120" inputmode="numeric" placeholder="مثلًا 40"></label>
    </ng-template>
    <ng-template #splitOpts let-v="v">@for (s of splits; track s[0]) {<option [value]="s[0]" [selected]="v === s[0]">{{ s[1] }}</option>}</ng-template>
  `,
})
export class QuranSettingsFormComponent {
  /** Saved config (settings), or nothing for the first setup. */
  readonly config = input<QuranConfig | null>(null);
  readonly setup = input(false);
  /** After a successful save (the page closes the settings). */
  readonly saved = output<void>();

  private readonly quran = inject(QuranService);
  private readonly settings = inject(SettingsService);

  protected readonly ar = arNum;
  protected readonly daysText = daysText;
  protected readonly juzNumbers = [...Array(30)].map((_, i) => i + 1);
  protected readonly dirs: Array<[string, string]> = [['back', 'من الناس طالع (جزء عم الأول)'], ['fwd', 'من الفاتحة نازل'], ['none', 'مش بحفظ جديد دلوقتي']];
  protected readonly amounts = NEW_AMOUNTS;
  protected readonly systems = Object.entries(REVIEW_SYSTEMS);
  protected readonly splits = Object.entries(SPLIT_NAMES);
  protected readonly windowSizes = [2, 3, 4, 5, 6, 7];
  /** Days the strengthening juz stays. */
  protected readonly fixDays = [3, 5, 7, 10, 14, 30];

  protected readonly cfg = computed(() => this.config() || { ...DEFAULT_CONFIG, mode: 'hifz' as const });
  /** The start day shown for each khatma. */
  protected start(kind: WirdKind): string {
    return this.quran.startDay(kind);
  }
  protected readonly startNote = 'لو غيّرت يوم البداية، الختمة هتبدأ من الأول من اليوم ده.';

  /** The smart review, for those who finished. */
  protected readonly smart = computed(() => this.cfg().mode === 'khatim' && this.cfg().sys === 'srs');
  protected readonly habits = computed(() => this.settings.settings().habits);

  /** The usual day choices plus the saved value (old qrDaysSel list). */
  protected dayChoices(v: number): number[] {
    const L = [...KHATMA_DAY_CHOICES];
    if (!L.includes(+v)) L.push(+v);
    return L.sort((a, b) => a - b);
  }

  /** Surah ends inside the chosen juz whose beginning is not chosen. */
  protected readonly tails = signal<SurahTail[]>([]);
  protected readonly tailText = surahTailText;

  protected findTails(e: Event): void {
    if ((e.target as HTMLInputElement).name === 'tail') return;
    const data = new FormData((e.currentTarget as HTMLElement).closest('form')!), v: FormValues = {};
    data.forEach((val, k) => { v[k] = String(val); });
    const L = this.quran.formPages(v, data.getAll('j').map(Number));
    this.tails.set(surahTails((p) => L.has(p)));
  }

  protected submit(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement, data = new FormData(form), v: FormValues = {};
    data.forEach((val, k) => { if (k !== 'j') v[k] = String(val); });
    const tl = !!form.querySelector<HTMLInputElement>('[name=tl]')?.checked;
    if (this.setup()) this.quran.setup(v, tl, data.getAll('j').map(Number), data.getAll('tail').map(Number));
    else this.quran.saveSettings(v, tl);
    this.saved.emit();
  }
}
