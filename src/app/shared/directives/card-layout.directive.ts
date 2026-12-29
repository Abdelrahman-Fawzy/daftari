import { Directive, ElementRef, OnDestroy, inject } from '@angular/core';

/**
 * The old app's cardFill() + cardScr(), unchanged:
 *  - the last card in a grid row stretches to fill the row;
 *  - cards that scroll get the "scr" / "end" classes (for the fade at the bottom).
 * Put it once on <main>.
 */
@Directive({ selector: '[appCardLayout]' })
export class CardLayoutDirective implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly observer = new MutationObserver(() => this.schedule());
  private frame = 0;
  private readonly onResize = () => this.schedule();
  private readonly onToggle = () => this.schedule();
  private readonly onScroll = (e: Event) => {
    const t = e.target as HTMLElement;
    if (t?.classList?.contains('scr')) t.classList.toggle('end', t.scrollTop + t.clientHeight >= t.scrollHeight - 6);
  };

  constructor() {
    this.observer.observe(this.host, { childList: true, subtree: true });
    addEventListener('resize', this.onResize);
    document.addEventListener('toggle', this.onToggle, true);
    document.addEventListener('scroll', this.onScroll, true);
  }

  ngOnDestroy(): void {
    this.observer.disconnect();
    removeEventListener('resize', this.onResize);
    document.removeEventListener('toggle', this.onToggle, true);
    document.removeEventListener('scroll', this.onScroll, true);
  }

  private schedule(): void {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.update());
  }

  private update(): void {
    this.fillRows();
    this.host.querySelectorAll<HTMLElement>('.grid>.card').forEach((c) => {
      const scrolls = c.scrollHeight > c.clientHeight + 4;
      c.classList.toggle('scr', scrolls);
      c.classList.toggle('end', !scrolls || c.scrollTop + c.clientHeight >= c.scrollHeight - 6);
    });
  }

  private fillRows(): void {
    this.host.querySelectorAll<HTMLElement>('.grid').forEach((grid) => {
      grid.querySelectorAll<HTMLElement>(':scope>[data-fill]').forEach((c) => {
        c.style.gridColumn = '';
        delete c.dataset['fill'];
      });
      const cs = getComputedStyle(grid);
      const cols = cs.gridTemplateColumns.split(' ').length;
      if (cols < 2) return;
      const gap = parseFloat(cs.columnGap) || 0;
      const colWidth = (grid.clientWidth - gap * (cols - 1)) / cols;
      const rows = new Map<number, HTMLElement[]>();
      [...grid.children].forEach((c) => {
        const el = c as HTMLElement;
        if (!rows.has(el.offsetTop)) rows.set(el.offsetTop, []);
        rows.get(el.offsetTop)!.push(el);
      });
      rows.forEach((row) => {
        const span = (c: HTMLElement) => Math.round((c.offsetWidth + gap) / (colWidth + gap));
        const used = row.reduce((x, c) => x + span(c), 0);
        if (used >= cols) return;
        const last = row[row.length - 1];
        if (/-1/.test(last.style.gridColumn)) return;
        last.style.gridColumn = 'span ' + (span(last) + cols - used);
        last.dataset['fill'] = '1';
      });
    });
  }
}
