import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError, of, map } from 'rxjs';
import { Employee, Department, DashboardStats } from '../models/employee.model';
import { EmployeeService } from './employee.service';
import { environment } from '../../../environments/environment';

/**
 * Real API Service Adapter
 * 
 * Communicates with backend REST API (e.g., ASP.NET Core Web API).
 * Implements the exact same `EmployeeService` contract.
 * Automatically updates reactive signals upon successful HTTP requests.
 */
@Injectable({
  providedIn: 'root',
})
export class EmployeeApiService implements EmployeeService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  // Reactive State Signals
  private employeesSignal = signal<Employee[]>([]);
  private departmentsSignal = signal<Department[]>([]);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);

  // Readonly Public Signals for Components
  readonly employees = this.employeesSignal.asReadonly();
  readonly departments = this.departmentsSignal.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  // Derived Real-time Analytics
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
    this.loadAll();
  }

  loadAll(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    // Load departments
    this.http.get<Department[]>(`${this.baseUrl}/departments`).subscribe({
      next: (depts) => this.departmentsSignal.set(depts),
      error: (err) => console.error('Failed to load departments from API', err),
    });

    // Load employees
    this.http.get<Employee[]>(`${this.baseUrl}/employees`).subscribe({
      next: (emps) => {
        this.employeesSignal.set(emps);
        this.loadingSignal.set(false);
      },
      error: (err) => {
        this.errorSignal.set('Failed to fetch employees from backend server.');
        this.loadingSignal.set(false);
      },
    });
  }

  getAll(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.baseUrl}/employees`).pipe(
      tap((emps) => this.employeesSignal.set(emps)),
      catchError((err) => {
        this.errorSignal.set(err.message || 'Error fetching employees');
        return throwError(() => err);
      })
    );
  }

  getById(id: string): Observable<Employee> {
    return this.http.get<Employee>(`${this.baseUrl}/employees/${id}`);
  }

  create(employeeData: Omit<Employee, 'id'>): Observable<Employee> {
    return this.http.post<Employee>(`${this.baseUrl}/employees`, employeeData).pipe(
      tap((created) => {
        this.employeesSignal.update((current) => [created, ...current]);
      }),
      catchError((err) => {
        this.errorSignal.set(err.message || 'Failed to create employee');
        return throwError(() => err);
      })
    );
  }

  update(id: string, updates: Partial<Employee>): Observable<Employee> {
    return this.http.put<Employee>(`${this.baseUrl}/employees/${id}`, updates).pipe(
      tap((updated) => {
        this.employeesSignal.update((list) =>
          list.map((emp) => (emp.id === id ? { ...emp, ...updated } : emp))
        );
      }),
      catchError((err) => {
        this.errorSignal.set(err.message || 'Failed to update employee');
        return throwError(() => err);
      })
    );
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<void>(`${this.baseUrl}/employees/${id}`).pipe(
      tap(() => {
        this.employeesSignal.update((list) => list.filter((emp) => emp.id !== id));
      }),
      map(() => true),
      catchError((err) => {
        this.errorSignal.set(err.message || 'Failed to delete employee');
        return throwError(() => err);
      })
    );
  }

  toggleStatus(id: string): Observable<Employee> {
    const emp = this.employeesSignal().find((e) => e.id === id);
    if (!emp) return throwError(() => new Error('Employee not found'));

    const nextStatus: Employee['status'] =
      emp.status === 'Active' ? 'Inactive' : 'Active';

    return this.update(id, { status: nextStatus });
  }

  resetToDefaultFixtures(): void {
    // Calling backend reset endpoint or reload
    this.loadAll();
  }
}
