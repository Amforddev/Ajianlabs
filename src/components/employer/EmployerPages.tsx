import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Columns3,
  Plus,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { ApplicationStage, Job, Offer } from '../../types/prd';
import { buildEmployerPayrollAnalytics, NGN_PER_USD } from '../../utils/analyticsLogic';
import {
  calculateReadinessScore,
  formatNgn,
  validatePayrollRun,
} from '../../utils/prdLogic';
import {
  AlertStrip,
  AppShell,
  Button,
  Card,
  ConfirmModal,
  DataTable,
  Drawer,
  EmptyState,
  FilterChip,
  Modal,
  MoneyDisplay,
  ProgressRing,
  StatCard,
  StatusPill,
} from '../ui/DesignSystem';

function useEmployerContext() {
  const { state } = useApp();
  const employer = state.employers.find((e) => e.id === 'emp-payflow') ?? state.employers[0];
  const jobs = state.jobs.filter((j) => j.employerId === employer?.id);
  const jobIds = new Set(jobs.map((j) => j.id));
  const applications = state.applications.filter((a) => jobIds.has(a.jobId));
  const interviews = state.interviews.filter((i) => i.employerId === employer?.id);
  const offers = state.offers.filter((o) => o.employerId === employer?.id);
  const team = state.employments.filter((e) => e.employerId === employer?.id && !e.endDate);
  const timeOff = state.timeOffRequests.filter((r) => r.employerId === employer?.id);
  const payrollRuns = state.payrollRuns.filter((p) => p.employerId === employer?.id);

  return { employer, jobs, applications, interviews, offers, team, timeOff, payrollRuns };
}

function blurCandidateName(name: string, verified: boolean): string {
  if (verified) return name;
  const first = name.split(' ')[0] || 'Candidate';
  return `${first} •••••`;
}

function formatAnalyticsAmount(amountNgn: number, currency: 'NGN' | 'USD', hideMoney: boolean, compact = false): string {
  if (hideMoney) return '•••';
  if (currency === 'USD') {
    const usd = Math.round(amountNgn / NGN_PER_USD);
    if (compact && usd >= 1000) return `$${(usd / 1000).toFixed(1)}k`;
    return `$${usd.toLocaleString('en-US')}`;
  }
  if (compact) {
    if (amountNgn >= 1_000_000) return `₦${(amountNgn / 1_000_000).toFixed(1)}M`;
    if (amountNgn >= 1_000) return `₦${Math.round(amountNgn / 1_000)}k`;
  }
  return `₦${Math.round(amountNgn).toLocaleString('en-NG')}`;
}

// EMP-01 · template: Dashboard
export const EmployerOverviewPage: React.FC = () => {
  const { navigate, decideTimeOff, hideMoney } = useApp();
  const { employer, jobs, applications, interviews, team, timeOff, payrollRuns } = useEmployerContext();
  const [analyticsCurrency, setAnalyticsCurrency] = useState<'NGN' | 'USD'>('NGN');

  const openJobs = jobs.filter((j) => j.status === 'open').length;
  const shortlisted = applications.filter((a) => a.stage === 'shortlisted').length;
  const scheduledInterviews = interviews.filter((i) => i.status === 'scheduled').length;
  const pendingTimeOff = timeOff.filter((r) => r.status === 'pending');

  const analytics = buildEmployerPayrollAnalytics({
    employments: team,
    payrollRuns,
  });

  const grossKey = analyticsCurrency === 'USD' ? 'grossUsd' : 'grossNgn';
  const netKey = analyticsCurrency === 'USD' ? 'netUsd' : 'netNgn';
  const corridorKey = analyticsCurrency === 'USD' ? 'monthlyUsd' : 'monthlyNgn';

  return (
    <AppShell
      area="employer"
      breadcrumbs={[{ label: 'Employer' }, { label: 'Overview' }]}
      pageTitle={employer?.companyName ?? 'Employer Overview'}
      pageMeta={`${employer?.industry ?? 'Tech'} · Wallet balance: ${formatNgn(employer?.walletBalanceNgn ?? 0, hideMoney)}`}
      primaryAction={{ label: 'Post a job', onClick: () => navigate('/employer/jobs/new') }}
      secondaryAction={{ label: 'Browse talent', onClick: () => navigate('/employer/talent') }}
    >
      <div className="space-y-6">
        {employer && employer.verification !== 'verified' && (
          <AlertStrip
            tone="warning"
            title="Company verification pending"
            subtitle="You can browse candidates now. Full names stay blurred until company verification completes."
            actionLabel="Company settings"
            onAction={() => navigate('/employer/company')}
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon="briefcase"
            title="Open jobs"
            value={`${openJobs}`}
            caption={`${applications.length} total pipeline candidates`}
            actionLabel="Manage jobs"
            onAction={() => navigate('/employer/jobs')}
          />
          <StatCard
            icon="users"
            title="Shortlisted"
            value={`${shortlisted}`}
            caption="Ready for interview scheduling"
            actionLabel="Talent board"
            onAction={() => navigate('/employer/talent')}
          />
          <StatCard
            icon="calendar"
            title="Interviews booked"
            value={`${scheduledInterviews}`}
            caption="Live in Ajian Labs rooms"
            actionLabel="Interviews"
            onAction={() => navigate('/employer/interviews')}
          />
          <StatCard
            icon="wallet"
            title="Active team"
            value={`${team.length}`}
            caption="Paid via Ajian Labs HR"
            actionLabel="Run payroll"
            onAction={() => navigate('/employer/payroll/run')}
          />
        </div>

        {/* Workforce Payroll & Cross-Border Salary Distribution Analytics */}
        <Card className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-[18px] font-medium text-[#081611] tracking-[-0.01em]">
                Workforce payroll &amp; cross-border distribution
              </h2>
              <p className="text-[13px] text-[#4B5753] mt-0.5">
                Monthly gross vs. net payroll settlements and regional currency allocation across {analytics.corridorsCount} active corridors.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Analytics currency"
                className="inline-flex items-center p-1 rounded-[8px] bg-[#F7F8F7] border border-[#E4E7E5]"
              >
                {(['NGN', 'USD'] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setAnalyticsCurrency(curr)}
                    className={`h-7 px-3 rounded-[6px] text-[12px] font-medium cursor-pointer transition-colors ${
                      analyticsCurrency === curr
                        ? 'bg-[#1E4D3B] text-white'
                        : 'text-[#4B5753] hover:text-[#081611]'
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
              <Button variant="secondary" size="sm" chevron onClick={() => navigate('/employer/payroll')}>
                Payroll ledger
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-[8px] bg-[#F7F8F7] border border-[#EFF1F0] px-4 py-3">
              <div className="text-[12px] text-[#4B5753]">Monthly commitment</div>
              <div className="mt-1 text-[20px] font-semibold text-[#081611] tabular-nums">
                {formatAnalyticsAmount(analytics.totalMonthlyNgn, analyticsCurrency, hideMoney)}
              </div>
              <div className="text-[12px] text-[#4B5753] mt-0.5">{team.length} active employees</div>
            </div>
            <div className="rounded-[8px] bg-[#F7F8F7] border border-[#EFF1F0] px-4 py-3">
              <div className="text-[12px] text-[#4B5753]">Cross-border share</div>
              <div className="mt-1 text-[20px] font-semibold text-[#081611] tabular-nums">
                {analytics.nonNgnSharePct}%
              </div>
              <div className="text-[12px] text-[#4B5753] mt-0.5">Outside primary NGN corridor</div>
            </div>
            <div className="rounded-[8px] bg-[#F7F8F7] border border-[#EFF1F0] px-4 py-3">
              <div className="text-[12px] text-[#4B5753]">Active corridors</div>
              <div className="mt-1 text-[20px] font-semibold text-[#081611] tabular-nums">
                {analytics.corridorsCount}
              </div>
              <div className="text-[12px] text-[#4B5753] mt-0.5 truncate">
                {analytics.crossBorderDistribution.map((c) => c.currency).join(' · ')}
              </div>
            </div>
            <div className="rounded-[8px] bg-[#F7F8F7] border border-[#EFF1F0] px-4 py-3">
              <div className="text-[12px] text-[#4B5753]">Settled across {analytics.monthlyTrend.length} runs</div>
              <div className="mt-1 text-[20px] font-semibold text-[#081611] tabular-nums">
                {formatAnalyticsAmount(analytics.ytdSettledNgn, analyticsCurrency, hideMoney, true)}
              </div>
              <div className="text-[12px] text-[#4B5753] mt-0.5">Gross disbursed to date</div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-1">
            {/* Monthly Workforce Payroll Trend */}
            <div className="xl:col-span-7 min-w-0 rounded-[10px] border border-[#EFF1F0] p-4 bg-[#FFFFFA]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-[15px] font-medium text-[#081611]">Monthly workforce payroll trend</h3>
                  <p className="text-[12px] text-[#4B5753]">Gross commitment vs. net employee disbursement</p>
                </div>
                <div className="flex items-center gap-4 text-[12px] text-[#4B5753]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1E4D3B]" />
                    Gross
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#9CA64F]" />
                    Net payout
                  </span>
                </div>
              </div>
              <div className="h-[250px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <AreaChart data={analytics.monthlyTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="ajianGrossFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1E4D3B" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#1E4D3B" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="ajianNetFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9CA64F" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#9CA64F" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFF1F0" />
                    <XAxis
                      dataKey="shortPeriod"
                      tick={{ fontSize: 12, fill: '#4B5753' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      width={56}
                      tick={{ fontSize: 11, fill: '#4B5753' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) =>
                        hideMoney
                          ? '•••'
                          : analyticsCurrency === 'USD'
                          ? `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`
                          : `₦${v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`}`
                      }
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const point = payload[0].payload as (typeof analytics.monthlyTrend)[number];
                        return (
                          <div className="rounded-[10px] border border-[#E4E7E5] bg-white px-3.5 py-2.5 shadow-[0_8px_24px_rgba(8,22,17,0.12)] text-[12px]">
                            <div className="font-semibold text-[#081611] mb-1.5">
                              {point.period} · {point.headcount} staff
                            </div>
                            <div className="flex items-center justify-between gap-4 text-[#4B5753]">
                              <span>Gross payroll</span>
                              <span className="font-medium text-[#081611] tabular-nums">
                                {formatAnalyticsAmount(point.grossNgn, analyticsCurrency, hideMoney)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-4 text-[#4B5753] mt-0.5">
                              <span>Net payout</span>
                              <span className="font-medium text-[#1E4D3B] tabular-nums">
                                {formatAnalyticsAmount(point.netNgn, analyticsCurrency, hideMoney)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-4 text-[#4B5753] mt-0.5">
                              <span>Tax &amp; deductions</span>
                              <span className="tabular-nums">
                                {formatAnalyticsAmount(point.deductionsNgn, analyticsCurrency, hideMoney)}
                              </span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey={grossKey}
                      stroke="#1E4D3B"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#ajianGrossFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey={netKey}
                      stroke="#9CA64F"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#ajianNetFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Cross-Border Salary Distribution */}
            <div className="xl:col-span-5 min-w-0 rounded-[10px] border border-[#EFF1F0] p-4 bg-[#FFFFFA] flex flex-col justify-between">
              <div>
                <h3 className="text-[15px] font-medium text-[#081611]">Cross-border salary distribution</h3>
                <p className="text-[12px] text-[#4B5753] mb-3">
                  Monthly allocation converted to {analyticsCurrency} with local payout estimates
                </p>
                <div className="h-[170px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart
                      data={analytics.crossBorderDistribution}
                      layout="vertical"
                      margin={{ top: 0, right: 16, left: 4, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EFF1F0" />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 11, fill: '#4B5753' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) =>
                          hideMoney
                            ? '•••'
                            : analyticsCurrency === 'USD'
                            ? `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`
                            : `₦${v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`}`
                        }
                      />
                      <YAxis
                        type="category"
                        dataKey="country"
                        width={102}
                        tick={{ fontSize: 12, fill: '#081611' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: '#EFF1F0', fillOpacity: 0.5 }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const item = payload[0].payload as (typeof analytics.crossBorderDistribution)[number];
                          return (
                            <div className="rounded-[10px] border border-[#E4E7E5] bg-white px-3.5 py-2.5 shadow-[0_8px_24px_rgba(8,22,17,0.12)] text-[12px]">
                              <div className="font-semibold text-[#081611]">{item.corridor}</div>
                              <div className="text-[#4B5753] mt-1">
                                {item.headcount} {item.headcount === 1 ? 'employee' : 'employees'} · {item.sharePct}% of payroll
                              </div>
                              <div className="font-medium text-[#1E4D3B] mt-1 tabular-nums">
                                {formatAnalyticsAmount(item.monthlyNgn, analyticsCurrency, hideMoney)} ({hideMoney ? '•••' : item.localEstimateLabel})
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Bar dataKey={corridorKey} radius={[0, 6, 6, 0]} barSize={20}>
                        {analytics.crossBorderDistribution.map((entry) => (
                          <Cell key={entry.corridor} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[#EFF1F0] space-y-2">
                {analytics.crossBorderDistribution.map((row) => (
                  <div key={row.corridor} className="flex items-center justify-between gap-2 text-[12px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: row.fill }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[#081611] truncate">{row.corridor}</span>
                      <span className="text-[#4B5753] shrink-0">
                        · {row.headcount} {row.headcount === 1 ? 'staff' : 'staff'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="text-[#4B5753]">{hideMoney ? '•••' : row.localEstimateLabel}</span>
                      <span className="font-semibold text-[#081611] w-9 text-right">{row.sharePct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Hiring pipeline" actionLabel="Open board" onAction={() => navigate('/employer/jobs')}>
            {jobs.length === 0 ? (
              <EmptyState icon="briefcase" title="No jobs posted" body="Post a role to start reviewing certified graduates." actionLabel="Post a job" onAction={() => navigate('/employer/jobs/new')} />
            ) : (
              <div className="divide-y divide-[#EFF1F0]">
                {jobs.map((job) => {
                  const count = applications.filter((a) => a.jobId === job.id).length;
                  return (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => navigate(`/employer/jobs/${job.id}`)}
                      className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#EFF1F0]/40 px-2 rounded-[8px] cursor-pointer"
                    >
                      <div>
                        <div className="text-[15px] font-medium text-[#081611]">{job.title}</div>
                        <div className="text-[13px] text-[#4B5753]">
                          {job.workMode} · {job.location}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] text-[#4B5753] tabular-nums">{count} candidates</span>
                        <StatusPill tone={job.status === 'open' ? 'success' : 'neutral'} label={job.status} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card title="Time-off requests" actionLabel="My team" onAction={() => navigate('/employer/team')}>
            {pendingTimeOff.length === 0 ? (
              <EmptyState icon="calendar" title="No pending time off" body="Team holiday and leave requests show here for approval." />
            ) : (
              <div className="divide-y divide-[#EFF1F0]">
                {pendingTimeOff.map((req) => (
                  <div key={req.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[15px] font-medium text-[#081611]">{req.employeeName}</div>
                      <div className="text-[13px] text-[#4B5753]">
                        {req.type} · {req.start} to {req.end} ({req.days} days)
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => decideTimeOff(req.id, 'declined')}>
                        Decline
                      </Button>
                      <Button variant="primary" size="sm" onClick={() => decideTimeOff(req.id, 'approved')}>
                        Approve
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
};

// EMP-02 · template: Directory
export const EmployerTalentBoardPage: React.FC = () => {
  const { state, navigate, toggleSaveCandidate, toggleCompareCandidate, hideMoney } = useApp();
  const { employer } = useEmployerContext();
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');

  const isVerified = employer?.verification === 'verified';

  const candidates = state.talentProfiles
    .filter((tp) => tp.visible && !tp.hiredHidden)
    .map((tp) => {
      const user = state.users.find((u) => u.id === tp.learnerId);
      const enr = state.enrollments.find((e) => e.learnerId === tp.learnerId);
      const track = state.tracks.find((t) => t.id === enr?.trackId);
      const cert = state.certificates.find((c) => c.learnerId === tp.learnerId && c.status === 'issued');
      const readiness = calculateReadinessScore({
        completedLevels: enr?.unlockedLevel ?? 4,
        examScores: [86, 89],
        projectPassRatePct: 100,
        mentorEndorsed: Boolean(tp.endorsement),
        profile: tp,
      });
      return { tp, user, enr, track, cert, readiness };
    })
    .filter((c) => {
      if (!c.user) return false;
      if (trackFilter !== 'All' && c.track?.id !== trackFilter) return false;
      if (modeFilter !== 'All' && !c.tp.workModes.includes(modeFilter as 'Remote' | 'Hybrid' | 'On-site')) {
        return false;
      }
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        c.user.name.toLowerCase().includes(q) ||
        c.tp.headline.toLowerCase().includes(q) ||
        c.tp.skills.some((s) => s.name.toLowerCase().includes(q))
      );
    });

  return (
    <AppShell
      area="employer"
      breadcrumbs={[{ label: 'Employer', route: '/employer/home' }, { label: 'Talent Board' }]}
      pageTitle="Certified talent board"
      pageMeta="Graduates verified by exams, portfolio projects, and senior practitioner mentors."
      primaryAction={
        state.compareCandidateIds.length >= 2
          ? { label: `Compare (${state.compareCandidateIds.length})`, onClick: () => navigate('/employer/compare') }
          : undefined
      }
    >
      <div className="space-y-6">
        {!isVerified && (
          <AlertStrip
            tone="warning"
            title="Full names blurred pending verification"
            subtitle="Complete verification in Company Settings to reveal full names and send interview invites."
            actionLabel="Verify company"
            onAction={() => navigate('/employer/company')}
          />
        )}

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[#4B5753] absolute left-3 top-3" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills, role, or location..."
              className="w-full h-10 pl-9 pr-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
            />
          </div>
          <select
            aria-label="Filter by skill track"
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className="h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
          >
            <option value="All">All tracks</option>
            {state.tracks
              .filter((t) => t.status === 'live')
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Remote', 'Hybrid', 'On-site'].map((m) => (
              <FilterChip key={m} label={m} selected={modeFilter === m} onClick={() => setModeFilter(m)} />
            ))}
          </div>
        </div>

        {candidates.length === 0 ? (
          <Card>
            <EmptyState
              icon="users"
              title="No matching candidates"
              body="Broaden your filters to see certified talent."
              actionLabel="Reset filters"
              onAction={() => {
                setQuery('');
                setTrackFilter('All');
                setModeFilter('All');
              }}
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {candidates.map(({ tp, user, cert, readiness }) => {
              const saved = state.savedCandidateIds.includes(tp.learnerId);
              const compared = state.compareCandidateIds.includes(tp.learnerId);
              const displayScore = cert?.readinessAtIssue ?? readiness.score;
              return (
                <Card key={tp.learnerId} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={user?.avatarUrl}
                          alt={blurCandidateName(user?.name ?? '', isVerified)}
                          className="w-11 h-11 rounded-full object-cover shrink-0 bg-[#EFF1F0]"
                        />
                        <div className="min-w-0">
                          <h3 className="text-[16px] font-medium text-[#081611] truncate">
                            {blurCandidateName(user?.name ?? '', isVerified)}
                          </h3>
                          <p className="text-[13px] text-[#4B5753] truncate">{tp.headline}</p>
                        </div>
                      </div>
                      <StatusPill tone="success" label={`${displayScore}/100`} />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {cert && <StatusPill tone="info" label="Certified" />}
                      <StatusPill tone="neutral" label={tp.location} />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tp.skills.slice(0, 4).map((s) => (
                        <span key={s.name} className="px-2 py-0.5 rounded-[6px] bg-[#EFF1F0] text-[12px] text-[#081611]">
                          {s.name}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 text-[13px] text-[#4B5753] tabular-nums">
                      Expected: {formatNgn(tp.salaryMinNgn, hideMoney)} – {formatNgn(tp.salaryMaxNgn, hideMoney)}/mo
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#EFF1F0] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <FilterChip
                        label={saved ? 'Saved' : 'Save'}
                        selected={saved}
                        onClick={() => toggleSaveCandidate(tp.learnerId)}
                      />
                      <FilterChip
                        label={compared ? 'Compared' : 'Compare'}
                        selected={compared}
                        onClick={() => toggleCompareCandidate(tp.learnerId)}
                      />
                    </div>
                    <Button variant="secondary" size="sm" chevron onClick={() => navigate(`/employer/talent/${tp.learnerId}`)}>
                      View
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
};

// EMP-03 · template: Detail
export const EmployerCandidateProfilePage: React.FC<{ learnerId: string }> = ({ learnerId }) => {
  const { state, setState, navigate, toggleSaveCandidate, pushNotification, showToast, hideMoney } = useApp();
  const { employer, jobs } = useEmployerContext();
  const user = state.users.find((u) => u.id === learnerId) ?? state.users[0];
  const tp = state.talentProfiles.find((p) => p.learnerId === user.id) ?? state.talentProfiles[0];
  const enr = state.enrollments.find((e) => e.learnerId === user.id);
  const cert = state.certificates.find((c) => c.learnerId === user.id);
  const isVerified = employer?.verification === 'verified';

  const readiness = calculateReadinessScore({
    completedLevels: enr?.unlockedLevel ?? 4,
    examScores: [87, 90],
    projectPassRatePct: 100,
    mentorEndorsed: Boolean(tp.endorsement),
    profile: tp,
  });

  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(jobs[0]?.id ?? 'job-payflow-pd');

  const handleScheduleInterview = (e: React.FormEvent) => {
    e.preventDefault();
    const job = jobs.find((j) => j.id === selectedJobId) ?? jobs[0];
    setState((prev) => ({
      ...prev,
      interviews: [
        {
          id: `int-${Date.now()}`,
          jobId: job?.id,
          jobTitle: job?.title ?? 'Product Designer',
          employerId: employer.id,
          companyName: employer.companyName,
          learnerId: user.id,
          learnerName: user.name,
          proposedSlots: ['Thu 18 Dec · 11:00 AM WAT', 'Fri 19 Dec · 2:00 PM WAT'],
          status: 'awaiting_candidate',
          expiresAt: '2026-12-20',
        },
        ...prev.interviews,
      ],
    }));
    pushNotification({
      userId: user.id,
      category: 'Career',
      text: `${employer.companyName} invited you to interview for ${job?.title ?? 'a role'}`,
      deepLink: '/app/career/applications',
    });
    setInviteOpen(false);
    showToast(`Interview invite sent to ${user.name}.`);
  };

  return (
    <AppShell
      area="employer"
      breadcrumbs={[
        { label: 'Employer', route: '/employer/home' },
        { label: 'Talent Board', route: '/employer/talent' },
        { label: blurCandidateName(user.name, isVerified) },
      ]}
      pageTitle={blurCandidateName(user.name, isVerified)}
      pageMeta={`${tp.headline} · ${tp.location} · Available ${tp.availableFrom}`}
      primaryAction={{ label: 'Send offer', onClick: () => navigate(`/employer/offers/new?learnerId=${user.id}`) }}
      secondaryAction={{ label: 'Invite to interview', onClick: () => setInviteOpen(true) }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Verified skills & summary">
            <p className="text-[15px] text-[#081611] leading-relaxed">{tp.bio}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {tp.skills.map((s) => (
                <StatusPill key={s.name} tone={s.verified ? 'success' : 'neutral'} label={s.name} />
              ))}
            </div>
            <div className="mt-4 text-[14px] text-[#4B5753] tabular-nums">
              Target compensation: {formatNgn(tp.salaryMinNgn, hideMoney)} – {formatNgn(tp.salaryMaxNgn, hideMoney)} / month · Work modes: {tp.workModes.join(', ')}
            </div>
          </Card>

          <Card title="Graded projects">
            <div className="space-y-4">
              {tp.projects.map((proj) => (
                <div key={proj.title} className="p-4 rounded-[10px] border border-[#E4E7E5]">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[15px] font-medium text-[#081611]">{proj.title}</h4>
                    <StatusPill tone="success" label={proj.grade} />
                  </div>
                  <p className="mt-1.5 text-[14px] text-[#4B5753]">{proj.summary}</p>
                </div>
              ))}
            </div>
          </Card>

          {tp.endorsement && (
            <Card title="Mentor endorsement">
              <blockquote className="text-[15px] text-[#081611] leading-relaxed">
                "{tp.endorsement.quote}"
              </blockquote>
              <div className="mt-3 text-[13px] text-[#4B5753]">
                {tp.endorsement.mentorName} · {tp.endorsement.mentorRole}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title="Readiness score" className="text-center">
            <ProgressRing valuePct={readiness.score} bandLabel={readiness.band} size="lg" />
            <div className="mt-5 space-y-2 text-left text-[13px]">
              <div className="flex justify-between"><span>Levels</span><span className="font-medium tabular-nums">{readiness.components.levels}/40</span></div>
              <div className="flex justify-between"><span>Exams</span><span className="font-medium tabular-nums">{readiness.components.exams}/20</span></div>
              <div className="flex justify-between"><span>Projects</span><span className="font-medium tabular-nums">{readiness.components.projects}/20</span></div>
              <div className="flex justify-between"><span>Endorsement</span><span className="font-medium tabular-nums">{readiness.components.endorsement}/10</span></div>
            </div>
          </Card>

          {cert && (
            <Card title="Verified certificate">
              <div className="text-[14px] font-medium text-[#081611]">{cert.trackName}</div>
              <div className="text-[12px] text-[#4B5753] mt-1">Issued {cert.issuedAt}</div>
              <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={() => navigate(`/verify/${cert.id}`)}>
                Verify credential
              </Button>
            </Card>
          )}

          <Button
            variant="secondary"
            className="w-full"
            onClick={() => toggleSaveCandidate(user.id)}
          >
            {state.savedCandidateIds.includes(user.id) ? 'Saved to shortlist' : 'Save candidate'}
          </Button>
        </div>
      </div>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title={`Invite ${blurCandidateName(user.name, isVerified)}`}>
        <form onSubmit={handleScheduleInterview} className="space-y-4">
          <div>
            <label htmlFor="invite-job" className="block text-[13px] font-medium mb-1">
              Select role
            </label>
            <select
              id="invite-job"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
          <p className="text-[13px] text-[#4B5753]">
            Proposed slots: Thu 18 Dec · 11:00 AM WAT and Fri 19 Dec · 2:00 PM WAT.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Send interview invite
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};

// EMP-04 · template: Detail compare
export const EmployerComparePage: React.FC = () => {
  const { state, navigate, toggleCompareCandidate, hideMoney } = useApp();
  const { employer } = useEmployerContext();
  const isVerified = employer?.verification === 'verified';

  const compared = state.compareCandidateIds
    .map((id) => ({
      id,
      user: state.users.find((u) => u.id === id),
      tp: state.talentProfiles.find((p) => p.learnerId === id),
      enr: state.enrollments.find((e) => e.learnerId === id),
    }))
    .filter((c) => c.user && c.tp);

  return (
    <AppShell
      area="employer"
      breadcrumbs={[
        { label: 'Employer', route: '/employer/home' },
        { label: 'Talent Board', route: '/employer/talent' },
        { label: 'Compare' },
      ]}
      pageTitle="Compare candidates"
      pageMeta="Side-by-side comparison of verified skills, readiness, and salary targets."
      secondaryAction={{ label: 'Back to board', onClick: () => navigate('/employer/talent') }}
    >
      {compared.length < 2 ? (
        <Card>
          <EmptyState
            icon="users"
            title="Select at least 2 candidates"
            body="Use the Compare toggle on the Talent Board to place up to 3 candidates side by side."
            actionLabel="Browse talent"
            onAction={() => navigate('/employer/talent')}
            primaryAction
          />
        </Card>
      ) : (
        <Card padding="none" className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4E7E5]">
                <th className="p-4 text-[13px] font-medium text-[#4B5753] w-44">Criteria</th>
                {compared.map((c) => (
                  <th key={c.id} className="p-4 min-w-[220px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[16px] font-medium text-[#081611]">
                        {blurCandidateName(c.user?.name ?? '', isVerified)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${c.user?.name}`}
                        onClick={() => toggleCompareCandidate(c.id)}
                        className="text-[#4B5753] hover:text-[#B42318] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF1F0] text-[14px]">
              <tr>
                <td className="p-4 font-medium text-[#4B5753]">Headline</td>
                {compared.map((c) => (
                  <td key={c.id} className="p-4 text-[#081611]">{c.tp?.headline}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#4B5753]">Readiness score</td>
                {compared.map((c) => {
                  const r = calculateReadinessScore({
                    completedLevels: c.enr?.unlockedLevel ?? 4,
                    examScores: [86, 90],
                    projectPassRatePct: 100,
                    mentorEndorsed: Boolean(c.tp?.endorsement),
                    profile: c.tp!,
                  });
                  return (
                    <td key={c.id} className="p-4 font-semibold tabular-nums text-[#081611]">
                      {r.score} / 100 ({r.band})
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#4B5753]">Expected monthly</td>
                {compared.map((c) => (
                  <td key={c.id} className="p-4 tabular-nums">
                    {formatNgn(c.tp?.salaryMinNgn ?? 0, hideMoney)} – {formatNgn(c.tp?.salaryMaxNgn ?? 0, hideMoney)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#4B5753]">Location & mode</td>
                {compared.map((c) => (
                  <td key={c.id} className="p-4">{c.tp?.location} · {c.tp?.workModes.join(', ')}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#4B5753]">Action</td>
                {compared.map((c) => (
                  <td key={c.id} className="p-4">
                    <Button variant="primary" size="sm" onClick={() => navigate(`/employer/offers/new?learnerId=${c.id}`)}>
                      Send offer
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </Card>
      )}
    </AppShell>
  );
};

// EMP-05 · template: Directory
export const EmployerJobsListPage: React.FC = () => {
  const { navigate } = useApp();
  const { jobs, applications } = useEmployerContext();

  return (
    <AppShell
      area="employer"
      breadcrumbs={[{ label: 'Employer', route: '/employer/home' }, { label: 'Jobs' }]}
      pageTitle="Jobs & hiring pipelines"
      pageMeta="Open a job to review applicants across stages."
      primaryAction={{ label: 'Post a job', onClick: () => navigate('/employer/jobs/new') }}
    >
      <DataTable
        rows={jobs}
        onRowClick={(r) => navigate(`/employer/jobs/${r.id}`)}
        emptyTitle="No jobs posted"
        emptyBody="Publish your first role to invite certified Ajian Labs talent."
        columns={[
          { key: 'title', header: 'Role title', render: (r) => r.title },
          { key: 'mode', header: 'Mode', render: (r) => `${r.workMode} · ${r.location}` },
          {
            key: 'salary',
            header: 'Salary range',
            align: 'right',
            render: (r) => `${formatNgn(r.salaryMinNgn)} – ${formatNgn(r.salaryMaxNgn)}`,
          },
          {
            key: 'count',
            header: 'Candidates',
            align: 'right',
            render: (r) => `${applications.filter((a) => a.jobId === r.id).length}`,
          },
          {
            key: 'status',
            header: 'Status',
            render: (r) => <StatusPill tone={r.status === 'open' ? 'success' : 'neutral'} label={r.status} />,
          },
        ]}
      />
    </AppShell>
  );
};

// EMP-06 · template: Focus stepper
export const EmployerCreateJobPage: React.FC = () => {
  const { state, setState, navigate, showToast } = useApp();
  const { employer } = useEmployerContext();
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [trackId, setTrackId] = useState('product-design');
  const [workMode, setWorkMode] = useState<'Remote' | 'Hybrid' | 'On-site'>('Hybrid');
  const [location, setLocation] = useState('Lagos, Nigeria');
  const [salaryMinNgn, setSalaryMinNgn] = useState(400000);
  const [salaryMaxNgn, setSalaryMaxNgn] = useState(550000);
  const [description, setDescription] = useState('');
  const [question, setQuestion] = useState('Share one flow or system you shipped and explain a trade-off you made.');

  const publishJob = () => {
    const id = `job-${Date.now()}`;
    const track = state.tracks.find((t) => t.id === trackId);
    const newJob: Job = {
      id,
      employerId: employer.id,
      companyName: employer.companyName,
      title: title.trim() || 'Junior Product Designer',
      trackId,
      level: 'Junior (Level 4 Certified)',
      description: description.trim() || 'Join our product delivery team.',
      responsibilities: ['Collaborate across product and engineering', 'Ship measurable user improvements'],
      skills: track?.skillsLearned.slice(0, 4) ?? ['Communication'],
      salaryMinNgn,
      salaryMaxNgn,
      workMode,
      location,
      status: 'open',
      screeningQuestions: question.trim() ? [question.trim()] : [],
      postedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      jobs: [newJob, ...prev.jobs],
    }));
    showToast(`Published "${newJob.title}".`);
    navigate(`/employer/jobs/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F7] flex flex-col">
      <header className="h-14 bg-white border-b border-[#E4E7E5] px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => (step === 1 ? navigate('/employer/jobs') : setStep(step - 1))}
          className="inline-flex items-center gap-2 text-[14px] text-[#4B5753] hover:text-[#081611] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{step === 1 ? 'Cancel' : 'Back'}</span>
        </button>
        <div className="text-[13px] font-medium text-[#4B5753] tabular-nums">Step {step} of 3</div>
      </header>
      <div className="h-1 bg-[#EFF1F0]">
        <div className="h-full bg-[#1E4D3B]" style={{ width: `${(step / 3) * 100}%` }} />
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[560px] bg-white border border-[#E4E7E5] rounded-[12px] p-6 sm:p-8 space-y-5">
          {step === 1 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Role details</h1>
              <div>
                <label className="block text-[13px] font-medium mb-1">Job title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Junior Product Designer"
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">Skill track</label>
                <select
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
                >
                  {state.tracks
                    .filter((t) => t.status === 'live')
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium mb-1">Work mode</label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as typeof workMode)}
                    className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Location</label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                  />
                </div>
              </div>
              <Button variant="primary" size="lg" disabled={!title.trim()} onClick={() => setStep(2)} className="w-full">
                Continue
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Compensation & scope</h1>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium mb-1">Min monthly (NGN)</label>
                  <input
                    type="number"
                    value={salaryMinNgn}
                    onChange={(e) => setSalaryMinNgn(Number(e.target.value) || 0)}
                    className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Max monthly (NGN)</label>
                  <input
                    type="number"
                    value={salaryMaxNgn}
                    onChange={(e) => setSalaryMaxNgn(Number(e.target.value) || 0)}
                    className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">Role summary</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what the hire will work on in their first 90 days..."
                  className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                />
              </div>
              <Button variant="primary" size="lg" onClick={() => setStep(3)} className="w-full">
                Continue
              </Button>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Screening & publish</h1>
              <div>
                <label className="block text-[13px] font-medium mb-1">Optional screening question</label>
                <textarea
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                />
              </div>
              <Button variant="primary" size="lg" onClick={publishJob} className="w-full">
                Publish job
              </Button>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

// EMP-07 · template: Pipeline Kanban + Move menu
export const EmployerJobPipelinePage: React.FC<{ jobId: string }> = ({ jobId }) => {
  const { state, navigate, moveJobCandidateStage, showToast } = useApp();
  const { employer } = useEmployerContext();
  const job = state.jobs.find((j) => j.id === jobId) ?? state.jobs[0];
  const jobApps = state.applications.filter((a) => a.jobId === job?.id);
  const isVerified = employer?.verification === 'verified';

  const [rejectModalAppId, setRejectModalAppId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('Role skills did not match current team focus.');

  const stages: { key: ApplicationStage; label: string }[] = [
    { key: 'suggested', label: 'Suggested' },
    { key: 'applied', label: 'Applied' },
    { key: 'shortlisted', label: 'Shortlisted' },
    { key: 'interview', label: 'Interview' },
    { key: 'offer', label: 'Offer' },
    { key: 'hired', label: 'Hired' },
    { key: 'rejected', label: 'Rejected' },
  ];

  const handleStageSelect = (appId: string, nextStage: ApplicationStage) => {
    if (nextStage === 'rejected') {
      setRejectModalAppId(appId);
      return;
    }
    moveJobCandidateStage(appId, nextStage);
    showToast(`Candidate moved to ${nextStage}.`);
  };

  if (!job) {
    return (
      <AppShell
        area="employer"
        breadcrumbs={[{ label: 'Employer', route: '/employer/home' }, { label: 'Jobs', route: '/employer/jobs' }]}
        pageTitle="Job not found"
      >
        <EmptyState title="Job unavailable" body="Return to Jobs." actionLabel="Back" onAction={() => navigate('/employer/jobs')} />
      </AppShell>
    );
  }

  return (
    <AppShell
      area="employer"
      breadcrumbs={[
        { label: 'Employer', route: '/employer/home' },
        { label: 'Jobs', route: '/employer/jobs' },
        { label: job.title },
      ]}
      pageTitle={job.title}
      pageMeta={`${job.workMode} · ${job.location} · ${jobApps.length} candidates in pipeline`}
      primaryAction={{ label: 'Send offer', onClick: () => navigate('/employer/offers/new') }}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const cards = jobApps.filter((a) => a.stage === stage.key);
          return (
            <div
              key={stage.key}
              className="w-[260px] shrink-0 bg-[#EFF1F0]/70 border border-[#E4E7E5] rounded-[12px] p-3 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-[13px] font-medium text-[#081611]">{stage.label}</span>
                <span className="text-[12px] text-[#4B5753] tabular-nums">{cards.length}</span>
              </div>

              <div className="space-y-2.5">
                {cards.length === 0 ? (
                  <div className="py-6 text-center text-[12px] text-[#838A88]">No candidates</div>
                ) : (
                  cards.map((app) => {
                    const user = state.users.find((u) => u.id === app.learnerId);
                    const tp = state.talentProfiles.find((p) => p.learnerId === app.learnerId);
                    return (
                      <div key={app.id} className="bg-white border border-[#E4E7E5] rounded-[10px] p-3 space-y-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/employer/talent/${app.learnerId}`)}
                          className="text-left w-full cursor-pointer"
                        >
                          <div className="text-[14px] font-medium text-[#081611] hover:underline">
                            {blurCandidateName(user?.name ?? app.learnerId, isVerified)}
                          </div>
                          <div className="text-[12px] text-[#4B5753] truncate">{tp?.headline ?? 'Certified graduate'}</div>
                        </button>
                        {app.rejectionReason && (
                          <div className="text-[11px] text-[#B42318]">Reason: {app.rejectionReason}</div>
                        )}
                        <label className="block text-[11px] text-[#4B5753]">
                          <span className="sr-only">Move candidate stage</span>
                          <select
                            value={app.stage}
                            onChange={(e) => handleStageSelect(app.id, e.target.value as ApplicationStage)}
                            className="w-full h-8 px-2 rounded-[6px] border border-[#E4E7E5] bg-[#F7F8F7] text-[12px] text-[#081611]"
                          >
                            {stages.map((s) => (
                              <option key={s.key} value={s.key}>
                                Move to: {s.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={Boolean(rejectModalAppId)}
        onClose={() => setRejectModalAppId(null)}
        title="Record rejection reason"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectModalAppId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={!rejectReason.trim()}
              onClick={() => {
                if (rejectModalAppId) {
                  moveJobCandidateStage(rejectModalAppId, 'rejected', rejectReason.trim());
                  showToast('Candidate marked as rejected.');
                }
                setRejectModalAppId(null);
              }}
            >
              Confirm rejection
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-[13px] text-[#4B5753]">
            Give a brief, constructive reason saved for pipeline hygiene.
          </p>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
          />
        </div>
      </Modal>
    </AppShell>
  );
};

// EMP-08 · template: Directory + Scorecard Drawer
export const EmployerInterviewsPage: React.FC = () => {
  const { setState, navigate, showToast } = useApp();
  const { interviews } = useEmployerContext();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [rating, setRating] = useState(4);
  const [recommendation, setRecommendation] = useState<'Strong yes' | 'Yes' | 'No' | 'Strong no'>('Yes');
  const [notes, setNotes] = useState('');

  const activeInterview = interviews.find((i) => i.id === activeId);

  const saveScorecard = () => {
    if (!activeId) return;
    setState((prev) => ({
      ...prev,
      interviews: prev.interviews.map((i) =>
        i.id === activeId
          ? { ...i, status: 'completed', scorecard: { rating, recommendation, notes } }
          : i
      ),
    }));
    setActiveId(null);
    showToast('Interview scorecard saved.');
  };

  return (
    <AppShell
      area="employer"
      breadcrumbs={[{ label: 'Employer', route: '/employer/home' }, { label: 'Interviews' }]}
      pageTitle="Interviews"
      pageMeta="Join scheduled video rooms or complete structured hiring scorecards."
    >
      <DataTable
        rows={interviews}
        emptyTitle="No interviews scheduled"
        emptyBody="Invite candidates from the Talent Board or a Job pipeline."
        columns={[
          { key: 'candidate', header: 'Candidate', render: (r) => r.learnerName },
          { key: 'job', header: 'Role', render: (r) => r.jobTitle },
          { key: 'slot', header: 'Time slot', render: (r) => r.selectedSlot || 'Awaiting candidate choice' },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <StatusPill
                tone={r.status === 'completed' ? 'success' : r.status === 'scheduled' ? 'info' : 'warning'}
                label={r.status.replace('_', ' ')}
              />
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (r) => (
              <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                <Button variant="secondary" size="sm" onClick={() => setActiveId(r.id)}>
                  Scorecard
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate(`/room/${r.id}`)}>
                  Join room
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Drawer
        open={Boolean(activeInterview)}
        onClose={() => setActiveId(null)}
        title={`Scorecard · ${activeInterview?.learnerName ?? ''}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setActiveId(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={saveScorecard}>
              Save scorecard
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium mb-1">Rating (1 to 5)</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1">Recommendation</label>
            <select
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value as typeof recommendation)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
            >
              <option value="Strong yes">Strong yes</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
              <option value="Strong no">Strong no</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1">Notes</label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Summarize technical reasoning, communication, and next steps..."
              className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
        </div>
      </Drawer>
    </AppShell>
  );
};

// EMP-09 · template: Directory
export const EmployerOffersPage: React.FC = () => {
  const { setState, navigate, showToast, hideMoney } = useApp();
  const { offers } = useEmployerContext();

  const withdrawOffer = (offerId: string) => {
    setState((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === offerId ? { ...o, status: 'withdrawn' } : o)),
    }));
    showToast('Offer withdrawn.');
  };

  return (
    <AppShell
      area="employer"
      breadcrumbs={[{ label: 'Employer', route: '/employer/home' }, { label: 'Offers' }]}
      pageTitle="Sent offers"
      pageMeta="Offers accepted with Ajian Labs HR enabled automatically onboard employees to Payroll."
      primaryAction={{ label: 'Create offer', onClick: () => navigate('/employer/offers/new') }}
    >
      <DataTable
        rows={offers}
        emptyTitle="No offers sent yet"
        emptyBody="Select a candidate from your pipeline to send a structured offer."
        columns={[
          { key: 'candidate', header: 'Candidate', render: (r) => r.learnerName },
          { key: 'role', header: 'Role', render: (r) => r.role },
          { key: 'salary', header: 'Monthly salary', align: 'right', render: (r) => formatNgn(r.salaryNgn, hideMoney) },
          { key: 'hr', header: 'Payroll layer', render: (r) => (r.payViaHR ? 'Ajian Labs HR' : 'Direct') },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <StatusPill
                tone={
                  r.status === 'accepted'
                    ? 'success'
                    : r.status === 'declined' || r.status === 'withdrawn'
                    ? 'danger'
                    : 'warning'
                }
                label={r.status}
              />
            ),
          },
          {
            key: 'act',
            header: 'Action',
            align: 'right',
            render: (r) =>
              r.status === 'sent' ? (
                <Button variant="secondary" size="sm" onClick={() => withdrawOffer(r.id)}>
                  Withdraw
                </Button>
              ) : (
                <span className="text-[12px] text-[#838A88]">—</span>
              ),
          },
        ]}
      />
    </AppShell>
  );
};

// EMP-10 · template: Focus form
export const EmployerCreateOfferPage: React.FC = () => {
  const { state, searchParams, sendOffer, navigate } = useApp();
  const { employer, jobs } = useEmployerContext();

  const initialLearnerId = searchParams.get('learnerId') ?? 'user-adebayo';
  const eligibleCandidates = state.users.filter((u) => u.roles.includes('learner'));
  const [learnerId, setLearnerId] = useState(initialLearnerId);
  const [role, setRole] = useState(jobs[0]?.title ?? 'Junior Product Designer');
  const [startDate, setStartDate] = useState('2027-01-06');
  const [salaryNgn, setSalaryNgn] = useState(450000);
  const [payFrequency, setPayFrequency] = useState<'Monthly' | 'Bi-weekly'>('Monthly');
  const [probationMonths, setProbationMonths] = useState(3);
  const [payViaHR, setPayViaHR] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const learner = state.users.find((u) => u.id === learnerId);
    sendOffer({
      employerId: employer.id,
      companyName: employer.companyName,
      learnerId,
      learnerName: learner?.name ?? 'Candidate',
      jobId: jobs[0]?.id,
      role: role.trim() || 'Product Designer',
      startDate,
      salaryNgn,
      payFrequency,
      benefits: ['Health cover', '25 annual leave days', 'Remote stipend'],
      probationMonths,
      payViaHR,
      expiresAt: '2026-12-28',
    });
    navigate('/employer/offers');
  };

  return (
    <AppShell
      area="employer"
      breadcrumbs={[
        { label: 'Employer', route: '/employer/home' },
        { label: 'Offers', route: '/employer/offers' },
        { label: 'Create offer' },
      ]}
      pageTitle="Send job offer"
      pageMeta="Candidate receives an instant notification to accept or decline."
      secondaryAction={{ label: 'Cancel', onClick: () => navigate('/employer/offers') }}
    >
      <Card className="max-w-[640px]">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium mb-1">Candidate</label>
            <select
              value={learnerId}
              onChange={(e) => setLearnerId(e.target.value)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
            >
              {eligibleCandidates.slice(0, 15).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium mb-1">Role title</label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Start date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[13px] font-medium mb-1">Salary (NGN)</label>
              <input
                type="number"
                value={salaryNgn}
                onChange={(e) => setSalaryNgn(Number(e.target.value) || 0)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Frequency</label>
              <select
                value={payFrequency}
                onChange={(e) => setPayFrequency(e.target.value as Offer['payFrequency'])}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
              >
                <option value="Monthly">Monthly</option>
                <option value="Bi-weekly">Bi-weekly</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Probation (months)</label>
              <input
                type="number"
                value={probationMonths}
                onChange={(e) => setProbationMonths(Number(e.target.value) || 0)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3.5 rounded-[10px] bg-[#F7F8F7] border border-[#E4E7E5] cursor-pointer">
            <input
              type="checkbox"
              checked={payViaHR}
              onChange={(e) => setPayViaHR(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#1E4D3B]"
            />
            <span className="text-[14px] text-[#081611]">
              <strong>Pay through Ajian Labs HR</strong> — unlocks automated payroll, payslips, savings goals, and leave management for this hire.
            </span>
          </label>

          <Button type="submit" variant="primary" size="lg">
            Send offer
          </Button>
        </form>
      </Card>
    </AppShell>
  );
};

// EMP-11 · template: Directory
export const EmployerTeamPage: React.FC = () => {
  const { setState, decideTimeOff, showToast, hideMoney } = useApp();
  const { team, timeOff } = useEmployerContext();
  const [endTarget, setEndTarget] = useState<string | null>(null);

  const pendingLeave = timeOff.filter((r) => r.status === 'pending');

  const confirmEndEmployment = () => {
    if (!endTarget) return;
    setState((prev) => ({
      ...prev,
      employments: prev.employments.map((e) =>
        e.id === endTarget ? { ...e, endDate: new Date().toISOString().slice(0, 10) } : e
      ),
    }));
    showToast('Employment record ended.');
    setEndTarget(null);
  };

  return (
    <AppShell
      area="employer"
      breadcrumbs={[{ label: 'Employer', route: '/employer/home' }, { label: 'My Team' }]}
      pageTitle="My team"
      pageMeta={`${team.length} active employees on Ajian Labs HR`}
    >
      <div className="space-y-6">
        <DataTable
          rows={team}
          emptyTitle="No active team members"
          emptyBody="Accepted offers with Ajian Labs HR enabled appear here."
          columns={[
            { key: 'name', header: 'Employee', render: (r) => r.employeeName },
            { key: 'role', header: 'Role', render: (r) => r.role },
            {
              key: 'corridor',
              header: 'Corridor',
              render: (r) => `${r.country ?? 'Nigeria'} · ${r.currency ?? 'NGN'}`,
            },
            { key: 'start', header: 'Start date', render: (r) => r.startDate },
            {
              key: 'salary',
              header: 'Monthly salary',
              align: 'right',
              render: (r) => formatNgn(r.salaryNgn, hideMoney),
            },
            {
              key: 'kyc',
              header: 'HR & KYC',
              render: (r) => (
                <StatusPill
                  tone={r.kycStatus === 'verified' ? 'success' : 'warning'}
                  label={r.kycStatus === 'verified' ? 'Verified' : 'Pending KYC'}
                />
              ),
            },
            {
              key: 'act',
              header: 'Action',
              align: 'right',
              render: (r) => (
                <Button variant="ghost" size="sm" onClick={() => setEndTarget(r.id)}>
                  End
                </Button>
              ),
            },
          ]}
        />

        <Card title="Time-off approvals">
          {pendingLeave.length === 0 ? (
            <EmptyState icon="calendar" title="No pending leave requests" body="Requests submitted by your team appear here." />
          ) : (
            <div className="divide-y divide-[#EFF1F0]">
              {pendingLeave.map((req) => (
                <div key={req.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[15px] font-medium text-[#081611]">{req.employeeName}</div>
                    <div className="text-[13px] text-[#4B5753]">
                      {req.type} · {req.start} to {req.end} ({req.days} days) — {req.note}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => decideTimeOff(req.id, 'declined')}>
                      Decline
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => decideTimeOff(req.id, 'approved')}>
                      Approve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <ConfirmModal
        open={Boolean(endTarget)}
        onClose={() => setEndTarget(null)}
        title="End employment?"
        body="This stops future payroll runs for this employee and marks their HR record as ended today."
        cancelLabel="Keep active"
        confirmLabel="End employment"
        onConfirm={confirmEndEmployment}
      />
    </AppShell>
  );
};

// EMP-12 · template: Dashboard
export const EmployerPayrollPage: React.FC = () => {
  const { setState, navigate, hideMoney, showToast } = useApp();
  const { employer, team, payrollRuns } = useEmployerContext();
  const [topupOpen, setTopupOpen] = useState(false);
  const [topupAmount, setTopupAmount] = useState(2000000);

  const monthlyCommitment = team.reduce((s, e) => s + e.salaryNgn, 0);

  return (
    <AppShell
      area="employer"
      breadcrumbs={[{ label: 'Employer', route: '/employer/home' }, { label: 'Payroll' }]}
      pageTitle="Payroll"
      pageMeta="Fund your company wallet and settle salaries + employee auto-saves in one step."
      primaryAction={{ label: 'Run payroll', onClick: () => navigate('/employer/payroll/run') }}
      secondaryAction={{ label: 'Top up wallet', onClick: () => setTopupOpen(true) }}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            icon="wallet"
            title="Company wallet balance"
            value={formatNgn(employer?.walletBalanceNgn ?? 0, hideMoney)}
            status={
              (employer?.walletBalanceNgn ?? 0) >= monthlyCommitment
                ? { tone: 'success', label: 'Covered' }
                : { tone: 'warning', label: 'Top up needed' }
            }
          />
          <StatCard
            icon="users"
            title="Monthly payroll estimate"
            value={formatNgn(monthlyCommitment, hideMoney)}
            caption={`${team.length} active employees`}
          />
          <StatCard
            icon="calendar"
            title="Previous runs"
            value={`${payrollRuns.length}`}
            caption="All payslips generated automatically"
          />
        </div>

        <DataTable
          rows={payrollRuns}
          columns={[
            { key: 'period', header: 'Period', render: (r) => r.period },
            { key: 'date', header: 'Run date', render: (r) => r.createdAt },
            { key: 'count', header: 'Staff paid', align: 'right', render: (r) => `${r.items.length}` },
            { key: 'total', header: 'Total', align: 'right', render: (r) => <MoneyDisplay amountNgn={r.totalNgn} /> },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <StatusPill
                  tone={r.status === 'completed' ? 'success' : 'warning'}
                  label={r.status.replace('_', ' ')}
                />
              ),
            },
          ]}
        />
      </div>

      <Modal
        open={topupOpen}
        onClose={() => setTopupOpen(false)}
        title="Top up company wallet"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTopupOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={topupAmount <= 0}
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  employers: prev.employers.map((e) =>
                    e.id === employer.id
                      ? { ...e, walletBalanceNgn: e.walletBalanceNgn + topupAmount }
                      : e
                  ),
                }));
                setTopupOpen(false);
                showToast(`Added ${formatNgn(topupAmount)} to company wallet.`);
              }}
            >
              Add {formatNgn(topupAmount)}
            </Button>
          </>
        }
      >
        <div>
          <label className="block text-[13px] font-medium mb-1">Amount (NGN)</label>
          <input
            type="number"
            step={100000}
            value={topupAmount}
            onChange={(e) => setTopupAmount(Number(e.target.value) || 0)}
            className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px] tabular-nums"
          />
        </div>
      </Modal>
    </AppShell>
  );
};

// EMP-13 · template: Focus stepper
export const EmployerRunPayrollPage: React.FC = () => {
  const { setState, runEmployerPayroll, navigate, showToast } = useApp();
  const { employer, team } = useEmployerContext();

  const [step, setStep] = useState(1);
  const [period, setPeriod] = useState('December 2026');
  const [bonuses, setBonuses] = useState<Record<string, number>>({});
  const [doneRunId, setDoneRunId] = useState<string | null>(null);

  const items = team.map((emp) => ({
    employeeId: emp.employeeId,
    employeeName: emp.employeeName,
    amountNgn: emp.salaryNgn,
    bonusNgn: bonuses[emp.employeeId] ?? 0,
    deductionNgn: Math.round(emp.salaryNgn * 0.084),
    status: 'paid' as const,
  }));

  const totalPayrollNgn = items.reduce((s, i) => s + i.amountNgn + i.bonusNgn - i.deductionNgn, 0);
  const check = validatePayrollRun(employer?.walletBalanceNgn ?? 0, totalPayrollNgn);

  if (doneRunId) {
    return (
      <AppShell
        area="employer"
        breadcrumbs={[
          { label: 'Employer', route: '/employer/home' },
          { label: 'Payroll', route: '/employer/payroll' },
          { label: 'Complete' },
        ]}
        pageTitle="Payroll settled"
      >
        <Card className="max-w-[540px] mx-auto text-center py-8">
          <div className="w-12 h-12 rounded-full bg-[#E6F0EA] text-[#1E4D3B] flex items-center justify-center mx-auto mb-4">
            <Check className="w-6 h-6" />
          </div>
          <h2 className="text-[22px] font-semibold text-[#081611]">{period} payroll settled</h2>
          <p className="mt-2 text-[14px] text-[#4B5753]">
            Payslips generated and employee savings auto-saves updated automatically.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="primary" onClick={() => navigate('/employer/payroll')}>
              Back to Payroll
            </Button>
          </div>
        </Card>
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F7] flex flex-col">
      <header className="h-14 bg-white border-b border-[#E4E7E5] px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => (step === 1 ? navigate('/employer/payroll') : setStep(step - 1))}
          className="inline-flex items-center gap-2 text-[14px] text-[#4B5753] hover:text-[#081611] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{step === 1 ? 'Cancel' : 'Back'}</span>
        </button>
        <div className="text-[13px] font-medium text-[#4B5753] tabular-nums">Run payroll · Step {step} of 2</div>
      </header>
      <div className="h-1 bg-[#EFF1F0]">
        <div className="h-full bg-[#1E4D3B]" style={{ width: `${(step / 2) * 100}%` }} />
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[680px] bg-white border border-[#E4E7E5] rounded-[12px] p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <>
              <div>
                <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Review team pay</h1>
                <p className="text-[14px] text-[#4B5753] mt-1">Confirm period and optional year-end bonuses.</p>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">Pay period</label>
                <input
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                />
              </div>
              <div className="divide-y divide-[#EFF1F0] border border-[#E4E7E5] rounded-[10px]">
                {items.map((item) => (
                  <div key={item.employeeId} className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[14px] font-medium text-[#081611]">{item.employeeName}</div>
                      <div className="text-[12px] text-[#4B5753] tabular-nums">
                        Base {formatNgn(item.amountNgn)} · Tax & pension −{formatNgn(item.deductionNgn)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[12px] text-[#4B5753]">Bonus</label>
                      <input
                        type="number"
                        min={0}
                        step={10000}
                        value={bonuses[item.employeeId] ?? 0}
                        onChange={(e) =>
                          setBonuses((prev) => ({ ...prev, [item.employeeId]: Number(e.target.value) || 0 }))
                        }
                        className="w-28 h-9 px-2 rounded-[6px] border border-[#E4E7E5] text-[13px] tabular-nums"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="primary" size="lg" onClick={() => setStep(2)} className="w-full">
                Continue to funding check
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Confirm & settle payroll</h1>
                <p className="text-[14px] text-[#4B5753] mt-1">Period: {period}</p>
              </div>
              <div className="p-4 rounded-[10px] bg-[#F7F8F7] border border-[#E4E7E5] space-y-2 text-[14px]">
                <div className="flex justify-between">
                  <span className="text-[#4B5753]">Total net payout</span>
                  <span className="font-semibold text-[#081611] tabular-nums">{formatNgn(totalPayrollNgn)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4B5753]">Company wallet balance</span>
                  <span className="font-semibold text-[#081611] tabular-nums">{formatNgn(employer.walletBalanceNgn)}</span>
                </div>
              </div>

              {!check.canRun && (
                <AlertStrip
                  tone="danger"
                  title={`Insufficient wallet balance (short ${formatNgn(check.shortfallNgn)})`}
                  subtitle="Top up your company wallet to settle all employee payouts."
                  actionLabel="Top up now"
                  onAction={() => {
                    setState((prev) => ({
                      ...prev,
                      employers: prev.employers.map((e) =>
                        e.id === employer.id
                          ? { ...e, walletBalanceNgn: e.walletBalanceNgn + check.shortfallNgn + 500000 }
                          : e
                      ),
                    }));
                    showToast('Company wallet topped up.');
                  }}
                />
              )}

              <Button
                variant="primary"
                size="lg"
                disabled={!check.canRun}
                onClick={() => {
                  const run = runEmployerPayroll(employer.id, period, items);
                  setDoneRunId(run.id);
                }}
                className="w-full"
              >
                Settle {formatNgn(totalPayrollNgn)} now
              </Button>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

// EMP-14 · template: Settings
export const EmployerCompanySettingsPage: React.FC = () => {
  const { setState, showToast } = useApp();
  const { employer } = useEmployerContext();
  const [companyName, setCompanyName] = useState(employer?.companyName ?? '');
  const [industry, setIndustry] = useState(employer?.industry ?? '');
  const [website, setWebsite] = useState(employer?.website ?? '');
  const [about, setAbout] = useState(employer?.about ?? '');

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      employers: prev.employers.map((emp) =>
        emp.id === employer.id
          ? { ...emp, companyName, industry, website, about }
          : emp
      ),
    }));
    showToast('Company profile saved.');
  };

  return (
    <AppShell
      area="employer"
      breadcrumbs={[{ label: 'Employer', route: '/employer/home' }, { label: 'Company' }]}
      pageTitle="Company profile & team access"
      pageMeta="Displayed to candidates browsing open roles."
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Company details">
          <form onSubmit={save} className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-[#4B5753]">Verification status</span>
              <StatusPill
                tone={employer.verification === 'verified' ? 'success' : 'warning'}
                label={employer.verification}
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Company name</label>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Industry</label>
              <input
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Website</label>
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">About</label>
              <textarea
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
            <Button type="submit" variant="primary">
              Save company profile
            </Button>
          </form>
        </Card>

        <Card title="Team members">
          <div className="divide-y divide-[#EFF1F0]">
            {employer.members.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-medium text-[#081611]">{m.name}</div>
                  <div className="text-[12px] text-[#4B5753]">{m.email}</div>
                </div>
                <StatusPill tone="neutral" label={m.role} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
};
