import { Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { Employee, Department, DashboardStats } from '../models/employee.model';

/**
 * Abstract Base Service (Repository / Adapter Contract)
 * 
 * Components inject this abstract class: `inject(EmployeeService)`.
 * Angular's Dependency Injection container supplies either:
 *  - `EmployeeMockService` (static JSON files / localStorage simulation)
 *  - `EmployeeApiService` (real ASP.NET Core Web API / REST backend)
 * 
 * When migrating to a real backend, ZERO component files are touched.
 * Only the provider configuration in `app.config.ts` is switched.
 */
export abstract class EmployeeService {
  // Readonly Reactive State (Signals)
  abstract readonly employees: Signal<Employee[]>;
  abstract readonly departments: Signal<Department[]>;
  abstract readonly stats: Signal<DashboardStats>;
  abstract readonly isLoading: Signal<boolean>;
  abstract readonly error: Signal<string | null>;

  // Data Fetching & Queries
  abstract loadAll(): void;
  abstract getAll(): Observable<Employee[]>;
  abstract getById(id: string): Observable<Employee | undefined>;

  // CRUD Mutations
  abstract create(employeeData: Omit<Employee, 'id'>): Observable<Employee>;
  abstract update(id: string, updates: Partial<Employee>): Observable<Employee>;
  abstract delete(id: string): Observable<boolean>;
  abstract toggleStatus(id: string): Observable<Employee>;

  // Utility
  abstract resetToDefaultFixtures?(): void;
}
