import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';

import { routes } from './app.routes';
import { EmployeeService } from './core/services/employee.service';
import { EmployeeMockService } from './core/services/employee-mock.service';
import { EmployeeApiService } from './core/services/employee-api.service';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    provideAnimations(),
    // Dependency Inversion: Components depend only on EmployeeService abstract contract.
    // Swapping to a real ASP.NET Core API requires changing only environment.useMock or this provider!
    {
      provide: EmployeeService,
      useClass: environment.useMock ? EmployeeMockService : EmployeeApiService,
    },
  ],
};
