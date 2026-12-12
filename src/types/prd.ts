export type UserRole = 'learner' | 'employee' | 'mentor' | 'employer' | 'admin';
export type AppArea = 'public' | 'learner' | 'hr' | 'mentor' | 'employer' | 'admin';

export type SkillCategory = 'Tech' | 'Corporate';

export type LessonType = 'video' | 'reading' | 'exercise' | 'live' | 'quiz';
export type LessonStatus = 'not_started' | 'in_progress' | 'complete';

export type GateItemStatus = 'done' | 'pending' | 'failed' | 'locked';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  roles: UserRole[];
  timezone: string;
  createdAt: string;
  status: 'active' | 'suspended';
  emailVerified: boolean;
}

export interface Lesson {
  id: string;
  moduleId: string;
  type: LessonType;
  title: string;
  durationMin: number;
  required: boolean;
  mentorNote?: string;
  summary: string;
  content: string;
  quizQuestions?: {
    id: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
  updatedAt?: string;
}

export interface Module {
  id: string;
  levelId: string;
  title: string;
  order: number;
  openOrder?: boolean;
  lessons: Lesson[];
}

export interface GateConfig {
  lessonsRequired: boolean;
  examRequired: boolean;
  examPassPct: number;
  projectRequired: boolean;
  checkpointRequired: boolean;
  mockInterviewRequired: boolean;
}

export interface Level {
  id: string;
  trackId: string;
  number: 1 | 2 | 3 | 4;
  title: string;
  description: string;
  modules: Module[];
  gate: GateConfig;
}

export interface Track {
  id: string;
  name: string;
  category: SkillCategory;
  glyph: string;
  outcome: string;
  durationMonths: number;
  hoursPerWeek: number;
  priceLabel: string;
  status: 'live' | 'coming_soon';
  mentorsCount: number;
  sampleRoles: string[];
  skillsLearned: string[];
  levels: Level[];
}

export interface OnboardingState {
  completed: boolean;
  currentStep: number;
  selectedTrackId?: string;
  interestChoice?: string;
  priorKnowledge?: string;
  mainGoal?: string;
  targetTimeline?: string;
  weeklyHours?: string;
  preferredTimes: string[];
  placementTaken?: boolean;
  placementScore?: number;
  chosenMentorId?: string;
  kickoffBooked?: boolean;
}

export interface Enrollment {
  id: string;
  learnerId: string;
  trackId: string;
  currentLevel: 1 | 2 | 3 | 4;
  unlockedLevel: 1 | 2 | 3 | 4;
  progressPct: number;
  primaryMentorId: string;
  mentorChangedAtLevel?: number;
  plan: 'free' | 'standard' | 'pro';
  credits: number;
  startedAt: string;
  dailyTutorUsed: number;
  dailyTutorLimit: number;
  shareTutorWithMentor: boolean;
  missedSessionsCount: number;
  assignedItems: {
    id: string;
    title: string;
    lessonId?: string;
    dueDate: string;
    assignedBy: string;
    done: boolean;
  }[];
}

export interface GateItem {
  key: 'lessons' | 'exam' | 'project' | 'checkpoint' | 'mock_interview';
  label: string;
  status: GateItemStatus;
  detail: string;
  actionRoute: string;
  actionLabel: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  createdAt: string;
  rating?: 'up' | 'down';
  downReason?: string;
}

export interface TutorConversation {
  id: string;
  learnerId: string;
  title: string;
  mode: 'Explain' | 'Practice' | 'Review my work';
  context?: {
    label: string;
    lessonId?: string;
    timestampSec?: number;
  };
  messages: TutorMessage[];
}

export interface EscalatedQuestion {
  id: string;
  learnerId: string;
  learnerName: string;
  mentorId: string;
  lessonId?: string;
  lessonTitle: string;
  text: string;
  tutorTranscript?: string;
  status: 'open' | 'answered';
  reply?: string;
  createdAt: string;
}

export interface Mentor {
  userId: string;
  name: string;
  avatarUrl: string;
  title: string;
  company: string;
  bio: string;
  specialties: string[];
  tracks: string[];
  rating: number;
  reviewsCount: number;
  languages: string[];
  timezone: string;
  availabilitySlots: string[];
  ratePerSessionNgn: number;
  status: 'pending' | 'approved' | 'paused';
  matchPct?: number;
}

export type SessionType =
  | 'kickoff'
  | 'checkpoint'
  | 'project_review'
  | 'coaching'
  | 'mock_interview'
  | 'recovery'
  | 'office_hours'
  | 'interview';

export interface Session {
  id: string;
  type: SessionType;
  mentorId?: string;
  learnerId: string;
  employerId?: string;
  title: string;
  start: string;
  end: string;
  durationMin: number;
  status: 'scheduled' | 'live' | 'completed' | 'missed' | 'cancelled';
  agenda: string;
  attachments: string[];
  notes?: string;
  actionItems: { id: string; text: string; done: boolean }[];
  rating?: number;
  ratingComment?: string;
}

export interface ExamQuestion {
  id: string;
  type: 'single' | 'multi' | 'short' | 'hotspot' | 'ordering';
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: string;
  options?: string[];
  correctAnswer: string | number | number[];
}

export interface Assessment {
  id: string;
  trackId: string;
  levelNumber: 1 | 2 | 3 | 4;
  type: 'quiz' | 'exam' | 'project' | 'mock_interview';
  title: string;
  durationMin?: number;
  passPct: number;
  maxAttempts: number;
  brief?: string;
  deliverables?: string[];
  dueDate?: string;
  rubricCriteria?: { id: string; title: string; target: string }[];
  questions: ExamQuestion[];
}

export interface Attempt {
  id: string;
  assessmentId: string;
  learnerId: string;
  number: number;
  startedAt: string;
  submittedAt?: string;
  scorePct?: number;
  passed?: boolean;
  topicScores: Record<string, number>;
  tabSwitches: number;
  cooldownUntil?: string;
  recoveryCompleted?: boolean;
  status: 'in_progress' | 'submitted' | 'grading' | 'graded';
}

export interface Submission {
  id: string;
  assessmentId: string;
  learnerId: string;
  learnerName: string;
  projectTitle: string;
  files: string[];
  links: string[];
  note: string;
  submittedAt: string;
  dueBy: string;
  attemptNumber: number;
  status: 'submitted' | 'in_review' | 'graded' | 'needs_revision';
  rubricScores: { criterionId: string; label: string; score: string; comment: string }[];
  overallComment?: string;
  result?: 'Exceeds expectations' | 'Meets expectations' | 'Needs revision';
  mentorId: string;
}

export interface Readiness {
  learnerId: string;
  score: number;
  band: 'Building' | 'Growing' | 'Almost ready' | 'Job-ready';
  components: {
    levels: number;
    exams: number;
    projects: number;
    endorsement: number;
    profile: number;
  };
}

export interface Certificate {
  id: string;
  learnerId: string;
  learnerName: string;
  trackId: string;
  trackName: string;
  readinessAtIssue: number;
  mentorEndorsement?: string;
  skills: string[];
  issuedAt: string;
  status: 'pending' | 'issued' | 'revoked';
  revokedAt?: string;
  verifyUrl: string;
}

export interface TalentProfile {
  learnerId: string;
  headline: string;
  bio: string;
  location: string;
  workModes: ('Remote' | 'Hybrid' | 'On-site')[];
  salaryMinNgn: number;
  salaryMaxNgn: number;
  availableFrom: string;
  skills: { name: string; verified: boolean }[];
  projects: { title: string; summary: string; grade: string; link: string }[];
  endorsement?: { quote: string; mentorName: string; mentorRole: string };
  cvFilename?: string;
  visible: boolean;
  hiredHidden?: boolean;
  languages: string[];
}

export interface Employer {
  id: string;
  companyName: string;
  industry: string;
  size: string;
  website: string;
  about: string;
  verification: 'pending' | 'verified' | 'rejected';
  walletBalanceNgn: number;
  members: { id: string; name: string; email: string; role: 'Owner' | 'Recruiter' | 'Interviewer' | 'Payroll admin' }[];
}

export interface Job {
  id: string;
  employerId: string;
  companyName: string;
  title: string;
  trackId: string;
  level: string;
  description: string;
  responsibilities: string[];
  skills: string[];
  salaryMinNgn: number;
  salaryMaxNgn: number;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  location: string;
  status: 'draft' | 'open' | 'paused' | 'closed';
  screeningQuestions: string[];
  postedAt: string;
}

export type ApplicationStage =
  | 'suggested'
  | 'applied'
  | 'shortlisted'
  | 'interview'
  | 'offer'
  | 'hired'
  | 'rejected';

export interface Application {
  id: string;
  jobId: string;
  learnerId: string;
  stage: ApplicationStage;
  answers: { question: string; answer: string }[];
  coverNote?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Interview {
  id: string;
  applicationId?: string;
  jobId?: string;
  jobTitle: string;
  employerId: string;
  companyName: string;
  learnerId: string;
  learnerName: string;
  proposedSlots: string[];
  selectedSlot?: string;
  status: 'awaiting_candidate' | 'scheduled' | 'completed' | 'cancelled';
  expiresAt: string;
  scorecard?: {
    rating: number;
    recommendation: 'Strong yes' | 'Yes' | 'No' | 'Strong no';
    notes: string;
  };
}

export interface Offer {
  id: string;
  employerId: string;
  companyName: string;
  learnerId: string;
  learnerName: string;
  jobId?: string;
  role: string;
  startDate: string;
  salaryNgn: number;
  payFrequency: 'Monthly' | 'Bi-weekly';
  benefits: string[];
  probationMonths: number;
  payViaHR: boolean;
  expiresAt: string;
  status: 'draft' | 'sent' | 'accepted' | 'declined' | 'expired' | 'withdrawn';
}

export interface Employment {
  id: string;
  employeeId: string;
  employeeName: string;
  employerId: string;
  companyName: string;
  role: string;
  startDate: string;
  endDate?: string;
  salaryNgn: number;
  payFrequency: 'Monthly' | 'Bi-weekly';
  country?: string;
  region?: 'West Africa' | 'East Africa' | 'UK & Europe' | 'North America';
  currency?: 'NGN' | 'KES' | 'GHS' | 'GBP' | 'USD';
  hrActivated: boolean;
  kycStatus: 'not_started' | 'verifying' | 'verified' | 'failed';
  leaveBalance: { annual: number; sick: number; other: number };
}

export interface Payslip {
  id: string;
  employmentId: string;
  employeeId: string;
  period: string;
  payDate: string;
  employerName: string;
  grossNgn: number;
  deductions: { label: string; amountNgn: number }[];
  netNgn: number;
  splits: { destination: string; amountNgn: number }[];
  status: 'scheduled' | 'processing' | 'paid' | 'failed';
  failureReason?: string;
}

export interface PayoutAccount {
  employeeId: string;
  bankName: string;
  accountNumberMasked: string;
  accountName: string;
  verified: boolean;
}

export interface SavingsGoal {
  id: string;
  employeeId: string;
  name: string;
  icon: string;
  targetNgn: number;
  savedNgn: number;
  targetDate: string;
  product: 'flexible' | 'locked';
  ratePct: number;
  lockedUntil?: string;
  autoSavePct?: number;
  status: 'active' | 'paused' | 'reached' | 'closed';
  transactions: { id: string; label: string; amountNgn: number; date: string }[];
}

export interface InvestmentProduct {
  id: string;
  name: string;
  provider: string;
  type: 'Money market' | 'Treasury bills' | 'Bonds' | 'Stocks basket' | 'Real estate fund';
  riskLevel: 1 | 2 | 3 | 4 | 5;
  expectedReturnPct: number;
  minAmountNgn: number;
  tenorMonths: number;
  liquidity: string;
  fees: string;
  summary: string;
  riskDisclosure: string;
  status: 'live' | 'paused' | 'draft';
}

export interface Holding {
  id: string;
  employeeId: string;
  productId: string;
  productName: string;
  investedNgn: number;
  currentValueNgn: number;
  startDate: string;
  maturityDate: string;
}

export interface RiskProfile {
  employeeId: string;
  result: 'conservative' | 'balanced' | 'growth';
  takenAt: string;
}

export interface Trip {
  id: string;
  employeeId: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  type: 'leisure' | 'relocation' | 'work';
  budgetLines: { label: string; amountNgn: number }[];
  linkedGoalId?: string;
  timeOffRequestId?: string;
  checklist: { id: string; label: string; done: boolean; fileName?: string }[];
  itineraryNotes: string[];
}

export interface TravelDeal {
  id: string;
  destination: string;
  partner: string;
  summary: string;
  priceFromNgn: number;
  validUntil: string;
  url: string;
  status: 'live' | 'paused' | 'draft';
}

export interface TimeOffRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employerId: string;
  type: 'Annual' | 'Sick' | 'Other';
  start: string;
  end: string;
  days: number;
  note: string;
  status: 'pending' | 'approved' | 'declined' | 'cancelled';
}

export interface PayrollRun {
  id: string;
  employerId: string;
  period: string;
  totalNgn: number;
  status: 'draft' | 'processing' | 'completed' | 'partial_failed';
  createdAt: string;
  items: { employeeId: string; employeeName: string; amountNgn: number; bonusNgn: number; deductionNgn: number; status: 'paid' | 'failed' | 'on_hold'; reason?: string }[];
}

export interface MessageThread {
  id: string;
  participantIds: string[];
  otherName: string;
  otherRole: string;
  otherAvatar: string;
  contextChip?: string;
  blocked?: boolean;
  unread: boolean;
  messages: { id: string; senderId: string; text: string; createdAt: string }[];
}

export interface NotificationItem {
  id: string;
  userId: string;
  category: 'Learning' | 'Sessions' | 'Career' | 'HR';
  text: string;
  deepLink: string;
  read: boolean;
  createdAt: string;
}

export interface ModerationReport {
  id: string;
  type: 'Message' | 'Profile' | 'Job post';
  reportedItem: string;
  reporterName: string;
  reason: string;
  date: string;
  status: 'open' | 'dismissed' | 'resolved';
}
