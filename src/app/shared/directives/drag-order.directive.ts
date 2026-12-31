import { Directive, ElementRef, inject, output } from '@angular/core';

/** Close to the top or bottom of the screen (under the header, above the tabs) the page scrolls by itself. */
const EDGE = 110;

/**
 * Reorders the rows of a list by dragging their handle, with the mouse or a finger.
 *   <div appDragOrder (moved)="move($event.from, $event.to)">
 *     <div data-drag-row> <button data-drag-handle>…</button> … </div>
 *   </div>
 * The up / down arrow keys on a handle move its row too, and Escape cancels a drag.
 */
@Directive({
  selector: '[appDragOrder]',
  host: { '(pointerdown)': 'start($event)', '(keydown)': 'key($event)' },
})
export class DragOrderDirective {
  readonly moved = output<{ from: number; to: number }>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private dragging = false;

  private rows(): HTMLElement[] {
    return [...this.host.querySelectorAll<HTMLElement>('[data-drag-row]')];
  }

  private handleOf(e: Event): HTMLElement | null {
    return (e.target as HTMLElement).closest<HTMLElement>('[data-drag-handle]');
  }

  protected key(e: KeyboardEvent): void {
    const by = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0, handle = this.handleOf(e);
    if (!by || !handle || this.dragging) return;
    e.preventDefault();
    const rows = this.rows(), from = rows.findIndex((r) => r.contains(handle)), to = from + by;
    if (!rows[to]) return;
    this.moved.emit({ from, to });
    setTimeout(() => handle.focus()); // moving the row in the page drops the focus
  }

  protected start(e: PointerEvent): void {
    const handle = this.handleOf(e);
    if (!handle || this.dragging || e.button !== 0) return;
    e.preventDefault();
    handle.focus({ preventScroll: true });
    handle.setPointerCapture(e.pointerId);
    this.dragging = true;

    const rows = this.rows(), from = rows.findIndex((r) => r.contains(handle)), row = rows[from];
    const boxes = rows.map((r) => { const b = r.getBoundingClientRect(); return { mid: b.top + b.height / 2, height: b.height }; });
    const startY = e.clientY, startScroll = scrollY, lift = boxes[from];
    const up = boxes[0].mid - lift.mid, down = boxes[boxes.length - 1].mid - lift.mid;
    let y = startY, to = from, frame = 0;
    this.host.classList.add('dragging');
    row.classList.add('dragged');

    const draw = () => {
      if (y < EDGE) scrollBy(0, -(EDGE - y) / 8);
      else if (y > innerHeight - EDGE) scrollBy(0, (y - innerHeight + EDGE) / 8);
      const dy = Math.max(up, Math.min(down, y - startY + scrollY - startScroll)), mid = lift.mid + dy;
      to = boxes.filter((b, i) => i !== from && (i < from ? b.mid < mid : b.mid <= mid)).length;
      rows.forEach((r, i) => {
        const shift = i === from ? dy : i > from && i <= to ? -lift.height : i < from && i >= to ? lift.height : 0;
        r.style.transform = shift ? `translateY(${shift}px)` : '';
      });
      frame = requestAnimationFrame(draw);
    };
    const stop = new AbortController(), on = { signal: stop.signal };
    const end = (drop: boolean) => {
      cancelAnimationFrame(frame);
      stop.abort();
      this.dragging = false;
      this.host.classList.remove('dragging');
      row.classList.remove('dragged');
      rows.forEach((r) => (r.style.transform = ''));
      if (drop && to !== from) this.moved.emit({ from, to });
    };
    handle.addEventListener('pointermove', (m) => (y = m.clientY), on);
    handle.addEventListener('pointerup', () => end(true), on);
    handle.addEventListener('lostpointercapture', () => end(false), on);
    addEventListener('keydown', (k) => { if (k.key === 'Escape') end(false); }, on);
    frame = requestAnimationFrame(draw);
  }
}
