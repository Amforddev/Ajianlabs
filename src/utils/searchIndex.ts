import { AppState } from '../context/AppContext';

export type SearchCategory =
  | 'all'
  | 'candidate'
  | 'payroll'
  | 'course'
  | 'job'
  | 'mentor'
  | 'page';

export interface SearchIndexItem {
  id: string;
  category: Exclude<SearchCategory, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  meta?: string;
  route: string;
  keywords: string;
}

export interface SearchResultItem extends SearchIndexItem {
  score: number;
}

function blurNameIfNeeded(name: string, blurCandidates: boolean): string {
  if (!blurCandidates) return name;
  const first = name.split(' ')[0] || 'Candidate';
  return `${first} •••••`;
}

export function buildGlobalSearchIndex(
  state: AppState,
  options: { blurCandidates?: boolean } = {}
): SearchIndexItem[] {
  const items: SearchIndexItem[] = [];
  const blurCandidates = Boolean(options.blurCandidates);

  // 1. Navigation pages
  const navPages: { title: string; subtitle: string; route: string; keywords: string }[] = [
    { title: 'Employer Overview & Payroll Analytics', subtitle: 'Dashboard · Hiring & cross-border payroll charts', route: '/employer/home', keywords: 'employer dashboard analytics charts overview' },
    { title: 'Certified Talent Board', subtitle: 'Employer · Browse verified candidates', route: '/employer/talent', keywords: 'talent board candidates search hire' },
    { title: 'Employer Payroll', subtitle: 'Employer · Wallet, runs, and settlements', route: '/employer/payroll', keywords: 'payroll salary runs wallet payouts' },
    { title: 'Run Payroll', subtitle: 'Employer · Settle monthly team payroll', route: '/employer/payroll/run', keywords: 'run payroll settle salary bonus' },
    { title: 'My Team', subtitle: 'Employer · Active employees and leave approvals', route: '/employer/team', keywords: 'team employees staff kyc leave' },
    { title: 'Learner Home', subtitle: 'Learning · Daily lesson & next checkpoint', route: '/app/home', keywords: 'learner home dashboard progress' },
    { title: 'My Learning', subtitle: 'Learning · Track syllabus & modules', route: '/app/learn', keywords: 'learning syllabus curriculum modules' },
    { title: 'AI Tutor', subtitle: 'Learning · Interactive practice & explanations', route: '/app/tutor', keywords: 'tutor help practice review' },
    { title: 'Ajian Labs HR Home', subtitle: 'Employee · Pay, savings, investments & travel', route: '/hr/home', keywords: 'hr home employee pay savings' },
    { title: 'Payslips & Compensation', subtitle: 'Employee · Monthly payslips & tax breakdown', route: '/hr/pay', keywords: 'pay payslip salary bank' },
    { title: 'Savings Goals', subtitle: 'Employee · Automated payday rules & vaults', route: '/hr/savings', keywords: 'savings goals pots payday' },
    { title: 'Mentor Today', subtitle: 'Mentor · Sessions, reviews & SLA queue', route: '/mentor/home', keywords: 'mentor today reviews sessions' },
    { title: 'Admin Console', subtitle: 'Admin · Platform health, users & payroll ops', route: '/admin/home', keywords: 'admin console operations' },
  ];

  navPages.forEach((p, idx) => {
    items.push({
      id: `page-${idx}`,
      category: 'page',
      categoryLabel: 'Page',
      title: p.title,
      subtitle: p.subtitle,
      route: p.route,
      keywords: `${p.title} ${p.subtitle} ${p.keywords}`,
    });
  });

  // 2. Candidates (talentProfiles joined with users + track + cert)
  state.talentProfiles
    .filter((tp) => tp.visible && !tp.hiredHidden)
    .forEach((tp) => {
      const user = state.users.find((u) => u.id === tp.learnerId);
      if (!user) return;
      const enr = state.enrollments.find((e) => e.learnerId === tp.learnerId);
      const track = state.tracks.find((t) => t.id === enr?.trackId);
      const cert = state.certificates.find((c) => c.learnerId === tp.learnerId && c.status === 'issued');
      const displayName = blurNameIfNeeded(user.name, blurCandidates);
      const skillsText = tp.skills.map((s) => s.name).join(', ');
      items.push({
        id: `cand-${tp.learnerId}`,
        category: 'candidate',
        categoryLabel: 'Candidate',
        title: displayName,
        subtitle: `${tp.headline} · ${tp.location}`,
        meta: cert ? `Certified · ${cert.readinessAtIssue}/100` : `${tp.workModes.join('/')}`,
        route: `/employer/talent/${tp.learnerId}`,
        keywords: `${user.name} ${tp.headline} ${tp.location} ${skillsText} ${tp.workModes.join(' ')} ${track?.name ?? ''} ${tp.bio}`,
      });
    });

  // 3. Payroll Records (PayrollRuns + Payslips)
  state.payrollRuns.forEach((run) => {
    const employer = state.employers.find((e) => e.id === run.employerId);
    const staffNames = run.items.map((i) => i.employeeName).join(', ');
    items.push({
      id: `pr-${run.id}`,
      category: 'payroll',
      categoryLabel: 'Payroll Run',
      title: `${run.period} · ${employer?.companyName ?? 'Company'}`,
      subtitle: `${run.items.length} staff · ${staffNames}`,
      meta: `₦${Math.round(run.totalNgn).toLocaleString('en-NG')} · ${run.status.replace('_', ' ')}`,
      route: '/employer/payroll',
      keywords: `${run.period} ${run.id} ${run.status} ${run.createdAt} ${employer?.companyName ?? ''} ${staffNames} payroll run`,
    });
  });

  state.payslips.forEach((ps) => {
    const empUser = state.users.find((u) => u.id === ps.employeeId);
    const empName = empUser?.name ?? ps.employerName;
    items.push({
      id: `ps-${ps.id}`,
      category: 'payroll',
      categoryLabel: 'Payslip',
      title: `${empName} — ${ps.period}`,
      subtitle: `${ps.employerName} · Paid ${ps.payDate}`,
      meta: `Net ₦${Math.round(ps.netNgn).toLocaleString('en-NG')} · ${ps.status}`,
      route: `/hr/pay/${ps.id}`,
      keywords: `${empName} ${ps.period} ${ps.payDate} ${ps.employerName} ${ps.status} payslip salary`,
    });
  });

  // 4. Courses (Tracks + Levels + Individual Lessons)
  state.tracks.forEach((track) => {
    items.push({
      id: `track-${track.id}`,
      category: 'course',
      categoryLabel: track.status === 'live' ? 'Course' : 'Upcoming Course',
      title: track.name,
      subtitle: `${track.category} · ${track.durationMonths} months · ${track.outcome}`,
      meta: track.status === 'live' ? `${track.levels.length} levels` : 'Coming soon',
      route: `/tracks/${track.id}`,
      keywords: `${track.name} ${track.category} ${track.outcome} ${track.skillsLearned.join(' ')} ${track.sampleRoles.join(' ')}`,
    });

    track.levels.forEach((lvl) => {
      lvl.modules.forEach((mod) => {
        mod.lessons.forEach((lesson) => {
          items.push({
            id: `lesson-${lesson.id}`,
            category: 'course',
            categoryLabel: 'Lesson',
            title: lesson.title,
            subtitle: `${track.name} · L${lvl.number} ${mod.title}`,
            meta: `${lesson.durationMin}m · ${lesson.type}`,
            route: `/app/lesson/${lesson.id}`,
            keywords: `${lesson.title} ${lesson.summary} ${track.name} ${mod.title} ${lesson.type} level ${lvl.number}`,
          });
        });
      });
    });
  });

  // 5. Jobs
  state.jobs.forEach((job) => {
    items.push({
      id: `job-${job.id}`,
      category: 'job',
      categoryLabel: 'Job',
      title: `${job.title} · ${job.companyName}`,
      subtitle: `${job.workMode} · ${job.location}`,
      meta: `₦${Math.round(job.salaryMinNgn / 1000)}k–₦${Math.round(job.salaryMaxNgn / 1000)}k`,
      route: `/app/career/jobs/${job.id}`,
      keywords: `${job.title} ${job.companyName} ${job.location} ${job.workMode} ${job.skills.join(' ')}`,
    });
  });

  // 6. Mentors
  state.mentors
    .filter((m) => m.status === 'approved')
    .forEach((mentor) => {
      items.push({
        id: `mentor-${mentor.userId}`,
        category: 'mentor',
        categoryLabel: 'Mentor',
        title: `${mentor.name} · ${mentor.company}`,
        subtitle: `${mentor.title} · ${mentor.specialties.slice(0, 3).join(', ')}`,
        meta: `${mentor.rating} ★`,
        route: `/app/mentors/${mentor.userId}`,
        keywords: `${mentor.name} ${mentor.title} ${mentor.company} ${mentor.specialties.join(' ')} ${mentor.tracks.join(' ')}`,
      });
    });

  return items;
}

export function queryGlobalSearchIndex(
  index: SearchIndexItem[],
  rawQuery: string,
  category: SearchCategory = 'all',
  limit = 24
): SearchResultItem[] {
  const scoped = category === 'all' ? index : index.filter((item) => item.category === category);
  const q = rawQuery.trim().toLowerCase();

  if (!q) {
    const priorityOrder: Record<Exclude<SearchCategory, 'all'>, number> = {
      candidate: 1,
      payroll: 2,
      course: 3,
      page: 4,
      job: 5,
      mentor: 6,
    };
    return scoped
      .slice()
      .sort((a, b) => priorityOrder[a.category] - priorityOrder[b.category])
      .slice(0, limit)
      .map((item) => ({ ...item, score: 1 }));
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: SearchResultItem[] = [];

  for (const item of scoped) {
    const titleLower = item.title.toLowerCase();
    const subtitleLower = item.subtitle.toLowerCase();
    const keywordsLower = item.keywords.toLowerCase();
    const catLower = item.categoryLabel.toLowerCase();
    const fullHaystack = `${titleLower} ${subtitleLower} ${keywordsLower} ${catLower}`;

    const matchesAll = tokens.every((tok) => fullHaystack.includes(tok));
    if (!matchesAll) continue;

    let score = 0;
    if (titleLower === q) score += 120;
    else if (titleLower.startsWith(q)) score += 90;
    else if (titleLower.includes(q)) score += 65;

    for (const tok of tokens) {
      if (titleLower.startsWith(tok) || titleLower.includes(` ${tok}`)) score += 25;
      else if (titleLower.includes(tok)) score += 16;
      if (subtitleLower.includes(tok)) score += 10;
      if (keywordsLower.includes(tok)) score += 5;
      if (catLower.includes(tok)) score += 8;
    }

    scored.push({ ...item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return scored.slice(0, limit);
}

export function countSearchCategories(
  index: SearchIndexItem[],
  rawQuery: string
): Record<SearchCategory, number> {
  const allMatches = queryGlobalSearchIndex(index, rawQuery, 'all', index.length);
  const counts: Record<SearchCategory, number> = {
    all: allMatches.length,
    candidate: 0,
    payroll: 0,
    course: 0,
    job: 0,
    mentor: 0,
    page: 0,
  };
  for (const item of allMatches) {
    counts[item.category] += 1;
  }
  return counts;
}
