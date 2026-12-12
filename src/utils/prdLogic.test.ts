import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDepositToGoal,
  calculateReadinessScore,
  canTakeExam,
  estimateSavingsGoalMonths,
  formatNgn,
  getSuggestedSkillsForInterest,
  isInvestmentRiskMismatch,
  validatePayrollRun,
} from './prdLogic';
import {
  buildGlobalSearchIndex,
  countSearchCategories,
  queryGlobalSearchIndex,
} from './searchIndex';
import { buildEmployerPayrollAnalytics } from './analyticsLogic';
import { Attempt, SavingsGoal, TalentProfile } from '../types/prd';
import {
  INITIAL_CERTIFICATES,
  INITIAL_EMPLOYERS,
  INITIAL_EMPLOYMENTS,
  INITIAL_ENROLLMENTS,
  INITIAL_JOBS,
  INITIAL_MENTORS,
  INITIAL_PAYROLL_RUNS,
  INITIAL_PAYSLIPS,
  INITIAL_TALENT_PROFILES,
  INITIAL_TRACKS,
  INITIAL_USERS,
} from '../data/prdSeedData';
import type { AppState } from '../context/AppContext';

function makeMockState(): AppState {
  return {
    currentUserId: 'user-employer-david',
    isAuthenticated: true,
    activeArea: 'employer',
    activeDemoRole: 'employer',
    users: INITIAL_USERS,
    tracks: INITIAL_TRACKS,
    mentors: INITIAL_MENTORS,
    enrollments: INITIAL_ENROLLMENTS,
    lessonProgress: {},
    lessonNotes: {},
    bookmarks: [],
    onboarding: { completed: true, currentStep: 10, preferredTimes: [] },
    tutorConversations: [],
    escalatedQuestions: [],
    sessions: [],
    assessments: [],
    attempts: [],
    submissions: [],
    certificates: INITIAL_CERTIFICATES,
    talentProfiles: INITIAL_TALENT_PROFILES,
    employers: INITIAL_EMPLOYERS,
    jobs: INITIAL_JOBS,
    applications: [],
    savedCandidateIds: [],
    compareCandidateIds: [],
    interviews: [],
    offers: [],
    employments: INITIAL_EMPLOYMENTS,
    payslips: INITIAL_PAYSLIPS,
    payoutAccounts: [],
    savingsGoals: [],
    investmentProducts: [],
    holdings: [],
    riskProfiles: [],
    trips: [],
    travelDeals: [],
    timeOffRequests: [],
    payrollRuns: INITIAL_PAYROLL_RUNS,
    threads: [],
    notifications: [],
    moderationReports: [],
    waitlistEmails: [],
    platformSettings: {
      standardMonthlyNgn: 18000,
      proMonthlyNgn: 35000,
      creditPackNgn: 15000,
      defaultExamPassPct: 70,
      freeTutorDailyLimit: 20,
      enableTravelDeals: true,
      enableInvestments: true,
    },
  };
}

test('formatNgn formats amounts and hidden privacy mask cleanly', () => {
  assert.equal(formatNgn(412500), '₦412,500');
  assert.equal(formatNgn(412500, true), '₦ •••••');
  assert.equal(formatNgn(-5000), '−₦5,000');
});

test('getSuggestedSkillsForInterest maps ONB-01a choices to 3 skills', () => {
  const designMatch = getSuggestedSkillsForInterest('I like making things look good and work well');
  assert.deepEqual(designMatch, ['product-design', 'frontend-development', 'digital-marketing']);
});

test('estimateSavingsGoalMonths rounds up months needed', () => {
  assert.equal(estimateSavingsGoalMonths(1200000, 200000), 6);
  assert.equal(estimateSavingsGoalMonths(1000000, 300000), 4);
});

test('calculateReadinessScore computes weighted components and job-ready band', () => {
  const profile: TalentProfile = {
    learnerId: 'u-tolu',
    headline: 'Junior Product Designer',
    bio: 'Designing accessible SaaS tools.',
    location: 'Lagos, Nigeria',
    workModes: ['Remote'],
    salaryMinNgn: 400000,
    salaryMaxNgn: 600000,
    availableFrom: '2027-01-10',
    skills: [
      { name: 'Figma', verified: true },
      { name: 'Wireframing', verified: true },
      { name: 'User Research', verified: true },
    ],
    projects: [{ title: 'Fintech Onboarding', summary: 'Redesigned KYC', grade: 'Meets expectations', link: '#' }],
    visible: false,
    languages: ['English'],
  };
  const readiness = calculateReadinessScore({
    completedLevels: 4,
    examScores: [85, 85],
    projectPassRatePct: 90,
    mentorEndorsed: true,
    profile,
  });
  assert.equal(readiness.score, 95);
  assert.equal(readiness.band, 'Job-ready');
});

test('canTakeExam enforces 3-attempt limit and 48h cooldown', () => {
  const now = new Date('2026-12-12T12:00:00Z').getTime();
  const attempts: Attempt[] = [
    {
      id: 'a1',
      assessmentId: 'exam-1',
      learnerId: 'u1',
      number: 1,
      startedAt: '2026-12-11T10:00:00Z',
      scorePct: 58,
      passed: false,
      topicScores: {},
      tabSwitches: 0,
      cooldownUntil: '2026-12-13T10:00:00Z',
      status: 'graded',
    },
  ];
  const blocked = canTakeExam(attempts, now);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.attemptsRemaining, 2);
});

test('isInvestmentRiskMismatch flags higher-risk products for conservative/balanced profiles', () => {
  assert.equal(isInvestmentRiskMismatch('conservative', 3), true);
  assert.equal(isInvestmentRiskMismatch('balanced', 4), true);
  assert.equal(isInvestmentRiskMismatch('balanced', 3), false);
  assert.equal(isInvestmentRiskMismatch('growth', 5), false);
});

test('validatePayrollRun detects wallet shortfall accurately', () => {
  const low = validatePayrollRun(500000, 900000);
  assert.equal(low.canRun, false);
  assert.equal(low.shortfallNgn, 400000);

  const ok = validatePayrollRun(1200000, 900000);
  assert.equal(ok.canRun, true);
});

test('applyDepositToGoal marks goal reached when target is met', () => {
  const goal: SavingsGoal = {
    id: 'g1',
    employeeId: 'u-tolu',
    name: 'Emergency fund',
    icon: 'shield',
    targetNgn: 500000,
    savedNgn: 450000,
    targetDate: '2027-06-01',
    product: 'flexible',
    ratePct: 8,
    status: 'active',
    transactions: [],
  };
  const updated = applyDepositToGoal(goal, 50000, 'Salary auto-save');
  assert.equal(updated.savedNgn, 500000);
  assert.equal(updated.status, 'reached');
});

test('global search index matches candidates, payroll records, and courses/lessons instantly', () => {
  const state = makeMockState();
  const index = buildGlobalSearchIndex(state);

  const candMatches = queryGlobalSearchIndex(index, 'Adebayo', 'candidate');
  assert.ok(candMatches.length >= 1);
  assert.equal(candMatches[0].route, '/employer/talent/user-adebayo');

  const payrollMatches = queryGlobalSearchIndex(index, 'November', 'payroll');
  assert.ok(payrollMatches.some((m) => m.categoryLabel === 'Payroll Run'));
  assert.ok(payrollMatches.some((m) => m.categoryLabel === 'Payslip'));

  const courseMatches = queryGlobalSearchIndex(index, 'Visual hierarchy', 'course');
  assert.ok(courseMatches.some((m) => m.route === '/app/lesson/les-pd-2-1-1'));

  const counts = countSearchCategories(index, 'Payflow');
  assert.ok(counts.payroll >= 1);
  assert.ok(counts.job >= 1);
});

test('buildEmployerPayrollAnalytics aggregates monthly trends and cross-border corridors accurately', () => {
  const payflowTeam = INITIAL_EMPLOYMENTS.filter((e) => e.employerId === 'emp-payflow');
  const payflowRuns = INITIAL_PAYROLL_RUNS.filter((r) => r.employerId === 'emp-payflow');
  const analytics = buildEmployerPayrollAnalytics({
    employments: payflowTeam,
    payrollRuns: payflowRuns,
  });

  assert.equal(analytics.monthlyTrend.length, 4);
  assert.equal(analytics.monthlyTrend[0].shortPeriod, "Aug '26");
  assert.equal(analytics.monthlyTrend[3].shortPeriod, "Nov '26");
  assert.equal(analytics.totalMonthlyNgn, 2800000);
  assert.equal(analytics.corridorsCount, 4);
  assert.ok(analytics.nonNgnSharePct > 50);
  assert.equal(analytics.crossBorderDistribution[0].country, 'Nigeria');
  assert.equal(analytics.crossBorderDistribution[0].headcount, 2);
});
