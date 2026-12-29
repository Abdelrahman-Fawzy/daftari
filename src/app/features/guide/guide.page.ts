import { Component, ElementRef, signal, viewChildren } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VIEW_NAMES, ViewId } from '../../layout/navigation.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { GUIDE_SECTIONS } from './domain/guide.data';

/** The guide page "إزاي تستخدم دفتري" (old vGuide + gdEvent + the #gdq search). */
@Component({
  selector: 'app-guide-page',
  imports: [RouterLink, IconComponent],
  host: { style: 'display:contents' },
  template: `
    <div class="mhead"><h2>إزاي تستخدم دفتري</h2></div><div class="grid">
      <section class="card gdh" style="grid-column:1/-1"><p class="lead" style="margin:0 0 10px">شرح سريع لكل جزء في الأبلكيشن. دوس على أي جزء يفتح، أو دوّر بكلمة.</p>
        <label class="fld"><span>دوّر في الدليل</span><input type="search" id="gdq" placeholder="مثلًا: المزامنة، القضاء، الصيام" autocomplete="off" (input)="search($any($event.target).value)"></label>
        <div class="gdx">
          @for (s of sections; track s[0]) {
            <button type="button" class="chip" (click)="goTo(s[0])">{{ s[1] }}</button>
          }
        </div></section>
      <section class="card" style="grid-column:1/-1">
        @for (s of sections; track s[0]; let first = $first) {
          <details #item class="gdd" [id]="'gd-' + s[0]" [open]="first" [hidden]="hidden().has(s[0])"><summary><svg [appIcon]="s[2]"></svg><b>{{ s[1] }}</b></summary><ul>
            @for (line of s[3]; track $index) {
              <li [innerHTML]="line"></li>
            }
          </ul>@if (s[2] !== 'home' || s[0] === 'today') {<a class="btn ghost" [routerLink]="'/' + s[2]">افتح {{ pageName(s[2]) || s[1] }}</a>}</details>
        }
        <p class="note" style="margin-top:14px">لو فيه حاجة مش واضحة أو عندك اقتراح، قولنا.</p><p id="gdnone" class="note" [hidden]="!noResults()">مفيش نتايج. جرّب كلمة تانية.</p></section></div>
  `,
})
export class GuidePage {
  protected readonly sections = GUIDE_SECTIONS;
  private readonly items = viewChildren<ElementRef<HTMLDetailsElement>>('item');

  /** Ids of the sections that don't match the search. */
  protected readonly hidden = signal<ReadonlySet<string>>(new Set());
  protected readonly noResults = signal(false);

  protected pageName(view: string): string {
    return VIEW_NAMES[view as ViewId];
  }

  /** Old: gdEvent 'gdgo' — open a section and scroll to it. */
  protected goTo(id: string): void {
    const el = document.getElementById('gd-' + id) as HTMLDetailsElement | null;
    if (el) {
      el.open = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /**
   * Old: the #gdq input listener. Searches the shown text (so it also matches the
   * feminine wording for female users) and opens every matching section.
   */
  protected search(text: string): void {
    const q = text.trim();
    const hidden = new Set<string>();
    for (const { nativeElement: d } of this.items()) {
      const hit = !q || (d.textContent ?? '').includes(q);
      if (!hit) hidden.add(d.id.slice(3));
      else if (q) d.open = true;
    }
    this.hidden.set(hidden);
    this.noResults.set(hidden.size === this.items().length);
  }
}
