import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePayrollSummary,
  convertCandidateToEmployee,
  filterEmployees,
  moveCandidateStage,
  searchSourcingMatches,
  updateLeaveStatus,
  validateDemoRequest,
} from './talentLogic';
import { INITIAL_CANDIDATES, INITIAL_EMPLOYEES, INITIAL_LEAVE_REQUESTS } from '../data/seedData';

test('moveCandidateStage updates target candidate stage without mutating others', () => {
  const next = moveCandidateStage(INITIAL_CANDIDATES, 'cand-1', 'Tech interview');
  assert.equal(next.find((c) => c.id === 'cand-1')?.stage, 'Tech interview');
  assert.equal(next.find((c) => c.id === 'cand-2')?.stage, 'Screening call');
});

test('convertCandidateToEmployee creates unified employee record and prevents duplicates', () => {
  const offered = INITIAL_CANDIDATES.find((c) => c.id === 'cand-6')!;
  const firstPass = convertCandidateToEmployee(offered, INITIAL_EMPLOYEES, '2026-12-15');
  assert.equal(firstPass.employees.length, INITIAL_EMPLOYEES.length + 1);
  assert.equal(firstPass.newEmployee.name, 'Elena Vasquez');
  assert.equal(firstPass.updatedCandidate.stage, 'Hired');
  assert.equal(firstPass.updatedCandidate.convertedEmployeeId, firstPass.newEmployee.id);

  const secondPass = convertCandidateToEmployee(
    firstPass.updatedCandidate,
    firstPass.employees,
    '2026-12-15'
  );
  assert.equal(secondPass.employees.length, firstPass.employees.length);
});

test('filterEmployees matches by department and search text', () => {
  const eng = filterEmployees(INITIAL_EMPLOYEES, 'zurich', 'Engineering');
  assert.equal(eng.length, 1);
  assert.equal(eng[0].name, 'Claire Vance');
});

test('searchSourcingMatches ranks relevant technical candidates', () => {
  const results = searchSourcingMatches(INITIAL_CANDIDATES, 'Kubernetes Rust');
  assert.ok(results.length >= 1);
  assert.equal(results[0].name, 'Nadia Al-Mansoor');
});

test('updateLeaveStatus updates approval state accurately', () => {
  const updated = updateLeaveStatus(INITIAL_LEAVE_REQUESTS, 'lr-1', 'Approved');
  assert.equal(updated.find((r) => r.id === 'lr-1')?.status, 'Approved');
});

test('calculatePayrollSummary aggregates gross monthly payroll', () => {
  const summary = calculatePayrollSummary(INITIAL_EMPLOYEES);
  assert.equal(summary.headcount, 5);
  assert.equal(summary.totalMonthlyGross, 89400);
});

test('validateDemoRequest catches invalid email and missing fields', () => {
  const invalid = validateDemoRequest({
    firstName: '',
    lastName: 'Doe',
    company: '',
    email: 'not-an-email',
    teamSize: '50-200',
    focusArea: 'Both',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.firstName);
  assert.ok(invalid.errors.company);
  assert.ok(invalid.errors.email);

  const valid = validateDemoRequest({
    firstName: 'Jordan',
    lastName: 'Reyes',
    company: 'Vertex AI',
    email: 'jordan@vertex.io',
    teamSize: '50-200',
    focusArea: 'Both',
  });
  assert.equal(valid.valid, true);
});
