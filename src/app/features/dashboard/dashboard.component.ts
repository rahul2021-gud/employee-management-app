import { Component, inject } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EmployeeService } from '../../core/services/employee.service';
import { HoverElevateDirective } from '../../shared/directives/hover-elevate.directive';
import { ShortNamePipe } from '../../shared/pipes/short-name.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe, RouterLink, HoverElevateDirective, ShortNamePipe],
  template: `
    <div class="space-y-8 animate-fadeIn">
      <!-- Welcome Hero Banner -->
      <div class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-8 text-white shadow-xl shadow-indigo-500/10">
        <div class="absolute -right-8 -top-8 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none"></div>
        <div class="relative z-10 max-w-2xl">
          <span class="inline-block px-3 py-1 rounded-full bg-white/20 text-indigo-100 text-xs font-semibold uppercase tracking-wider mb-3">
            Executive Control Tower
          </span>
          <h2 class="text-3xl font-extrabold tracking-tight">Organization Overview & Talent Metrics</h2>
          <p class="mt-2 text-indigo-100/90 text-sm leading-relaxed">
            Real-time analytics powered by Angular 18 Signals and simulated asynchronous JSON data feeds. Zero-latency filtering and reactive state management.
          </p>
          <div class="mt-6 flex flex-wrap gap-3">
            <a
              routerLink="/employees"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 font-semibold text-sm shadow-md hover:bg-indigo-50 transition-all hover:scale-[1.02]">
              View All Employees
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
              </svg>
            </a>
          </div>
        </div>
      </div>

      <!-- Top KPI Metric Cards (Signals Driven) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <!-- Total Headcount -->
        <div appHoverElevate class="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Workforce</span>
            <div class="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-baseline gap-2">
            <span class="text-3xl font-extrabold text-slate-900 dark:text-white">{{ stats().totalEmployees }}</span>
            <span class="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">Live</span>
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400 mt-1 block">Active across all teams</span>
        </div>

        <!-- Active Employees -->
        <div appHoverElevate class="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Active Staff</span>
            <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-baseline gap-2">
            <span class="text-3xl font-extrabold text-slate-900 dark:text-white">{{ stats().activeEmployees }}</span>
            <span class="text-xs font-medium text-slate-500">
              ({{ stats().totalEmployees ? ((stats().activeEmployees / stats().totalEmployees) * 100 | number:'1.0-0') : 0 }}%)
            </span>
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400 mt-1 block">Operational availability</span>
        </div>

        <!-- Total Annual Payroll -->
        <div appHoverElevate class="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Payroll</span>
            <div class="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-baseline gap-2">
            <span class="text-2xl font-extrabold text-slate-900 dark:text-white">{{ stats().totalPayroll | currency:'USD':'symbol':'1.0-0' }}</span>
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400 mt-1 block">Annualized compensation</span>
        </div>

        <!-- Average Compensation -->
        <div appHoverElevate class="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Avg. Salary</span>
            <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-baseline gap-2">
            <span class="text-2xl font-extrabold text-slate-900 dark:text-white">{{ stats().averageSalary | currency:'USD':'symbol':'1.0-0' }}</span>
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400 mt-1 block">Per headcount baseline</span>
        </div>
      </div>

      <!-- Department Distribution & Recent Staff Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Department Distribution -->
        <div class="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-sm lg:col-span-1">
          <h3 class="font-bold text-slate-900 dark:text-white text-base">Department Breakdown</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Resource allocation by business unit</p>

          <div class="mt-6 space-y-4">
            @for (dept of departments(); track dept.id) {
              @let count = stats().departmentCounts[dept.name] || 0;
              @let pct = stats().totalEmployees ? ((count / stats().totalEmployees) * 100) : 0;
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>{{ dept.name }}</span>
                  <span class="text-slate-500">{{ count }} staff ({{ pct | number:'1.0-0' }}%)</span>
                </div>
                <div class="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    class="bg-indigo-600 h-full rounded-full transition-all duration-500"
                    [style.width.%]="pct">
                  </div>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Recent Employee Spotlight -->
        <div class="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-sm lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-bold text-slate-900 dark:text-white text-base">Key Team Members</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Top contributors and department leads</p>
            </div>
            <a routerLink="/employees" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 flex items-center gap-1">
              Explore All
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          <div class="divide-y divide-slate-100 dark:divide-slate-700/60">
            @for (emp of employees().slice(0, 4); track emp.id) {
              <div class="py-3.5 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3 min-w-0">
                  <img
                    [src]="emp.avatar"
                    [alt]="emp.firstName"
                    class="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/20 shrink-0"
                  />
                  <div class="min-w-0">
                    <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {{ emp.firstName }} {{ emp.lastName }}
                    </p>
                    <p class="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {{ emp.jobTitle }} • <span class="text-indigo-600 dark:text-indigo-400 font-medium">{{ emp.departmentName }}</span>
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-3 shrink-0">
                  <span
                    [class]="emp.status === 'Active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400' : (emp.status === 'On Leave' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300')"
                    class="px-2.5 py-0.5 rounded-full text-xs font-semibold">
                    {{ emp.status }}
                  </span>
                  <span class="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {{ emp.salary | currency:'USD':'symbol':'1.0-0' }}
                  </span>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent {
  private empService = inject(EmployeeService);

  readonly employees = this.empService.employees;
  readonly departments = this.empService.departments;
  readonly stats = this.empService.stats;
}
