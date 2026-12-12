export type HiringStage = 'Screening call' | 'Tech interview' | 'Culture fit' | 'Offered' | 'Hired';

export type Department =
  | 'Engineering'
  | 'Product'
  | 'Design'
  | 'Operations'
  | 'Talent & People';

export interface Candidate {
  id: string;
  name: string;
  role: string;
  department: Department;
  location: string;
  appliedDate: string;
  stage: HiringStage;
  matchScore: number;
  matchLabel: 'Excellent match' | 'Strong match' | 'Good fit';
  email: string;
  phone: string;
  source: string;
  salaryExpectation: string;
  currency: string;
  monthlySalary: number;
  skills: string[];
  summary: string;
  avatar: string;
  convertedEmployeeId?: string;
}

export interface Employee {
  id: string;
  peopleId: number;
  name: string;
  title: string;
  department: Department;
  workLocation: string;
  typeOfHire: 'Direct' | 'Contractor';
  tenure: string;
  startDate: string;
  directReportsCount: number;
  reportsTo: string;
  email: string;
  phone: string;
  monthlySalary: number;
  currency: string;
  leaveBalanceDays: number;
  avatar: string;
  status: 'Active' | 'Onboarding';
}

export interface JobPosting {
  id: string;
  title: string;
  department: Department;
  location: string;
  employmentType: 'Full-time' | 'Contract';
  salaryRange: string;
  status: 'Published' | 'Draft';
  openings: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: Department;
  type: 'Annual leave' | 'Medical leave' | 'Parental leave';
  startDate: string;
  endDate: string;
  days: number;
  status: 'Pending' | 'Approved' | 'Declined';
}

export interface DemoFormInput {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  teamSize: string;
  focusArea: 'Recruitment' | 'Workforce' | 'Both';
}

export type AppView = 'marketing' | 'dashboard';
export type DashboardTab =
  | 'home'
  | 'people'
  | 'org-chart'
  | 'ai-sourcing'
  | 'pipeline'
  | 'jobs'
  | 'time-off'
  | 'payroll';
