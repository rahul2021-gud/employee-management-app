import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen()) {
      <div class="fixed inset-0 z-50 overflow-y-auto">
        <!-- Backdrop -->
        <div
          (click)="close.emit()"
          class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-fadeIn">
        </div>

        <!-- Dialog Container -->
        <div class="flex min-h-full items-center justify-center p-4">
          <div
            class="relative w-full max-w-2xl transform rounded-2xl bg-white dark:bg-slate-800 p-6 sm:p-8 text-left shadow-2xl transition-all border border-slate-200 dark:border-slate-700 animate-scaleUp">
            
            <!-- Header -->
            <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700">
              <h3 class="text-xl font-bold text-slate-900 dark:text-white">
                {{ title() }}
              </h3>
              <button
                (click)="close.emit()"
                type="button"
                class="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <!-- Body (Content Projection) -->
            <div class="mt-4">
              <ng-content select="[modal-body]"></ng-content>
              <ng-content></ng-content>
            </div>

            <!-- Footer (Optional Content Projection) -->
            <div class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3">
              <ng-content select="[modal-footer]"></ng-content>
            </div>

          </div>
        </div>
      </div>
    }
  `,
})
export class ModalComponent {
  isOpen = input<boolean>(false);
  title = input<string>('');
  close = output<void>();
}
