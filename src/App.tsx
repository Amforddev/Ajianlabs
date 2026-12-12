import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Button, CommandPalette, TutorDrawer } from './components/ui/DesignSystem';
import {
  AboutPage,
  AuthPages,
  BecomeMentorPage,
  ContactPage,
  EmployersMarketingPage,
  HrHubMarketingPage,
  LandingPage,
  LearnMarketingPage,
  LegalPage,
  PricingPage,
  ResourcesPage,
  TrackCatalogPage,
  TrackDetailPage,
  VerifyCertificatePage,
} from './components/public/PublicPages';
import {
  LearnerOnboardingPage,
  RoleOnboardingPage,
} from './components/onboarding/OnboardingPages';
import {
  AssessmentFlowPage,
  AssessmentsHubPage,
  BookSessionPage,
  CareerHubPage,
  CertificatesPage,
  LearnerApplicationsPage,
  LearnerHomePage,
  LearnerJobDetailPage,
  LearnerJobsBoardPage,
  LessonPlayerPage,
  LevelDetailPage,
  LevelGatePage,
  MentorProfilePage,
  MentorsDirectoryPage,
  MyLearningPage,
  OfferReviewPage,
  ProjectPage,
  SessionDetailPage,
  SessionsListPage,
  TalentProfileEditorPage,
  TutorFullPage,
  UpgradePlansPage,
} from './components/learner/LearnerPages';
import {
  HrDocumentsPage,
  HrHomePage,
  HrInvestDetailPage,
  HrInvestPage,
  HrNewSavingsGoalPage,
  HrNewTripPage,
  HrOnboardingPage,
  HrPayPage,
  HrPayoutAccountPage,
  HrPayslipDetailPage,
  HrRiskProfilePage,
  HrSavingsDetailPage,
  HrSavingsPage,
  HrTimeOffPage,
  HrTravelPage,
  HrTripDetailPage,
} from './components/hr/HrPages';
import {
  MentorEarningsPage,
  MentorGradeSubmissionPage,
  MentorMenteeDetailPage,
  MentorMenteesPage,
  MentorProfileEditorPage,
  MentorQuestionsPage,
  MentorReviewQueuePage,
  MentorSchedulePage,
  MentorSessionPrepPage,
  MentorTodayPage,
} from './components/mentor/MentorPages';
import {
  EmployerCandidateProfilePage,
  EmployerCompanySettingsPage,
  EmployerComparePage,
  EmployerCreateJobPage,
  EmployerCreateOfferPage,
  EmployerInterviewsPage,
  EmployerJobPipelinePage,
  EmployerJobsListPage,
  EmployerOffersPage,
  EmployerOverviewPage,
  EmployerPayrollPage,
  EmployerRunPayrollPage,
  EmployerTalentBoardPage,
  EmployerTeamPage,
} from './components/employer/EmployerPages';
import {
  AdminCertificatesPage,
  AdminCurriculumListPage,
  AdminDashboardPage,
  AdminEmployersPage,
  AdminFinancialProductsPage,
  AdminMentorsPage,
  AdminModerationPage,
  AdminPayrollOpsPage,
  AdminQuestionBankPage,
  AdminSettingsPage,
  AdminTrackBuilderPage,
  AdminUserDetailPage,
  AdminUsersPage,
} from './components/admin/AdminPages';
import {
  AccountSettingsPage,
  DemoRolePill,
  LiveRoomPage,
  MessagesPage,
  NotFoundPage,
  NotificationsPage,
} from './components/shared/SharedPages';

const RouteView: React.FC = () => {
  const { route } = useApp();

  if (!route) return <NotFoundPage />;

  const { pattern, params } = route;

  switch (pattern) {
    // Public & Marketing
    case '/':
      return <LandingPage />;
    case '/tracks':
      return <TrackCatalogPage />;
    case '/tracks/:trackId':
      return <TrackDetailPage trackId={params.trackId} />;
    case '/employers':
      return <EmployersMarketingPage />;
    case '/learn':
      return <LearnMarketingPage />;
    case '/hr-hub':
      return <HrHubMarketingPage />;
    case '/pricing':
      return <PricingPage />;
    case '/about':
      return <AboutPage />;
    case '/resources':
      return <ResourcesPage />;
    case '/contact':
      return <ContactPage />;
    case '/mentors/apply':
      return <BecomeMentorPage />;
    case '/verify':
      return <VerifyCertificatePage />;
    case '/verify/:certificateId':
      return <VerifyCertificatePage certificateId={params.certificateId} />;
    case '/privacy':
      return <LegalPage title="Privacy Policy" />;
    case '/terms':
      return <LegalPage title="Terms of Service" />;

    // Auth
    case '/login':
      return <AuthPages mode="login" />;
    case '/signup':
      return <AuthPages mode="signup" />;
    case '/forgot':
      return <AuthPages mode="forgot" />;
    case '/reset/:token':
      return <AuthPages mode="reset" />;
    case '/verify-email':
      return <AuthPages mode="verify" />;

    // Onboarding
    case '/onboarding/learner/:step':
      return <LearnerOnboardingPage stepParam={params.step} />;
    case '/onboarding/mentor/:step':
      return <RoleOnboardingPage role="mentor" stepParam={params.step} />;
    case '/onboarding/employer/:step':
      return <RoleOnboardingPage role="employer" stepParam={params.step} />;

    // Learner
    case '/app/home':
      return <LearnerHomePage />;
    case '/app/learn':
      return <MyLearningPage />;
    case '/app/learn/:trackId/level/:n':
      return <LevelDetailPage trackId={params.trackId} levelNum={Number(params.n) || 1} />;
    case '/app/lesson/:lessonId':
      return <LessonPlayerPage lessonId={params.lessonId} />;
    case '/app/tutor':
      return <TutorFullPage />;
    case '/app/mentors':
      return <MentorsDirectoryPage />;
    case '/app/mentors/:mentorId':
      return <MentorProfilePage mentorId={params.mentorId} />;
    case '/app/book/:mentorId':
      return <BookSessionPage mentorId={params.mentorId} />;
    case '/app/sessions':
      return <SessionsListPage />;
    case '/app/sessions/:sessionId':
      return <SessionDetailPage sessionId={params.sessionId} />;
    case '/app/assessments':
      return <AssessmentsHubPage />;
    case '/app/assessments/:id/intro':
      return <AssessmentFlowPage id={params.id} phase="intro" />;
    case '/app/assessments/:id/take':
      return <AssessmentFlowPage id={params.id} phase="take" />;
    case '/app/assessments/:id/result':
      return <AssessmentFlowPage id={params.id} phase="result" />;
    case '/app/projects/:projectId':
      return <ProjectPage projectId={params.projectId} />;
    case '/app/gate/:trackId/:n':
      return <LevelGatePage trackId={params.trackId} levelNum={Number(params.n) || 1} />;
    case '/app/career':
      return <CareerHubPage />;
    case '/app/career/certificates':
      return <CertificatesPage />;
    case '/app/career/profile':
      return <TalentProfileEditorPage />;
    case '/app/career/jobs':
      return <LearnerJobsBoardPage />;
    case '/app/career/jobs/:jobId':
      return <LearnerJobDetailPage jobId={params.jobId} />;
    case '/app/career/applications':
      return <LearnerApplicationsPage />;
    case '/app/career/offers/:offerId':
      return <OfferReviewPage offerId={params.offerId} />;
    case '/app/upgrade':
      return <UpgradePlansPage />;

    // HR Employee Workspace
    case '/hr/home':
      return <HrHomePage />;
    case '/hr/pay':
      return <HrPayPage />;
    case '/hr/pay/account':
      return <HrPayoutAccountPage />;
    case '/hr/pay/:payslipId':
      return <HrPayslipDetailPage payslipId={params.payslipId} />;
    case '/hr/savings':
      return <HrSavingsPage />;
    case '/hr/savings/new':
      return <HrNewSavingsGoalPage />;
    case '/hr/savings/:goalId':
      return <HrSavingsDetailPage goalId={params.goalId} />;
    case '/hr/invest':
      return <HrInvestPage />;
    case '/hr/invest/risk-profile':
      return <HrRiskProfilePage />;
    case '/hr/invest/:productId':
      return <HrInvestDetailPage productId={params.productId} />;
    case '/hr/travel':
      return <HrTravelPage />;
    case '/hr/travel/new':
      return <HrNewTripPage />;
    case '/hr/travel/:tripId':
      return <HrTripDetailPage tripId={params.tripId} />;
    case '/hr/time-off':
      return <HrTimeOffPage />;
    case '/hr/documents':
      return <HrDocumentsPage />;
    case '/hr/onboarding/:step':
      return <HrOnboardingPage step={params.step} />;

    // Mentor Workspace
    case '/mentor/home':
      return <MentorTodayPage />;
    case '/mentor/mentees':
      return <MentorMenteesPage />;
    case '/mentor/mentees/:learnerId':
      return <MentorMenteeDetailPage learnerId={params.learnerId} />;
    case '/mentor/schedule':
      return <MentorSchedulePage />;
    case '/mentor/sessions/:sessionId':
      return <MentorSessionPrepPage sessionId={params.sessionId} />;
    case '/mentor/reviews':
      return <MentorReviewQueuePage />;
    case '/mentor/reviews/:submissionId':
      return <MentorGradeSubmissionPage submissionId={params.submissionId} />;
    case '/mentor/questions':
      return <MentorQuestionsPage />;
    case '/mentor/earnings':
      return <MentorEarningsPage />;
    case '/mentor/profile':
      return <MentorProfileEditorPage />;

    // Employer Workspace
    case '/employer/home':
      return <EmployerOverviewPage />;
    case '/employer/talent':
      return <EmployerTalentBoardPage />;
    case '/employer/talent/:learnerId':
      return <EmployerCandidateProfilePage learnerId={params.learnerId} />;
    case '/employer/compare':
      return <EmployerComparePage />;
    case '/employer/jobs':
      return <EmployerJobsListPage />;
    case '/employer/jobs/new':
      return <EmployerCreateJobPage />;
    case '/employer/jobs/:jobId':
      return <EmployerJobPipelinePage jobId={params.jobId} />;
    case '/employer/interviews':
      return <EmployerInterviewsPage />;
    case '/employer/offers':
      return <EmployerOffersPage />;
    case '/employer/offers/new':
      return <EmployerCreateOfferPage />;
    case '/employer/team':
      return <EmployerTeamPage />;
    case '/employer/payroll':
      return <EmployerPayrollPage />;
    case '/employer/payroll/run':
      return <EmployerRunPayrollPage />;
    case '/employer/company':
      return <EmployerCompanySettingsPage />;

    // Admin Operations
    case '/admin/home':
      return <AdminDashboardPage />;
    case '/admin/users':
      return <AdminUsersPage />;
    case '/admin/users/:userId':
      return <AdminUserDetailPage userId={params.userId} />;
    case '/admin/curriculum':
      return <AdminCurriculumListPage />;
    case '/admin/curriculum/:trackId':
      return <AdminTrackBuilderPage trackId={params.trackId} />;
    case '/admin/questions':
      return <AdminQuestionBankPage />;
    case '/admin/mentors':
      return <AdminMentorsPage />;
    case '/admin/employers':
      return <AdminEmployersPage />;
    case '/admin/certificates':
      return <AdminCertificatesPage />;
    case '/admin/payroll':
      return <AdminPayrollOpsPage />;
    case '/admin/financial-products':
      return <AdminFinancialProductsPage />;
    case '/admin/moderation':
      return <AdminModerationPage />;
    case '/admin/settings':
      return <AdminSettingsPage />;

    // Shared Rooms, Messages, Notifications, Settings
    case '/room/:sessionId':
      return <LiveRoomPage sessionId={params.sessionId} />;
    case '/app/messages':
    case '/mentor/messages':
    case '/employer/messages':
      return <MessagesPage />;
    case '/app/notifications':
    case '/mentor/notifications':
    case '/employer/notifications':
      return <NotificationsPage />;
    case '/app/settings':
    case '/mentor/settings':
    case '/employer/settings':
      return <AccountSettingsPage />;

    default:
      return <NotFoundPage />;
  }
};

const GlobalOverlays: React.FC = () => {
  const { toast, dismissToast } = useApp();
  return (
    <>
      <CommandPalette />
      <TutorDrawer />
      <DemoRolePill />
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 max-w-sm bg-[#081611] text-white rounded-[10px] px-4 py-3 text-[14px] shadow-[0_8px_40px_rgba(8,22,17,0.18)] flex items-center gap-3"
        >
          <span className="flex-1">{toast.message}</span>
          {toast.onUndo && (
            <Button
              variant="link"
              className="text-[#F5F378]"
              onClick={() => {
                toast.onUndo?.();
                dismissToast();
              }}
            >
              Undo
            </Button>
          )}
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={dismissToast}
            className="text-white/70 hover:text-white text-[12px] cursor-pointer"
          >
            Close
          </button>
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <RouteView />
      <GlobalOverlays />
    </AppProvider>
  );
}
