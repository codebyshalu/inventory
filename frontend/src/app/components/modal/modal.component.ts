import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, HostListener } from '@angular/core';

export interface ModalButton {
  label: string;
  type: 'primary' | 'secondary' | 'danger';
  onClick: () => void;
  disabled?: boolean;
}

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModalComponent implements OnInit, OnDestroy {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Input() closable = true;
  @Input() buttons: ModalButton[] = [];
  @Input() loading = false;

  @Output() close = new EventEmitter<void>();

  constructor() {}

  ngOnInit() {
    if (this.isOpen) {
      this.trapFocus();
    }
  }

  ngOnDestroy() {
    this.enableBodyScroll();
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: KeyboardEvent) {
    if (this.isOpen && this.closable) {
      this.closeModal();
    }
  }

  @HostListener('document:keydown.tab', ['$event'])
  onTabKey(event: KeyboardEvent) {
    if (this.isOpen) {
      this.trapFocus();
    }
  }

  closeModal() {
    if (this.closable && !this.loading) {
      this.close.emit();
    }
  }

  onBackdropClick(event: Event) {
    if (event.target === event.currentTarget && this.closable && !this.loading) {
      this.closeModal();
    }
  }

  onButtonClick(button: ModalButton) {
    if (!button.disabled && !this.loading) {
      button.onClick();
    }
  }

  private trapFocus() {
    const modal = document.querySelector('.modal-content');
    if (modal) {
      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      if (firstElement) {
        firstElement.focus();
      }

      // Handle tab cycling
      document.addEventListener('keydown', this.handleTabKey.bind(this, firstElement, lastElement));
    }
  }

  private handleTabKey(firstElement: HTMLElement, lastElement: HTMLElement, event: KeyboardEvent) {
    if (event.key === 'Tab') {
      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          event.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          event.preventDefault();
        }
      }
    }
  }

  private enableBodyScroll() {
    document.body.style.overflow = '';
  }

  getSizeClass(): string {
    switch (this.size) {
      case 'sm': return 'max-w-md';
      case 'md': return 'max-w-lg';
      case 'lg': return 'max-w-2xl';
      case 'xl': return 'max-w-4xl';
      default: return 'max-w-lg';
    }
  }

  getButtonClass(button: ModalButton): string {
    const baseClass = 'px-4 py-2 text-sm font-medium rounded-lg transition-all duration-120 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
    
    switch (button.type) {
      case 'primary':
        return `${baseClass} bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500`;
      case 'secondary':
        return `${baseClass} bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600`;
      case 'danger':
        return `${baseClass} bg-red-600 text-white hover:bg-red-700 focus:ring-red-500`;
      default:
        return baseClass;
    }
  }

  trackByButtonLabel(index: number, button: ModalButton): string {
    return button.label;
  }
}