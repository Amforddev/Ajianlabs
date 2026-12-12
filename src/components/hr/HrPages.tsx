import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Plane,
  Plus,
  Shield,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SavingsGoal, TimeOffRequest, Trip } from '../../types/prd';
import {
  estimateSavingsGoalMonths,
  formatNgn,
  isInvestmentRiskMismatch,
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
  OptionTile,
  ProgressBar,
  StatCard,
  StatusPill,
  SuccessScreen,
  Tabs,
} from '../ui/DesignSystem';

function useEmployeeContext() {
  const { state, currentUser } = useApp();
  const employment =
    state.employments.find((e) => e.employeeId === currentUser.id) ?? state.employments[0];
  const employeeId = employment?.employeeId ?? currentUser.id;
  const payslips = state.payslips.filter((p) => p.employeeId === employeeId);
  const payoutAccount =
    state.payoutAccounts.find((a) => a.employeeId === employeeId) ?? state.payoutAccounts[0];
  const goals = state.savingsGoals.filter((g) => g.employeeId === employeeId);
  const holdings = state.holdings.filter((h) => h.employeeId === employeeId);
  const riskProfile =
    state.riskProfiles.find((r) => r.employeeId === employeeId) ?? {
      employeeId,
      result: 'balanced' as const,
      takenAt: '2026-10-10',
    };
  const trips = state.trips.filter((t) => t.employeeId === employeeId);
  const timeOff = state.timeOffRequests.filter((r) => r.employeeId === employeeId);
  return {
    employment,
    employeeId,
    payslips,
    payoutAccount,
    goals,
    holdings,
    riskProfile,
    trips,
    timeOff,
  };
}

// HR-01 · template: Dashboard
export const HrHomePage: React.FC = () => {
  const { navigate, hideMoney, currentUser } = useApp();
  const { employment, payslips, goals, timeOff } = useEmployeeContext();

  const totalSavings = goals.reduce((sum, g) => sum + g.savedNgn, 0);
  const estimatedNet = payslips[0]?.netNgn ?? Math.round((employment?.salaryNgn ?? 450000) * 0.916);
  const pendingLeave = timeOff.filter((r) => r.status === 'pending').length;

  return (
    <AppShell
      area="hr"
      breadcrumbs={[{ label: 'HR' }, { label: 'Home' }]}
      pageTitle={`Welcome back, ${currentUser.name.split(' ')[0]}`}
      pageMeta={`${employment?.role ?? 'Employee'} at ${employment?.companyName ?? 'Payflow NG'}`}
      primaryAction={{ label: 'New savings goal', onClick: () => navigate('/hr/savings/new') }}
      secondaryAction={{ label: 'Request time off', onClick: () => navigate('/hr/time-off') }}
    >
      <div className="space-y-6">
        {employment && employment.kycStatus !== 'verified' && (
          <AlertStrip
            tone="attention"
            title="Verify your identity to receive salary"
            subtitle="Complete identity check and confirm your bank details before the next payroll run."
            actionLabel="Finish setup"
            onAction={() => navigate('/hr/onboarding/2')}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            icon="wallet"
            title="Next payday (28 Dec)"
            value={formatNgn(estimatedNet, hideMoney)}
            status={{ tone: 'success', label: 'Scheduled' }}
            caption={`Paid by ${employment?.companyName ?? 'Payflow NG'}`}
            actionLabel="View payslips"
            onAction={() => navigate('/hr/pay')}
          />
          <StatCard
            icon="piggy-bank"
            title="Total savings"
            value={formatNgn(totalSavings, hideMoney)}
            caption={`${goals.length} active goals earning up to 14.0% p.a.`}
            actionLabel="Manage savings"
            onAction={() => navigate('/hr/savings')}
          />
          <StatCard
            icon="calendar"
            title="Annual leave"
            value={`${employment?.leaveBalance.annual ?? 18.5} days`}
            suffix="of 25 left"
            status={
              pendingLeave > 0
                ? { tone: 'warning', label: `${pendingLeave} pending` }
                : { tone: 'neutral', label: 'Available' }
            }
            caption="Includes carried-over public holiday allowance"
            actionLabel="Book time off"
            onAction={() => navigate('/hr/time-off')}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card
            title="Savings goals"
            actionLabel="View all"
            onAction={() => navigate('/hr/savings')}
          >
            {goals.length === 0 ? (
              <EmptyState
                icon="piggy-bank"
                title="No savings goals yet"
                body="Automate a percentage of every salary directly into flexible or locked pots."
                actionLabel="Create goal"
                onAction={() => navigate('/hr/savings/new')}
              />
            ) : (
              <div className="space-y-4">
                {goals.slice(0, 3).map((g) => {
                  const pct = Math.min(100, Math.round((g.savedNgn / Math.max(1, g.targetNgn)) * 100));
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => navigate(`/hr/savings/${g.id}`)}
                      className="w-full text-left p-3.5 rounded-[10px] border border-[#E4E7E5] hover:bg-[#EFF1F0]/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[15px] font-medium text-[#081611]">{g.name}</span>
                        <span className="text-[13px] text-[#4B5753] tabular-nums">
                          {formatNgn(g.savedNgn, hideMoney)} / {formatNgn(g.targetNgn, hideMoney)}
                        </span>
                      </div>
                      <ProgressBar valuePct={pct} />
                      <div className="mt-2 flex items-center justify-between text-[12px] text-[#4B5753]">
                        <span>{g.product === 'locked' ? `Locked ${g.ratePct}%` : `Flexible ${g.ratePct}%`}</span>
                        <span>{g.autoSavePct ? `${g.autoSavePct}% salary auto-save` : 'Manual deposits'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card
            title="Recent payslips"
            actionLabel="All pay"
            onAction={() => navigate('/hr/pay')}
          >
            {payslips.length === 0 ? (
              <EmptyState
                icon="wallet"
                title="No payslips yet"
                body="Your first payslip will appear here after your company completes its payroll run."
              />
            ) : (
              <div className="divide-y divide-[#EFF1F0]">
                {payslips.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate(`/hr/pay/${p.id}`)}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#EFF1F0]/40 px-2 rounded-[8px] cursor-pointer"
                  >
                    <div>
                      <div className="text-[15px] font-medium text-[#081611]">{p.period}</div>
                      <div className="text-[13px] text-[#4B5753]">
                        {p.employerName} · Paid {p.payDate}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MoneyDisplay amountNgn={p.netNgn} className="text-[15px] font-semibold text-[#081611]" />
                      <StatusPill
                        tone={p.status === 'paid' ? 'success' : p.status === 'failed' ? 'danger' : 'info'}
                        label={p.status === 'paid' ? 'Paid' : p.status === 'failed' ? 'Failed' : 'Scheduled'}
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
};

// HR-02 · template: Directory
export const HrPayPage: React.FC = () => {
  const { navigate, hideMoney } = useApp();
  const { payslips, payoutAccount } = useEmployeeContext();
  const totalNetYtd = payslips.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.netNgn, 0);
  const failedSlip = payslips.find((p) => p.status === 'failed');

  return (
    <AppShell
      area="hr"
      breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Pay' }]}
      pageTitle="Pay & Payslips"
      pageMeta={`Payout destination: ${payoutAccount?.bankName ?? 'Bank'} (${payoutAccount?.accountNumberMasked ?? '••••'})`}
      primaryAction={{ label: 'Payout account', onClick: () => navigate('/hr/pay/account') }}
    >
      <div className="space-y-6">
        {failedSlip && (
          <AlertStrip
            tone="danger"
            title="A recent payout failed"
            subtitle={failedSlip.failureReason || 'Verify your payout bank account details to trigger a retry.'}
            actionLabel="Check bank account"
            onAction={() => navigate('/hr/pay/account')}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            icon="wallet"
            title="Next pay date"
            value="28 Dec"
            status={{ tone: 'info', label: 'Scheduled' }}
            caption="Auto-splits run on settlement"
          />
          <StatCard
            icon="trending-up"
            title="Year-to-date net"
            value={formatNgn(totalNetYtd, hideMoney)}
            caption={`Across ${payslips.length} payslip periods`}
          />
          <StatCard
            icon="shield"
            title="Verified payout bank"
            value={payoutAccount?.accountNumberMasked ?? '•••• 4821'}
            status={{ tone: payoutAccount?.verified ? 'success' : 'warning', label: payoutAccount?.verified ? 'Verified' : 'Unverified' }}
            caption={payoutAccount?.bankName ?? 'GTBank'}
          />
        </div>

        <DataTable
          rows={payslips}
          onRowClick={(row) => navigate(`/hr/pay/${row.id}`)}
          emptyTitle="No payslips yet"
          emptyBody="Payslips are generated automatically whenever payroll runs."
          columns={[
            { key: 'period', header: 'Period', render: (r) => r.period },
            { key: 'employer', header: 'Employer', render: (r) => r.employerName },
            { key: 'date', header: 'Pay date', render: (r) => r.payDate },
            {
              key: 'gross',
              header: 'Gross',
              align: 'right',
              render: (r) => <MoneyDisplay amountNgn={r.grossNgn} />,
            },
            {
              key: 'net',
              header: 'Net paid',
              align: 'right',
              render: (r) => <MoneyDisplay amountNgn={r.netNgn} className="font-semibold" />,
            },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <StatusPill
                  tone={r.status === 'paid' ? 'success' : r.status === 'failed' ? 'danger' : 'info'}
                  label={r.status === 'paid' ? 'Paid' : r.status === 'failed' ? 'Failed' : 'Scheduled'}
                />
              ),
            },
          ]}
        />
      </div>
    </AppShell>
  );
};

// HR-03 · template: Detail
export const HrPayslipDetailPage: React.FC<{ payslipId: string }> = ({ payslipId }) => {
  const { navigate, showToast } = useApp();
  const { payslips } = useEmployeeContext();
  const slip = payslips.find((p) => p.id === payslipId) ?? payslips[0];

  if (!slip) {
    return (
      <AppShell
        area="hr"
        breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Pay', route: '/hr/pay' }, { label: 'Not found' }]}
        pageTitle="Payslip not found"
      >
        <EmptyState
          title="Payslip unavailable"
          body="Return to Pay to view your available statements."
          actionLabel="Back to Pay"
          onAction={() => navigate('/hr/pay')}
        />
      </AppShell>
    );
  }

  return (
    <AppShell
      area="hr"
      breadcrumbs={[
        { label: 'HR', route: '/hr/home' },
        { label: 'Pay', route: '/hr/pay' },
        { label: slip.period },
      ]}
      pageTitle={`${slip.period} Payslip`}
      pageMeta={`${slip.employerName} · Pay date ${slip.payDate}`}
      primaryAction={{
        label: 'Download PDF',
        onClick: () => showToast(`Downloaded ${slip.period.replace(/\s+/g, '_')}_payslip.pdf`),
      }}
      secondaryAction={{ label: 'Back to Pay', onClick: () => navigate('/hr/pay') }}
    >
      <div className="space-y-6 max-w-[760px]">
        {slip.status === 'failed' && (
          <AlertStrip
            tone="danger"
            title="Payout failed"
            subtitle={slip.failureReason || 'Please check your payout bank details.'}
            actionLabel="Update account"
            onAction={() => navigate('/hr/pay/account')}
          />
        )}

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EFF1F0]">
            <div>
              <div className="text-[13px] text-[#4B5753]">Net take-home pay</div>
              <div className="text-[32px] font-semibold text-[#081611] mt-1">
                <MoneyDisplay amountNgn={slip.netNgn} />
              </div>
            </div>
            <StatusPill
              tone={slip.status === 'paid' ? 'success' : slip.status === 'failed' ? 'danger' : 'info'}
              label={slip.status === 'paid' ? 'Paid' : slip.status === 'failed' ? 'Failed' : 'Scheduled'}
            />
          </div>

          <div className="py-5 space-y-3 border-b border-[#EFF1F0]">
            <div className="flex items-center justify-between text-[15px]">
              <span className="font-medium text-[#081611]">Gross salary</span>
              <MoneyDisplay amountNgn={slip.grossNgn} className="font-medium text-[#081611]" />
            </div>
            {slip.deductions.map((d) => (
              <div key={d.label} className="flex items-center justify-between text-[14px] text-[#4B5753]">
                <span>{d.label}</span>
                <MoneyDisplay amountNgn={-d.amountNgn} />
              </div>
            ))}
          </div>

          <div className="pt-5">
            <h3 className="text-[15px] font-medium text-[#081611] mb-3">Salary split & payout</h3>
            <div className="space-y-2.5">
              {slip.splits.map((s) => (
                <div
                  key={s.destination}
                  className="flex items-center justify-between p-3 rounded-[8px] bg-[#F7F8F7] border border-[#E4E7E5]"
                >
                  <span className="text-[14px] text-[#081611]">{s.destination}</span>
                  <MoneyDisplay amountNgn={s.amountNgn} className="text-[14px] font-semibold text-[#081611]" />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

// HR-04 · template: Settings
export const HrPayoutAccountPage: React.FC = () => {
  const { setState, showToast, navigate } = useApp();
  const { employeeId, payoutAccount, payslips } = useEmployeeContext();
  const [bankName, setBankName] = useState(payoutAccount?.bankName ?? 'Guaranty Trust Bank (GTBank)');
  const [accountNumber, setAccountNumber] = useState('');
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const failedSlip = payslips.find((p) => p.status === 'failed');

  const handleSave = () => {
    const cleanNum = accountNumber.replace(/\D/g, '');
    if (cleanNum.length !== 10) {
      setError('Enter a valid 10-digit Nigerian NUBAN account number.');
      return;
    }
    setError('');
    setPinModalOpen(true);
  };

  const confirmPin = () => {
    if (pin.trim().length < 4) return;
    const masked = `•••• ${accountNumber.slice(-4)}`;
    setState((prev) => ({
      ...prev,
      payoutAccounts: prev.payoutAccounts.some((a) => a.employeeId === employeeId)
        ? prev.payoutAccounts.map((a) =>
            a.employeeId === employeeId
              ? { ...a, bankName, accountNumberMasked: masked, verified: true }
              : a
          )
        : [
            ...prev.payoutAccounts,
            {
              employeeId,
              bankName,
              accountNumberMasked: masked,
              accountName: 'AMAKA NWOSU',
              verified: true,
            },
          ],
    }));
    setPin('');
    setAccountNumber('');
    setPinModalOpen(false);
    showToast('Payout bank account updated and verified.');
  };

  return (
    <AppShell
      area="hr"
      breadcrumbs={[
        { label: 'HR', route: '/hr/home' },
        { label: 'Pay', route: '/hr/pay' },
        { label: 'Payout account' },
      ]}
      pageTitle="Payout bank account"
      pageMeta="Salaries are settled directly into this verified account."
      secondaryAction={{ label: 'Back to Pay', onClick: () => navigate('/hr/pay') }}
    >
      <div className="space-y-6 max-w-[600px]">
        {failedSlip && (
          <AlertStrip
            tone="danger"
            title="Action required: previous payout failed"
            subtitle={failedSlip.failureReason || 'Confirm your bank details below so payroll ops can retry.'}
          />
        )}

        <Card title="Current verified account">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[16px] font-medium text-[#081611]">{payoutAccount?.bankName ?? 'Not set'}</div>
              <div className="text-[14px] text-[#4B5753] mt-1 tabular-nums">
                {payoutAccount?.accountName ?? 'Employee'} · {payoutAccount?.accountNumberMasked ?? '••••'}
              </div>
            </div>
            <StatusPill tone={payoutAccount?.verified ? 'success' : 'warning'} label={payoutAccount?.verified ? 'Verified' : 'Pending'} />
          </div>
        </Card>

        <Card title="Update payout bank">
          <div className="space-y-4">
            <div>
              <label htmlFor="hr-bank-name" className="block text-[13px] font-medium text-[#081611] mb-1.5">
                Bank name
              </label>
              <select
                id="hr-bank-name"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px] text-[#081611]"
              >
                <option>Guaranty Trust Bank (GTBank)</option>
                <option>Access Bank</option>
                <option>Zenith Bank</option>
                <option>United Bank for Africa (UBA)</option>
                <option>Kuda Microfinance Bank</option>
              </select>
            </div>
            <div>
              <label htmlFor="hr-acct-num" className="block text-[13px] font-medium text-[#081611] mb-1.5">
                10-digit account number
              </label>
              <input
                id="hr-acct-num"
                type="text"
                maxLength={10}
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="0123456789"
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
              />
              {error && <p className="mt-1.5 text-[13px] text-[#B42318]">{error}</p>}
            </div>
            <Button variant="primary" onClick={handleSave}>
              Verify and save account
            </Button>
          </div>
        </Card>
      </div>

      <Modal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title="Confirm with your 4-digit PIN"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPinModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" disabled={pin.length < 4} onClick={confirmPin}>
              Confirm update
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-[14px] text-[#4B5753]">
            Updating your salary destination requires your HR security PIN (demo PIN: 1234).
          </p>
          <input
            type="password"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[16px] tracking-widest tabular-nums"
          />
        </div>
      </Modal>
    </AppShell>
  );
};

// HR-05 · template: Directory
export const HrSavingsPage: React.FC = () => {
  const { navigate, hideMoney } = useApp();
  const { goals } = useEmployeeContext();
  const [filter, setFilter] = useState<'all' | 'flexible' | 'locked'>('all');

  const filtered = goals.filter((g) => (filter === 'all' ? true : g.product === filter));
  const totalSaved = goals.reduce((s, g) => s + g.savedNgn, 0);

  return (
    <AppShell
      area="hr"
      breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Savings' }]}
      pageTitle="Savings goals"
      pageMeta={`Total saved: ${formatNgn(totalSaved, hideMoney)} across ${goals.length} goals`}
      primaryAction={{ label: 'New goal', onClick: () => navigate('/hr/savings/new') }}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <FilterChip label="All goals" count={goals.length} selected={filter === 'all'} onClick={() => setFilter('all')} />
          <FilterChip label="Flexible (10.5%)" count={goals.filter((g) => g.product === 'flexible').length} selected={filter === 'flexible'} onClick={() => setFilter('flexible')} />
          <FilterChip label="Locked (14.0%)" count={goals.filter((g) => g.product === 'locked').length} selected={filter === 'locked'} onClick={() => setFilter('locked')} />
        </div>

        {filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon="piggy-bank"
              title="No matching goals"
              body="Start a flexible or locked savings goal with optional salary auto-save."
              actionLabel="New goal"
              onAction={() => navigate('/hr/savings/new')}
              primaryAction
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((g) => {
              const pct = Math.min(100, Math.round((g.savedNgn / Math.max(1, g.targetNgn)) * 100));
              return (
                <Card key={g.id} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[16px] font-medium text-[#081611]">{g.name}</h3>
                        <p className="text-[13px] text-[#4B5753] mt-0.5">Target date {g.targetDate}</p>
                      </div>
                      <StatusPill
                        tone={g.product === 'locked' ? 'warning' : 'success'}
                        label={g.product === 'locked' ? 'Locked 14%' : 'Flex 10.5%'}
                      />
                    </div>
                    <div className="mt-5">
                      <div className="text-[24px] font-semibold text-[#081611] tabular-nums">
                        <MoneyDisplay amountNgn={g.savedNgn} />
                      </div>
                      <div className="text-[13px] text-[#4B5753] tabular-nums">
                        of {formatNgn(g.targetNgn, hideMoney)} ({pct}%)
                      </div>
                      <div className="mt-3">
                        <ProgressBar valuePct={pct} />
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#EFF1F0] flex items-center justify-between">
                    <span className="text-[12px] text-[#4B5753]">
                      {g.autoSavePct ? `${g.autoSavePct}% salary auto-save` : 'Manual top-ups'}
                    </span>
                    <Button variant="secondary" size="sm" chevron onClick={() => navigate(`/hr/savings/${g.id}`)}>
                      Open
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

// HR-06 · template: Focus stepper
export const HrNewSavingsGoalPage: React.FC = () => {
  const { setState, navigate, showToast } = useApp();
  const { employeeId } = useEmployeeContext();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('shield');
  const [targetNgn, setTargetNgn] = useState(1000000);
  const [targetDate, setTargetDate] = useState('2027-09-30');
  const [product, setProduct] = useState<'flexible' | 'locked'>('flexible');
  const [autoSavePct, setAutoSavePct] = useState(10);
  const [pin, setPin] = useState('');

  const createGoal = () => {
    const id = `goal-${Date.now()}`;
    const ratePct = product === 'locked' ? 14.0 : 10.5;
    const newGoal: SavingsGoal = {
      id,
      employeeId,
      name: name.trim() || 'Personal savings goal',
      icon,
      targetNgn,
      savedNgn: 0,
      targetDate,
      product,
      ratePct,
      lockedUntil: product === 'locked' ? targetDate : undefined,
      autoSavePct: autoSavePct > 0 ? autoSavePct : undefined,
      status: 'active',
      transactions: [],
    };
    setState((prev) => ({
      ...prev,
      savingsGoals: [newGoal, ...prev.savingsGoals],
    }));
    showToast(`Created savings goal "${newGoal.name}".`);
    navigate(`/hr/savings/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F7] flex flex-col">
      <header className="h-14 bg-white border-b border-[#E4E7E5] px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => (step === 1 ? navigate('/hr/savings') : setStep(step - 1))}
          className="inline-flex items-center gap-2 text-[14px] text-[#4B5753] hover:text-[#081611] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{step === 1 ? 'Cancel' : 'Back'}</span>
        </button>
        <div className="text-[13px] font-medium text-[#4B5753] tabular-nums">Step {step} of 5</div>
      </header>
      <div className="h-1 bg-[#EFF1F0]">
        <div className="h-full bg-[#1E4D3B] transition-all duration-200" style={{ width: `${(step / 5) * 100}%` }} />
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[540px] bg-white border border-[#E4E7E5] rounded-[12px] p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <>
              <div>
                <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Name your savings goal</h1>
                <p className="mt-1 text-[14px] text-[#4B5753]">Pick a clear name and icon so you recognize it on your payslip.</p>
              </div>
              <div>
                <label htmlFor="goal-name-input" className="block text-[13px] font-medium text-[#081611] mb-1.5">
                  Goal name
                </label>
                <input
                  id="goal-name-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. House rent 2027"
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'shield', label: 'Safety' },
                  { id: 'plane', label: 'Travel' },
                  { id: 'laptop', label: 'Work gear' },
                ].map((opt) => (
                  <OptionTile
                    key={opt.id}
                    glyph={opt.id}
                    label={opt.label}
                    selected={icon === opt.id}
                    onClick={() => setIcon(opt.id)}
                  />
                ))}
              </div>
              <Button variant="primary" size="lg" disabled={!name.trim()} onClick={() => setStep(2)} className="w-full">
                Continue
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Target amount and date</h1>
                <p className="mt-1 text-[14px] text-[#4B5753]">We calculate your monthly saving pace automatically.</p>
              </div>
              <div>
                <label htmlFor="goal-target-input" className="block text-[13px] font-medium text-[#081611] mb-1.5">
                  Target amount (NGN)
                </label>
                <input
                  id="goal-target-input"
                  type="number"
                  min={50000}
                  step={50000}
                  value={targetNgn}
                  onChange={(e) => setTargetNgn(Number(e.target.value) || 0)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px] tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="goal-date-input" className="block text-[13px] font-medium text-[#081611] mb-1.5">
                  Target date
                </label>
                <input
                  id="goal-date-input"
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                />
              </div>
              <Button variant="primary" size="lg" disabled={targetNgn < 10000} onClick={() => setStep(3)} className="w-full">
                Continue
              </Button>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Choose your savings pot</h1>
                <p className="mt-1 text-[14px] text-[#4B5753]">Decide whether you need instant access or higher locked returns.</p>
              </div>
              <div className="space-y-3">
                <OptionTile
                  wide
                  glyph="piggy-bank"
                  label="Flexible Pot · 10.5% p.a."
                  helper="Withdraw to your bank anytime with zero penalty."
                  selected={product === 'flexible'}
                  onClick={() => setProduct('flexible')}
                />
                <OptionTile
                  wide
                  glyph="shield"
                  label="Locked Pot · 14.0% p.a."
                  helper={`Locked until ${targetDate}. Withdrawals are paused until maturity.`}
                  selected={product === 'locked'}
                  onClick={() => setProduct('locked')}
                />
              </div>
              <Button variant="primary" size="lg" onClick={() => setStep(4)} className="w-full">
                Continue
              </Button>
            </>
          )}

          {step === 4 && (
            <>
              <div>
                <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Salary auto-save rule</h1>
                <p className="mt-1 text-[14px] text-[#4B5753]">Set a percentage of net pay to move automatically on payday.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[0, 5, 10, 15].map((pct) => (
                  <OptionTile
                    key={pct}
                    glyph="wallet"
                    label={pct === 0 ? 'Manual only' : `${pct}% per payday`}
                    helper={pct === 0 ? 'Top up whenever you want' : `${formatNgn(Math.round((412500 * pct) / 100))} / month est.`}
                    selected={autoSavePct === pct}
                    onClick={() => setAutoSavePct(pct)}
                  />
                ))}
              </div>
              <Button variant="primary" size="lg" onClick={() => setStep(5)} className="w-full">
                Review and confirm
              </Button>
            </>
          )}

          {step === 5 && (
            <>
              <div>
                <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Confirm with your PIN</h1>
                <p className="mt-1 text-[14px] text-[#4B5753]">
                  {name} · Target {formatNgn(targetNgn)} · {product === 'locked' ? 'Locked 14.0%' : 'Flexible 10.5%'}
                </p>
              </div>
              <div>
                <label htmlFor="goal-pin-input" className="block text-[13px] font-medium text-[#081611] mb-1.5">
                  Enter 4-digit HR PIN (demo: 1234)
                </label>
                <input
                  id="goal-pin-input"
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[16px] tracking-widest"
                />
              </div>
              <Button variant="primary" size="lg" disabled={pin.length < 4} onClick={createGoal} className="w-full">
                Create savings goal
              </Button>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

// HR-07 · template: Detail
export const HrSavingsDetailPage: React.FC<{ goalId: string }> = ({ goalId }) => {
  const { navigate, depositToGoal, withdrawFromGoal, hideMoney } = useApp();
  const { employment, goals } = useEmployeeContext();
  const goal = goals.find((g) => g.id === goalId) ?? goals[0];

  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [amount, setAmount] = useState(25000);
  const [pin, setPin] = useState('');

  if (!goal) {
    return (
      <AppShell
        area="hr"
        breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Savings', route: '/hr/savings' }]}
        pageTitle="Savings goal not found"
      >
        <EmptyState
          title="Goal not found"
          body="Return to Savings to see your active goals."
          actionLabel="Back to Savings"
          onAction={() => navigate('/hr/savings')}
        />
      </AppShell>
    );
  }

  const pct = Math.min(100, Math.round((goal.savedNgn / Math.max(1, goal.targetNgn)) * 100));
  const monthlyEstimate = goal.autoSavePct
    ? Math.round(((employment?.salaryNgn ?? 450000) * 0.916 * goal.autoSavePct) / 100)
    : 50000;
  const remaining = Math.max(0, goal.targetNgn - goal.savedNgn);
  const monthsLeft = estimateSavingsGoalMonths(remaining, monthlyEstimate);

  return (
    <AppShell
      area="hr"
      breadcrumbs={[
        { label: 'HR', route: '/hr/home' },
        { label: 'Savings', route: '/hr/savings' },
        { label: goal.name },
      ]}
      pageTitle={goal.name}
      pageMeta={`${goal.product === 'locked' ? `Locked (${goal.ratePct}% p.a.)` : `Flexible (${goal.ratePct}% p.a.)`} · Target date ${goal.targetDate}`}
      primaryAction={{ label: 'Add money', onClick: () => setDepositOpen(true) }}
      secondaryAction={{ label: 'Withdraw', onClick: () => setWithdrawOpen(true) }}
    >
      <div className="space-y-6 max-w-[820px]">
        <Card>
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <div className="text-[13px] text-[#4B5753]">Current balance</div>
              <div className="text-[32px] font-semibold text-[#081611] mt-1 tabular-nums">
                <MoneyDisplay amountNgn={goal.savedNgn} />
              </div>
              <div className="text-[13px] text-[#4B5753] mt-1 tabular-nums">
                Target {formatNgn(goal.targetNgn, hideMoney)} ({pct}% complete)
              </div>
            </div>
            <StatusPill
              tone={goal.status === 'reached' ? 'success' : goal.product === 'locked' ? 'warning' : 'info'}
              label={goal.status === 'reached' ? 'Goal reached' : goal.product === 'locked' ? `Locked until ${goal.lockedUntil}` : 'Flexible'}
            />
          </div>
          <div className="mt-4">
            <ProgressBar valuePct={pct} height="md" />
          </div>
          <p className="mt-3 text-[13px] text-[#4B5753]">
            {remaining === 0
              ? 'Target amount reached.'
              : `At ${formatNgn(monthlyEstimate)}/month you will reach your goal in about ${monthsLeft} months.`}
          </p>
        </Card>

        <Card title="Transactions">
          {goal.transactions.length === 0 ? (
            <EmptyState
              icon="piggy-bank"
              title="No deposits yet"
              body="Add money manually or wait for your next payday auto-save transfer."
              actionLabel="Add money"
              onAction={() => setDepositOpen(true)}
            />
          ) : (
            <div className="divide-y divide-[#EFF1F0]">
              {goal.transactions.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[14px] font-medium text-[#081611]">{tx.label}</div>
                    <div className="text-[12px] text-[#4B5753]">{tx.date}</div>
                  </div>
                  <MoneyDisplay amountNgn={tx.amountNgn} signed className="text-[14px] font-medium" />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
        title={`Add money to ${goal.name}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDepositOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={amount <= 0}
              onClick={() => {
                depositToGoal(goal.id, amount, 'Manual top-up');
                setDepositOpen(false);
              }}
            >
              Deposit {formatNgn(amount)}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label htmlFor="deposit-amount" className="block text-[13px] font-medium text-[#081611]">
            Amount (NGN)
          </label>
          <input
            id="deposit-amount"
            type="number"
            min={1000}
            step={5000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value) || 0)}
            className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px] tabular-nums"
          />
        </div>
      </Modal>

      <Modal
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        title={goal.product === 'locked' ? 'Locked goal' : `Withdraw from ${goal.name}`}
        footer={
          goal.product === 'locked' ? (
            <Button variant="primary" onClick={() => setWithdrawOpen(false)}>
              Understood
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setWithdrawOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={amount <= 0 || amount > goal.savedNgn || pin.length < 4}
                onClick={() => {
                  withdrawFromGoal(goal.id, amount);
                  setPin('');
                  setWithdrawOpen(false);
                }}
              >
                Confirm withdrawal
              </Button>
            </>
          )
        }
      >
        {goal.product === 'locked' ? (
          <p className="text-[14px] text-[#4B5753]">
            This locked savings pot matures on {goal.lockedUntil}. Funds cannot be withdrawn early.
          </p>
        ) : (
          <div className="space-y-3">
            <div>
              <label htmlFor="withdraw-amount" className="block text-[13px] font-medium text-[#081611] mb-1">
                Amount (max {formatNgn(goal.savedNgn)})
              </label>
              <input
                id="withdraw-amount"
                type="number"
                min={1000}
                max={goal.savedNgn}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="withdraw-pin" className="block text-[13px] font-medium text-[#081611] mb-1">
                4-digit HR PIN (demo: 1234)
              </label>
              <input
                id="withdraw-pin"
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px] tracking-widest"
              />
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
};

// HR-08 · template: Directory
export const HrInvestPage: React.FC = () => {
  const { state, navigate, hideMoney } = useApp();
  const { holdings, riskProfile } = useEmployeeContext();
  const [selectedType, setSelectedType] = useState<string>('All');

  const liveProducts = state.investmentProducts.filter((p) => p.status === 'live');
  const filtered = liveProducts.filter((p) => (selectedType === 'All' ? true : p.type === selectedType));
  const totalPortfolio = holdings.reduce((s, h) => s + h.currentValueNgn, 0);

  return (
    <AppShell
      area="hr"
      breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Invest' }]}
      pageTitle="Investments"
      pageMeta="Provided through SEC-licensed asset managers. Capital is at risk."
      primaryAction={{ label: 'Risk profile', onClick: () => navigate('/hr/invest/risk-profile') }}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            icon="line-chart"
            title="Portfolio value"
            value={formatNgn(totalPortfolio, hideMoney)}
            caption={`${holdings.length} active holdings`}
          />
          <StatCard
            icon="shield"
            title="Your risk profile"
            value={riskProfile.result.charAt(0).toUpperCase() + riskProfile.result.slice(1)}
            caption={`Updated ${riskProfile.takenAt}`}
            actionLabel="Retake quiz"
            onAction={() => navigate('/hr/invest/risk-profile')}
          />
          <StatCard
            icon="trending-up"
            title="Available funds"
            value={`${liveProducts.length} live`}
            caption="Money market, T-bills, bonds, and equities"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Money market', 'Treasury bills', 'Bonds', 'Stocks basket'].map((t) => (
            <FilterChip key={t} label={t} selected={selectedType === t} onClick={() => setSelectedType(t)} />
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((prod) => {
            const mismatch = isInvestmentRiskMismatch(riskProfile.result, prod.riskLevel);
            return (
              <Card key={prod.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[12px] text-[#4B5753]">{prod.provider}</div>
                      <h3 className="text-[16px] font-medium text-[#081611] mt-0.5">{prod.name}</h3>
                    </div>
                    <StatusPill
                      tone={mismatch ? 'warning' : 'info'}
                      label={`Risk ${prod.riskLevel}/5`}
                    />
                  </div>
                  <p className="mt-2.5 text-[14px] text-[#4B5753]">{prod.summary}</p>
                  <div className="mt-4 grid grid-cols-3 gap-2 p-3 rounded-[8px] bg-[#F7F8F7] text-[13px]">
                    <div>
                      <div className="text-[#4B5753]">Target return</div>
                      <div className="font-semibold text-[#081611] tabular-nums">{prod.expectedReturnPct}% p.a.</div>
                    </div>
                    <div>
                      <div className="text-[#4B5753]">Min amount</div>
                      <div className="font-semibold text-[#081611] tabular-nums">{formatNgn(prod.minAmountNgn)}</div>
                    </div>
                    <div>
                      <div className="text-[#4B5753]">Tenor</div>
                      <div className="font-semibold text-[#081611] tabular-nums">{prod.tenorMonths} months</div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#EFF1F0] flex items-center justify-between gap-2">
                  <span className="text-[12px] text-[#4B5753]">You could lose money. Returns vary.</span>
                  <Button variant="secondary" size="sm" chevron onClick={() => navigate(`/hr/invest/${prod.id}`)}>
                    Inspect
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
};

// HR-09 · template: Detail
export const HrInvestDetailPage: React.FC<{ productId: string }> = ({ productId }) => {
  const { state, navigate, investInProduct } = useApp();
  const { goals, riskProfile } = useEmployeeContext();
  const product = state.investmentProducts.find((p) => p.id === productId) ?? state.investmentProducts[0];

  const availableCash = goals
    .filter((g) => g.product === 'flexible')
    .reduce((sum, g) => sum + g.savedNgn, 0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [amount, setAmount] = useState(product?.minAmountNgn ?? 50000);
  const [ackRisk, setAckRisk] = useState(false);
  const [mismatchModalOpen, setMismatchModalOpen] = useState(false);

  if (!product) {
    return (
      <AppShell
        area="hr"
        breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Invest', route: '/hr/invest' }]}
        pageTitle="Investment not found"
      >
        <EmptyState
          title="Product unavailable"
          body="Return to Invest to view available funds."
          actionLabel="Back to Invest"
          onAction={() => navigate('/hr/invest')}
        />
      </AppShell>
    );
  }

  const exceedsBalance = amount > availableCash;
  const belowMin = amount < product.minAmountNgn;
  const isMismatch = isInvestmentRiskMismatch(riskProfile.result, product.riskLevel);

  const handleConfirmInvest = () => {
    if (exceedsBalance || belowMin || !ackRisk) return;
    if (isMismatch && !mismatchModalOpen) {
      setMismatchModalOpen(true);
      return;
    }
    investInProduct(product.id, amount);
    setMismatchModalOpen(false);
    setDrawerOpen(false);
    navigate('/hr/invest');
  };

  return (
    <AppShell
      area="hr"
      breadcrumbs={[
        { label: 'HR', route: '/hr/home' },
        { label: 'Invest', route: '/hr/invest' },
        { label: product.name },
      ]}
      pageTitle={product.name}
      pageMeta={`${product.provider} · ${product.type}`}
      primaryAction={{ label: 'Invest now', onClick: () => setDrawerOpen(true) }}
      secondaryAction={{ label: 'Back', onClick: () => navigate('/hr/invest') }}
    >
      <div className="space-y-6 max-w-[780px]">
        <Card title="Plain-English summary">
          <p className="text-[15px] text-[#081611] leading-relaxed">{product.summary}</p>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-[8px] bg-[#F7F8F7] border border-[#E4E7E5]">
            <div>
              <div className="text-[12px] text-[#4B5753]">Expected return</div>
              <div className="text-[18px] font-semibold text-[#081611] tabular-nums">{product.expectedReturnPct}% p.a.</div>
            </div>
            <div>
              <div className="text-[12px] text-[#4B5753]">Minimum</div>
              <div className="text-[18px] font-semibold text-[#081611] tabular-nums">{formatNgn(product.minAmountNgn)}</div>
            </div>
            <div>
              <div className="text-[12px] text-[#4B5753]">Risk level</div>
              <div className="text-[18px] font-semibold text-[#081611] tabular-nums">{product.riskLevel} of 5</div>
            </div>
            <div>
              <div className="text-[12px] text-[#4B5753]">Tenor</div>
              <div className="text-[18px] font-semibold text-[#081611] tabular-nums">{product.tenorMonths} mo</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
            <div>
              <span className="font-medium text-[#081611]">Liquidity: </span>
              <span className="text-[#4B5753]">{product.liquidity}</span>
            </div>
            <div>
              <span className="font-medium text-[#081611]">Fees: </span>
              <span className="text-[#4B5753]">{product.fees}</span>
            </div>
          </div>
        </Card>

        <Card title="What could go wrong">
          <p className="text-[14px] text-[#4B5753] leading-relaxed">{product.riskDisclosure}</p>
        </Card>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={`Invest in ${product.name}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={exceedsBalance || belowMin || !ackRisk}
              onClick={handleConfirmInvest}
            >
              Confirm investment
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="p-3.5 rounded-[8px] bg-[#F7F8F7] border border-[#E4E7E5] text-[13px] text-[#4B5753]">
            Available flexible savings balance:{' '}
            <strong className="text-[#081611] tabular-nums">{formatNgn(availableCash)}</strong>
          </div>

          <div>
            <label htmlFor="invest-amount" className="block text-[13px] font-medium text-[#081611] mb-1.5">
              Amount to invest (min {formatNgn(product.minAmountNgn)})
            </label>
            <input
              id="invest-amount"
              type="number"
              min={product.minAmountNgn}
              step={5000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px] tabular-nums"
            />
            {belowMin && (
              <p className="mt-1.5 text-[13px] text-[#B42318]">
                Minimum investment is {formatNgn(product.minAmountNgn)}.
              </p>
            )}
            {exceedsBalance && (
              <div className="mt-1.5 flex items-center justify-between gap-2 text-[13px] text-[#B42318]">
                <span>Amount exceeds your flexible savings balance.</span>
                <Button variant="link" onClick={() => setAmount(availableCash)}>
                  Use max
                </Button>
              </div>
            )}
          </div>

          <label className="flex items-start gap-2.5 text-[14px] text-[#081611] cursor-pointer">
            <input
              type="checkbox"
              checked={ackRisk}
              onChange={(e) => setAckRisk(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#1E4D3B]"
            />
            <span>
              I understand returns are not guaranteed and I could lose some or all of the money I invest.
            </span>
          </label>
        </div>
      </Drawer>

      <Modal
        open={mismatchModalOpen}
        onClose={() => setMismatchModalOpen(false)}
        title="Higher risk than your profile"
        footer={
          <>
            <Button variant="secondary" onClick={() => setMismatchModalOpen(false)}>
              Go back
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                investInProduct(product.id, amount);
                setMismatchModalOpen(false);
                setDrawerOpen(false);
                navigate('/hr/invest');
              }}
            >
              Proceed anyway
            </Button>
          </>
        }
      >
        <p className="text-[14px] text-[#4B5753]">
          Your risk profile is <strong>{riskProfile.result}</strong>, while this fund is rated Risk {product.riskLevel}/5. Confirm you still want to invest.
        </p>
      </Modal>
    </AppShell>
  );
};

// HR-10 · template: Focus stepper
export const HrRiskProfilePage: React.FC = () => {
  const { setState, navigate, showToast } = useApp();
  const { employeeId } = useEmployeeContext();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [savedProfile, setSavedProfile] = useState<'conservative' | 'balanced' | 'growth' | null>(null);

  const questions = [
    {
      q: 'How soon do you expect to need this money?',
      opts: ['Within 6 months', '1 to 3 years', '3+ years'],
    },
    {
      q: 'If your portfolio dropped 10% in a slow quarter, what would you do?',
      opts: ['Withdraw immediately', 'Wait and review next quarter', 'Add more at lower prices'],
    },
    {
      q: 'Which priority fits your current salary goals best?',
      opts: ['Protect principal first', 'Steady income with modest growth', 'Maximum long-term growth'],
    },
    {
      q: 'How stable is your monthly living expense buffer?',
      opts: ['Still building 3 months', '3 to 6 months saved', '6+ months saved'],
    },
    {
      q: 'How familiar are you with market investments?',
      opts: ['First-time investor', 'Some money market or T-bills', 'Comfortable across equities'],
    },
  ];

  const allAnswered = Object.keys(answers).length === questions.length;

  const submitQuiz = () => {
    const score = Object.values(answers).reduce((s, v) => s + v, 0);
    const result: 'conservative' | 'balanced' | 'growth' =
      score <= 3 ? 'conservative' : score <= 7 ? 'balanced' : 'growth';
    setState((prev) => ({
      ...prev,
      riskProfiles: [
        { employeeId, result, takenAt: new Date().toISOString().slice(0, 10) },
        ...prev.riskProfiles.filter((r) => r.employeeId !== employeeId),
      ],
    }));
    setSavedProfile(result);
    showToast(`Risk profile updated to ${result}.`);
  };

  if (savedProfile) {
    return (
      <div className="min-h-screen bg-[#F7F8F7] px-4">
        <SuccessScreen
          title={`Your profile: ${savedProfile.charAt(0).toUpperCase() + savedProfile.slice(1)}`}
          detail="We highlight investment products that align with your time horizon and comfort level."
          primaryLabel="View matching investments"
          onPrimary={() => navigate('/hr/invest')}
        />
      </div>
    );
  }

  return (
    <AppShell
      area="hr"
      breadcrumbs={[
        { label: 'HR', route: '/hr/home' },
        { label: 'Invest', route: '/hr/invest' },
        { label: 'Risk profile' },
      ]}
      pageTitle="Investment risk profile"
      pageMeta="5 quick questions to calibrate which funds match your timeline."
    >
      <div className="max-w-[680px] space-y-5">
        {questions.map((item, qIdx) => (
          <Card key={item.q}>
            <div className="text-[15px] font-medium text-[#081611] mb-3">
              {qIdx + 1}. {item.q}
            </div>
            <div className="space-y-2">
              {item.opts.map((opt, oIdx) => (
                <OptionTile
                  key={opt}
                  wide
                  glyph="shield"
                  label={opt}
                  selected={answers[qIdx] === oIdx}
                  onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                />
              ))}
            </div>
          </Card>
        ))}

        <div className="flex justify-end">
          <Button variant="primary" size="lg" disabled={!allAnswered} onClick={submitQuiz}>
            Save risk profile
          </Button>
        </div>
      </div>
    </AppShell>
  );
};

// HR-11 · template: Directory
export const HrTravelPage: React.FC = () => {
  const { state, navigate, showToast } = useApp();
  const { trips } = useEmployeeContext();
  const [dealToConfirm, setDealToConfirm] = useState<string | null>(null);

  return (
    <AppShell
      area="hr"
      breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Travel' }]}
      pageTitle="Travel planner & staff perks"
      pageMeta="Plan trips, connect savings goals, and browse negotiated partner rates."
      primaryAction={{ label: 'Plan a trip', onClick: () => navigate('/hr/travel/new') }}
    >
      <div className="space-y-8">
        <div>
          <h2 className="text-[18px] font-semibold text-[#081611] mb-4">Your trips</h2>
          {trips.length === 0 ? (
            <Card>
              <EmptyState
                icon="plane"
                title="No upcoming trips"
                body="Plan your next holiday or relocation with a linked savings pot and time-off request."
                actionLabel="Plan a trip"
                onAction={() => navigate('/hr/travel/new')}
                primaryAction
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trips.map((t) => {
                const totalBudget = t.budgetLines.reduce((s, l) => s + l.amountNgn, 0);
                const doneChecks = t.checklist.filter((c) => c.done).length;
                return (
                  <Card key={t.id} className="flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-[18px] font-medium text-[#081611]">{t.destination}</h3>
                          <p className="text-[13px] text-[#4B5753]">
                            {t.startDate} to {t.endDate} · {t.travelers} traveler
                          </p>
                        </div>
                        <StatusPill tone="info" label={t.type} />
                      </div>
                      <div className="mt-4 flex items-center justify-between text-[14px]">
                        <span className="text-[#4B5753]">Budget estimate</span>
                        <MoneyDisplay amountNgn={totalBudget} className="font-semibold text-[#081611]" />
                      </div>
                      <div className="mt-2 text-[13px] text-[#4B5753]">
                        Checklist: {doneChecks} of {t.checklist.length} done
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#EFF1F0] flex justify-end">
                      <Button variant="secondary" size="sm" chevron onClick={() => navigate(`/hr/travel/${t.id}`)}>
                        Open trip
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-[18px] font-semibold text-[#081611] mb-4">Partner travel deals</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.travelDeals
              .filter((d) => d.status === 'live')
              .map((deal) => (
                <Card key={deal.id}>
                  <div className="text-[12px] text-[#4B5753]">{deal.partner}</div>
                  <h3 className="text-[16px] font-medium text-[#081611] mt-0.5">{deal.destination}</h3>
                  <p className="text-[14px] text-[#4B5753] mt-1.5">{deal.summary}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-[14px] font-semibold text-[#081611] tabular-nums">
                      From <MoneyDisplay amountNgn={deal.priceFromNgn} />
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => setDealToConfirm(deal.partner)}>
                      View partner deal
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(dealToConfirm)}
        onClose={() => setDealToConfirm(null)}
        title="You're leaving Ajian Labs"
        body={`Partner offers are fulfilled directly on ${dealToConfirm ?? 'the partner website'}. Ajian Labs handles staff verification only.`}
        cancelLabel="Stay here"
        confirmLabel="Open partner site"
        danger={false}
        onConfirm={() => {
          showToast(`Opened ${dealToConfirm} partner deal page.`);
        }}
      />
    </AppShell>
  );
};

// HR-12 · template: Focus stepper
export const HrNewTripPage: React.FC = () => {
  const { setState, navigate, showToast, currentUser } = useApp();
  const { employeeId, employment } = useEmployeeContext();
  const [step, setStep] = useState(1);
  const [destination, setDestination] = useState('Kigali, Rwanda');
  const [startDate, setStartDate] = useState('2027-06-12');
  const [endDate, setEndDate] = useState('2027-06-17');
  const [budgetNgn, setBudgetNgn] = useState(950000);
  const [createGoal, setCreateGoal] = useState(true);
  const [requestLeave, setRequestLeave] = useState(true);

  const handleCreate = () => {
    const tripId = `trip-${Date.now()}`;
    let goalId: string | undefined;
    let timeOffId: string | undefined;
    const nextGoals: SavingsGoal[] = [];
    const nextLeave: TimeOffRequest[] = [];

    if (createGoal) {
      goalId = `goal-${Date.now()}`;
      nextGoals.push({
        id: goalId,
        employeeId,
        name: `${destination} trip`,
        icon: 'plane',
        targetNgn: budgetNgn,
        savedNgn: 0,
        targetDate: startDate,
        product: 'flexible',
        ratePct: 10.5,
        autoSavePct: 5,
        status: 'active',
        transactions: [],
      });
    }

    if (requestLeave) {
      timeOffId = `tor-${Date.now()}`;
      nextLeave.push({
        id: timeOffId,
        employeeId,
        employeeName: currentUser.name,
        employerId: employment?.employerId ?? 'emp-payflow',
        type: 'Annual',
        start: startDate,
        end: endDate,
        days: 4,
        note: `Trip to ${destination}`,
        status: 'pending',
      });
    }

    const newTrip: Trip = {
      id: tripId,
      employeeId,
      destination,
      startDate,
      endDate,
      travelers: 1,
      type: 'leisure',
      budgetLines: [
        { label: 'Flights & transport', amountNgn: Math.round(budgetNgn * 0.55) },
        { label: 'Accommodation', amountNgn: Math.round(budgetNgn * 0.3) },
        { label: 'Daily spend & insurance', amountNgn: Math.round(budgetNgn * 0.15) },
      ],
      linkedGoalId: goalId,
      timeOffRequestId: timeOffId,
      checklist: [
        { id: 'c1', label: 'Verify passport validity', done: false },
        { id: 'c2', label: 'Confirm flights and stay', done: false },
        { id: 'c3', label: 'Purchase travel health cover', done: false },
      ],
      itineraryNotes: ['Day 1: Arrival and hotel check-in'],
    };

    setState((prev) => ({
      ...prev,
      trips: [newTrip, ...prev.trips],
      savingsGoals: [...nextGoals, ...prev.savingsGoals],
      timeOffRequests: [...nextLeave, ...prev.timeOffRequests],
    }));

    showToast(`Trip to ${destination} created.`);
    navigate(`/hr/travel/${tripId}`);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F7] flex flex-col">
      <header className="h-14 bg-white border-b border-[#E4E7E5] px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => (step === 1 ? navigate('/hr/travel') : setStep(step - 1))}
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
        <div className="w-full max-w-[540px] bg-white border border-[#E4E7E5] rounded-[12px] p-6 sm:p-8 space-y-5">
          {step === 1 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Where and when?</h1>
              <div>
                <label htmlFor="trip-dest" className="block text-[13px] font-medium text-[#081611] mb-1">
                  Destination
                </label>
                <input
                  id="trip-dest"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="trip-start" className="block text-[13px] font-medium text-[#081611] mb-1">
                    Start date
                  </label>
                  <input
                    id="trip-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                  />
                </div>
                <div>
                  <label htmlFor="trip-end" className="block text-[13px] font-medium text-[#081611] mb-1">
                    End date
                  </label>
                  <input
                    id="trip-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                  />
                </div>
              </div>
              <Button variant="primary" size="lg" disabled={!destination.trim()} onClick={() => setStep(2)} className="w-full">
                Continue
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Trip budget</h1>
              <div>
                <label htmlFor="trip-budget" className="block text-[13px] font-medium text-[#081611] mb-1">
                  Estimated total budget (NGN)
                </label>
                <input
                  id="trip-budget"
                  type="number"
                  min={100000}
                  step={50000}
                  value={budgetNgn}
                  onChange={(e) => setBudgetNgn(Number(e.target.value) || 0)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px] tabular-nums"
                />
              </div>
              <label className="flex items-start gap-2.5 text-[14px] text-[#081611] cursor-pointer">
                <input
                  type="checkbox"
                  checked={createGoal}
                  onChange={(e) => setCreateGoal(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#1E4D3B]"
                />
                <span>Create a linked Flexible Savings Goal ({formatNgn(budgetNgn)})</span>
              </label>
              <Button variant="primary" size="lg" onClick={() => setStep(3)} className="w-full">
                Continue
              </Button>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Link annual leave</h1>
              <label className="flex items-start gap-2.5 text-[14px] text-[#081611] cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestLeave}
                  onChange={(e) => setRequestLeave(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#1E4D3B]"
                />
                <span>Submit a matching Time Off request for {startDate} to {endDate}</span>
              </label>
              <Button variant="primary" size="lg" onClick={handleCreate} className="w-full">
                Save trip
              </Button>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

// HR-13 · template: Detail
export const HrTripDetailPage: React.FC<{ tripId: string }> = ({ tripId }) => {
  const { state, setState, navigate, showToast } = useApp();
  const { trips, goals } = useEmployeeContext();
  const trip = trips.find((t) => t.id === tripId) ?? trips[0];
  const [newNote, setNewNote] = useState('');
  const [dealConfirm, setDealConfirm] = useState<string | null>(null);

  if (!trip) {
    return (
      <AppShell
        area="hr"
        breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Travel', route: '/hr/travel' }]}
        pageTitle="Trip not found"
      >
        <EmptyState
          title="Trip unavailable"
          body="Return to Travel to view your plans."
          actionLabel="Back to Travel"
          onAction={() => navigate('/hr/travel')}
        />
      </AppShell>
    );
  }

  const linkedGoal = goals.find((g) => g.id === trip.linkedGoalId);
  const totalBudget = trip.budgetLines.reduce((s, l) => s + l.amountNgn, 0);

  const toggleChecklist = (chkId: string) => {
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === trip.id
          ? {
              ...t,
              checklist: t.checklist.map((c) => (c.id === chkId ? { ...c, done: !c.done } : c)),
            }
          : t
      ),
    }));
  };

  const addItineraryNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === trip.id ? { ...t, itineraryNotes: [...t.itineraryNotes, newNote.trim()] } : t
      ),
    }));
    setNewNote('');
  };

  return (
    <AppShell
      area="hr"
      breadcrumbs={[
        { label: 'HR', route: '/hr/home' },
        { label: 'Travel', route: '/hr/travel' },
        { label: trip.destination },
      ]}
      pageTitle={trip.destination}
      pageMeta={`${trip.startDate} to ${trip.endDate} · Total budget ${formatNgn(totalBudget)}`}
      secondaryAction={{ label: 'Back to Travel', onClick: () => navigate('/hr/travel') }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Checklist">
            <div className="divide-y divide-[#EFF1F0]">
              {trip.checklist.map((item) => (
                <label key={item.id} className="py-3 flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggleChecklist(item.id)}
                    className="w-4 h-4 accent-[#1E4D3B]"
                  />
                  <span className={`text-[14px] ${item.done ? 'line-through text-[#838A88]' : 'text-[#081611]'}`}>
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </Card>

          <Card title="Itinerary notes">
            <ul className="space-y-2 mb-4">
              {trip.itineraryNotes.map((n, i) => (
                <li key={i} className="text-[14px] text-[#081611] p-2.5 rounded-[8px] bg-[#F7F8F7]">
                  {n}
                </li>
              ))}
            </ul>
            <form onSubmit={addItineraryNote} className="flex gap-2">
              <input
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add day note or booking reference..."
                className="flex-1 h-10 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
              <Button type="submit" variant="primary" size="sm">
                Add
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Budget breakdown">
            <div className="space-y-2.5">
              {trip.budgetLines.map((line) => (
                <div key={line.label} className="flex items-center justify-between text-[14px]">
                  <span className="text-[#4B5753]">{line.label}</span>
                  <MoneyDisplay amountNgn={line.amountNgn} className="font-medium text-[#081611]" />
                </div>
              ))}
            </div>
            {linkedGoal && (
              <div className="mt-4 pt-4 border-t border-[#EFF1F0]">
                <div className="text-[13px] text-[#4B5753] mb-1.5">
                  Linked goal: {linkedGoal.name}
                </div>
                <ProgressBar valuePct={(linkedGoal.savedNgn / Math.max(1, linkedGoal.targetNgn)) * 100} />
                <Button
                  variant="link"
                  onClick={() => navigate(`/hr/savings/${linkedGoal.id}`)}
                  className="mt-2"
                >
                  Top up goal
                </Button>
              </div>
            )}
          </Card>

          {state.travelDeals.slice(0, 1).map((deal) => (
            <Card key={deal.id} title="Staff perk">
              <div className="text-[14px] font-medium text-[#081611]">{deal.partner}</div>
              <p className="text-[13px] text-[#4B5753] mt-1">{deal.summary}</p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3 w-full"
                onClick={() => setDealConfirm(deal.partner)}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View deal
              </Button>
            </Card>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(dealConfirm)}
        onClose={() => setDealConfirm(null)}
        title="You're leaving Ajian Labs"
        body={`Partner deals open on ${dealConfirm ?? 'an external site'}.`}
        cancelLabel="Cancel"
        confirmLabel="Continue"
        danger={false}
        onConfirm={() => showToast(`Opened ${dealConfirm}.`)}
      />
    </AppShell>
  );
};

// HR-14 · template: Directory
export const HrTimeOffPage: React.FC = () => {
  const { setState, currentUser, showToast } = useApp();
  const { employment, employeeId, timeOff } = useEmployeeContext();
  const [modalOpen, setModalOpen] = useState(false);
  const [type, setType] = useState<'Annual' | 'Sick' | 'Other'>('Annual');
  const [start, setStart] = useState('2027-02-10');
  const [end, setEnd] = useState('2027-02-12');
  const [days, setDays] = useState(3);
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const req: TimeOffRequest = {
      id: `tor-${Date.now()}`,
      employeeId,
      employeeName: currentUser.name,
      employerId: employment?.employerId ?? 'emp-payflow',
      type,
      start,
      end,
      days: Math.max(1, days),
      note: note.trim() || 'Scheduled leave',
      status: 'pending',
    };
    setState((prev) => ({
      ...prev,
      timeOffRequests: [req, ...prev.timeOffRequests],
    }));
    setNote('');
    setModalOpen(false);
    showToast('Time-off request sent to your manager.');
  };

  return (
    <AppShell
      area="hr"
      breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Time Off' }]}
      pageTitle="Time off"
      pageMeta="Check your remaining allowance and track manager approvals."
      primaryAction={{ label: 'Request time off', onClick: () => setModalOpen(true) }}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            icon="calendar"
            title="Annual leave"
            value={`${employment?.leaveBalance.annual ?? 18.5}`}
            suffix="days left"
          />
          <StatCard
            icon="calendar-days"
            title="Sick leave"
            value={`${employment?.leaveBalance.sick ?? 8}`}
            suffix="days left"
          />
          <StatCard
            icon="coffee"
            title="Other / personal"
            value={`${employment?.leaveBalance.other ?? 3}`}
            suffix="days left"
          />
        </div>

        <DataTable
          rows={timeOff}
          emptyTitle="No time-off requests"
          emptyBody="Use Request time off to book holiday or personal days."
          columns={[
            { key: 'type', header: 'Type', render: (r) => r.type },
            { key: 'dates', header: 'Dates', render: (r) => `${r.start} — ${r.end}` },
            { key: 'days', header: 'Days', align: 'right', render: (r) => `${r.days}` },
            { key: 'note', header: 'Note', render: (r) => r.note },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <StatusPill
                  tone={
                    r.status === 'approved'
                      ? 'success'
                      : r.status === 'declined'
                      ? 'danger'
                      : r.status === 'pending'
                      ? 'warning'
                      : 'neutral'
                  }
                  label={r.status}
                />
              ),
            },
          ]}
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Request time off"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="to-type" className="block text-[13px] font-medium text-[#081611] mb-1">
              Leave type
            </label>
            <select
              id="to-type"
              value={type}
              onChange={(e) => setType(e.target.value as typeof type)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
            >
              <option value="Annual">Annual</option>
              <option value="Sick">Sick</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="to-start" className="block text-[13px] font-medium text-[#081611] mb-1">
                Start
              </label>
              <input
                id="to-start"
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
            <div>
              <label htmlFor="to-end" className="block text-[13px] font-medium text-[#081611] mb-1">
                End
              </label>
              <input
                id="to-end"
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="to-days" className="block text-[13px] font-medium text-[#081611] mb-1">
              Working days
            </label>
            <input
              id="to-days"
              type="number"
              min={1}
              max={25}
              value={days}
              onChange={(e) => setDays(Number(e.target.value) || 1)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div>
            <label htmlFor="to-note" className="block text-[13px] font-medium text-[#081611] mb-1">
              Note for manager
            </label>
            <textarea
              id="to-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Coverage or handoff details"
              className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit request
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};

// HR-15 · template: Directory
export const HrDocumentsPage: React.FC = () => {
  const { showToast } = useApp();
  const { employment } = useEmployeeContext();
  const [docs, setDocs] = useState([
    { id: 'doc-1', name: 'Signed Employment Offer Letter', category: 'Employment', date: employment?.startDate ?? '2026-10-01' },
    { id: 'doc-2', name: 'Employment Verification Letter', category: 'Employment', date: '2026-11-12' },
    { id: 'doc-3', name: 'PAYE & Pension Remittance Schedule', category: 'Tax', date: '2026-11-28' },
    { id: 'doc-4', name: 'Verified Identity (NIN / Passport)', category: 'KYC', date: '2026-10-02' },
  ]);

  return (
    <AppShell
      area="hr"
      breadcrumbs={[{ label: 'HR', route: '/hr/home' }, { label: 'Documents' }]}
      pageTitle="Documents"
      pageMeta="Contracts, tax statements, and verified onboarding records."
      primaryAction={{
        label: 'Upload document',
        onClick: () => {
          setDocs((prev) => [
            { id: `doc-${Date.now()}`, name: 'Updated_Tax_Certificate_2026.pdf', category: 'Personal', date: '2026-12-12' },
            ...prev,
          ]);
          showToast('Document uploaded to your HR folder.');
        },
      }}
    >
      <DataTable
        rows={docs}
        columns={[
          { key: 'name', header: 'Document', render: (r) => r.name },
          { key: 'category', header: 'Category', render: (r) => <StatusPill tone="neutral" label={r.category} /> },
          { key: 'date', header: 'Added', render: (r) => r.date },
          {
            key: 'action',
            header: 'Action',
            align: 'right',
            render: (r) => (
              <Button
                variant="secondary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  showToast(`Downloaded ${r.name}`);
                }}
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </Button>
            ),
          },
        ]}
      />
    </AppShell>
  );
};

// HR-16 · template: Focus stepper
export const HrOnboardingPage: React.FC<{ step: string }> = ({ step }) => {
  const { setState, navigate, currentUser } = useApp();
  const { employeeId } = useEmployeeContext();
  const stepNum = Math.max(1, Math.min(4, Number(step) || 1));

  const [fullName, setFullName] = useState(currentUser.name);
  const [phone, setPhone] = useState('+234 803 555 0149');
  const [idType, setIdType] = useState('National Identity Number (NIN)');
  const [idNum, setIdNum] = useState('4819-0021-884');
  const [bankName, setBankName] = useState('Guaranty Trust Bank (GTBank)');
  const [acctNum, setAcctNum] = useState('0123456789');
  const [starterSave, setStarterSave] = useState(10);
  const [done, setDone] = useState(false);

  const finishActivation = () => {
    setState((prev) => ({
      ...prev,
      employments: prev.employments.map((e) =>
        e.employeeId === employeeId ? { ...e, hrActivated: true, kycStatus: 'verified' } : e
      ),
      payoutAccounts: [
        {
          employeeId,
          bankName,
          accountNumberMasked: `•••• ${acctNum.slice(-4) || '6789'}`,
          accountName: fullName.toUpperCase(),
          verified: true,
        },
        ...prev.payoutAccounts.filter((a) => a.employeeId !== employeeId),
      ],
    }));
    setDone(true);
  };

  if (done) {
    return (
      <div className="min-h-screen bg-[#F7F8F7] px-4">
        <SuccessScreen
          title="You're all set"
          detail="Your payout account, identity check, and starter savings rule are active."
          primaryLabel="Open HR Home"
          onPrimary={() => navigate('/hr/home')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F7] flex flex-col">
      <header className="h-14 bg-white border-b border-[#E4E7E5] px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => (stepNum === 1 ? navigate('/hr/home') : navigate(`/hr/onboarding/${stepNum - 1}`))}
          className="inline-flex items-center gap-2 text-[14px] text-[#4B5753] hover:text-[#081611] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <div className="text-[13px] font-medium text-[#4B5753] tabular-nums">HR Setup · Step {stepNum} of 4</div>
      </header>
      <div className="h-1 bg-[#EFF1F0]">
        <div className="h-full bg-[#1E4D3B]" style={{ width: `${(stepNum / 4) * 100}%` }} />
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[540px] bg-white border border-[#E4E7E5] rounded-[12px] p-6 sm:p-8 space-y-5">
          {stepNum === 1 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Confirm your details</h1>
              <div>
                <label className="block text-[13px] font-medium mb-1">Legal name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">Phone number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                />
              </div>
              <Button variant="primary" size="lg" onClick={() => navigate('/hr/onboarding/2')} className="w-full">
                Continue
              </Button>
            </>
          )}

          {stepNum === 2 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Verify your identity</h1>
              <p className="text-[14px] text-[#4B5753]">Required before salary payouts can settle.</p>
              <div>
                <label className="block text-[13px] font-medium mb-1">ID document type</label>
                <select
                  value={idType}
                  onChange={(e) => setIdType(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
                >
                  <option>National Identity Number (NIN)</option>
                  <option>International Passport</option>
                  <option>BVN + Utility Verification</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">ID number</label>
                <input
                  value={idNum}
                  onChange={(e) => setIdNum(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                />
              </div>
              <Button variant="primary" size="lg" onClick={() => navigate('/hr/onboarding/3')} className="w-full">
                Verify and continue
              </Button>
            </>
          )}

          {stepNum === 3 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Add payout bank account</h1>
              <div>
                <label className="block text-[13px] font-medium mb-1">Bank</label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
                >
                  <option>Guaranty Trust Bank (GTBank)</option>
                  <option>Access Bank</option>
                  <option>Zenith Bank</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">10-digit account number</label>
                <input
                  value={acctNum}
                  maxLength={10}
                  onChange={(e) => setAcctNum(e.target.value)}
                  className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
                />
              </div>
              <Button variant="primary" size="lg" onClick={() => navigate('/hr/onboarding/4')} className="w-full">
                Save bank account
              </Button>
            </>
          )}

          {stepNum === 4 && (
            <>
              <h1 className="text-[28px] leading-[36px] font-semibold text-[#081611]">Starter auto-save rule</h1>
              <p className="text-[14px] text-[#4B5753]">Choose how much of each net salary automatically moves into savings.</p>
              <div className="grid grid-cols-2 gap-3">
                {[0, 5, 10, 15].map((pct) => (
                  <OptionTile
                    key={pct}
                    glyph="piggy-bank"
                    label={pct === 0 ? 'Skip for now' : `${pct}% every payday`}
                    selected={starterSave === pct}
                    onClick={() => setStarterSave(pct)}
                  />
                ))}
              </div>
              <Button variant="primary" size="lg" onClick={finishActivation} className="w-full">
                Activate HR account
              </Button>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
