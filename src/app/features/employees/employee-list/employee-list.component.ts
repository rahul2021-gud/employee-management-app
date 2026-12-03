import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeService } from '../../../core/services/employee.service';
import { AuthService } from '../../../core/services/auth.service';
import { Employee } from '../../../core/models/employee.model';

// Structural Directive for RBAC
import { HasRoleDirective } from '../../../shared/directives/has-role.directive';

// Generic Dumb Presentation Components
import { EmployeeTableComponent } from '../../../generic/table/employee-table.component';
import { EmployeeCardGridComponent } from '../../../generic/card-grid/employee-card-grid.component';
import { ModalComponent } from '../../../generic/modal/modal.component';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    EmployeeTableComponent,
    EmployeeCardGridComponent,
    ModalComponent,
    HasRoleDirective,
  ],
  template: `
    <div class="space-y-6 animate-fadeIn">
      <!-- Page Header with Smart Controls & Role Selector -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div class="flex items-center gap-3">
            <h2 class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Employee Directory
            </h2>
            <!-- Role Indicator Pill -->
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              Role: {{ authService.currentRole() }}
            </span>
          </div>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your workforce, filter by department, search in real-time, and view talent profiles.
          </p>
        </div>

        <!-- Action Controls: Role Switcher Demo, View Toggle, Add Button -->
        <div class="flex items-center gap-3 flex-wrap">
          
          <!-- Role Switcher (Simulates RBAC for Admin vs Employee) -->
          <div class="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <span class="px-2 text-slate-400">View as:</span>
            <button
              (click)="authService.switchRole('ADMIN')"
              [class.bg-white]="authService.currentRole() === 'ADMIN'"
              [class.dark:bg-slate-700]="authService.currentRole() === 'ADMIN'"
              [class.shadow-xs]="authService.currentRole() === 'ADMIN'"
              [class.text-indigo-600]="authService.currentRole() === 'ADMIN'"
              [class.dark:text-white]="authService.currentRole() === 'ADMIN'"
              class="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 transition-all cursor-pointer">
              Admin
            </button>
            <button
              (click)="authService.switchRole('EMPLOYEE')"
              [class.bg-white]="authService.currentRole() === 'EMPLOYEE'"
              [class.dark:bg-slate-700]="authService.currentRole() === 'EMPLOYEE'"
              [class.shadow-xs]="authService.currentRole() === 'EMPLOYEE'"
              [class.text-indigo-600]="authService.currentRole() === 'EMPLOYEE'"
              [class.dark:text-white]="authService.currentRole() === 'EMPLOYEE'"
              class="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 transition-all cursor-pointer">
              Employee
            </button>
          </div>

          <!-- View Toggle (Table vs Grid) -->
          <div class="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              (click)="viewMode.set('table')"
              [class.bg-white]="viewMode() === 'table'"
              [class.dark:bg-slate-700]="viewMode() === 'table'"
              [class.shadow-xs]="viewMode() === 'table'"
              [class.text-indigo-600]="viewMode() === 'table'"
              [class.dark:text-white]="viewMode() === 'table'"
              class="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer"
              title="Table View">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16"/>
              </svg>
            </button>
            <button
              (click)="viewMode.set('grid')"
              [class.bg-white]="viewMode() === 'grid'"
              [class.dark:bg-slate-700]="viewMode() === 'grid'"
              [class.shadow-xs]="viewMode() === 'grid'"
              [class.text-indigo-600]="viewMode() === 'grid'"
              [class.dark:text-white]="viewMode() === 'grid'"
              class="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer"
              title="Grid Card View">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
              </svg>
            </button>
          </div>

          <!-- Add Employee Button: Governed by *appHasRole -->
          <button
            *appHasRole="['ADMIN', 'HR']"
            (click)="openModal()"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/30 transition-all hover:scale-[1.02] shrink-0 cursor-pointer">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
            </svg>
            Add Employee
          </button>
        </div>
      </div>

      <!-- Search & Filter Controls -->
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row md:items-center gap-4 flex-wrap">
        <!-- Search Input -->
        <div class="relative w-full md:w-80">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          <input
            type="text"
            [value]="searchTerm()"
            (input)="onSearchChange($event)"
            placeholder="Search by name, role, email or skill..."
            class="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        <!-- Department Filter -->
        <div class="w-full sm:w-52">
          <select
            [value]="selectedDept()"
            (change)="onDeptChange($event)"
            class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">All Departments</option>
            @for (dept of departments(); track dept.id) {
              <option [value]="dept.name">{{ dept.name }}</option>
            }
          </select>
        </div>

        <!-- Status Filter -->
        <div class="w-full sm:w-44">
          <select
            [value]="selectedStatus()"
            (change)="onStatusChange($event)"
            class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <!-- Count indicator -->
        <div class="md:ml-auto text-xs font-semibold text-slate-500 dark:text-slate-400 py-1.5 px-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-700/60 shrink-0">
          Showing {{ filteredEmployees().length }} of {{ employees().length }} employees
        </div>
      </div>

      <!-- Presentational / Dumb Component Layer with clean separation gap -->
      <div class="pt-2">
        @if (viewMode() === 'table') {
          <!-- Generic Table Component -->
          <app-employee-table
            [employees]="filteredEmployees()"
            (edit)="editEmployee($event)"
            (delete)="deleteEmployee($event)"
            (toggleStatus)="toggleStatus($event)">
          </app-employee-table>
        } @else {
          <!-- Generic Card Grid Component -->
          <app-employee-card-grid
            [employees]="filteredEmployees()"
            (edit)="editEmployee($event)"
            (delete)="deleteEmployee($event)"
            (toggleStatus)="toggleStatus($event)">
          </app-employee-card-grid>
        }
      </div>

      <!-- Generic Modal Dialog Component with Form Content Projection -->
      <app-modal
        [isOpen]="isModalOpen()"
        [title]="editingId() ? 'Edit Employee Profile' : 'Add New Employee Profile'"
        (close)="closeModal()">
        
        <form [formGroup]="empForm" (ngSubmit)="saveEmployee()" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">First Name *</label>
              <input
                type="text"
                formControlName="firstName"
                class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Last Name *</label>
              <input
                type="text"
                formControlName="lastName"
                class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email *</label>
              <input
                type="email"
                formControlName="email"
                class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone</label>
              <input
                type="text"
                formControlName="phone"
                class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Department *</label>
              <select
                formControlName="departmentName"
                class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500">
                @for (dept of departments(); track dept.id) {
                  <option [value]="dept.name">{{ dept.name }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Job Title *</label>
              <input
                type="text"
                formControlName="jobTitle"
                class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Annual Salary ($) *</label>
              <input
                type="number"
                formControlName="salary"
                class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status *</label>
              <select
                formControlName="status"
                class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500">
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Skills (comma-separated)</label>
            <input
              type="text"
              formControlName="skillsString"
              placeholder="e.g. Angular, TypeScript, C#, Docker"
              class="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <!-- Modal Actions Footer -->
          <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button
              (click)="closeModal()"
              type="button"
              class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="empForm.invalid"
              class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-indigo-600/30 transition-all cursor-pointer">
              {{ editingId() ? 'Save Changes' : 'Create Profile' }}
            </button>
          </div>
        </form>
      </app-modal>
    </div>
  `,
})
export class EmployeeListComponent {
  private empService = inject(EmployeeService);
  readonly authService = inject(AuthService);
  private fb = inject(FormBuilder);

  readonly employees = this.empService.employees;
  readonly departments = this.empService.departments;

  // View Mode: 'table' or 'grid'
  viewMode = signal<'table' | 'grid'>('table');

  // Reactive Filter Signals
  searchTerm = signal<string>('');
  selectedDept = signal<string>('');
  selectedStatus = signal<string>('');

  // Modal State Signals
  isModalOpen = signal<boolean>(false);
  editingId = signal<string | null>(null);

  // Reactive Form
  empForm: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    departmentName: ['Engineering', Validators.required],
    jobTitle: ['', Validators.required],
    salary: [100000, [Validators.required, Validators.min(10000)]],
    status: ['Active', Validators.required],
    skillsString: ['Angular, TypeScript'],
  });

  // Filtered List Computed Signal
  filteredEmployees = computed(() => {
    const list = this.employees();
    const query = this.searchTerm().toLowerCase().trim();
    const dept = this.selectedDept();
    const status = this.selectedStatus();

    return list.filter((emp) => {
      const matchesSearch =
        !query ||
        emp.firstName.toLowerCase().includes(query) ||
        emp.lastName.toLowerCase().includes(query) ||
        emp.email.toLowerCase().includes(query) ||
        emp.jobTitle.toLowerCase().includes(query) ||
        emp.skills.some((s) => s.toLowerCase().includes(query));

      const matchesDept = !dept || emp.departmentName === dept;
      const matchesStatus = !status || emp.status === status;

      return matchesSearch && matchesDept && matchesStatus;
    });
  });

  onSearchChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
  }

  onDeptChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedDept.set(value);
  }

  onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedStatus.set(value);
  }

  toggleStatus(id: string): void {
    this.empService.toggleStatus(id).subscribe();
  }

  deleteEmployee(emp: Employee): void {
    if (confirm(`Are you sure you want to delete ${emp.firstName} ${emp.lastName}?`)) {
      this.empService.delete(emp.id).subscribe();
    }
  }

  openModal(): void {
    this.editingId.set(null);
    this.empForm.reset({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      departmentName: 'Engineering',
      jobTitle: '',
      salary: 100000,
      status: 'Active',
      skillsString: '',
    });
    this.isModalOpen.set(true);
  }

  editEmployee(emp: Employee): void {
    this.editingId.set(emp.id);
    this.empForm.patchValue({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      phone: emp.phone,
      departmentName: emp.departmentName,
      jobTitle: emp.jobTitle,
      salary: emp.salary,
      status: emp.status,
      skillsString: emp.skills.join(', '),
    });
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
  }

  saveEmployee(): void {
    if (this.empForm.invalid) return;

    const val = this.empForm.value;
    const skillsArray = val.skillsString
      ? val.skillsString.split(',').map((s: string) => s.trim()).filter((s: string) => !!s)
      : ['General'];

    const id = this.editingId();
    if (id) {
      // Update
      this.empService
        .update(id, {
          firstName: val.firstName,
          lastName: val.lastName,
          email: val.email,
          phone: val.phone,
          departmentName: val.departmentName,
          jobTitle: val.jobTitle,
          salary: val.salary,
          status: val.status,
          skills: skillsArray,
        })
        .subscribe(() => this.closeModal());
    } else {
      // Create
      const newEmp: Omit<Employee, 'id'> = {
        firstName: val.firstName,
        lastName: val.lastName,
        email: val.email,
        phone: val.phone,
        departmentId: 'dept-1',
        departmentName: val.departmentName,
        jobTitle: val.jobTitle,
        salary: val.salary,
        status: val.status,
        joinDate: new Date().toISOString().split('T')[0],
        avatar: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 1000)}?w=150&auto=format&fit=crop&q=80`,
        skills: skillsArray,
        bio: 'Team member profile.',
      };

      this.empService.create(newEmp).subscribe(() => this.closeModal());
    }
  }
}
