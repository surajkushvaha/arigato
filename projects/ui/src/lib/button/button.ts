import { Component, ElementRef, input } from '@angular/core';
import { cva, type VariantProps } from "class-variance-authority";

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'destructive' | 'ghost' | 'link';
export type ButtonSize = 'small' | 'medium' | 'large';
export type IconPosition = 'start' | 'end';
export const button = cva("ui-button", {
  variants: {
    variant: {
      primary: "ui-button-primary",
      secondary: "ui-button-secondary",
      destructive: "ui-button-destructive",
      outline: "ui-button-outline",
      ghost: "ui-button-ghost",
      link: "ui-button-link",
    },
    size: {
      small: "ui-button-small",
      medium: "ui-button-medium",
      large: "ui-button-large",
    },
    iconPosition: {
      start: "ui-button-icon-start",
      end: "ui-button-icon-end",
    },
    loading: {
      true: "ui-button-loading",
      false: "",
    },
  },
  defaultVariants: {
    variant: "primary",
    size: "medium",
    iconPosition: "start",
    loading: false,
  }
});


@Component({
  selector: 'button[uiButton],a[uiButton]',
  template: `
    <span>
      @if (loading()) {
      <ng-container>
        <span class="ui-button-spinner"></span>
      </ng-container>
      }
      @if (icon() && iconPosition() === 'start' && !loading()) {
        <ng-container>
          <span class="ui-button-icon" [class]="icon()"></span>
        </ng-container>
      }

      <ng-content></ng-content>
      @if (icon() && iconPosition() === 'end' && !loading()) {
        <ng-container>
          <span class="ui-button-icon" [class]="icon()"></span>
        </ng-container>
      }
    </span>
  `,
  host: {
    '[class]': 'classes',
  },
  styles: [`
    :host { display: inline-flex; line-height: 1.2; font-family: inherit; border-radius: 0.375rem; font-weight: 500; cursor: pointer; transition: 0.2s; border: 1px solid transparent; user-select: none; position: relative; }
    :host span { display: inline-flex; align-items: center; gap: 0.5rem; }
    :host .ui-button-icon { display: inline-flex; align-items: center; justify-content: center; font-size: 1.25rem; }
    :host .ui-button-spinner { width: 1rem; height: 1rem; border: 2px solid transparent; border-top-color: currentColor; border-radius: 50%; animation: spin 1s linear infinite; margin-right: 0.5rem; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Variants */
    :host(.ui-button-primary) { background-color: var(--blue-9); color: white; }
    :host(.ui-button-primary:hover) { background-color: var(--blue-10); }
    :host(.ui-button-primary:active) { background-color: var(--blue-11); }
    :host(.ui-button-secondary) { background-color: var(--gray-4); color: var(--gray-12); }
    :host(.ui-button-secondary:hover) { background-color: var(--gray-5); }
    :host(.ui-button-secondary:active) { background-color: var(--gray-6); }
    :host(.ui-button-destructive) { background-color: var(--red-9); color: white; }
    :host(.ui-button-destructive:hover) { background-color: var(--red-10); }
    :host(.ui-button-destructive:active) { background-color: var(--red-11); }
    :host(.ui-button-outline) { background: transparent; border-color: var(--gray-6); color: var(--gray-12); }
    :host(.ui-button-outline:hover) { background: var(--gray-3); }
    :host(.ui-button-outline:active) { background: var(--gray-4); }
    :host(.ui-button-ghost) { background: transparent; color: var(--gray-12); }
    :host(.ui-button-ghost:hover) { background: var(--gray-3); }
    :host(.ui-button-ghost:active) { background: var(--gray-4); }
    :host(.ui-button-link) { background: transparent; color: var(--blue-11); text-decoration: underline; padding: 0; }
    :host(.ui-button-link:hover) { color: var(--blue-12); }

    /* Sizes */
    :host(.ui-button-small) { padding: 0.25rem 0.5rem; font-size: 0.875rem; }
    :host(.ui-button-medium) { padding: 0.375rem 0.75rem; font-size: 1rem; }
    :host(.ui-button-large) { padding: 0.5rem 1rem; font-size: 1.125rem; }

    /* States */
    :host([disabled]), :host(.ui-button-disabled) { opacity: 0.6; cursor: not-allowed; pointer-events: none; background-color: var(--gray-5); color: var(--gray-8); border-color: var(--gray-6); }
    :host(.ui-button-loading) { opacity: 0.7; pointer-events: none; }

    /* Focus for keyboard */
    :host(:focus-visible) { outline: 2px solid var(--blue-9); outline-offset: 2px; }
    :host(.ui-button-destructive:focus-visible) { outline: 2px solid var(--red-9); }
  `]
})
export class Button {
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('medium');
  icon = input<string | null>(null);
  iconPosition = input<'start' | 'end'>('start');
  loading = input<boolean>(false);
  disabled = input<boolean>(false);

  constructor(private el: ElementRef<HTMLElement>) { }

  get classes() {
    return button({
      variant: this.variant(),
      size: this.size(),
      iconPosition: this.iconPosition(),
      loading: this.loading()
    });
  }
}

