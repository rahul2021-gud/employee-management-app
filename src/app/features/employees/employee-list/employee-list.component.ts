import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { EmployeeService } from '../../../core/services/employee.service';
import { Employee } from '../../../core/models/employee.model';
import { ShortNamePipe } from '../../../shared/pipes/short-name.pipe';
import { HoverElevateDirective } from '../../../shared/directives/hover-elevate.directive';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ShortNamePipe, HoverElevateDirective, CurrencyPipe],
  template: `
    <div class="space-y-6 animate-fadeIn">
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Employee Directory</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your workforce, filter by department, search in real-time, and add or edit talent profiles.
          </p>
        </div>

        <button
          (click)="openModal()"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/30 transition-all hover:scale-[1.02] shrink-0">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
          </svg>
          Add New Employee
        </button>
      </div>

      <!-- Search & Filter Controls -->
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-center gap-4">
        <!-- Search Input -->
        <div class="relative w-full md:w-96">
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
        <div class="w-full md:w-56">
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
        <div class="w-full md:w-48">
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
        <div class="ml-auto text-xs font-semibold text-slate-500 shrink-0">
          Showing {{ filteredEmployees().length }} of {{ employees().length }}
        </div>
      </div>

      <!-- Employee Data Table -->
      <div class="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead class="bg-slate-50/80 dark:bg-slate-900/60 text-xs uppercase font-bold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700/80">
              <tr>
                <th class="px-6 py-4">Employee</th>
                <th class="px-6 py-4">Department & Role</th>
                <th class="px-6 py-4">Skills</th>
                <th class="px-6 py-4">Salary</th>
                <th class="px-6 py-4">Status</th>
                <th class="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-700/60">
              @for (emp of filteredEmployees(); track emp.id) {
                <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-750/50 transition-colors group">
                  <!-- Name & Avatar -->
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                      <img
                        [src]="emp.avatar"
                        [alt]="emp.firstName"
                        class="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/20 shrink-0"
                      />
                      <div>
                        <div class="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {{ emp.firstName }} {{ emp.lastName }}
                        </div>
                        <div class="text-xs text-slate-400">{{ emp.email }}</div>
                      </div>
                    </div>
                  </td>

                  <!-- Department & Role -->
                  <td class="px-6 py-4">
                    <div class="font-semibold text-slate-800 dark:text-slate-200">{{ emp.jobTitle }}</div>
                    <div class="text-xs text-indigo-600 dark:text-indigo-400 font-medium">{{ emp.departmentName }}</div>
                  </td>

                  <!-- Skills badges -->
                  <td class="px-6 py-4">
                    <div class="flex flex-wrap gap-1 max-w-xs">
                      @for (skill of emp.skills.slice(0, 3); track skill) {
                        <span class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                          {{ skill }}
                        </span>
                      }
                      @if (emp.skills.length > 3) {
                        <span class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-500 text-[11px]">
                          +{{ emp.skills.length - 3 }}
                        </span>
                      }
                    </div>
                  </td>

                  <!-- Salary -->
                  <td class="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                    {{ emp.salary | currency:'USD':'symbol':'1.0-0' }}
                  </td>

                  <!-- Status with toggle button -->
                  <td class="px-6 py-4">
                    <button
                      (click)="toggleStatus(emp.id)"
                      [title]="'Click to toggle status (Currently ' + emp.status + ')'"
                      [class]="emp.status === 'Active' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800' : (emp.status === 'On Leave' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-400 border border-amber-300 dark:border-amber-800' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600')"
                      class="px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer hover:opacity-80 transition-opacity">
                      {{ emp.status }}
                    </button>
                  </td>

                  <!-- Action buttons -->
                  <td class="px-6 py-4 text-right">
                    <div class="flex items-center justify-end gap-2">
                      <button
                        (click)="editEmployee(emp)"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-colors"
                        title="Edit Details">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>

                      <button
                        (click)="deleteEmployee(emp.id, emp.firstName)"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-700 transition-colors"
                        title="Delete Employee">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="px-6 py-12 text-center text-slate-400">
                    <div class="flex flex-col items-center justify-center">
                      <svg class="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p class="font-semibold text-slate-600 dark:text-slate-300">No employees match your search criteria</p>
                      <p class="text-xs text-slate-400 mt-1">Try clearing filters or adding a new employee record.</p>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add / Edit Modal Drawer -->
      @if (isModalOpen()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div class="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 animate-scaleUp">
            
            <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700">
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">
                {{ editingId() ? 'Edit Employee Details' : 'Add New Employee' }}
              </h3>
              <button (click)="closeModal()" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form [formGroup]="empForm" (ngSubmit)="saveEmployee()" class="mt-4 space-y-4">
              <!-- Name fields -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">First Name *</label>
                  <input formControlName="firstName" type="text" class="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Last Name *</label>
                  <input formControlName="lastName" type="text" class="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
              </div>

              <!-- Email & Phone -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Work Email *</label>
                  <input formControlName="email" type="email" class="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                  <input formControlName="phone" type="text" class="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
              </div>

              <!-- Department & Job Title -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Department *</label>
                  <select formControlName="departmentName" class="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                    @for (dept of departments(); track dept.id) {
                      <option [value]="dept.name">{{ dept.name }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Job Title *</label>
                  <input formControlName="jobTitle" type="text" class="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
              </div>

              <!-- Salary & Status -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Annual Salary ($) *</label>
                  <input formControlName="salary" type="number" class="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
                  <select formControlName="status" class="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <!-- Skills (Comma-separated for simplicity in modal) -->
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Skills (comma-separated)</label>
                <input formControlName="skillsString" placeholder="Angular, C#, SQL, Azure" type="text" class="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
              </div>

              <!-- Action buttons -->
              <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  (click)="closeModal()"
                  class="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                  Cancel
                </button>
                <button
                  type="submit"
                  [disabled]="empForm.invalid"
                  class="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-600/30 transition-all">
                  {{ editingId() ? 'Update Employee' : 'Create Profile' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
})
export class EmployeeListComponent {
  private empService = inject(EmployeeService);
  private fb = inject(FormBuilder);

  readonly employees = this.empService.employees;
  readonly departments = this.empService.departments;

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

  deleteEmployee(id: string, name: string): void {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      this.empService.delete(id).subscribe();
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
