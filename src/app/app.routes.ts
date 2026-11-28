import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
    title: 'Dashboard | EmpPulse Enterprise',
  },
  {
    path: 'employees',
    loadComponent: () =>
      import('./features/employees/employee-list/employee-list.component').then(
        (m) => m.EmployeeListComponent
      ),
    title: 'Employee Directory | EmpPulse Enterprise',
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
