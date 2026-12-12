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
import { Attempt, SavingsGoal, TalentProfile } from '../types/prd';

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
