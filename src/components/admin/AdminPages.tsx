import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Plus,
  RotateCcw,
  Shield,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { InvestmentProduct, UserRole } from '../../types/prd';
import { formatNgn } from '../../utils/prdLogic';
import {
  AlertStrip,
  AppShell,
  Button,
  Card,
  ConfirmModal,
  DataTable,
  EmptyState,
  FilterChip,
  Modal,
  MoneyDisplay,
  ProgressBar,
  StatCard,
  StatusPill,
  Tabs,
} from '../ui/DesignSystem';

// ADM-01 · template: Dashboard
export const AdminDashboardPage: React.FC = () => {
  const { state, navigate, hideMoney } = useApp();
  const pendingMentors = state.mentors.filter((m) => m.status === 'pending').length;
  const pendingEmployers = state.employers.filter((e) => e.verification === 'pending').length;
  const pendingCerts = state.certificates.filter((c) => c.status === 'pending').length;
  const failedRuns = state.payrollRuns.filter((r) => r.status === 'partial_failed').length;
  const monthlyPayrollVolume = state.payrollRuns.reduce((s, r) => s + r.totalNgn, 0);

  const l1Count = state.enrollments.filter((e) => e.currentLevel === 1).length;
  const l2Count = state.enrollments.filter((e) => e.currentLevel === 2).length;
  const l3Count = state.enrollments.filter((e) => e.currentLevel === 3).length;
  const l4Count = state.enrollments.filter((e) => e.currentLevel === 4).length;
  const totalEnr = Math.max(1, state.enrollments.length);

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin' }, { label: 'Dashboard' }]}
      pageTitle="Operations dashboard"
      pageMeta="Platform health, verifications, certificates, and HR settlement queues."
      primaryAction={{ label: 'Review certificates', onClick: () => navigate('/admin/certificates') }}
      secondaryAction={{ label: 'Payroll ops', onClick: () => navigate('/admin/payroll') }}
    >
      <div className="space-y-6">
        {(pendingMentors > 0 || pendingEmployers > 0 || failedRuns > 0) && (
          <AlertStrip
            tone="warning"
            title={`${pendingMentors} mentor application, ${pendingEmployers} employer check, ${failedRuns} failed payroll item`}
            subtitle="Open the respective queues below to review and resolve."
            actionLabel="View mentors"
            onAction={() => navigate('/admin/mentors')}
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon="users"
            title="Total accounts"
            value={`${state.users.length}`}
            caption={`${state.tracks.filter((t) => t.status === 'live').length} live skill tracks`}
            actionLabel="Users"
            onAction={() => navigate('/admin/users')}
          />
          <StatCard
            icon="shield"
            title="Pending approvals"
            value={`${pendingMentors + pendingEmployers}`}
            status={pendingMentors + pendingEmployers > 0 ? { tone: 'warning', label: 'Action needed' } : { tone: 'success', label: 'Clear' }}
            actionLabel="Employers"
            onAction={() => navigate('/admin/employers')}
          />
          <StatCard
            icon="folder-check"
            title="Certificates pending"
            value={`${pendingCerts}`}
            caption={`${state.certificates.filter((c) => c.status === 'issued').length} issued`}
            actionLabel="Certificates"
            onAction={() => navigate('/admin/certificates')}
          />
          <StatCard
            icon="wallet"
            title="Payroll volume"
            value={formatNgn(monthlyPayrollVolume, hideMoney)}
            status={failedRuns > 0 ? { tone: 'danger', label: `${failedRuns} retry needed` } : { tone: 'success', label: 'Healthy' }}
            actionLabel="Payroll Ops"
            onAction={() => navigate('/admin/payroll')}
          />
        </div>

        <Card title="Learner funnel by Level">
          <div className="space-y-4">
            {[
              { label: 'Level 1 · Foundations', count: l1Count },
              { label: 'Level 2 · Practitioner', count: l2Count },
              { label: 'Level 3 · Professional', count: l3Count },
              { label: 'Level 4 · Job-Ready', count: l4Count },
            ].map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex justify-between text-[14px]">
                  <span className="font-medium text-[#081611]">{row.label}</span>
                  <span className="text-[#4B5753] tabular-nums">{row.count} learners</span>
                </div>
                <ProgressBar valuePct={Math.round((row.count / totalEnr) * 100)} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

// ADM-02 · template: Directory
export const AdminUsersPage: React.FC = () => {
  const { state, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  const rows = state.users.filter((u) => {
    if (roleFilter !== 'all' && !u.roles.includes(roleFilter)) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Users' }]}
      pageTitle="Users directory"
      pageMeta={`${state.users.length} total accounts across all roles`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or email..."
            className="w-full sm:w-72 h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
          />
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'learner', 'employee', 'mentor', 'employer', 'admin'] as const).map((r) => (
              <FilterChip key={r} label={r} selected={roleFilter === r} onClick={() => setRoleFilter(r)} />
            ))}
          </div>
        </div>

        <DataTable
          rows={rows}
          onRowClick={(r) => navigate(`/admin/users/${r.id}`)}
          columns={[
            { key: 'name', header: 'Name', render: (r) => r.name },
            { key: 'email', header: 'Email', render: (r) => r.email },
            { key: 'roles', header: 'Roles', render: (r) => r.roles.join(', ') },
            { key: 'created', header: 'Joined', render: (r) => r.createdAt },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <StatusPill tone={r.status === 'active' ? 'success' : 'danger'} label={r.status} />
              ),
            },
          ]}
        />
      </div>
    </AppShell>
  );
};

// ADM-03 · template: Detail
export const AdminUserDetailPage: React.FC<{ userId: string }> = ({ userId }) => {
  const { state, setState, navigate, switchDemoRole, showToast } = useApp();
  const user = state.users.find((u) => u.id === userId) ?? state.users[0];
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);

  const toggleStatus = () => {
    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u)),
    }));
    showToast(`Account ${nextStatus}.`);
  };

  return (
    <AppShell
      area="admin"
      breadcrumbs={[
        { label: 'Admin', route: '/admin/home' },
        { label: 'Users', route: '/admin/users' },
        { label: user.name },
      ]}
      pageTitle={user.name}
      pageMeta={`${user.email} · Roles: ${user.roles.join(', ')}`}
      primaryAction={{
        label: user.status === 'active' ? 'Suspend account' : 'Reactivate account',
        onClick: () => setSuspendModalOpen(true),
      }}
      secondaryAction={{
        label: 'View as role',
        onClick: () => switchDemoRole(user.roles[0] ?? 'learner'),
      }}
    >
      <Card className="max-w-[640px] space-y-3">
        <div className="flex justify-between text-[14px]">
          <span className="text-[#4B5753]">Status</span>
          <StatusPill tone={user.status === 'active' ? 'success' : 'danger'} label={user.status} />
        </div>
        <div className="flex justify-between text-[14px]">
          <span className="text-[#4B5753]">Timezone</span>
          <span className="font-medium text-[#081611]">{user.timezone}</span>
        </div>
        <div className="flex justify-between text-[14px]">
          <span className="text-[#4B5753]">Email verified</span>
          <span className="font-medium text-[#081611]">{user.emailVerified ? 'Verified' : 'Unverified'}</span>
        </div>
        <div className="flex justify-between text-[14px]">
          <span className="text-[#4B5753]">Joined</span>
          <span className="font-medium text-[#081611]">{user.createdAt}</span>
        </div>
      </Card>

      <ConfirmModal
        open={suspendModalOpen}
        onClose={() => setSuspendModalOpen(false)}
        title={user.status === 'active' ? `Suspend ${user.name}?` : `Reactivate ${user.name}?`}
        body="Suspended users cannot sign in or book sessions until reactivated."
        cancelLabel="Cancel"
        confirmLabel={user.status === 'active' ? 'Suspend' : 'Reactivate'}
        danger={user.status === 'active'}
        onConfirm={toggleStatus}
      />
    </AppShell>
  );
};

// ADM-04 · template: Directory
export const AdminCurriculumListPage: React.FC = () => {
  const { state, navigate } = useApp();

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Curriculum' }]}
      pageTitle="Curriculum & skill tracks"
      pageMeta={`${state.tracks.length} total tracks (${state.tracks.filter((t) => t.status === 'live').length} live)`}
    >
      <DataTable
        rows={state.tracks}
        onRowClick={(r) => navigate(`/admin/curriculum/${r.id}`)}
        columns={[
          { key: 'name', header: 'Track', render: (r) => r.name },
          { key: 'category', header: 'Category', render: (r) => r.category },
          { key: 'duration', header: 'Duration', render: (r) => `${r.durationMonths} mo · ${r.hoursPerWeek}h/wk` },
          { key: 'mentors', header: 'Mentors', align: 'right', render: (r) => `${r.mentorsCount}` },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <StatusPill tone={r.status === 'live' ? 'success' : 'neutral'} label={r.status === 'live' ? 'Live' : 'Coming soon'} />
            ),
          },
        ]}
      />
    </AppShell>
  );
};

// ADM-05 · template: Detail editor
export const AdminTrackBuilderPage: React.FC<{ trackId: string }> = ({ trackId }) => {
  const { state, setState, navigate, showToast } = useApp();
  const track = state.tracks.find((t) => t.id === trackId) ?? state.tracks[0];
  const [newLessonTitle, setNewLessonTitle] = useState('');

  const toggleLive = () => {
    setState((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) =>
        t.id === track.id ? { ...t, status: t.status === 'live' ? 'coming_soon' : 'live' } : t
      ),
    }));
    showToast(`Track status set to ${track.status === 'live' ? 'coming soon' : 'live'}.`);
  };

  const addLessonToFirstModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonTitle.trim() || track.levels.length === 0) return;
    setState((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) => {
        if (t.id !== track.id) return t;
        const firstLevel = t.levels[0];
        if (!firstLevel || firstLevel.modules.length === 0) return t;
        const firstMod = firstLevel.modules[0];
        return {
          ...t,
          levels: t.levels.map((lvl, idx) =>
            idx === 0
              ? {
                  ...lvl,
                  modules: lvl.modules.map((m, mIdx) =>
                    mIdx === 0
                      ? {
                          ...m,
                          lessons: [
                            ...m.lessons,
                            {
                              id: `les-custom-${Date.now()}`,
                              moduleId: firstMod.id,
                              type: 'reading',
                              title: newLessonTitle.trim(),
                              durationMin: 8,
                              required: true,
                              summary: 'Added via curriculum builder.',
                              content: 'Lesson content authored by curriculum team.',
                            },
                          ],
                        }
                      : m
                  ),
                }
              : lvl
          ),
        };
      }),
    }));
    setNewLessonTitle('');
    showToast('Lesson added to Level 1 Module 1.');
  };

  return (
    <AppShell
      area="admin"
      breadcrumbs={[
        { label: 'Admin', route: '/admin/home' },
        { label: 'Curriculum', route: '/admin/curriculum' },
        { label: track.name },
      ]}
      pageTitle={track.name}
      pageMeta={`${track.category} · ${track.levels.length} levels configured`}
      primaryAction={{
        label: track.status === 'live' ? 'Set Coming soon' : 'Publish Live',
        onClick: toggleLive,
      }}
      secondaryAction={{ label: 'Back', onClick: () => navigate('/admin/curriculum') }}
    >
      <div className="space-y-6 max-w-[820px]">
        <Card title="Add lesson to Level 1">
          <form onSubmit={addLessonToFirstModule} className="flex gap-2">
            <input
              value={newLessonTitle}
              onChange={(e) => setNewLessonTitle(e.target.value)}
              placeholder="New lesson title..."
              className="flex-1 h-10 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
            <Button type="submit" variant="primary" disabled={!newLessonTitle.trim()}>
              Add lesson
            </Button>
          </form>
        </Card>

        {track.levels.map((lvl) => (
          <Card key={lvl.id} title={`Level ${lvl.number}: ${lvl.title}`}>
            <p className="text-[13px] text-[#4B5753] mb-3">{lvl.description}</p>
            <div className="space-y-3">
              {lvl.modules.map((mod) => (
                <div key={mod.id} className="p-3 rounded-[8px] bg-[#F7F8F7] border border-[#E4E7E5]">
                  <div className="text-[14px] font-medium text-[#081611]">{mod.title}</div>
                  <div className="mt-1 text-[12px] text-[#4B5753]">
                    {mod.lessons.map((l) => l.title).join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </AppShell>
  );
};

// ADM-06 · template: Directory
export const AdminQuestionBankPage: React.FC = () => {
  const { state, setState, showToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [topic, setTopic] = useState('Visual hierarchy');

  const questions = state.assessments.flatMap((a) =>
    a.questions.map((q) => ({
      id: q.id,
      assessmentId: a.id,
      assessmentTitle: a.title,
      topic: q.topic,
      difficulty: q.difficulty,
      prompt: q.prompt,
    }))
  );

  const addQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || state.assessments.length === 0) return;
    setState((prev) => ({
      ...prev,
      assessments: prev.assessments.map((a, idx) =>
        idx === 0
          ? {
              ...a,
              questions: [
                ...a.questions,
                {
                  id: `qb-${Date.now()}`,
                  type: 'single',
                  topic,
                  difficulty: 'medium',
                  prompt: prompt.trim(),
                  options: ['Option A', 'Option B', 'Option C', 'Option D'],
                  correctAnswer: 0,
                },
              ],
            }
          : a
      ),
    }));
    setPrompt('');
    setModalOpen(false);
    showToast('Question added to exam bank.');
  };

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Question Bank' }]}
      pageTitle="Question bank"
      pageMeta={`${questions.length} graded questions across Level exams`}
      primaryAction={{ label: 'Add question', onClick: () => setModalOpen(true) }}
    >
      <DataTable
        rows={questions}
        columns={[
          { key: 'prompt', header: 'Question', render: (r) => r.prompt },
          { key: 'topic', header: 'Topic', render: (r) => r.topic },
          { key: 'diff', header: 'Difficulty', render: (r) => <StatusPill tone="neutral" label={r.difficulty} /> },
          { key: 'exam', header: 'Exam', render: (r) => r.assessmentTitle },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add question to bank">
        <form onSubmit={addQuestion} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium mb-1">Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1">Prompt</label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Write question prompt..."
              className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!prompt.trim()}>
              Save question
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};

// ADM-07 · template: Directory
export const AdminMentorsPage: React.FC = () => {
  const { state, setState, showToast } = useApp();
  const [tab, setTab] = useState<'pending' | 'roster'>('pending');

  const pending = state.mentors.filter((m) => m.status === 'pending').map((m) => ({ ...m, id: m.userId }));
  const roster = state.mentors.filter((m) => m.status !== 'pending').map((m) => ({ ...m, id: m.userId }));

  const updateMentorStatus = (userId: string, status: 'approved' | 'paused') => {
    setState((prev) => ({
      ...prev,
      mentors: prev.mentors.map((m) => (m.userId === userId ? { ...m, status } : m)),
    }));
    showToast(`Mentor status updated to ${status}.`);
  };

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Mentors' }]}
      pageTitle="Mentors & applications"
      pageMeta="Approve new senior practitioner applicants and monitor session ratings."
    >
      <div className="space-y-4">
        <Tabs
          value={tab}
          onChange={(v) => setTab(v as typeof tab)}
          tabs={[
            { value: 'pending', label: 'Applications', count: pending.length },
            { value: 'roster', label: 'Active roster', count: roster.length },
          ]}
        />

        <DataTable
          rows={tab === 'pending' ? pending : roster}
          emptyTitle="No mentors in this queue"
          emptyBody="All applications have been processed."
          columns={[
            { key: 'name', header: 'Name', render: (r) => `${r.name} · ${r.company}` },
            { key: 'tracks', header: 'Tracks', render: (r) => r.tracks.join(', ') },
            { key: 'rating', header: 'Rating', render: (r) => (r.rating > 0 ? `${r.rating.toFixed(1)} (${r.reviewsCount})` : 'New') },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <StatusPill
                  tone={r.status === 'approved' ? (r.rating > 0 && r.rating < 4.7 ? 'warning' : 'success') : 'warning'}
                  label={r.rating > 0 && r.rating < 4.7 ? 'Watch rating' : r.status}
                />
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              align: 'right',
              render: (r) =>
                r.status === 'pending' ? (
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => updateMentorStatus(r.userId, 'paused')}>
                      Reject
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => updateMentorStatus(r.userId, 'approved')}>
                      Approve
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => updateMentorStatus(r.userId, r.status === 'approved' ? 'paused' : 'approved')}
                  >
                    {r.status === 'approved' ? 'Pause' : 'Reactivate'}
                  </Button>
                ),
            },
          ]}
        />
      </div>
    </AppShell>
  );
};

// ADM-08 · template: Directory
export const AdminEmployersPage: React.FC = () => {
  const { state, setState, showToast } = useApp();

  const updateVerification = (id: string, verification: 'verified' | 'rejected') => {
    setState((prev) => ({
      ...prev,
      employers: prev.employers.map((e) => (e.id === id ? { ...e, verification } : e)),
    }));
    showToast(`Employer marked ${verification}.`);
  };

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Employers' }]}
      pageTitle="Employer verification"
      pageMeta="Verified companies can reveal candidate full names and send job offers."
    >
      <DataTable
        rows={state.employers}
        columns={[
          { key: 'name', header: 'Company', render: (r) => r.companyName },
          { key: 'industry', header: 'Industry', render: (r) => r.industry },
          { key: 'size', header: 'Size', render: (r) => r.size },
          {
            key: 'status',
            header: 'Verification',
            render: (r) => (
              <StatusPill
                tone={r.verification === 'verified' ? 'success' : r.verification === 'rejected' ? 'danger' : 'warning'}
                label={r.verification}
              />
            ),
          },
          {
            key: 'act',
            header: 'Actions',
            align: 'right',
            render: (r) =>
              r.verification === 'pending' ? (
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => updateVerification(r.id, 'rejected')}>
                    Reject
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => updateVerification(r.id, 'verified')}>
                    Verify
                  </Button>
                </div>
              ) : (
                <span className="text-[12px] text-[#838A88]">Reviewed</span>
              ),
          },
        ]}
      />
    </AppShell>
  );
};

// ADM-09 · template: Directory
export const AdminCertificatesPage: React.FC = () => {
  const { state, setState, approveCertificate, showToast } = useApp();
  const [revokeId, setRevokeId] = useState<string | null>(null);

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Certificates' }]}
      pageTitle="Certificates issuance"
      pageMeta="Issue or revoke public verification credentials."
    >
      <DataTable
        rows={state.certificates}
        columns={[
          { key: 'id', header: 'Credential ID', render: (r) => r.id },
          { key: 'learner', header: 'Graduate', render: (r) => r.learnerName },
          { key: 'track', header: 'Track', render: (r) => r.trackName },
          { key: 'score', header: 'Readiness', align: 'right', render: (r) => `${r.readinessAtIssue}/100` },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <StatusPill
                tone={r.status === 'issued' ? 'success' : r.status === 'revoked' ? 'danger' : 'warning'}
                label={r.status}
              />
            ),
          },
          {
            key: 'act',
            header: 'Action',
            align: 'right',
            render: (r) =>
              r.status === 'pending' ? (
                <Button variant="primary" size="sm" onClick={() => approveCertificate(r.id)}>
                  Approve & issue
                </Button>
              ) : r.status === 'issued' ? (
                <Button variant="secondary" size="sm" onClick={() => setRevokeId(r.id)}>
                  Revoke
                </Button>
              ) : (
                <span className="text-[12px] text-[#838A88]">Revoked</span>
              ),
          },
        ]}
      />

      <ConfirmModal
        open={Boolean(revokeId)}
        onClose={() => setRevokeId(null)}
        title="Revoke certificate?"
        body="Public verification links for this certificate ID will immediately display as revoked."
        cancelLabel="Cancel"
        confirmLabel="Revoke credential"
        onConfirm={() => {
          if (revokeId) {
            setState((prev) => ({
              ...prev,
              certificates: prev.certificates.map((c) =>
                c.id === revokeId ? { ...c, status: 'revoked', revokedAt: new Date().toISOString().slice(0, 10) } : c
              ),
            }));
            showToast('Certificate revoked.');
          }
          setRevokeId(null);
        }}
      />
    </AppShell>
  );
};

// ADM-10 · template: Directory
export const AdminPayrollOpsPage: React.FC = () => {
  const { state, setState, showToast } = useApp();

  const retryRun = (runId: string) => {
    setState((prev) => ({
      ...prev,
      payrollRuns: prev.payrollRuns.map((r) =>
        r.id === runId
          ? {
              ...r,
              status: 'completed',
              items: r.items.map((item) => ({ ...item, status: 'paid', reason: undefined })),
            }
          : r
      ),
    }));
    showToast('Failed payout retried and settled.');
  };

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Payroll Ops' }]}
      pageTitle="Payroll operations"
      pageMeta="Monitor settlements across employers and retry failed bank transfers."
    >
      <DataTable
        rows={state.payrollRuns}
        columns={[
          { key: 'period', header: 'Period', render: (r) => r.period },
          {
            key: 'employer',
            header: 'Employer',
            render: (r) => state.employers.find((e) => e.id === r.employerId)?.companyName ?? r.employerId,
          },
          { key: 'total', header: 'Total', align: 'right', render: (r) => <MoneyDisplay amountNgn={r.totalNgn} /> },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <StatusPill tone={r.status === 'completed' ? 'success' : 'danger'} label={r.status.replace('_', ' ')} />
            ),
          },
          {
            key: 'act',
            header: 'Action',
            align: 'right',
            render: (r) =>
              r.status === 'partial_failed' ? (
                <Button variant="primary" size="sm" onClick={() => retryRun(r.id)}>
                  Retry payout
                </Button>
              ) : (
                <span className="text-[12px] text-[#838A88]">Settled</span>
              ),
          },
        ]}
      />
    </AppShell>
  );
};

// ADM-11 · template: Directory
export const AdminFinancialProductsPage: React.FC = () => {
  const { state, setState, showToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [provider, setProvider] = useState('Meridian Asset Management');
  const [returnPct, setReturnPct] = useState(14.5);
  const [complianceChecked, setComplianceChecked] = useState(false);

  const createProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !complianceChecked) return;
    const prod: InvestmentProduct = {
      id: `inv-${Date.now()}`,
      name: name.trim(),
      provider,
      type: 'Money market',
      riskLevel: 2,
      expectedReturnPct: returnPct,
      minAmountNgn: 25000,
      tenorMonths: 6,
      liquidity: '48 business hours',
      fees: '1.0% annual fee',
      summary: 'Licensed fixed-income fund approved by Ajian Labs compliance.',
      riskDisclosure: 'Returns are variable and not guaranteed.',
      status: 'live',
    };
    setState((prev) => ({ ...prev, investmentProducts: [prod, ...prev.investmentProducts] }));
    setName('');
    setComplianceChecked(false);
    setModalOpen(false);
    showToast('Financial product published.');
  };

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Financial Products' }]}
      pageTitle="Financial products & travel deals"
      pageMeta="All new listings require compliance sign-off before appearing in Ajian Labs HR."
      primaryAction={{ label: 'Add product', onClick: () => setModalOpen(true) }}
    >
      <DataTable
        rows={state.investmentProducts}
        columns={[
          { key: 'name', header: 'Product', render: (r) => r.name },
          { key: 'provider', header: 'Partner', render: (r) => r.provider },
          { key: 'return', header: 'Target return', align: 'right', render: (r) => `${r.expectedReturnPct}%` },
          { key: 'risk', header: 'Risk', render: (r) => `${r.riskLevel}/5` },
          {
            key: 'status',
            header: 'Status',
            render: (r) => <StatusPill tone={r.status === 'live' ? 'success' : 'neutral'} label={r.status} />,
          },
          {
            key: 'act',
            header: 'Toggle',
            align: 'right',
            render: (r) => (
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    investmentProducts: prev.investmentProducts.map((p) =>
                      p.id === r.id ? { ...p, status: p.status === 'live' ? 'paused' : 'live' } : p
                    ),
                  }))
                }
              >
                {r.status === 'live' ? 'Pause' : 'Activate'}
              </Button>
            ),
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Publish financial product">
        <form onSubmit={createProduct} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium mb-1">Product name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Fixed Income Short-Term Fund"
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1">Licensed partner</label>
            <input
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1">Expected annual return (%)</label>
            <input
              type="number"
              step={0.1}
              value={returnPct}
              onChange={(e) => setReturnPct(Number(e.target.value) || 0)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <label className="flex items-start gap-2.5 text-[14px] cursor-pointer">
            <input
              type="checkbox"
              checked={complianceChecked}
              onChange={(e) => setComplianceChecked(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#1E4D3B]"
            />
            <span>Compliance reviewed and licensed partner mandate uploaded</span>
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!name.trim() || !complianceChecked}>
              Publish live
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};

// ADM-12 · template: Directory
export const AdminModerationPage: React.FC = () => {
  const { state, setState, showToast } = useApp();

  const resolve = (id: string, status: 'dismissed' | 'resolved') => {
    setState((prev) => ({
      ...prev,
      moderationReports: prev.moderationReports.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
    showToast(`Report marked ${status}.`);
  };

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Moderation' }]}
      pageTitle="Safety & moderation reports"
      pageMeta="Review flagged messages, profiles, and employer job posts."
    >
      <DataTable
        rows={state.moderationReports}
        columns={[
          { key: 'type', header: 'Type', render: (r) => r.type },
          { key: 'item', header: 'Reported item', render: (r) => r.reportedItem },
          { key: 'reason', header: 'Reason', render: (r) => r.reason },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <StatusPill
                tone={r.status === 'open' ? 'warning' : r.status === 'resolved' ? 'success' : 'neutral'}
                label={r.status}
              />
            ),
          },
          {
            key: 'act',
            header: 'Actions',
            align: 'right',
            render: (r) =>
              r.status === 'open' ? (
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => resolve(r.id, 'dismissed')}>
                    Dismiss
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => resolve(r.id, 'resolved')}>
                    Resolve
                  </Button>
                </div>
              ) : (
                <span className="text-[12px] text-[#838A88]">Closed</span>
              ),
          },
        ]}
      />
    </AppShell>
  );
};

// ADM-13 · template: Settings
export const AdminSettingsPage: React.FC = () => {
  const { state, setState, showToast } = useApp();
  const [settings, setSettings] = useState(state.platformSettings);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({ ...prev, platformSettings: settings }));
    showToast('Platform settings saved.');
  };

  return (
    <AppShell
      area="admin"
      breadcrumbs={[{ label: 'Admin', route: '/admin/home' }, { label: 'Settings' }]}
      pageTitle="Platform configuration"
      pageMeta="Pricing, exam thresholds, Tutor quotas, and feature availability."
    >
      <Card className="max-w-[640px]">
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium mb-1">Standard monthly (NGN)</label>
              <input
                type="number"
                value={settings.standardMonthlyNgn}
                onChange={(e) => setSettings({ ...settings, standardMonthlyNgn: Number(e.target.value) || 0 })}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Pro monthly (NGN)</label>
              <input
                type="number"
                value={settings.proMonthlyNgn}
                onChange={(e) => setSettings({ ...settings, proMonthlyNgn: Number(e.target.value) || 0 })}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Default exam pass (%)</label>
              <input
                type="number"
                value={settings.defaultExamPassPct}
                onChange={(e) => setSettings({ ...settings, defaultExamPassPct: Number(e.target.value) || 70 })}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Free Tutor daily limit</label>
              <input
                type="number"
                value={settings.freeTutorDailyLimit}
                onChange={(e) => setSettings({ ...settings, freeTutorDailyLimit: Number(e.target.value) || 20 })}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-[14px] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.enableInvestments}
              onChange={(e) => setSettings({ ...settings, enableInvestments: e.target.checked })}
              className="w-4 h-4 accent-[#1E4D3B]"
            />
            <span>Enable HR Investments module</span>
          </label>
          <label className="flex items-center gap-2.5 text-[14px] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.enableTravelDeals}
              onChange={(e) => setSettings({ ...settings, enableTravelDeals: e.target.checked })}
              className="w-4 h-4 accent-[#1E4D3B]"
            />
            <span>Enable HR Travel Deals module</span>
          </label>

          <Button type="submit" variant="primary">
            Save settings
          </Button>
        </form>
      </Card>
    </AppShell>
  );
};
