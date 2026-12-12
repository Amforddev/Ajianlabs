import {
  Application,
  ApplicationStage,
  Attempt,
  Enrollment,
  GateItem,
  Job,
  Lesson,
  LessonStatus,
  Readiness,
  SavingsGoal,
  Session,
  Submission,
  TalentProfile,
  Track,
} from '../types/prd';

export const ONBOARDING_INTEREST_SUGGESTIONS: Record<string, string[]> = {
  'I like building things': ['frontend-development', 'backend-development', 'mobile-app-development'],
  'I like solving puzzles with numbers': ['data-analysis', 'data-science-and-ai', 'finance-and-accounting'],
  'I like organizing people and projects': ['project-management', 'product-management', 'hr-and-people-operations'],
  'I like persuading and talking to people': ['sales-and-business-development', 'digital-marketing', 'customer-success'],
  'I like making things look good and work well': ['product-design', 'frontend-development', 'digital-marketing'],
};

export function getSuggestedSkillsForInterest(choice: string): string[] {
  return ONBOARDING_INTEREST_SUGGESTIONS[choice] ?? ['product-design', 'data-analysis', 'project-management'];
}

export function formatNgn(amount: number, hidden = false): string {
  if (hidden) return '₦ •••••';
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded).toLocaleString('en-NG');
  return rounded < 0 ? `−₦${abs}` : `₦${abs}`;
}

export function estimateSavingsGoalMonths(goalAmount: number, monthlySaving: number): number {
  if (goalAmount <= 0 || monthlySaving <= 0) return 0;
  return Math.ceil(goalAmount / monthlySaving);
}

export function calculateReadinessScore(input: {
  completedLevels: number;
  examScores: number[];
  projectPassRatePct: number;
  mentorEndorsed: boolean;
  profile: TalentProfile;
}): Readiness {
  const levels = Math.min(40, Math.round((input.completedLevels / 4) * 40));
  const avgExam =
    input.examScores.length > 0
      ? input.examScores.reduce((a, b) => a + b, 0) / input.examScores.length
      : 0;
  const exams = Math.min(20, Math.round((avgExam / 100) * 20));
  const projects = Math.min(20, Math.round((input.projectPassRatePct / 100) * 20));
  const endorsement = input.mentorEndorsed ? 10 : 0;

  let profileFields = 0;
  if (input.profile.headline.trim()) profileFields++;
  if (input.profile.bio.trim()) profileFields++;
  if (input.profile.location.trim()) profileFields++;
  if (input.profile.skills.length >= 3) profileFields++;
  if (input.profile.projects.length >= 1) profileFields++;
  const profile = Math.round((profileFields / 5) * 10);

  const score = Math.min(100, levels + exams + projects + endorsement + profile);
  let band: Readiness['band'] = 'Building';
  if (score >= 80) band = 'Job-ready';
  else if (score >= 70) band = 'Almost ready';
  else if (score >= 40) band = 'Growing';

  return {
    learnerId: input.profile.learnerId,
    score,
    band,
    components: { levels, exams, projects, endorsement, profile },
  };
}

export function evaluateLevelGate(input: {
  track: Track;
  levelNumber: 1 | 2 | 3 | 4;
  lessonProgress: Record<string, LessonStatus>;
  attempts: Attempt[];
  submissions: Submission[];
  sessions: Session[];
  learnerId: string;
}): { items: GateItem[]; allPassed: boolean } {
  const level = input.track.levels.find((l) => l.number === input.levelNumber);
  if (!level) return { items: [], allPassed: false };

  const requiredLessons = level.modules.flatMap((m) => m.lessons.filter((l) => l.required));
  const completedCount = requiredLessons.filter(
    (l) => input.lessonProgress[l.id] === 'complete'
  ).length;
  const lessonsDone = requiredLessons.length > 0 && completedCount === requiredLessons.length;

  const items: GateItem[] = [
    {
      key: 'lessons',
      label: 'Required lessons',
      status: lessonsDone ? 'done' : 'pending',
      detail: `${completedCount} of ${requiredLessons.length} completed`,
      actionRoute: `/app/learn/${input.track.id}/level/${input.levelNumber}`,
      actionLabel: lessonsDone ? 'Review' : 'Continue lessons',
    },
  ];

  if (level.gate.examRequired) {
    const levelExamAttempts = input.attempts.filter(
      (a) => a.learnerId === input.learnerId && a.assessmentId === `exam-${input.track.id}-l${input.levelNumber}`
    );
    const passed = levelExamAttempts.some((a) => a.passed);
    const latest = levelExamAttempts[levelExamAttempts.length - 1];
    const failedAll = levelExamAttempts.length >= 3 && !passed && !latest?.recoveryCompleted;
    items.push({
      key: 'exam',
      label: `Level ${input.levelNumber} Exam`,
      status: passed ? 'done' : failedAll ? 'failed' : 'pending',
      detail: passed
        ? `Passed (${latest?.scorePct ?? 82}%)`
        : failedAll
        ? '3 attempts used — book Recovery Session'
        : `Pass mark ${level.gate.examPassPct}% · ${Math.max(0, 3 - levelExamAttempts.length)} attempts left`,
      actionRoute: failedAll
        ? `/app/book/mentor-ifeoma?type=recovery`
        : `/app/assessments/exam-${input.track.id}-l${input.levelNumber}/intro`,
      actionLabel: passed ? 'View result' : failedAll ? 'Book recovery' : 'Take exam',
    });
  }

  if (level.gate.projectRequired) {
    const projId = `proj-${input.track.id}-l${input.levelNumber}`;
    const sub = input.submissions.find(
      (s) => s.learnerId === input.learnerId && s.assessmentId === projId
    );
    const passed = sub?.result === 'Meets expectations' || sub?.result === 'Exceeds expectations';
    const needsRevision = sub?.status === 'needs_revision';
    items.push({
      key: 'project',
      label: input.levelNumber === 4 ? 'Capstone Project' : `Level ${input.levelNumber} Project`,
      status: passed ? 'done' : needsRevision ? 'failed' : 'pending',
      detail: passed
        ? `${sub?.result}`
        : sub?.status === 'submitted' || sub?.status === 'in_review'
        ? 'In review by mentor'
        : needsRevision
        ? 'Needs revision — resubmit'
        : 'Not submitted yet',
      actionRoute: `/app/projects/${projId}`,
      actionLabel: passed ? 'View feedback' : sub ? 'View submission' : 'Submit project',
    });
  }

  if (level.gate.checkpointRequired) {
    const completedCheckpoint = input.sessions.some(
      (s) =>
        s.learnerId === input.learnerId &&
        s.type === 'checkpoint' &&
        s.status === 'completed' &&
        s.title.includes(`Level ${input.levelNumber}`)
    );
    const scheduledCheckpoint = input.sessions.find(
      (s) =>
        s.learnerId === input.learnerId &&
        s.type === 'checkpoint' &&
        s.status === 'scheduled' &&
        s.title.includes(`Level ${input.levelNumber}`)
    );
    items.push({
      key: 'checkpoint',
      label: 'Mentor Checkpoint Session',
      status: completedCheckpoint ? 'done' : 'pending',
      detail: completedCheckpoint
        ? 'Completed with mentor'
        : scheduledCheckpoint
        ? `Booked for ${scheduledCheckpoint.start}`
        : 'Required free 30-min check-in',
      actionRoute: scheduledCheckpoint
        ? `/app/sessions/${scheduledCheckpoint.id}`
        : `/app/book/mentor-ifeoma?type=checkpoint&topic=Level+${input.levelNumber}+Checkpoint`,
      actionLabel: completedCheckpoint ? 'View notes' : scheduledCheckpoint ? 'View session' : 'Book now',
    });
  }

  if (level.gate.mockInterviewRequired) {
    const mockPassed = input.sessions.some(
      (s) =>
        s.learnerId === input.learnerId &&
        s.type === 'mock_interview' &&
        s.status === 'completed'
    );
    items.push({
      key: 'mock_interview',
      label: 'Mock Interview',
      status: mockPassed ? 'done' : 'pending',
      detail: mockPassed ? 'Passed with mentor rubric' : 'Required 60-min live interview',
      actionRoute: `/app/book/mentor-ifeoma?type=mock_interview&topic=Level+4+Mock+Interview`,
      actionLabel: mockPassed ? 'View feedback' : 'Book mock interview',
    });
  }

  return {
    items,
    allPassed: items.every((i) => i.status === 'done'),
  };
}

export function canTakeExam(attempts: Attempt[], nowMs: number): {
  allowed: boolean;
  reason?: string;
  attemptsRemaining: number;
} {
  const passed = attempts.some((a) => a.passed);
  if (passed) {
    return { allowed: true, attemptsRemaining: Math.max(0, 3 - attempts.length) };
  }
  const latest = attempts[attempts.length - 1];
  const remaining = Math.max(0, 3 - attempts.length);
  if (attempts.length >= 3 && !latest?.recoveryCompleted) {
    return {
      allowed: false,
      reason: 'No attempts left. Book a free Recovery Session with your mentor to unlock a retake.',
      attemptsRemaining: 0,
    };
  }
  if (latest?.cooldownUntil) {
    const untilMs = new Date(latest.cooldownUntil).getTime();
    if (untilMs > nowMs) {
      return {
        allowed: false,
        reason: `Cooldown active until ${new Date(untilMs).toLocaleDateString('en-GB', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        })}.`,
        attemptsRemaining: remaining,
      };
    }
  }
  return { allowed: true, attemptsRemaining: remaining };
}

export function resolveLearnerNextAction(input: {
  enrollment: Enrollment;
  sessions: Session[];
  attempts: Attempt[];
  lessons: Lesson[];
  lessonProgress: Record<string, LessonStatus>;
  nowMs?: number;
}): { title: string; meta: string; ctaLabel: string; route: string; progressPct: number } {
  const now = input.nowMs ?? Date.now();
  // 1. Session starting within 15 min or live
  const imminent = input.sessions.find((s) => {
    if (s.learnerId !== input.enrollment.learnerId || s.status !== 'scheduled') return false;
    const diffMin = (new Date(s.start).getTime() - now) / 60000;
    return diffMin <= 15 && diffMin >= -30;
  });
  if (imminent) {
    return {
      title: `Join session: ${imminent.title}`,
      meta: `${imminent.durationMin} min live video session`,
      ctaLabel: 'Join',
      route: `/room/${imminent.id}`,
      progressPct: 100,
    };
  }

  // 2. Kickoff unbooked
  const hasKickoff = input.sessions.some(
    (s) => s.learnerId === input.enrollment.learnerId && s.type === 'kickoff' && s.status !== 'cancelled'
  );
  if (!hasKickoff) {
    return {
      title: 'Book your Kickoff session',
      meta: '30 min free intro with your mentor to set your study plan',
      ctaLabel: 'Book now',
      route: `/app/book/${input.enrollment.primaryMentorId}?type=kickoff`,
      progressPct: input.enrollment.progressPct,
    };
  }

  // 3. In-progress or next lesson
  const nextLesson =
    input.lessons.find((l) => input.lessonProgress[l.id] === 'in_progress') ??
    input.lessons.find((l) => !input.lessonProgress[l.id] || input.lessonProgress[l.id] === 'not_started');

  if (nextLesson) {
    return {
      title: `Continue: ${nextLesson.title}`,
      meta: `${nextLesson.durationMin} min · Level ${input.enrollment.currentLevel}`,
      ctaLabel: 'Resume',
      route: `/app/lesson/${nextLesson.id}`,
      progressPct: input.enrollment.progressPct,
    };
  }

  return {
    title: `Review Level ${input.enrollment.currentLevel} gate`,
    meta: 'Complete your exam and mentor checkpoint to advance',
    ctaLabel: 'Open gate',
    route: `/app/gate/${input.enrollment.trackId}/${input.enrollment.currentLevel}`,
    progressPct: input.enrollment.progressPct,
  };
}

export function isInvestmentRiskMismatch(
  userRisk: 'conservative' | 'balanced' | 'growth',
  productRiskLevel: 1 | 2 | 3 | 4 | 5
): boolean {
  if (userRisk === 'conservative') return productRiskLevel >= 3;
  if (userRisk === 'balanced') return productRiskLevel >= 4;
  return false;
}

export function validatePayrollRun(walletBalanceNgn: number, totalPayrollNgn: number): {
  canRun: boolean;
  shortfallNgn: number;
} {
  if (walletBalanceNgn >= totalPayrollNgn) {
    return { canRun: true, shortfallNgn: 0 };
  }
  return { canRun: false, shortfallNgn: totalPayrollNgn - walletBalanceNgn };
}

export function filterJobs(
  jobs: Job[],
  query: string,
  workMode: string
): Job[] {
  const q = query.trim().toLowerCase();
  return jobs.filter((job) => {
    if (job.status !== 'open') return false;
    if (workMode !== 'All' && job.workMode !== workMode) return false;
    if (!q) return true;
    return (
      job.title.toLowerCase().includes(q) ||
      job.companyName.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q) ||
      job.skills.some((s) => s.toLowerCase().includes(q))
    );
  });
}

export function moveApplicationStage(
  applications: Application[],
  appId: string,
  nextStage: ApplicationStage,
  rejectionReason?: string
): Application[] {
  return applications.map((a) =>
    a.id === appId
      ? {
          ...a,
          stage: nextStage,
          rejectionReason: nextStage === 'rejected' ? rejectionReason : undefined,
          updatedAt: new Date().toISOString().slice(0, 10),
        }
      : a
  );
}

export function applyDepositToGoal(goal: SavingsGoal, amountNgn: number, label: string): SavingsGoal {
  const nextSaved = goal.savedNgn + amountNgn;
  return {
    ...goal,
    savedNgn: nextSaved,
    status: nextSaved >= goal.targetNgn ? 'reached' : goal.status,
    transactions: [
      {
        id: `tx-${Date.now()}`,
        label,
        amountNgn,
        date: new Date().toISOString().slice(0, 10),
      },
      ...goal.transactions,
    ],
  };
}
