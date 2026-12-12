export interface RouteMatch {
  pattern: string;
  params: Record<string, string>;
}

const ROUTE_PATTERNS = [
  '/',
  '/tracks',
  '/tracks/:trackId',
  '/employers',
  '/learn',
  '/hr-hub',
  '/pricing',
  '/about',
  '/resources',
  '/contact',
  '/mentors/apply',
  '/verify',
  '/verify/:certificateId',
  '/privacy',
  '/terms',
  '/login',
  '/signup',
  '/forgot',
  '/reset/:token',
  '/verify-email',
  '/onboarding/learner/:step',
  '/onboarding/mentor/:step',
  '/onboarding/employer/:step',
  '/app/home',
  '/app/learn',
  '/app/learn/:trackId/level/:n',
  '/app/lesson/:lessonId',
  '/app/tutor',
  '/app/mentors',
  '/app/mentors/:mentorId',
  '/app/book/:mentorId',
  '/app/sessions',
  '/app/sessions/:sessionId',
  '/room/:sessionId',
  '/app/assessments',
  '/app/assessments/:id/intro',
  '/app/assessments/:id/take',
  '/app/assessments/:id/result',
  '/app/projects/:projectId',
  '/app/gate/:trackId/:n',
  '/app/career',
  '/app/career/certificates',
  '/app/career/profile',
  '/app/career/jobs',
  '/app/career/jobs/:jobId',
  '/app/career/applications',
  '/app/career/offers/:offerId',
  '/app/messages',
  '/app/notifications',
  '/app/settings',
  '/app/upgrade',
  '/hr/home',
  '/hr/pay',
  '/hr/pay/account',
  '/hr/pay/:payslipId',
  '/hr/savings',
  '/hr/savings/new',
  '/hr/savings/:goalId',
  '/hr/invest',
  '/hr/invest/risk-profile',
  '/hr/invest/:productId',
  '/hr/travel',
  '/hr/travel/new',
  '/hr/travel/:tripId',
  '/hr/time-off',
  '/hr/documents',
  '/hr/onboarding/:step',
  '/mentor/home',
  '/mentor/mentees',
  '/mentor/mentees/:learnerId',
  '/mentor/schedule',
  '/mentor/sessions/:sessionId',
  '/mentor/reviews',
  '/mentor/reviews/:submissionId',
  '/mentor/questions',
  '/mentor/earnings',
  '/mentor/messages',
  '/mentor/notifications',
  '/mentor/settings',
  '/mentor/profile',
  '/employer/home',
  '/employer/talent',
  '/employer/talent/:learnerId',
  '/employer/compare',
  '/employer/jobs',
  '/employer/jobs/new',
  '/employer/jobs/:jobId',
  '/employer/interviews',
  '/employer/offers',
  '/employer/offers/new',
  '/employer/team',
  '/employer/payroll',
  '/employer/payroll/run',
  '/employer/messages',
  '/employer/notifications',
  '/employer/settings',
  '/employer/company',
  '/admin/home',
  '/admin/users',
  '/admin/users/:userId',
  '/admin/curriculum',
  '/admin/curriculum/:trackId',
  '/admin/questions',
  '/admin/mentors',
  '/admin/employers',
  '/admin/certificates',
  '/admin/payroll',
  '/admin/financial-products',
  '/admin/moderation',
  '/admin/settings',
];

export function matchRoute(pathname: string): RouteMatch | null {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const actualSegs = clean.split('/').filter(Boolean);

  for (const pattern of ROUTE_PATTERNS) {
    if (pattern === '/' && clean === '/') {
      return { pattern: '/', params: {} };
    }
    const patSegs = pattern.split('/').filter(Boolean);
    if (patSegs.length !== actualSegs.length) continue;

    const params: Record<string, string> = {};
    let matched = true;
    for (let i = 0; i < patSegs.length; i++) {
      const p = patSegs[i];
      const a = actualSegs[i];
      if (p.startsWith(':')) {
        params[p.slice(1)] = decodeURIComponent(a);
      } else if (p !== a) {
        matched = false;
        break;
      }
    }
    if (matched) return { pattern, params };
  }
  return null;
}

export function buildUrl(path: string, preserveDemo = true): string {
  if (typeof window === 'undefined') return path;
  const currentParams = new URLSearchParams(window.location.search);
  const target = new URL(path, window.location.origin);
  if (preserveDemo && currentParams.get('demo') === '1' && !target.searchParams.has('demo')) {
    target.searchParams.set('demo', '1');
  }
  return `${target.pathname}${target.search}${target.hash}`;
}
