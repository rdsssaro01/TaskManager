import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen()) {
      <div class="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
        <div class="absolute inset-0 overflow-hidden">
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity opacity-0 animate-fade-in" 
               (click)="close()"></div>

          <div class="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-0 md:pl-10">
            <!-- Slide-over panel -->
            <div class="pointer-events-auto w-screen md:max-w-md transform transition ease-in-out duration-500 sm:duration-700 translate-x-full animate-slide-in-right bg-white shadow-xl flex flex-col h-full">
              
              <!-- Header -->
              <div class="px-4 md:px-6 py-4 md:py-6 bg-gray-50 border-b border-gray-200 flex items-start justify-between">
                <div>
                  <h2 class="text-lg font-medium text-gray-900">{{ title }}</h2>
                  @if (subtitle) {
                    <p class="mt-1 text-sm text-gray-500">{{ subtitle }}</p>
                  }
                </div>
                <button (click)="close()" class="ml-3 h-7 w-7 flex items-center justify-center rounded-full bg-white text-gray-400 hover:text-gray-500 shadow-sm border border-gray-200 focus:outline-none">
                  <span class="sr-only">Close panel</span>
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <!-- Body -->
              <div class="relative flex-1 px-4 md:px-6 py-4 md:py-6 overflow-y-auto">
                <ng-content></ng-content>
              </div>

              <!-- Footer -->
              <div class="flex-shrink-0 border-t border-gray-200 px-4 md:px-6 py-4 bg-gray-50 flex justify-end gap-3">
                <button (click)="close()" class="btn btn-secondary flex-1 md:flex-none justify-center">Cancel</button>
                <button (click)="save()" class="btn btn-primary flex-1 md:flex-none justify-center">Save</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }
    .animate-fade-in {
      animation: fadeIn 0.3s ease-out forwards;
    }
    .animate-slide-in-right {
        animation: slideInRight 0.3s ease-out forwards;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    @keyframes slideInRight {
        from { transform: translateX(100%); }
        to { transform: translateX(0); }
    }
  `]
})
export class SidebarModalComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Output() onClose = new EventEmitter<void>();
  @Output() onSave = new EventEmitter<void>();

  isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
    document.body.style.overflow = 'hidden';
  }

  close(): void {
    this.isOpen.set(false);
    document.body.style.overflow = 'auto';
    this.onClose.emit();
  }

  save(): void {
    this.onSave.emit();
  }
}
