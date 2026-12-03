import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      [class]="badgeClasses()"
      class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shadow-xs transition-colors">
      <span [class]="dotClasses()" class="w-1.5 h-1.5 rounded-full"></span>
      {{ status() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  // Signal input
  status = input.required<string>();

  badgeClasses = computed(() => {
    switch (this.status()) {
      case 'Active':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
      case 'On Leave':
        return 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';
      case 'Inactive':
      default:
        return 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';
    }
  });

  dotClasses = computed(() => {
    switch (this.status()) {
      case 'Active':
        return 'bg-emerald-500 animate-pulse';
      case 'On Leave':
        return 'bg-amber-500';
      case 'Inactive':
      default:
        return 'bg-rose-500';
    }
  });
}
