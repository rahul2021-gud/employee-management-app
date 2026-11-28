import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Employee } from '../../core/models/employee.model';
import { EmployeeTableRowComponent } from './employee-table-row.component';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';

@Component({
  selector: 'app-employee-table',
  standalone: true,
  imports: [CommonModule, EmployeeTableRowComponent, HasRoleDirective],
  template: `
    <div class="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
          <thead class="bg-slate-50/80 dark:bg-slate-900/60 text-xs uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th scope="col" class="px-6 py-4">Employee</th>
              <th scope="col" class="px-6 py-4">Department & Role</th>
              <th scope="col" class="px-6 py-4">Status</th>
              <th scope="col" class="px-6 py-4">Salary</th>
              <th scope="col" class="px-6 py-4">Skills</th>
              <!-- Actions column header automatically hidden if not ADMIN or HR -->
              <th *appHasRole="['ADMIN', 'HR']" scope="col" class="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-700/60 font-medium">
            @for (emp of employees(); track emp.id) {
              <tr
                app-employee-table-row
                [employee]="emp"
                (edit)="edit.emit($event)"
                (delete)="delete.emit($event)"
                (toggleStatus)="toggleStatus.emit($event)"
                class="hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition-colors">
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="px-6 py-12 text-center text-slate-400 dark:text-slate-500">
                  <div class="flex flex-col items-center justify-center gap-2">
                    <svg class="w-8 h-8 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                    </svg>
                    <p class="font-semibold text-sm">No employees found matching criteria.</p>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class EmployeeTableComponent {
  employees = input.required<Employee[]>();

  edit = output<Employee>();
  delete = output<Employee>();
  toggleStatus = output<string>();
}
