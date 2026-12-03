# EmpPulse Enterprise HRMS — Project Architecture & Evolution Journal

This living document captures every architectural decision, user requirement, structural refactoring, and data flow strategy implemented in this project. It serves as the single source of truth for understanding how the codebase is built and how it transitions from mock-driven development to a full-scale ASP.NET Core backend.

---

## 1. Project Vision & Fundamental Principles

### A. The Core Principle: Zero Hardcoded Static Data in TS Files
* **Rule:** No component or service should hold hardcoded business records or user identities in TypeScript constants.
* **API Simulation:** All mock data resides in `public/data/*.json` and must be accessed exclusively through Angular's `HttpClient` (`/data/employees.json`, `/data/departments.json`, etc.).
* **Seamless Backend Transition:** The mock services implement the exact same TypeScript contracts (`EmployeeService` abstract class) as the eventual real REST API service (`EmployeeApiService`). When the ASP.NET Core API is connected, switching is as simple as flipping `environment.useMock = false` in `app.config.ts` without touching a single component.

### B. Smart & Dumb (Container & Presentational) Component Architecture
* **`generic/` (Dumb UI Layer):** 
  - Pure presentational components.
  - Rely exclusively on Signal inputs (`input()`) and Outputs (`output()`).
  - Zero dependencies on backend services or business logic.
  - Handles UI layout, styling, and animations.
* **`features/` (Smart Container Layer):**
  - Injects services (`EmployeeService`, `AuthService`).
  - Holds state and reactive filters via Signals (`signal()`, `computed()`).
  - Feeds data DOWN to generic components; listens to events UP.

### C. Multi-Tenant PBAC (Permission-Based Access Control) Architecture
* **The Multi-Tenancy Model (SaaS like Keka):**
  - Multiple companies (tenants) use the same application.
  - At runtime, tenant context dictates database/connection and custom configurations.
  - Companies can create **any custom role names** (e.g. "Team Lead", "Talent Partner", "Shift Supervisor").
* **Why PBAC instead of RBAC?**
  - **Roles are NEVER hardcoded in UI code.** Checking `if (role === 'ADMIN')` breaks when a company creates custom roles.
  - **Roles are just named buckets of permissions.**
  - **Permissions are granular action tokens:** `<module>:<action>`:
    - `employees:read`, `employees:create`, `employees:update`, `employees:delete`, `employees:export`
    - `departments:read`, `departments:manage`
    - `leaves:apply`, `leaves:approve`
  - UI components check **Permissions**, not Roles:
    ```html
    <button *appHasPermission="'employees:delete'">Delete</button>
    ```
* **Can two roles have identical permission sets?**
  - Functionally they grant the same access, but businesses often maintain them for title distinction (e.g. "Senior Manager" vs "Principal Lead") or as staging templates for future customization. The system allows this freely.

---

## 2. Directory Structure Overview

```text
src/app/
├── core/                               <-- SINGLETON ARCHITECTURE CONTRACTS
│   ├── models/                         
│   │   └── employee.model.ts           <-- Interfaces (Employee, Department, UserRole, Stats)
│   └── services/                       
│       ├── auth.service.ts             <-- RBAC Auth & Current User (Loads dynamically from JSON)
│       ├── employee.service.ts         <-- Abstract Repository Contract
│       ├── employee-mock.service.ts    <-- Mock REST Adapter (fetches /data/*.json + localStorage)
│       ├── employee-api.service.ts     <-- Real ASP.NET Core REST API Adapter
│       └── theme.service.ts            <-- Dark / Light theme signal state
│
├── generic/                            <-- 100% REUSABLE PRESENTATIONAL (DUMB) UI
│   ├── status-badge/
│   │   └── status-badge.component.ts   <-- Status pills (Active, On Leave, Inactive)
│   ├── modal/
│   │   └── modal.component.ts          <-- Dialog popup shell with <ng-content> projection
│   ├── card/
│   │   └── employee-card.component.ts  <-- Single employee profile card (atomic presentation)
│   ├── card-grid/
│   │   └── employee-card-grid.component.ts <-- Multi-card grid container
│   ├── table/
│   │   ├── employee-table-row.component.ts <-- Single <tr> table row component
│   │   └── employee-table.component.ts <-- <table> shell and header wrapper
│
├── shared/                             <-- SHARED APPLICATION UTILITIES
│   ├── directives/
│   │   ├── has-role.directive.ts       <-- ⭐ *appHasRole structural directive (RBAC)
│   │   └── hover-elevate.directive.ts  <-- Micro-interaction hover depth directive
│   ├── pipes/
│   │   └── short-name.pipe.ts          <-- Converts full name into initials (e.g., "Sarah Connor" -> "SC")
│   └── components/
│       ├── navbar/                     <-- Global navigation bar, mock store reset, theme toggle
│       └── sidebar/                    <-- Collapsible sidebar displaying dynamic active user profile
│
├── features/                           <-- SMART BUSINESS FEATURES
│   ├── dashboard/                      <-- Analytical executive metrics
│   └── employees/                      
│       └── employee-list/              <-- Smart employee orchestrator (Table/Grid view switcher, modal forms)
│
public/
└── data/                               <-- REST API SIMULATION LAYER (MOCK DATABASE)
    ├── employees.json                  <-- Full employee registry including roles (ADMIN, HR, EMPLOYEE)
    └── departments.json                <-- Department list & metadata
```

---

## 3. Step-by-Step Evolution & Changelog

### Phase 1: Entry Point & Bootstrapping Clarification
* **Question Explored:** How does Angular start up? What is `<app-root>`?
* **Findings:**
  - `angular.json` is the build blueprint (`"index": "src/index.html"`, `"browser": "src/main.ts"`).
  - Browser downloads `index.html` first.
  - Angular CLI injects compiled `main.js` which executes `bootstrapApplication(AppComponent, appConfig)`.
  - `AppComponent` matches selector `<app-root>` in `index.html` and renders the component tree.
  - Routing: `app.routes.ts` is provided to DI in `app.config.ts` via `provideRouter(routes)` and renders matching components into `<router-outlet>`.

### Phase 2: Dependency Injection & Tree-Shaking Principles
* **Question Explored:** Why `@Injectable({ providedIn: 'root' })` vs alternatives?
* **Architectural Decisions:**
  - `providedIn: 'root'` provides singleton scope and enables bundler tree-shaking.
  - In `app.config.ts`, `EmployeeService` is mapped dynamically using Dependency Inversion:
    ```typescript
    {
      provide: EmployeeService,
      useClass: environment.useMock ? EmployeeMockService : EmployeeApiService,
    }
    ```
  - **Tree-shaking Analysis:** Ternary expressions with static imports include both classes in dev bundles; total separation for production requires environment file replacements in `angular.json`.

### Phase 3: Transition to Smart & Dumb Architecture with `generic/`
* **Problem:** `EmployeeListComponent` was previously a "Fat Component" holding raw HTML tables, modal templates, card views, and business operations.
* **Solution:**
  1. Created `StatusBadgeComponent` for unified status pills.
  2. Created `ModalComponent` utilizing Angular Content Projection (`<ng-content>`) for decoupled form rendering.
  3. Created `EmployeeTableRowComponent` (`tr[app-employee-table-row]`) and `EmployeeTableComponent`.
  4. Created `EmployeeCardComponent` (`app-employee-card`) and `EmployeeCardGridComponent` (`app-employee-card-grid`) for Grid layout.
  5. Refactored `EmployeeListComponent` into a Smart Component holding `viewMode = signal<'table' | 'grid'>('table')`.

### Phase 4: Role-Based Access Control (RBAC) via Structural Directive
* **User Directive:** Replace boolean prop drilling (`[canEdit]`, `[canDelete]`) with an enterprise structural directive.
* **Implementation:**
  - Created `HasRoleDirective` (`*appHasRole`):
    ```html
    <button *appHasRole="['ADMIN', 'HR']" (click)="edit.emit(emp)">Edit</button>
    <button *appHasRole="'ADMIN'" (click)="delete.emit(emp)">Delete</button>
    ```
  - Powered by Angular Signals and `effect()` inside `HasRoleDirective`, watching `authService.currentRole()`.
  - Unauthorized elements are completely removed from the DOM, not hidden via CSS.

### Phase 5: Decoupling User Data from Code to JSON API
* **User Directive:** Do not hardcode `currentUser` inside `auth.service.ts`; store user records in `employees.json` and fetch via `HttpClient`.
* **Implementation:**
  - Added Sarah Connor (`usr-1`, `role: "ADMIN"`) to `public/data/employees.json`.
  - Added `role: "HR"` and `role: "EMPLOYEE"` to other employees.
  - Updated `AuthService` to inject `HttpClient` and dynamically fetch `/data/employees.json`.
  - Role switcher in UI ("View as: Admin | Employee") switches identity to real employees in the JSON.
  - Linked `SidebarComponent` bottom user badge to `authService.currentUser()` for live reactive profile display.

---

## 4. Current API Endpoints & Mock Data Schema

### `public/data/employees.json`
| Property | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique identifier (`usr-1`, `emp-101`, etc.) |
| `firstName` | `string` | First name |
| `lastName` | `string` | Last name |
| `email` | `string` | Work email |
| `phone` | `string` | Contact phone |
| `departmentId` | `string` | Reference ID to department |
| `departmentName` | `string` | Department label |
| `jobTitle` | `string` | Professional title |
| `salary` | `number` | Annual base salary in USD |
| `status` | `'Active' \| 'Inactive' \| 'On Leave'` | Current employment status |
| `joinDate` | `string` | ISO Date `YYYY-MM-DD` |
| `avatar` | `string` | Image URL |
| `role` | `'ADMIN' \| 'HR' \| 'EMPLOYEE'` | Security authorization role for RBAC |
| `skills` | `string[]` | Technical competencies |
| `bio` | `string` | Professional summary |

### `public/data/departments.json`
Contains organizational units (`Engineering`, `Product & Design`, `Quality Assurance`, `Human Resources`, `Finance & Legal`, `Sales & Marketing`).

---

## 5. Upcoming Roadmap (Full HRMS Target)

- [x] **UI Polish & Spacing Fixes:** Cleaned up dev text subtitles and enhanced filter bar layout with dedicated spacing gap before table/grid views.
- [ ] **Leave Management Module:** Generic calendar/request component fetching from `/data/leaves.json`.
- [ ] **Payroll & Compensation Module:** Salary breakdown & payslip generation.
- [ ] **Generic Form Control Library (`generic/form-controls`):** Reusable reactive inputs, selects, and toggles.
- [ ] **Pagination & Sorting in Generic Table:** Add generic pagination controls to `app-employee-table`.
- [ ] **ASP.NET Core REST API Integration:** Swap `EmployeeMockService` with real backend HTTP controllers.
