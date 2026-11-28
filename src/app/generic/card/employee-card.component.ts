import { Component, input, output } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Employee } from '../../core/models/employee.model';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';
import { ShortNamePipe } from '../../shared/pipes/short-name.pipe';
import { HoverElevateDirective } from '../../shared/directives/hover-elevate.directive';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';

@Component({
  selector: 'app-employee-card',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    StatusBadgeComponent,
    ShortNamePipe,
    HoverElevateDirective,
    HasRoleDirective,
  ],
  template: `
    <div
      appHoverElevate
      class="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm p-5 flex flex-col justify-between h-full transition-all relative overflow-hidden group">
      
      <!-- Top Accent Banner -->
      <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

      <div>
        <!-- Header: Avatar & Status Badge -->
        <div class="flex items-start justify-between gap-3 mt-1">
          <div class="relative">
            <img
              [src]="employee().avatar"
              [alt]="employee().firstName + ' ' + employee().lastName | shortName"
              class="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-100 dark:ring-slate-700 shadow-md"
            />
          </div>
          <app-status-badge [status]="employee().status"></app-status-badge>
        </div>

        <!-- Details -->
        <div class="mt-4">
          <h3 class="text-base font-bold text-slate-900 dark:text-white leading-tight">
            {{ employee().firstName }} {{ employee().lastName }}
          </h3>
          <p class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
            {{ employee().jobTitle }}
          </p>
          <p class="text-xs text-slate-400 dark:text-slate-500 mt-1.5 flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
            </svg>
            {{ employee().departmentName }}
          </p>
          <p class="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1.5 truncate">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
            </svg>
            {{ employee().email }}
          </p>
        </div>

        <!-- Skills Chips -->
        <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex flex-wrap gap-1.5">
          @for (skill of employee().skills.slice(0, 3); track skill) {
            <span class="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              {{ skill }}
            </span>
          }
          @if (employee().skills.length > 3) {
            <span class="px-1.5 py-0.5 rounded-md text-[11px] font-medium text-slate-400">
              +{{ employee().skills.length - 3 }}
            </span>
          }
        </div>
      </div>

      <!-- Bottom: Salary & Actions -->
      <div class="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
        <div>
          <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Compensation</span>
          <span class="text-sm font-extrabold font-mono text-slate-800 dark:text-slate-200">
            {{ employee().salary | currency:'USD':'symbol':'1.0-0' }}
          </span>
        </div>

        <!-- Action buttons governed by *appHasRole structural directive -->
        <div class="flex items-center gap-1.5">
          <button
            *appHasRole="['ADMIN', 'HR']"
            (click)="edit.emit(employee())"
            title="Edit Employee"
            class="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
            </svg>
          </button>

          <button
            *appHasRole="'ADMIN'"
            (click)="delete.emit(employee())"
            title="Delete Employee"
            class="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
        </div>
      </div>

    </div>
  `,
})
export class EmployeeCardComponent {
  employee = input.required<Employee>();

  edit = output<Employee>();
  delete = output<Employee>();
  toggleStatus = output<string>();
}
