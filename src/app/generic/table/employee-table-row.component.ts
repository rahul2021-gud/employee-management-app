import { Component, input, output } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Employee } from '../../core/models/employee.model';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';
import { ShortNamePipe } from '../../shared/pipes/short-name.pipe';
import { HoverElevateDirective } from '../../shared/directives/hover-elevate.directive';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';

@Component({
  selector: 'tr[app-employee-table-row]',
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
    <!-- Employee Info -->
    <td class="px-6 py-4 whitespace-nowrap">
      <div class="flex items-center gap-3">
        <img
          [src]="employee().avatar"
          [alt]="employee().firstName + ' ' + employee().lastName | shortName"
          class="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-700 shadow-xs"
        />
        <div>
          <div class="font-bold text-slate-900 dark:text-white leading-tight">
            {{ employee().firstName }} {{ employee().lastName }}
          </div>
          <div class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {{ employee().email }}
          </div>
        </div>
      </div>
    </td>

    <!-- Department & Title -->
    <td class="px-6 py-4 whitespace-nowrap">
      <div class="text-slate-900 dark:text-slate-200 font-semibold">{{ employee().jobTitle }}</div>
      <div class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{{ employee().departmentName }}</div>
    </td>

    <!-- Status Badge -->
    <td class="px-6 py-4 whitespace-nowrap">
      <div class="flex items-center gap-2">
        <app-status-badge [status]="employee().status"></app-status-badge>
        <!-- Toggle button protected by *appHasRole -->
        <button
          *appHasRole="['ADMIN', 'HR']"
          (click)="toggleStatus.emit(employee().id)"
          title="Click to toggle status"
          class="text-[11px] text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 underline cursor-pointer">
          toggle
        </button>
      </div>
    </td>

    <!-- Salary -->
    <td class="px-6 py-4 whitespace-nowrap font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
      {{ employee().salary | currency:'USD':'symbol':'1.0-0' }}
    </td>

    <!-- Skills -->
    <td class="px-6 py-4">
      <div class="flex flex-wrap gap-1 max-w-xs">
        @for (skill of employee().skills.slice(0, 3); track skill) {
          <span class="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
            {{ skill }}
          </span>
        }
        @if (employee().skills.length > 3) {
          <span class="px-1.5 py-0.5 rounded-md text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            +{{ employee().skills.length - 3 }}
          </span>
        }
      </div>
    </td>

    <!-- Actions (Protected by *appHasRole) -->
    <td *appHasRole="['ADMIN', 'HR']" class="px-6 py-4 whitespace-nowrap text-right">
      <div class="flex items-center justify-end gap-2">
        <button
          *appHasRole="['ADMIN', 'HR']"
          (click)="edit.emit(employee())"
          class="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
          title="Edit Employee">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
          </svg>
        </button>

        <button
          *appHasRole="'ADMIN'"
          (click)="delete.emit(employee())"
          class="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
          title="Delete Employee">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      </div>
    </td>
  `,
})
export class EmployeeTableRowComponent {
  employee = input.required<Employee>();

  edit = output<Employee>();
  delete = output<Employee>();
  toggleStatus = output<string>();
}
