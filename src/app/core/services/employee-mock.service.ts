import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay, tap, catchError, map } from 'rxjs';
import { Employee, Department, DashboardStats, EmployeeFilter } from '../models/employee.model';
import { EmployeeService } from './employee.service';

const STORAGE_KEY = 'emp_mgmt_data_v1';

@Injectable({
  providedIn: 'root',
})
export class EmployeeMockService implements EmployeeService {
  private http = inject(HttpClient);

  // Core Reactive Signals State
  private employeesSignal = signal<Employee[]>([]);
  private departmentsSignal = signal<Department[]>([]);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);

  // Public Readonly Signals
  readonly employees = this.employeesSignal.asReadonly();
  readonly departments = this.departmentsSignal.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  // Computed Analytical Signals
  readonly stats = computed<DashboardStats>(() => {
    const list = this.employeesSignal();
    const total = list.length;
    const active = list.filter((e) => e.status === 'Active').length;
    const onLeave = list.filter((e) => e.status === 'On Leave').length;
    const inactive = list.filter((e) => e.status === 'Inactive').length;
    const totalPayroll = list.reduce((sum, e) => sum + (e.salary || 0), 0);
    const averageSalary = total > 0 ? Math.round(totalPayroll / total) : 0;

    const departmentCounts: { [key: string]: number } = {};
    for (const emp of list) {
      departmentCounts[emp.departmentName] = (departmentCounts[emp.departmentName] || 0) + 1;
    }

    return {
      totalEmployees: total,
      activeEmployees: active,
      onLeaveEmployees: onLeave,
      inactiveEmployees: inactive,
      totalPayroll,
      averageSalary,
      departmentCounts,
    };
  });

  constructor() {
    this.initializeData();
  }

  loadAll(): void {
    this.initializeData();
  }

  /**
   * Initializes data either from localStorage (if user made edits) or from public static JSON
   */
  private initializeData(): void {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.employeesSignal.set(parsed.employees || []);
        this.departmentsSignal.set(parsed.departments || []);
        return;
      } catch (err) {
        console.warn('Failed to parse localStorage data, falling back to JSON', err);
      }
    }

    this.loadingSignal.set(true);

    // Fetch initial static fixtures from public/data/ (using relative path for base-href compatibility)
    this.http.get<Department[]>('data/departments.json').subscribe({
      next: (depts) => {
        this.departmentsSignal.set(depts);
        this.http.get<Employee[]>('data/employees.json').subscribe({
          next: (emps) => {
            this.employeesSignal.set(emps);
            this.persistToStorage();
            this.loadingSignal.set(false);
          },
          error: (err) => {
            this.errorSignal.set('Failed to load initial employee data.');
            this.loadingSignal.set(false);
          },
        });
      },
      error: () => {
        this.errorSignal.set('Failed to load departments.');
        this.loadingSignal.set(false);
      },
    });
  }

  private persistToStorage(): void {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        employees: this.employeesSignal(),
        departments: this.departmentsSignal(),
      })
    );
  }

  // --- CRUD API (Returns Observables with simulated 350ms network latency) ---

  getAll(): Observable<Employee[]> {
    return of(this.employeesSignal()).pipe(delay(300));
  }

  getById(id: string): Observable<Employee | undefined> {
    const emp = this.employeesSignal().find((e) => e.id === id);
    return of(emp).pipe(delay(250));
  }

  create(employeeData: Omit<Employee, 'id'>): Observable<Employee> {
    const newEmp: Employee = {
      ...employeeData,
      id: `emp-${Date.now().toString().slice(-4)}`,
    };

    return of(newEmp).pipe(
      delay(350),
      tap((created) => {
        this.employeesSignal.update((current) => [created, ...current]);
        this.persistToStorage();
      })
    );
  }

  update(id: string, updates: Partial<Employee>): Observable<Employee> {
    const currentList = this.employeesSignal();
    const index = currentList.findIndex((e) => e.id === id);

    if (index === -1) {
      throw new Error(`Employee with id ${id} not found.`);
    }

    const updatedEmp: Employee = { ...currentList[index], ...updates };

    return of(updatedEmp).pipe(
      delay(300),
      tap((saved) => {
        this.employeesSignal.update((list) => {
          const clone = [...list];
          clone[index] = saved;
          return clone;
        });
        this.persistToStorage();
      })
    );
  }

  delete(id: string): Observable<boolean> {
    return of(true).pipe(
      delay(250),
      tap(() => {
        this.employeesSignal.update((list) => list.filter((e) => e.id !== id));
        this.persistToStorage();
      })
    );
  }

  toggleStatus(id: string): Observable<Employee> {
    const emp = this.employeesSignal().find((e) => e.id === id);
    if (!emp) throw new Error('Not found');

    const nextStatus: Employee['status'] =
      emp.status === 'Active' ? 'Inactive' : 'Active';

    return this.update(id, { status: nextStatus });
  }

  resetToDefaultFixtures(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.initializeData();
  }
}
