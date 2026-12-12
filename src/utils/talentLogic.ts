import { Candidate, DemoFormInput, Employee, HiringStage, LeaveRequest } from '../types/talent';

export function moveCandidateStage(
  candidates: Candidate[],
  candidateId: string,
  nextStage: HiringStage
): Candidate[] {
  return candidates.map((c) => (c.id === candidateId ? { ...c, stage: nextStage } : c));
}

export function convertCandidateToEmployee(
  candidate: Candidate,
  employees: Employee[],
  startDate = '2026-12-15'
): { employees: Employee[]; newEmployee: Employee; updatedCandidate: Candidate } {
  if (candidate.convertedEmployeeId) {
    const existing = employees.find((e) => e.id === candidate.convertedEmployeeId);
    if (existing) {
      return {
        employees,
        newEmployee: existing,
        updatedCandidate: { ...candidate, stage: 'Hired' },
      };
    }
  }

  const maxPeopleId = employees.reduce((max, emp) => Math.max(max, emp.peopleId), 100);
  const nextPeopleId = maxPeopleId + 1;
  const newEmployee: Employee = {
    id: `emp-${nextPeopleId}`,
    peopleId: nextPeopleId,
    name: candidate.name,
    title: candidate.role,
    department: candidate.department,
    workLocation: candidate.location,
    typeOfHire: 'Direct',
    tenure: '0y 0m 1d',
    startDate,
    directReportsCount: 0,
    reportsTo: 'Claire Vance',
    email: candidate.email,
    phone: candidate.phone,
    monthlySalary: candidate.monthlySalary,
    currency: candidate.currency,
    leaveBalanceDays: 20,
    avatar: candidate.avatar,
    status: 'Onboarding',
  };

  const updatedCandidate: Candidate = {
    ...candidate,
    stage: 'Hired',
    convertedEmployeeId: newEmployee.id,
  };

  return {
    employees: [newEmployee, ...employees],
    newEmployee,
    updatedCandidate,
  };
}

export function filterEmployees(
  employees: Employee[],
  query: string,
  departmentFilter: string
): Employee[] {
  const normalized = query.trim().toLowerCase();
  return employees.filter((emp) => {
    const matchesDept = departmentFilter === 'All' || emp.department === departmentFilter;
    if (!matchesDept) return false;
    if (!normalized) return true;
    return (
      emp.name.toLowerCase().includes(normalized) ||
      emp.title.toLowerCase().includes(normalized) ||
      emp.workLocation.toLowerCase().includes(normalized) ||
      String(emp.peopleId).includes(normalized)
    );
  });
}

export function searchSourcingMatches(candidates: Candidate[], prompt: string): Candidate[] {
  const q = prompt.trim().toLowerCase();
  if (!q) return candidates;
  const terms = q.split(/\s+/).filter((t) => t.length > 2);
  if (terms.length === 0) return candidates;

  const scored = candidates
    .map((candidate) => {
      const haystack = [
        candidate.name,
        candidate.role,
        candidate.department,
        candidate.location,
        candidate.summary,
        ...candidate.skills,
      ]
        .join(' ')
        .toLowerCase();

      const hits = terms.reduce((acc, term) => (haystack.includes(term) ? acc + 1 : acc), 0);
      return { candidate, hits };
    })
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits || b.candidate.matchScore - a.candidate.matchScore);

  return scored.map((entry) => entry.candidate);
}

export function updateLeaveStatus(
  requests: LeaveRequest[],
  requestId: string,
  status: 'Approved' | 'Declined'
): LeaveRequest[] {
  return requests.map((req) => (req.id === requestId ? { ...req, status } : req));
}

export function calculatePayrollSummary(employees: Employee[]): {
  headcount: number;
  totalMonthlyGross: number;
  averageMonthlySalary: number;
} {
  const headcount = employees.length;
  const totalMonthlyGross = employees.reduce((sum, emp) => sum + emp.monthlySalary, 0);
  const averageMonthlySalary = headcount > 0 ? Math.round(totalMonthlyGross / headcount) : 0;
  return {
    headcount,
    totalMonthlyGross,
    averageMonthlySalary,
  };
}

export function validateDemoRequest(input: DemoFormInput): {
  valid: boolean;
  errors: Partial<Record<keyof DemoFormInput, string>>;
} {
  const errors: Partial<Record<keyof DemoFormInput, string>> = {};
  if (!input.firstName.trim()) errors.firstName = 'First name is required';
  if (!input.lastName.trim()) errors.lastName = 'Last name is required';
  if (!input.company.trim()) errors.company = 'Company name is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(input.email.trim())) {
    errors.email = 'Enter a valid work email address';
  }
  if (!input.teamSize.trim()) errors.teamSize = 'Select your team size';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
