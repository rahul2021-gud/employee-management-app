import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Employee } from '../../core/models/employee.model';
import { EmployeeCardComponent } from '../card/employee-card.component';

@Component({
  selector: 'app-employee-card-grid',
  standalone: true,
  imports: [CommonModule, EmployeeCardComponent],
  template: `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      @for (emp of employees(); track emp.id) {
        <app-employee-card
          [employee]="emp"
          (edit)="edit.emit($event)"
          (delete)="delete.emit($event)"
          (toggleStatus)="toggleStatus.emit($event)">
        </app-employee-card>
      } @empty {
        <div class="col-span-full p-12 text-center rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400">
          <p class="font-semibold text-sm">No employees found matching criteria.</p>
        </div>
      }
    </div>
  `,
})
export class EmployeeCardGridComponent {
  employees = input.required<Employee[]>();

  edit = output<Employee>();
  delete = output<Employee>();
  toggleStatus = output<string>();
}
