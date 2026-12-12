import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_APPLICATIONS,
  INITIAL_ASSESSMENTS,
  INITIAL_ATTEMPTS,
  INITIAL_CERTIFICATES,
  INITIAL_EMPLOYERS,
  INITIAL_EMPLOYMENTS,
  INITIAL_ENROLLMENTS,
  INITIAL_ESCALATED_QUESTIONS,
  INITIAL_HOLDINGS,
  INITIAL_INVESTMENT_PRODUCTS,
  INITIAL_JOBS,
  INITIAL_MENTORS,
  INITIAL_MODERATION_REPORTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_PAYOUT_ACCOUNTS,
  INITIAL_PAYROLL_RUNS,
  INITIAL_PAYSLIPS,
  INITIAL_RISK_PROFILES,
  INITIAL_SAVINGS_GOALS,
  INITIAL_SESSIONS,
  INITIAL_SUBMISSIONS,
  INITIAL_TALENT_PROFILES,
  INITIAL_THREADS,
  INITIAL_TIME_OFF,
  INITIAL_TRACKS,
  INITIAL_TRAVEL_DEALS,
  INITIAL_TRIPS,
  INITIAL_TUTOR_CONVERSATIONS,
  INITIAL_USERS,
  INITIAL_INTERVIEWS,
} from '../data/prdSeedData';
import {
  AppArea,
  Application,
  ApplicationStage,
  Assessment,
  Attempt,
  Certificate,
  Employer,
  Employment,
  Enrollment,
  EscalatedQuestion,
  Holding,
  Interview,
  InvestmentProduct,
  Job,
  LessonStatus,
  Mentor,
  MessageThread,
  ModerationReport,
  NotificationItem,
  Offer,
  OnboardingState,
  PayrollRun,
  PayoutAccount,
  Payslip,
  RiskProfile,
  SavingsGoal,
  Session,
  Submission,
  TalentProfile,
  TimeOffRequest,
  Track,
  TravelDeal,
  Trip,
  TutorConversation,
  User,
  UserRole,
} from '../types/prd';
import {
  applyDepositToGoal,
  formatNgn,
  moveApplicationStage,
} from '../utils/prdLogic';
import { buildUrl, matchRoute, RouteMatch } from '../utils/router';

interface ToastState {
  id: string;
  message: string;
  onUndo?: () => void;
}

export interface PlatformSettings {
  standardMonthlyNgn: number;
  proMonthlyNgn: number;
  creditPackNgn: number;
  defaultExamPassPct: number;
  freeTutorDailyLimit: number;
  enableTravelDeals: boolean;
  enableInvestments: boolean;
}

export interface AppState {
  currentUserId: string;
  isAuthenticated: boolean;
  activeArea: AppArea;
  activeDemoRole: UserRole;
  users: User[];
  tracks: Track[];
  mentors: Mentor[];
  enrollments: Enrollment[];
  lessonProgress: Record<string, LessonStatus>;
  lessonNotes: Record<string, string>;
  bookmarks: string[];
  onboarding: OnboardingState;
  tutorConversations: TutorConversation[];
  escalatedQuestions: EscalatedQuestion[];
  sessions: Session[];
  assessments: Assessment[];
  attempts: Attempt[];
  submissions: Submission[];
  certificates: Certificate[];
  talentProfiles: TalentProfile[];
  employers: Employer[];
  jobs: Job[];
  applications: Application[];
  savedCandidateIds: string[];
  compareCandidateIds: string[];
  interviews: Interview[];
  offers: Offer[];
  employments: Employment[];
  payslips: Payslip[];
  payoutAccounts: PayoutAccount[];
  savingsGoals: SavingsGoal[];
  investmentProducts: InvestmentProduct[];
  holdings: Holding[];
  riskProfiles: RiskProfile[];
  trips: Trip[];
  travelDeals: TravelDeal[];
  timeOffRequests: TimeOffRequest[];
  payrollRuns: PayrollRun[];
  threads: MessageThread[];
  notifications: NotificationItem[];
  moderationReports: ModerationReport[];
  waitlistEmails: { trackId: string; email: string }[];
  platformSettings: PlatformSettings;
}

const STORAGE_KEY = 'ajian_labs_prd_v05_state';

const DEFAULT_LESSON_PROGRESS: Record<string, LessonStatus> = {
  'les-pd-1-1-1': 'complete',
  'les-pd-1-1-2': 'complete',
  'les-pd-1-1-3': 'complete',
  'les-pd-1-1-4': 'complete',
  'les-pd-1-2-1': 'complete',
  'les-pd-1-2-2': 'complete',
  'les-pd-1-2-3': 'complete',
  'les-pd-2-1-1': 'in_progress',
};

function createInitialState(): AppState {
  return {
    currentUserId: 'user-tolu',
    isAuthenticated: false,
    activeArea: 'public',
    activeDemoRole: 'learner',
    users: INITIAL_USERS,
    tracks: INITIAL_TRACKS,
    mentors: INITIAL_MENTORS,
    enrollments: INITIAL_ENROLLMENTS,
    lessonProgress: DEFAULT_LESSON_PROGRESS,
    lessonNotes: {
      'les-pd-2-1-1': 'Remember: 6px label-to-input gap, 20px between field groups.',
    },
    bookmarks: ['les-pd-1-1-2', 'les-pd-2-1-1'],
    onboarding: {
      completed: true,
      currentStep: 10,
      selectedTrackId: 'product-design',
      priorKnowledge: "I'm completely new",
      mainGoal: 'Get my first job',
      targetTimeline: 'In 6 months',
      weeklyHours: '5–8 hours',
      preferredTimes: ['Evenings', 'Weekends'],
      chosenMentorId: 'mentor-ifeoma',
      kickoffBooked: true,
    },
    tutorConversations: INITIAL_TUTOR_CONVERSATIONS,
    escalatedQuestions: INITIAL_ESCALATED_QUESTIONS,
    sessions: INITIAL_SESSIONS,
    assessments: INITIAL_ASSESSMENTS,
    attempts: INITIAL_ATTEMPTS,
    submissions: INITIAL_SUBMISSIONS,
    certificates: INITIAL_CERTIFICATES,
    talentProfiles: INITIAL_TALENT_PROFILES,
    employers: INITIAL_EMPLOYERS,
    jobs: INITIAL_JOBS,
    applications: INITIAL_APPLICATIONS,
    savedCandidateIds: ['user-adebayo', 'user-chisom'],
    compareCandidateIds: ['user-adebayo', 'user-chisom'],
    interviews: INITIAL_INTERVIEWS,
    offers: INITIAL_OFFERS,
    employments: INITIAL_EMPLOYMENTS,
    payslips: INITIAL_PAYSLIPS,
    payoutAccounts: INITIAL_PAYOUT_ACCOUNTS,
    savingsGoals: INITIAL_SAVINGS_GOALS,
    investmentProducts: INITIAL_INVESTMENT_PRODUCTS,
    holdings: INITIAL_HOLDINGS,
    riskProfiles: INITIAL_RISK_PROFILES,
    trips: INITIAL_TRIPS,
    travelDeals: INITIAL_TRAVEL_DEALS,
    timeOffRequests: INITIAL_TIME_OFF,
    payrollRuns: INITIAL_PAYROLL_RUNS,
    threads: INITIAL_THREADS,
    notifications: INITIAL_NOTIFICATIONS,
    moderationReports: INITIAL_MODERATION_REPORTS,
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

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && Array.isArray(parsed.tracks) && Array.isArray(parsed.users)) {
        return { ...createInitialState(), ...parsed };
      }
    }
  } catch {
    // Fallback cleanly
  }
  return createInitialState();
}

export interface TutorDrawerContext {
  label: string;
  lessonId?: string;
  timestampSec?: number;
}

interface AppContextValue {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  pathname: string;
  route: RouteMatch | null;
  searchParams: URLSearchParams;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
  isDemoMode: boolean;
  switchDemoRole: (role: UserRole) => void;
  currentUser: User;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  hideMoney: boolean;
  setHideMoney: (v: boolean) => void;
  isOffline: boolean;
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;
  tutorDrawerOpen: boolean;
  tutorContext: TutorDrawerContext | null;
  openTutorDrawer: (ctx?: TutorDrawerContext) => void;
  closeTutorDrawer: () => void;
  toast: ToastState | null;
  showToast: (message: string, onUndo?: () => void) => void;
  dismissToast: () => void;
  pushNotification: (item: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>) => void;
  markLessonStatus: (lessonId: string, status: LessonStatus) => void;
  toggleBookmark: (lessonId: string) => void;
  saveLessonNote: (lessonId: string, note: string) => void;
  bookSession: (input: {
    mentorId: string;
    learnerId: string;
    type: Session['type'];
    slot: string;
    durationMin: number;
    agenda: string;
    attachments?: string[];
  }) => { ok: boolean; error?: string; sessionId?: string };
  escalateTutorQuestion: (input: { lessonId?: string; lessonTitle: string; text: string; transcript?: string }) => void;
  replyEscalatedQuestion: (questionId: string, reply: string) => void;
  gradeSubmission: (input: {
    submissionId: string;
    scores: { criterionId: string; label: string; score: string; comment: string }[];
    overallComment: string;
    result: Submission['result'];
  }) => void;
  submitProject: (input: {
    assessmentId: string;
    projectTitle: string;
    files: string[];
    links: string[];
    note: string;
  }) => void;
  recordAttempt: (attempt: Attempt) => void;
  approveCertificate: (certId: string) => void;
  toggleSaveCandidate: (learnerId: string) => void;
  toggleCompareCandidate: (learnerId: string) => void;
  moveJobCandidateStage: (appId: string, stage: ApplicationStage, rejectionReason?: string) => void;
  sendOffer: (offer: Omit<Offer, 'id' | 'status'>) => Offer;
  respondToOffer: (offerId: string, decision: 'accepted' | 'declined') => void;
  depositToGoal: (goalId: string, amountNgn: number, label: string) => void;
  withdrawFromGoal: (goalId: string, amountNgn: number) => void;
  investInProduct: (productId: string, amountNgn: number) => void;
  decideTimeOff: (reqId: string, decision: 'approved' | 'declined') => void;
  runEmployerPayroll: (employerId: string, period: string, items: PayrollRun['items']) => PayrollRun;
  logout: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function getRoleHomeRoute(role: UserRole): string {
  switch (role) {
    case 'learner':
      return '/app/home';
    case 'employee':
      return '/hr/home';
    case 'mentor':
      return '/mentor/home';
    case 'employer':
      return '/employer/home';
    case 'admin':
      return '/admin/home';
  }
}

export function getRoleDemoUserId(role: UserRole): string {
  switch (role) {
    case 'learner':
      return 'user-tolu';
    case 'employee':
      return 'user-amaka';
    case 'mentor':
      return 'user-mentor-ifeoma';
    case 'employer':
      return 'user-employer-david';
    case 'admin':
      return 'user-admin-kemi';
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [urlState, setUrlState] = useState(() => ({
    pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
    search: typeof window !== 'undefined' ? window.location.search : '',
  }));

  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('ajian_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [hideMoney, setHideMoneyState] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('ajian_hide_money') === '1';
    } catch {
      return false;
    }
  });
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [commandOpen, setCommandOpen] = useState(false);
  const [tutorDrawerOpen, setTutorDrawerOpen] = useState(false);
  const [tutorContext, setTutorContext] = useState<TutorDrawerContext | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues
    }
  }, [state]);

  useEffect(() => {
    const onPopState = () => {
      setUrlState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Honor legacy ?autostart=1 or ?view=dashboard deep link into app workspace
  useEffect(() => {
    const params = new URLSearchParams(urlState.search);
    if ((params.get('autostart') === '1' || params.get('view') === 'dashboard') && urlState.pathname === '/') {
      const target = buildUrl('/employer/home');
      window.history.replaceState({}, '', target);
      setUrlState({ pathname: '/employer/home', search: new URL(target, window.location.origin).search });
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        currentUserId: 'user-employer-david',
        activeDemoRole: 'employer',
        activeArea: 'employer',
      }));
      return;
    }
    if (params.get('demo') === '1') {
      let targetRole: UserRole | null = null;
      if (urlState.pathname.startsWith('/hr')) targetRole = 'employee';
      else if (urlState.pathname.startsWith('/mentor')) targetRole = 'mentor';
      else if (urlState.pathname.startsWith('/employer')) targetRole = 'employer';
      else if (urlState.pathname.startsWith('/admin')) targetRole = 'admin';
      else if (urlState.pathname.startsWith('/app')) targetRole = 'learner';

      if (targetRole) {
        const expectedUser = getRoleDemoUserId(targetRole);
        const expectedArea: AppArea = targetRole === 'employee' ? 'hr' : targetRole;
        setState((prev) =>
          prev.activeDemoRole === targetRole && prev.currentUserId === expectedUser
            ? prev
            : {
                ...prev,
                isAuthenticated: true,
                currentUserId: expectedUser,
                activeDemoRole: targetRole,
                activeArea: expectedArea,
              }
        );
      }
    }
  }, [urlState.pathname, urlState.search]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const setSidebarCollapsed = (v: boolean) => {
    setSidebarCollapsedState(v);
    try {
      window.localStorage.setItem('ajian_sidebar_collapsed', v ? '1' : '0');
    } catch {
      // ignore
    }
  };

  const setHideMoney = (v: boolean) => {
    setHideMoneyState(v);
    try {
      window.localStorage.setItem('ajian_hide_money', v ? '1' : '0');
    } catch {
      // ignore
    }
  };

  const navigate = (to: string, opts?: { replace?: boolean }) => {
    const nextUrl = buildUrl(to, true);
    const parsed = new URL(nextUrl, window.location.origin);
    if (opts?.replace) {
      window.history.replaceState({}, '', nextUrl);
    } else {
      window.history.pushState({}, '', nextUrl);
    }
    setUrlState({ pathname: parsed.pathname, search: parsed.search });
    window.scrollTo({ top: 0 });
  };

  const searchParams = useMemo(() => new URLSearchParams(urlState.search), [urlState.search]);
  const isDemoMode = searchParams.get('demo') === '1';
  const route = useMemo(() => matchRoute(urlState.pathname), [urlState.pathname]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? state.users[0],
    [state.users, state.currentUserId]
  );

  const showToast = (message: string, onUndo?: () => void) => {
    setToast({ id: `toast-${Date.now()}`, message, onUndo });
  };

  const dismissToast = () => setToast(null);

  const switchDemoRole = (role: UserRole) => {
    const userId = getRoleDemoUserId(role);
    const dest = getRoleHomeRoute(role);
    const nextArea: AppArea = role === 'employee' ? 'hr' : role;
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      currentUserId: userId,
      activeDemoRole: role,
      activeArea: nextArea,
    }));
    navigate(dest);
  };

  const openTutorDrawer = (ctx?: TutorDrawerContext) => {
    if (ctx) setTutorContext(ctx);
    setTutorDrawerOpen(true);
  };

  const closeTutorDrawer = () => setTutorDrawerOpen(false);

  const pushNotification: AppContextValue['pushNotification'] = (item) => {
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          ...item,
          id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...prev.notifications,
      ],
    }));
  };

  const markLessonStatus = (lessonId: string, status: LessonStatus) => {
    setState((prev) => {
      const nextProgress = { ...prev.lessonProgress, [lessonId]: status };
      const completedCount = Object.values(nextProgress).filter((s) => s === 'complete').length;
      return {
        ...prev,
        lessonProgress: nextProgress,
        enrollments: prev.enrollments.map((enr) =>
          enr.learnerId === prev.currentUserId
            ? { ...enr, progressPct: Math.min(100, Math.max(enr.progressPct, Math.round((completedCount / 11) * 100))) }
            : enr
        ),
      };
    });
  };

  const toggleBookmark = (lessonId: string) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(lessonId);
      return {
        ...prev,
        bookmarks: exists ? prev.bookmarks.filter((id) => id !== lessonId) : [...prev.bookmarks, lessonId],
      };
    });
  };

  const saveLessonNote = (lessonId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      lessonNotes: { ...prev.lessonNotes, [lessonId]: note },
    }));
  };

  const bookSession: AppContextValue['bookSession'] = (input) => {
    const mentor = state.mentors.find((m) => m.userId === input.mentorId);
    const enrollment = state.enrollments.find((e) => e.learnerId === input.learnerId);
    const isFree =
      input.type === 'kickoff' ||
      input.type === 'checkpoint' ||
      input.type === 'mock_interview' ||
      input.type === 'recovery' ||
      input.type === 'office_hours';

    if (!isFree && enrollment && enrollment.credits < 1) {
      return { ok: false, error: 'You have 0 credits.' };
    }

    const id = `ses-${Date.now()}`;
    const startIso = new Date(Date.now() + 2 * 86400000).toISOString();
    const endIso = new Date(Date.now() + 2 * 86400000 + input.durationMin * 60000).toISOString();

    const typeTitles: Record<Session['type'], string> = {
      kickoff: 'Kickoff Session',
      checkpoint: `Level ${enrollment?.currentLevel ?? 2} Checkpoint Session`,
      project_review: 'Project Review Session',
      coaching: '1:1 Coaching Session',
      mock_interview: 'Mock Interview',
      recovery: 'Recovery Session',
      office_hours: 'Group Office Hours',
      interview: 'Employer Interview',
    };

    const newSession: Session = {
      id,
      type: input.type,
      mentorId: input.mentorId,
      learnerId: input.learnerId,
      title: typeTitles[input.type],
      start: startIso,
      end: endIso,
      durationMin: input.durationMin,
      status: 'scheduled',
      agenda: input.agenda || `Agenda: ${input.slot}`,
      attachments: input.attachments ?? [],
      actionItems: [],
    };

    setState((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
      enrollments: isFree
        ? prev.enrollments
        : prev.enrollments.map((e) =>
            e.learnerId === input.learnerId ? { ...e, credits: Math.max(0, e.credits - 1) } : e
          ),
    }));

    pushNotification({
      userId: input.learnerId,
      category: 'Sessions',
      text: `Session booked with ${mentor?.name ?? 'Mentor'} on ${input.slot}`,
      deepLink: `/app/sessions/${id}`,
    });

    return { ok: true, sessionId: id };
  };

  const escalateTutorQuestion: AppContextValue['escalateTutorQuestion'] = (input) => {
    const enr = state.enrollments.find((e) => e.learnerId === state.currentUserId);
    const mentorId = enr?.primaryMentorId ?? 'mentor-ifeoma';
    const mentor = state.mentors.find((m) => m.userId === mentorId);
    const q: EscalatedQuestion = {
      id: `esc-${Date.now()}`,
      learnerId: state.currentUserId,
      learnerName: currentUser.name,
      mentorId,
      lessonId: input.lessonId,
      lessonTitle: input.lessonTitle,
      text: input.text,
      tutorTranscript: input.transcript,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      escalatedQuestions: [q, ...prev.escalatedQuestions],
    }));
    pushNotification({
      userId: 'user-mentor-ifeoma',
      category: 'Learning',
      text: `${currentUser.name} needs help with ${input.lessonTitle}`,
      deepLink: '/mentor/questions',
    });
    showToast(`Sent to ${mentor?.name.split(' ')[0] ?? 'mentor'}. Usually replies within 24 h.`);
  };

  const replyEscalatedQuestion = (questionId: string, reply: string) => {
    const q = state.escalatedQuestions.find((x) => x.id === questionId);
    setState((prev) => ({
      ...prev,
      escalatedQuestions: prev.escalatedQuestions.map((item) =>
        item.id === questionId ? { ...item, status: 'answered', reply } : item
      ),
    }));
    if (q) {
      pushNotification({
        userId: q.learnerId,
        category: 'Learning',
        text: `${currentUser.name} answered your question about ${q.lessonTitle}`,
        deepLink: '/app/messages',
      });
    }
    showToast('Reply sent to learner.');
  };

  const gradeSubmission: AppContextValue['gradeSubmission'] = (input) => {
    const sub = state.submissions.find((s) => s.id === input.submissionId);
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) =>
        s.id === input.submissionId
          ? {
              ...s,
              status: input.result === 'Needs revision' ? 'needs_revision' : 'graded',
              rubricScores: input.scores,
              overallComment: input.overallComment,
              result: input.result,
            }
          : s
      ),
    }));
    if (sub) {
      pushNotification({
        userId: sub.learnerId,
        category: 'Learning',
        text: `Your project '${sub.projectTitle}' was reviewed: ${input.result}`,
        deepLink: `/app/projects/${sub.assessmentId}`,
      });
    }
    showToast('Grade submitted and learner notified.');
  };

  const submitProject: AppContextValue['submitProject'] = (input) => {
    const enr = state.enrollments.find((e) => e.learnerId === state.currentUserId);
    const existing = state.submissions.find(
      (s) => s.learnerId === state.currentUserId && s.assessmentId === input.assessmentId
    );
    const nextSub: Submission = {
      id: existing?.id ?? `sub-${Date.now()}`,
      assessmentId: input.assessmentId,
      learnerId: state.currentUserId,
      learnerName: currentUser.name,
      projectTitle: input.projectTitle,
      files: input.files,
      links: input.links,
      note: input.note,
      submittedAt: new Date().toISOString().slice(0, 10),
      dueBy: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      attemptNumber: (existing?.attemptNumber ?? 0) + 1,
      status: 'in_review',
      rubricScores: [],
      mentorId: enr?.primaryMentorId ?? 'mentor-ifeoma',
    };
    setState((prev) => ({
      ...prev,
      submissions: existing
        ? prev.submissions.map((s) => (s.id === existing.id ? nextSub : s))
        : [nextSub, ...prev.submissions],
    }));
    pushNotification({
      userId: 'user-mentor-ifeoma',
      category: 'Learning',
      text: `${currentUser.name} submitted '${input.projectTitle}' for review`,
      deepLink: `/mentor/reviews/${nextSub.id}`,
    });
    showToast('Project submitted for mentor review.');
  };

  const recordAttempt = (attempt: Attempt) => {
    setState((prev) => ({
      ...prev,
      attempts: [...prev.attempts, attempt],
    }));
  };

  const approveCertificate = (certId: string) => {
    const cert = state.certificates.find((c) => c.id === certId);
    setState((prev) => ({
      ...prev,
      certificates: prev.certificates.map((c) =>
        c.id === certId ? { ...c, status: 'issued', issuedAt: new Date().toISOString().slice(0, 10) } : c
      ),
    }));
    if (cert) {
      pushNotification({
        userId: cert.learnerId,
        category: 'Career',
        text: `You're certified in ${cert.trackName}`,
        deepLink: '/app/career/certificates',
      });
    }
    showToast('Certificate approved and issued.');
  };

  const toggleSaveCandidate = (learnerId: string) => {
    setState((prev) => {
      const saved = prev.savedCandidateIds.includes(learnerId);
      return {
        ...prev,
        savedCandidateIds: saved
          ? prev.savedCandidateIds.filter((id) => id !== learnerId)
          : [...prev.savedCandidateIds, learnerId],
      };
    });
  };

  const toggleCompareCandidate = (learnerId: string) => {
    setState((prev) => {
      const exists = prev.compareCandidateIds.includes(learnerId);
      if (exists) {
        return {
          ...prev,
          compareCandidateIds: prev.compareCandidateIds.filter((id) => id !== learnerId),
        };
      }
      if (prev.compareCandidateIds.length >= 3) {
        showToast('You can compare up to 3 candidates at once.');
        return prev;
      }
      return {
        ...prev,
        compareCandidateIds: [...prev.compareCandidateIds, learnerId],
      };
    });
  };

  const moveJobCandidateStage = (appId: string, stage: ApplicationStage, rejectionReason?: string) => {
    setState((prev) => ({
      ...prev,
      applications: moveApplicationStage(prev.applications, appId, stage, rejectionReason),
    }));
  };

  const sendOffer: AppContextValue['sendOffer'] = (offerInput) => {
    const offer: Offer = {
      ...offerInput,
      id: `off-${Date.now()}`,
      status: 'sent',
    };
    setState((prev) => ({
      ...prev,
      offers: [offer, ...prev.offers],
    }));
    pushNotification({
      userId: offer.learnerId,
      category: 'Career',
      text: `You received an offer from ${offer.companyName}`,
      deepLink: `/app/career/offers/${offer.id}`,
    });
    showToast(`Offer sent to ${offer.learnerName}.`);
    return offer;
  };

  const respondToOffer = (offerId: string, decision: 'accepted' | 'declined') => {
    const offer = state.offers.find((o) => o.id === offerId);
    if (!offer) return;
    setState((prev) => {
      const nextOffers = prev.offers.map((o) => (o.id === offerId ? { ...o, status: decision } : o));
      let nextUsers = prev.users;
      let nextEmployments = prev.employments;
      let nextTalent = prev.talentProfiles;
      if (decision === 'accepted') {
        nextUsers = prev.users.map((u) =>
          u.id === offer.learnerId && !u.roles.includes('employee')
            ? { ...u, roles: [...u.roles, 'employee'] }
            : u
        );
        nextTalent = prev.talentProfiles.map((tp) =>
          tp.learnerId === offer.learnerId ? { ...tp, visible: false, hiredHidden: true } : tp
        );
        const alreadyEmployed = prev.employments.some((e) => e.employeeId === offer.learnerId);
        if (!alreadyEmployed) {
          nextEmployments = [
            {
              id: `empl-${Date.now()}`,
              employeeId: offer.learnerId,
              employeeName: offer.learnerName,
              employerId: offer.employerId,
              companyName: offer.companyName,
              role: offer.role,
              startDate: offer.startDate,
              salaryNgn: offer.salaryNgn,
              payFrequency: offer.payFrequency,
              hrActivated: !offer.payViaHR,
              kycStatus: 'not_started',
              leaveBalance: { annual: 25, sick: 10, other: 3 },
            },
            ...prev.employments,
          ];
        }
      }
      return {
        ...prev,
        offers: nextOffers,
        users: nextUsers,
        employments: nextEmployments,
        talentProfiles: nextTalent,
      };
    });
    pushNotification({
      userId: 'user-employer-david',
      category: 'Career',
      text: `${offer.learnerName} ${decision} your offer`,
      deepLink: '/employer/offers',
    });
  };

  const depositToGoal = (goalId: string, amountNgn: number, label: string) => {
    const goal = state.savingsGoals.find((g) => g.id === goalId);
    setState((prev) => ({
      ...prev,
      savingsGoals: prev.savingsGoals.map((g) =>
        g.id === goalId ? applyDepositToGoal(g, amountNgn, label) : g
      ),
    }));
    if (goal && goal.savedNgn + amountNgn >= goal.targetNgn) {
      pushNotification({
        userId: goal.employeeId,
        category: 'HR',
        text: `You reached your '${goal.name}' goal`,
        deepLink: `/hr/savings/${goal.id}`,
      });
    }
    showToast(`${formatNgn(amountNgn)} added to ${goal?.name ?? 'savings goal'}.`);
  };

  const withdrawFromGoal = (goalId: string, amountNgn: number) => {
    setState((prev) => ({
      ...prev,
      savingsGoals: prev.savingsGoals.map((g) => {
        if (g.id !== goalId) return g;
        const nextSaved = Math.max(0, g.savedNgn - amountNgn);
        return {
          ...g,
          savedNgn: nextSaved,
          transactions: [
            {
              id: `tx-${Date.now()}`,
              label: 'Withdrawal to payout account',
              amountNgn: -amountNgn,
              date: new Date().toISOString().slice(0, 10),
            },
            ...g.transactions,
          ],
        };
      }),
    }));
    showToast(`${formatNgn(amountNgn)} withdrawal scheduled.`);
  };

  const investInProduct = (productId: string, amountNgn: number) => {
    const prod = state.investmentProducts.find((p) => p.id === productId);
    if (!prod) return;
    const maturityDate = new Date(Date.now() + prod.tenorMonths * 30 * 86400000)
      .toISOString()
      .slice(0, 10);
    const holding: Holding = {
      id: `hold-${Date.now()}`,
      employeeId: state.currentUserId,
      productId,
      productName: prod.name,
      investedNgn: amountNgn,
      currentValueNgn: amountNgn,
      startDate: new Date().toISOString().slice(0, 10),
      maturityDate,
    };
    setState((prev) => ({
      ...prev,
      holdings: [holding, ...prev.holdings],
    }));
    showToast(`${formatNgn(amountNgn)} invested in ${prod.name}.`);
  };

  const decideTimeOff = (reqId: string, decision: 'approved' | 'declined') => {
    const req = state.timeOffRequests.find((r) => r.id === reqId);
    setState((prev) => ({
      ...prev,
      timeOffRequests: prev.timeOffRequests.map((r) =>
        r.id === reqId ? { ...r, status: decision } : r
      ),
    }));
    if (req) {
      pushNotification({
        userId: req.employeeId,
        category: 'HR',
        text: `Your time off for ${req.start} — ${req.end} was ${decision}`,
        deepLink: '/hr/time-off',
      });
    }
    showToast(`Time-off request ${decision}.`);
  };

  const runEmployerPayroll: AppContextValue['runEmployerPayroll'] = (employerId, period, items) => {
    const totalNgn = items
      .filter((i) => i.status !== 'on_hold')
      .reduce((sum, i) => sum + i.amountNgn + i.bonusNgn - i.deductionNgn, 0);
    const run: PayrollRun = {
      id: `pr-${Date.now()}`,
      employerId,
      period,
      totalNgn,
      status: items.some((i) => i.status === 'failed') ? 'partial_failed' : 'completed',
      createdAt: new Date().toISOString().slice(0, 10),
      items,
    };
    const employer = state.employers.find((e) => e.id === employerId);

    setState((prev) => {
      const nextPayslips = [...prev.payslips];
      let nextGoals = [...prev.savingsGoals];
      for (const item of items) {
        if (item.status !== 'paid') continue;
        const net = item.amountNgn + item.bonusNgn - item.deductionNgn;
        const empGoals = nextGoals.filter((g) => g.employeeId === item.employeeId && g.autoSavePct && g.status === 'active');
        let autoSaveTotal = 0;
        const splits: Payslip['splits'] = [];
        for (const g of empGoals) {
          const slice = Math.round((net * (g.autoSavePct ?? 0)) / 100);
          autoSaveTotal += slice;
          splits.push({ destination: `${g.name} (${g.autoSavePct}% auto-save)`, amountNgn: slice });
          nextGoals = nextGoals.map((existing) =>
            existing.id === g.id ? applyDepositToGoal(existing, slice, `${period} salary auto-save`) : existing
          );
        }
        splits.unshift({ destination: 'Verified payout bank account', amountNgn: net - autoSaveTotal });

        nextPayslips.unshift({
          id: `ps-${Date.now()}-${item.employeeId}`,
          employmentId: `empl-${item.employeeId}`,
          employeeId: item.employeeId,
          period,
          payDate: new Date().toISOString().slice(0, 10),
          employerName: employer?.companyName ?? 'Employer',
          grossNgn: item.amountNgn + item.bonusNgn,
          deductions: [{ label: 'Tax & pension deductions', amountNgn: item.deductionNgn }],
          netNgn: net,
          splits,
          status: 'paid',
        });
      }

      return {
        ...prev,
        employers: prev.employers.map((e) =>
          e.id === employerId ? { ...e, walletBalanceNgn: Math.max(0, e.walletBalanceNgn - totalNgn) } : e
        ),
        payrollRuns: [run, ...prev.payrollRuns],
        payslips: nextPayslips,
        savingsGoals: nextGoals,
      };
    });

    items.forEach((item) => {
      if (item.status === 'paid') {
        pushNotification({
          userId: item.employeeId,
          category: 'HR',
          text: `You've been paid ${formatNgn(item.amountNgn + item.bonusNgn - item.deductionNgn)}`,
          deepLink: '/hr/pay',
        });
      }
    });

    return run;
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      activeArea: 'public',
    }));
    navigate('/login');
  };

  const resetDemoData = () => {
    const fresh = createInitialState();
    setState(fresh);
    showToast('Demo data reset to defaults.');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setState,
        pathname: urlState.pathname,
        route,
        searchParams,
        navigate,
        isDemoMode,
        switchDemoRole,
        currentUser,
        sidebarCollapsed,
        setSidebarCollapsed,
        hideMoney,
        setHideMoney,
        isOffline,
        commandOpen,
        setCommandOpen,
        tutorDrawerOpen,
        tutorContext,
        openTutorDrawer,
        closeTutorDrawer,
        toast,
        showToast,
        dismissToast,
        pushNotification,
        markLessonStatus,
        toggleBookmark,
        saveLessonNote,
        bookSession,
        escalateTutorQuestion,
        replyEscalatedQuestion,
        gradeSubmission,
        submitProject,
        recordAttempt,
        approveCertificate,
        toggleSaveCandidate,
        toggleCompareCandidate,
        moveJobCandidateStage,
        sendOffer,
        respondToOffer,
        depositToGoal,
        withdrawFromGoal,
        investInProduct,
        decideTimeOff,
        runEmployerPayroll,
        logout,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
