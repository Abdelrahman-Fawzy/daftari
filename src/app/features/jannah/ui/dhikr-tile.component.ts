import { Component, ElementRef, computed, inject, input, viewChild } from '@angular/core';
import { JannahService } from '../data/jannah.service';
import { DHIKR_PLACEHOLDER } from '../domain/jannah-deeds';
import { DhikrDeed } from '../domain/jannah.models';
import { HadithSourceComponent, hasSource } from './hadith-source.component';

/**
 * One dhikr: name, reward, count box, "+١" and "مسح" (old jTile).
 * `quick` = the small version on the home card (no full text, no مسح, no hadith).
 *   <div appJannahTile [deed]="D" [dayKey]="k" [quick]="true"></div>
 */
@Component({
  selector: 'div[appJannahTile]',
  imports: [HadithSourceComponent],
  host: { class: 'jct' },
  template: `
    <div class="jcn"><b>{{ name() }}</b>@if (deed().sh && !quick()) {<p class="jtx">{{ deed().n }}</p>}<small>{{ deed().rw }}</small></div>
    <div class="jcr">
      <input #box class="jinp" type="text" inputmode="numeric" autocomplete="off" [attr.data-j]="deed().id"
             [value]="count() || ''" [placeholder]="placeholder()" [attr.aria-label]="'عدد مرات ' + name()"
             (change)="save(box)" (keydown.enter)="$event.preventDefault(); box.blur()" (focus)="selectAll(box)">
      <button class="jb" [attr.aria-label]="'زوّد واحدة ' + name()" (click)="jannah.addOne(dayKey(), deed().id)">+١</button>
      @if (!quick()) {
        <button class="jb jclr" [attr.aria-label]="'امسح عدد ' + name()" [disabled]="!count()" (click)="clear()">مسح</button>
      }
    </div>
    @if (!quick() && hasSource(sourceId())) {
      <details [appJannahSource]="sourceId()"></details>
    }
  `,
})
export class DhikrTileComponent {
  readonly deed = input.required<DhikrDeed>();
  readonly dayKey = input.required<string>();
  readonly quick = input(false);

  protected readonly jannah = inject(JannahService);
  protected readonly hasSource = hasSource;
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  protected readonly name = computed(() => this.deed().sh || this.deed().n);
  protected readonly count = computed(() => this.jannah.count(this.dayKey(), this.deed().id));
  protected readonly placeholder = computed(() => DHIKR_PLACEHOLDER[this.deed().id] || 'اكتب العدد');
  protected readonly sourceId = computed(() => this.deed().s || this.deed().id);

  /** Typed number saved on change (old jcset). Shows the saved value back, like the old re-render. */
  protected save(box: HTMLInputElement): void {
    this.jannah.setCount(this.dayKey(), this.deed().id, box.value);
    box.value = String(this.count() || '');
  }

  /** "مسح": the button gets disabled, so the focus moves to the box (old jclr focus). */
  protected clear(): void {
    this.jannah.clearCount(this.dayKey(), this.deed().id);
    this.box().nativeElement.focus({ preventScroll: true });
  }

  /** Old focusin → select(). */
  protected selectAll(box: HTMLInputElement): void {
    setTimeout(() => box.select(), 0);
  }
}
