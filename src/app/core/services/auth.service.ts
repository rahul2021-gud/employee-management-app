import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Employee, UserRole } from '../models/employee.model';

export type { UserRole };

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  // Fallback initial value before HTTP completes
  readonly currentUser = signal<CurrentUser>({
    id: 'usr-1',
    name: 'Sarah Connor',
    email: 'sarah.connor@emppulse.com',
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  });

  // Cached full employee list from JSON
  private employeesCache: Employee[] = [];

  // Computed Permissions based on current role
  readonly currentRole = computed(() => this.currentUser().role);
  readonly isAdmin = computed(() => this.currentUser().role === 'ADMIN');
  readonly isHR = computed(() => this.currentUser().role === 'HR');
  readonly isEmployee = computed(() => this.currentUser().role === 'EMPLOYEE');

  // Can manage employees (Admin and HR can edit/delete, regular employee cannot)
  readonly canManageEmployees = computed(() => {
    const role = this.currentUser().role;
    return role === 'ADMIN' || role === 'HR';
  });

  // Can delete (Only ADMIN can perform hard delete)
  readonly canDeleteEmployees = computed(() => this.currentUser().role === 'ADMIN');

  constructor() {
    this.loadUserFromJson();
  }

  /**
   * Loads user data directly from public/data/employees.json
   */
  private loadUserFromJson(): void {
    this.http.get<Employee[]>('/data/employees.json').subscribe({
      next: (employees) => {
        this.employeesCache = employees;

        // Find the user with role ADMIN (or id 'usr-1') in employees.json
        const adminUser = employees.find((e) => e.id === 'usr-1' || e.role === 'ADMIN');
        if (adminUser) {
          this.currentUser.set({
            id: adminUser.id,
            name: `${adminUser.firstName} ${adminUser.lastName}`,
            email: adminUser.email,
            role: (adminUser.role as UserRole) || 'ADMIN',
            avatar: adminUser.avatar,
          });
        }
      },
      error: (err) => {
        console.warn('Could not load user from employees.json, using fallback:', err);
      },
    });
  }

  /**
   * Switches active role. If employees are loaded from JSON,
   * switches the active user identity to a real employee matching that role.
   */
  switchRole(role: UserRole): void {
    if (this.employeesCache.length > 0) {
      const match = this.employeesCache.find((e) => e.role === role);
      if (match) {
        this.currentUser.set({
          id: match.id,
          name: `${match.firstName} ${match.lastName}`,
          email: match.email,
          role,
          avatar: match.avatar,
        });
        return;
      }
    }

    this.currentUser.update((user) => ({
      ...user,
      role,
    }));
  }
}
