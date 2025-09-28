import { Component, Directive, ElementRef, HostListener, signal, ViewChild, input } from '@angular/core';
let nextId = 0;

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right' | 'auto';

@Component({
  selector: 'ui-tooltip',
  template: `
    <div class="ui-tooltip">
      <ng-content select="[uiTooltipTrigger]"></ng-content>

      @if (visible()) {
        <div
          #contentEl
          class="ui-tooltip-content"
          [id]="tooltipId"
          role="tooltip"
          animate.enter="tooltip-enter"
          animate.leave="tooltip-leave"
          [style.position]="'fixed'"
          [style.top.px]="y()"
          [style.left.px]="x()"
        >
          <ng-content select="ui-tooltip-content"></ng-content>
        </div>
      }
    </div>
  `,
  styles: `
    @keyframes tooltipEnter {
      from { opacity: 0; transform: scale(0.95); }
      to   { opacity: 1; transform: scale(1); }
    }

    @keyframes tooltipLeave {
      from { opacity: 1; transform: scale(1); }
      to   { opacity: 0; transform: scale(0.95); }
    }

    .tooltip-enter {
      animation: tooltipEnter 120ms ease-out forwards;
    }

    .tooltip-leave {
      animation: tooltipLeave 100ms ease-in forwards;
    }

    .ui-tooltip-content {
      position: fixed;
      background: var(--bg-secondary, #f3f4f6);
      color: var(--text-primary, #111827);
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 14px;
      white-space: nowrap;
      z-index: 1000;
      pointer-events: none;
      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
      border: 1px solid var(--border-subtle, #e5e7eb);
    }

    .ui-tooltip {
      position: relative;
      display: inline-block;
    }
  `,
})
export class Tooltip {
  position = input<TooltipPosition>('auto');
  spacing = input(8);

  visible = signal(false);
  x = signal(0);
  y = signal(0);
  tooltipId = `tooltip-${nextId++}`;

  triggerEl?: HTMLElement;
  @ViewChild('contentEl') contentEl?: ElementRef<HTMLElement>;

  registerTrigger(el: HTMLElement) {
    this.triggerEl = el;
  }

  show() {
    if (this.visible()) return;

    this.visible.set(true);
    this.triggerEl?.setAttribute('aria-describedby', this.tooltipId);

    requestAnimationFrame(() => this.updatePosition());
  }

  hide() {
    this.visible.set(false);
    this.triggerEl?.removeAttribute('aria-describedby');
  }

  private updatePosition() {
    if (!this.triggerEl || !this.contentEl) return;

    const triggerRect = this.triggerEl.getBoundingClientRect();
    const tooltipEl = this.contentEl.nativeElement;

    tooltipEl.style.visibility = 'hidden';
    tooltipEl.style.position = 'fixed';

    const tooltipRect = tooltipEl.getBoundingClientRect();
    tooltipEl.style.visibility = 'visible';

    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
      scrollX: window.scrollX,
      scrollY: window.scrollY
    };

    let finalPosition = this.position();

    // Auto positioning logic
    if (this.position() === 'auto') {
      finalPosition = this.getBestPosition(triggerRect, tooltipRect, viewport);
    } else if (!this.positionFits(finalPosition as Exclude<TooltipPosition, 'auto'>, triggerRect, tooltipRect, viewport)) {
    finalPosition = this.getBestPosition(triggerRect, tooltipRect, viewport);
  }

    const coords = this.calculatePosition(triggerRect, tooltipRect, finalPosition as Exclude<TooltipPosition, 'auto'>, viewport);

    this.x.set(coords.x);
    this.y.set(coords.y);
  }

  private positionFits(
    position: Exclude<TooltipPosition, 'auto'>,
    triggerRect: DOMRect,
    tooltipRect: DOMRect,
    viewport: { width: number; height: number; scrollX: number; scrollY: number }
  ): boolean {
    const spacing = this.spacing();

    switch (position) {
      case 'top':
        return triggerRect.top >= tooltipRect.height + spacing;
      case 'bottom':
        return (viewport.height - triggerRect.bottom) >= tooltipRect.height + spacing;
      case 'left':
        return triggerRect.left >= tooltipRect.width + spacing;
      case 'right':
        return (viewport.width - triggerRect.right) >= tooltipRect.width + spacing;
      default:
        return false;
    }
  }

  private getBestPosition(
    triggerRect: DOMRect,
    tooltipRect: DOMRect,
    viewport: { width: number; height: number; scrollX: number; scrollY: number }
  ): Exclude<TooltipPosition, 'auto'> {
    const spaceAbove = triggerRect.top;
    const spaceBelow = viewport.height - triggerRect.bottom;
    const spaceLeft = triggerRect.left;
    const spaceRight = viewport.width - triggerRect.right;

    // Check if tooltip fits in each direction
    const fitsAbove = spaceAbove >= tooltipRect.height + this.spacing();
    const fitsBelow = spaceBelow >= tooltipRect.height + this.spacing();
    const fitsLeft = spaceLeft >= tooltipRect.width + this.spacing();
    const fitsRight = spaceRight >= tooltipRect.width + this.spacing();

    // Prefer top, then bottom, then sides
    if (fitsAbove) return 'top';
    if (fitsBelow) return 'bottom';
    if (fitsRight) return 'right';
    if (fitsLeft) return 'left';

    // Fallback to position with most space
    const maxSpace = Math.max(spaceAbove, spaceBelow, spaceLeft, spaceRight);
    if (maxSpace === spaceAbove) return 'top';
    if (maxSpace === spaceBelow) return 'bottom';
    if (maxSpace === spaceRight) return 'right';
    return 'left';
  }

  private calculatePosition(
    triggerRect: DOMRect,
    tooltipRect: DOMRect,
    position: Exclude<TooltipPosition, 'auto'>,
    viewport: { width: number; height: number; scrollX: number; scrollY: number }
  ): { x: number; y: number } {
    let x = 0;
    let y = 0;

    switch (position) {
      case 'top':
        x = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
        y = triggerRect.top - tooltipRect.height - this.spacing();
        break;

      case 'bottom':
        x = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
        y = triggerRect.bottom + this.spacing();
        break;

      case 'left':
        x = triggerRect.left - tooltipRect.width - this.spacing();
        y = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
        break;

      case 'right':
        x = triggerRect.right + this.spacing();
        y = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
        break;
    }

    // Constrain to viewport bounds
    x = Math.max(viewport.scrollX + 4,
        Math.min(x, viewport.width + viewport.scrollX - tooltipRect.width - 4));
    y = Math.max(viewport.scrollY + 4,
        Math.min(y, viewport.height + viewport.scrollY - tooltipRect.height - 4));

    return { x, y };
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.hide();
  }
}

@Component({
  selector: 'ui-tooltip-content',
  template: `<ng-content></ng-content>`
})
export class UiTooltipContent {}

@Directive({
  selector: '[uiTooltipTrigger]',
})
export class UiTooltipTrigger {
  constructor(private tooltip: Tooltip, private el: ElementRef<HTMLElement>) {
    this.tooltip.registerTrigger(this.el.nativeElement);
  }

  @HostListener('mouseenter') onMouseEnter() {
    this.tooltip.show();
  }

  @HostListener('mouseleave') onMouseLeave() {
    this.tooltip.hide();
  }

  @HostListener('focus') onFocus() {
    this.tooltip.show();
  }

  @HostListener('blur') onBlur() {
    this.tooltip.hide();
  }
}
