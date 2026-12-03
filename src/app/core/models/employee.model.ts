export type UserRole = 'ADMIN' | 'HR' | 'EMPLOYEE';

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  departmentId: string;
  departmentName: string;
  jobTitle: string;
  salary: number;
  status: 'Active' | 'Inactive' | 'On Leave';
  joinDate: string;
  avatar: string;
  skills: string[];
  bio: string;
  role?: UserRole;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  icon: string;
  description: string;
}

export interface EmployeeFilter {
  searchTerm: string;
  departmentId: string;
  status: string;
  sortBy: keyof Employee | '';
  sortOrder: 'asc' | 'desc';
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  onLeaveEmployees: number;
  inactiveEmployees: number;
  totalPayroll: number;
  averageSalary: number;
  departmentCounts: { [department: string]: number };
}
