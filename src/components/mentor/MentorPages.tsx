import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircleQuestion,
  Play,
  Star,
  UserCheck,
  Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNgn } from '../../utils/prdLogic';
import {
  AlertStrip,
  AppShell,
  Button,
  Card,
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

function useMentorContext() {
  const { state, currentUser } = useApp();
  const mentor =
    state.mentors.find((m) => m.name === currentUser.name) ??
    state.mentors.find((m) => m.userId === 'mentor-ifeoma') ??
    state.mentors[0];
  const sessions = state.sessions.filter((s) => s.mentorId === mentor?.userId);
  const submissions = state.submissions.filter((s) => s.mentorId === mentor?.userId);
  const questions = state.escalatedQuestions.filter((q) => q.mentorId === mentor?.userId);
  const mentees = state.enrollments
    .filter((e) => e.primaryMentorId === mentor?.userId)
    .map((e) => ({
      id: e.learnerId,
      enrollment: e,
      user: state.users.find((u) => u.id === e.learnerId),
    }))
    .filter((m) => Boolean(m.user));

  return { mentor, sessions, submissions, questions, mentees };
}

// MEN-01 · template: Dashboard
export const MentorTodayPage: React.FC = () => {
  const { navigate, hideMoney } = useApp();
  const { mentor, sessions, submissions, questions, mentees } = useMentorContext();

  const upcomingSessions = sessions.filter((s) => s.status === 'scheduled' || s.status === 'live');
  const pendingReviews = submissions.filter((s) => s.status === 'submitted' || s.status === 'in_review');
  const openQuestions = questions.filter((q) => q.status === 'open');
  const stuckMentees = mentees.filter((m) => m.enrollment.missedSessionsCount > 0 || m.enrollment.progressPct < 35);
  const completedCount = sessions.filter((s) => s.status === 'completed').length;
  const monthlyEarnings = (completedCount + 6) * (mentor?.ratePerSessionNgn ?? 12500);

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[{ label: 'Mentor' }, { label: 'Today' }]}
      pageTitle={`Good day, ${mentor?.name.split(' ')[0] ?? 'Mentor'}`}
      pageMeta={`${mentor?.title ?? 'Mentor'} · ${mentor?.company ?? ''}`}
      primaryAction={{ label: 'Open review queue', onClick: () => navigate('/mentor/reviews') }}
      secondaryAction={{ label: 'Manage schedule', onClick: () => navigate('/mentor/schedule') }}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard
            icon="calendar"
            title="Upcoming sessions"
            value={`${upcomingSessions.length}`}
            caption="Today and this week"
            actionLabel="Schedule"
            onAction={() => navigate('/mentor/schedule')}
          />
          <StatCard
            icon="clipboard-check"
            title="Pending reviews"
            value={`${pendingReviews.length}`}
            status={pendingReviews.length > 0 ? { tone: 'warning', label: 'Due within 48h' } : { tone: 'success', label: 'Clear' }}
            actionLabel="Grade queue"
            onAction={() => navigate('/mentor/reviews')}
          />
          <StatCard
            icon="message-circle"
            title="Open questions"
            value={`${openQuestions.length}`}
            status={openQuestions.length > 0 ? { tone: 'info', label: '24h SLA' } : { tone: 'success', label: 'Answered' }}
            actionLabel="Answer"
            onAction={() => navigate('/mentor/questions')}
          />
          <StatCard
            icon="wallet"
            title="Earned this month"
            value={formatNgn(monthlyEarnings, hideMoney)}
            caption={`${mentor?.rating ?? 4.9} average rating`}
            actionLabel="Earnings"
            onAction={() => navigate('/mentor/earnings')}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Upcoming sessions" actionLabel="All sessions" onAction={() => navigate('/mentor/schedule')}>
            {upcomingSessions.length === 0 ? (
              <EmptyState icon="calendar" title="No upcoming sessions" body="New learner bookings will appear here." />
            ) : (
              <div className="divide-y divide-[#EFF1F0]">
                {upcomingSessions.map((ses) => {
                  const learner = useApp().state.users.find((u) => u.id === ses.learnerId);
                  return (
                    <div key={ses.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-[15px] font-medium text-[#081611]">{ses.title}</div>
                        <div className="text-[13px] text-[#4B5753]">
                          {learner?.name ?? 'Learner'} · {ses.durationMin} min · {new Date(ses.start).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="secondary" size="sm" onClick={() => navigate(`/mentor/sessions/${ses.id}`)}>
                          Prep
                        </Button>
                        <Button variant="primary" size="sm" onClick={() => navigate(`/room/${ses.id}`)}>
                          Join
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card title="Mentees needing attention" actionLabel="All mentees" onAction={() => navigate('/mentor/mentees')}>
            {stuckMentees.length === 0 ? (
              <EmptyState icon="users" title="Everyone is on pace" body="No mentees have missed sessions or fallen behind." />
            ) : (
              <div className="divide-y divide-[#EFF1F0]">
                {stuckMentees.map((m) => (
                  <div key={m.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[15px] font-medium text-[#081611]">{m.user?.name}</div>
                      <div className="text-[13px] text-[#4B5753]">
                        Level {m.enrollment.currentLevel} · {m.enrollment.progressPct}% progress · {m.enrollment.missedSessionsCount} missed
                      </div>
                    </div>
                    <Button variant="secondary" size="sm" chevron onClick={() => navigate(`/mentor/mentees/${m.id}`)}>
                      Open
                    </Button>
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

// MEN-02 · template: Directory
export const MentorMenteesPage: React.FC = () => {
  const { state, navigate } = useApp();
  const { mentees } = useMentorContext();
  const [query, setQuery] = useState('');

  const rows = mentees.filter((m) => !query.trim() || m.user?.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[{ label: 'Mentor', route: '/mentor/home' }, { label: 'Mentees' }]}
      pageTitle="Your mentees"
      pageMeta={`${mentees.length} learners assigned to you`}
    >
      <div className="space-y-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search mentees by name..."
          className="w-full sm:w-80 h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
        />
        <DataTable
          rows={rows}
          onRowClick={(r) => navigate(`/mentor/mentees/${r.id}`)}
          emptyTitle="No mentees match"
          emptyBody="Clear your search to see all assigned learners."
          columns={[
            { key: 'name', header: 'Learner', render: (r) => r.user?.name ?? r.id },
            {
              key: 'track',
              header: 'Track',
              render: (r) => state.tracks.find((t) => t.id === r.enrollment.trackId)?.name ?? r.enrollment.trackId,
            },
            { key: 'level', header: 'Level', render: (r) => `Level ${r.enrollment.currentLevel}` },
            { key: 'progress', header: 'Progress', align: 'right', render: (r) => `${r.enrollment.progressPct}%` },
            {
              key: 'status',
              header: 'Pace',
              render: (r) => (
                <StatusPill
                  tone={r.enrollment.missedSessionsCount > 0 ? 'warning' : 'success'}
                  label={r.enrollment.missedSessionsCount > 0 ? `${r.enrollment.missedSessionsCount} missed` : 'On track'}
                />
              ),
            },
          ]}
        />
      </div>
    </AppShell>
  );
};

// MEN-03 · template: Detail
export const MentorMenteeDetailPage: React.FC<{ learnerId: string }> = ({ learnerId }) => {
  const { state, setState, navigate, pushNotification, showToast } = useApp();
  const learner = state.users.find((u) => u.id === learnerId) ?? state.users[0];
  const enrollment = state.enrollments.find((e) => e.learnerId === learner?.id) ?? state.enrollments[0];
  const track = state.tracks.find((t) => t.id === enrollment?.trackId) ?? state.tracks[0];
  const learnerSubmissions = state.submissions.filter((s) => s.learnerId === learner?.id);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDue, setAssignDue] = useState('2026-12-20');
  const [endorseOpen, setEndorseOpen] = useState(false);
  const [endorseQuote, setEndorseQuote] = useState(
    `${learner?.name.split(' ')[0]} consistently delivers structured UI flows with strong accessibility awareness and clear reasoning.`
  );

  const handleAssignWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim() || !enrollment) return;
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((en) =>
        en.id === enrollment.id
          ? {
              ...en,
              assignedItems: [
                {
                  id: `asg-${Date.now()}`,
                  title: assignTitle.trim(),
                  dueDate: assignDue,
                  assignedBy: 'Ifeoma Adeyemi',
                  done: false,
                },
                ...en.assignedItems,
              ],
            }
          : en
      ),
    }));
    pushNotification({
      userId: learner.id,
      category: 'Learning',
      text: `Your mentor assigned '${assignTitle.trim()}' (due ${assignDue})`,
      deepLink: '/app/home',
    });
    setAssignTitle('');
    setAssignModalOpen(false);
    showToast('Task assigned and learner notified.');
  };

  const handleEndorse = () => {
    setState((prev) => ({
      ...prev,
      talentProfiles: prev.talentProfiles.map((tp) =>
        tp.learnerId === learner.id
          ? {
              ...tp,
              endorsement: {
                quote: endorseQuote.trim(),
                mentorName: 'Ifeoma Adeyemi',
                mentorRole: 'Senior Product Designer · Paystack',
              },
            }
          : tp
      ),
    }));
    setEndorseOpen(false);
    showToast(`Endorsement published to ${learner.name}'s Talent Profile.`);
  };

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[
        { label: 'Mentor', route: '/mentor/home' },
        { label: 'Mentees', route: '/mentor/mentees' },
        { label: learner.name },
      ]}
      pageTitle={learner.name}
      pageMeta={`${track.name} · Level ${enrollment?.currentLevel ?? 1} · ${enrollment?.progressPct ?? 0}% complete`}
      primaryAction={{ label: 'Assign work', onClick: () => setAssignModalOpen(true) }}
      secondaryAction={{ label: 'Endorse for hire', onClick: () => setEndorseOpen(true) }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Progress & assigned work">
            <ProgressBar valuePct={enrollment?.progressPct ?? 0} label={`Level ${enrollment?.currentLevel ?? 1} progress`} height="md" />
            <div className="mt-5 divide-y divide-[#EFF1F0]">
              {(enrollment?.assignedItems ?? []).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[14px] font-medium text-[#081611]">{item.title}</div>
                    <div className="text-[12px] text-[#4B5753]">Due {item.dueDate}</div>
                  </div>
                  <StatusPill tone={item.done ? 'success' : 'warning'} label={item.done ? 'Done' : 'Pending'} />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Project submissions">
            {learnerSubmissions.length === 0 ? (
              <EmptyState icon="folder-check" title="No submissions yet" body="Submissions from this learner will appear here." />
            ) : (
              <div className="divide-y divide-[#EFF1F0]">
                {learnerSubmissions.map((sub) => (
                  <div key={sub.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[14px] font-medium text-[#081611]">{sub.projectTitle}</div>
                      <div className="text-[12px] text-[#4B5753]">Submitted {sub.submittedAt}</div>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => navigate(`/mentor/reviews/${sub.id}`)}>
                      Review
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Tutor insights">
            {enrollment?.shareTutorWithMentor ? (
              <div className="space-y-2 text-[14px] text-[#4B5753]">
                <p className="text-[#081611] font-medium">Recent topic focus</p>
                <p>Asked 2 questions about visual hierarchy spacing tokens and mobile payslip disclosure patterns.</p>
              </div>
            ) : (
              <p className="text-[14px] text-[#4B5753]">
                Learner kept Tutor chats private in their Settings.
              </p>
            )}
          </Card>
        </div>
      </div>

      <Modal open={assignModalOpen} onClose={() => setAssignModalOpen(false)} title={`Assign work to ${learner.name}`}>
        <form onSubmit={handleAssignWork} className="space-y-4">
          <div>
            <label htmlFor="assign-title" className="block text-[13px] font-medium mb-1">
              Task title
            </label>
            <input
              id="assign-title"
              value={assignTitle}
              onChange={(e) => setAssignTitle(e.target.value)}
              placeholder="e.g. Revise mobile spacing on checkout screen"
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div>
            <label htmlFor="assign-due" className="block text-[13px] font-medium mb-1">
              Due date
            </label>
            <input
              id="assign-due"
              type="date"
              value={assignDue}
              onChange={(e) => setAssignDue(e.target.value)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!assignTitle.trim()}>
              Assign
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={endorseOpen}
        onClose={() => setEndorseOpen(false)}
        title={`Endorse ${learner.name} for hire`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEndorseOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleEndorse}>
              Publish endorsement
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-[13px] text-[#4B5753]">
            This quote appears on the learner's verified Talent Profile for employers.
          </p>
          <textarea
            rows={4}
            value={endorseQuote}
            onChange={(e) => setEndorseQuote(e.target.value)}
            className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
          />
        </div>
      </Modal>
    </AppShell>
  );
};

// MEN-04 · template: Directory
export const MentorSchedulePage: React.FC = () => {
  const { state, setState, navigate, showToast } = useApp();
  const { mentor, sessions } = useMentorContext();
  const [newSlot, setNewSlot] = useState('Fri · 5:00 PM WAT');

  const isPaused = mentor?.status === 'paused';

  const togglePause = () => {
    setState((prev) => ({
      ...prev,
      mentors: prev.mentors.map((m) =>
        m.userId === mentor.userId ? { ...m, status: isPaused ? 'approved' : 'paused' } : m
      ),
    }));
    showToast(isPaused ? 'Bookings resumed.' : 'New bookings paused.');
  };

  const addSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlot.trim()) return;
    setState((prev) => ({
      ...prev,
      mentors: prev.mentors.map((m) =>
        m.userId === mentor.userId && !m.availabilitySlots.includes(newSlot.trim())
          ? { ...m, availabilitySlots: [...m.availabilitySlots, newSlot.trim()] }
          : m
      ),
    }));
    setNewSlot('');
    showToast('Availability slot added.');
  };

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[{ label: 'Mentor', route: '/mentor/home' }, { label: 'Schedule' }]}
      pageTitle="Schedule & availability"
      pageMeta={`${sessions.length} total sessions · Timezone ${mentor?.timezone ?? 'WAT'}`}
      primaryAction={{
        label: isPaused ? 'Resume bookings' : 'Pause bookings',
        onClick: togglePause,
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DataTable
            rows={sessions}
            onRowClick={(r) => navigate(`/mentor/sessions/${r.id}`)}
            columns={[
              { key: 'title', header: 'Session', render: (r) => r.title },
              {
                key: 'learner',
                header: 'Learner',
                render: (r) => state.users.find((u) => u.id === r.learnerId)?.name ?? 'Learner',
              },
              { key: 'duration', header: 'Duration', render: (r) => `${r.durationMin} min` },
              {
                key: 'status',
                header: 'Status',
                render: (r) => (
                  <StatusPill
                    tone={r.status === 'completed' ? 'success' : r.status === 'missed' ? 'danger' : 'info'}
                    label={r.status}
                  />
                ),
              },
            ]}
          />
        </div>

        <Card title="Weekly open slots">
          <div className="space-y-2 mb-4">
            {(mentor?.availabilitySlots ?? []).map((slot) => (
              <div key={slot} className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#F7F8F7] text-[13px]">
                <span>{slot}</span>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      mentors: prev.mentors.map((m) =>
                        m.userId === mentor.userId
                          ? { ...m, availabilitySlots: m.availabilitySlots.filter((s) => s !== slot) }
                          : m
                      ),
                    }))
                  }
                  className="text-[#B42318] text-[12px] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={addSlot} className="flex gap-2">
            <input
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              placeholder="e.g. Wed · 6:00 PM WAT"
              className="flex-1 h-9 px-2.5 rounded-[8px] border border-[#E4E7E5] text-[13px]"
            />
            <Button type="submit" variant="secondary" size="sm">
              Add
            </Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
};

// MEN-05 · template: Detail
export const MentorSessionPrepPage: React.FC<{ sessionId: string }> = ({ sessionId }) => {
  const { state, setState, navigate, showToast } = useApp();
  const session = state.sessions.find((s) => s.id === sessionId) ?? state.sessions[0];
  const learner = state.users.find((u) => u.id === session?.learnerId);
  const [notes, setNotes] = useState(session?.notes ?? '');

  if (!session) {
    return (
      <AppShell
        area="mentor"
        breadcrumbs={[{ label: 'Mentor', route: '/mentor/home' }, { label: 'Schedule', route: '/mentor/schedule' }]}
        pageTitle="Session not found"
      >
        <EmptyState title="Session unavailable" body="Return to Schedule." actionLabel="Back" onAction={() => navigate('/mentor/schedule')} />
      </AppShell>
    );
  }

  const markStatus = (status: 'completed' | 'missed') => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => (s.id === session.id ? { ...s, status, notes } : s)),
      enrollments:
        status === 'missed'
          ? prev.enrollments.map((e) =>
              e.learnerId === session.learnerId
                ? { ...e, missedSessionsCount: e.missedSessionsCount + 1 }
                : e
            )
          : prev.enrollments,
    }));
    showToast(status === 'completed' ? 'Session marked as complete.' : 'Session marked as missed.');
  };

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[
        { label: 'Mentor', route: '/mentor/home' },
        { label: 'Schedule', route: '/mentor/schedule' },
        { label: session.title },
      ]}
      pageTitle={session.title}
      pageMeta={`${learner?.name ?? 'Learner'} · ${session.durationMin} min`}
      primaryAction={{ label: 'Join video room', onClick: () => navigate(`/room/${session.id}`) }}
      secondaryAction={{ label: 'Mark as Checkpoint complete', onClick: () => markStatus('completed') }}
    >
      <div className="space-y-6 max-w-[780px]">
        <Card title="Agenda & preparation">
          <p className="text-[15px] text-[#081611]">{session.agenda}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <StatusPill tone={session.status === 'completed' ? 'success' : session.status === 'missed' ? 'danger' : 'info'} label={session.status} />
            <Button variant="ghost" size="sm" onClick={() => markStatus('missed')}>
              Mark as missed
            </Button>
          </div>
        </Card>

        <Card title="Private mentor notes">
          <textarea
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Record observations, action items, or readiness notes..."
            className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
          />
          <div className="mt-3 flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  sessions: prev.sessions.map((s) => (s.id === session.id ? { ...s, notes } : s)),
                }));
                showToast('Session notes saved.');
              }}
            >
              Save notes
            </Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

// MEN-06 · template: Directory
export const MentorReviewQueuePage: React.FC = () => {
  const { navigate } = useApp();
  const { submissions } = useMentorContext();
  const [tab, setTab] = useState<'pending' | 'graded'>('pending');

  const pending = submissions.filter((s) => s.status === 'submitted' || s.status === 'in_review');
  const graded = submissions.filter((s) => s.status === 'graded' || s.status === 'needs_revision');
  const rows = tab === 'pending' ? pending : graded;

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[{ label: 'Mentor', route: '/mentor/home' }, { label: 'Reviews' }]}
      pageTitle="Project review queue"
      pageMeta="48-hour SLA on all Level project submissions."
    >
      <div className="space-y-4">
        <Tabs
          value={tab}
          onChange={(v) => setTab(v as typeof tab)}
          tabs={[
            { value: 'pending', label: 'Pending review', count: pending.length },
            { value: 'graded', label: 'Reviewed', count: graded.length },
          ]}
        />

        <DataTable
          rows={rows}
          onRowClick={(r) => navigate(`/mentor/reviews/${r.id}`)}
          emptyTitle="Queue clear"
          emptyBody="No project submissions in this tab right now."
          columns={[
            { key: 'project', header: 'Project', render: (r) => r.projectTitle },
            { key: 'learner', header: 'Learner', render: (r) => r.learnerName },
            { key: 'submitted', header: 'Submitted', render: (r) => r.submittedAt },
            { key: 'due', header: 'Due by', render: (r) => r.dueBy },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <StatusPill
                  tone={
                    r.status === 'graded'
                      ? 'success'
                      : r.status === 'needs_revision'
                      ? 'danger'
                      : 'warning'
                  }
                  label={r.result || r.status.replace('_', ' ')}
                />
              ),
            },
          ]}
        />
      </div>
    </AppShell>
  );
};

// MEN-07 · template: Focus grading
export const MentorGradeSubmissionPage: React.FC<{ submissionId: string }> = ({ submissionId }) => {
  const { state, gradeSubmission, navigate } = useApp();
  const sub = state.submissions.find((s) => s.id === submissionId) ?? state.submissions[0];
  const assessment = state.assessments.find((a) => a.id === sub?.assessmentId);
  const criteria = assessment?.rubricCriteria ?? [
    { id: 'rc-1', title: 'Clarity & structure', target: 'Users can complete the primary flow without confusion.' },
    { id: 'rc-2', title: 'Edge & error states', target: 'Empty and invalid states include plain next-step guidance.' },
    { id: 'rc-3', title: 'Visual consistency', target: 'Spacing and type scale stay consistent across screens.' },
  ];

  const [scores, setScores] = useState<Record<string, { score: string; comment: string }>>(() => {
    const map: Record<string, { score: string; comment: string }> = {};
    criteria.forEach((c) => {
      const existing = sub?.rubricScores.find((r) => r.criterionId === c.id);
      map[c.id] = { score: existing?.score ?? 'Meets expectations', comment: existing?.comment ?? '' };
    });
    return map;
  });
  const [overallComment, setOverallComment] = useState(sub?.overallComment ?? '');

  if (!sub) {
    return (
      <AppShell
        area="mentor"
        breadcrumbs={[{ label: 'Mentor', route: '/mentor/home' }, { label: 'Reviews', route: '/mentor/reviews' }]}
        pageTitle="Submission not found"
      >
        <EmptyState title="Submission unavailable" body="Return to queue." actionLabel="Back" onAction={() => navigate('/mentor/reviews')} />
      </AppShell>
    );
  }

  const handleSubmit = (result: 'Meets expectations' | 'Exceeds expectations' | 'Needs revision') => {
    gradeSubmission({
      submissionId: sub.id,
      scores: criteria.map((c) => ({
        criterionId: c.id,
        label: c.title,
        score: scores[c.id]?.score ?? 'Meets expectations',
        comment: scores[c.id]?.comment ?? '',
      })),
      overallComment: overallComment.trim() || 'Reviewed against Level rubric.',
      result,
    });
    navigate('/mentor/reviews');
  };

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[
        { label: 'Mentor', route: '/mentor/home' },
        { label: 'Reviews', route: '/mentor/reviews' },
        { label: sub.learnerName },
      ]}
      pageTitle={`Review: ${sub.projectTitle}`}
      pageMeta={`${sub.learnerName} · Attempt #${sub.attemptNumber} · Due ${sub.dueBy}`}
      secondaryAction={{ label: 'Back to queue', onClick: () => navigate('/mentor/reviews') }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Learner submission">
          <div className="space-y-4 text-[14px]">
            <div>
              <div className="text-[12px] text-[#4B5753]">Submission note</div>
              <p className="mt-1 text-[#081611]">{sub.note}</p>
            </div>
            <div>
              <div className="text-[12px] text-[#4B5753]">Attached files</div>
              <ul className="mt-1 space-y-1">
                {sub.files.map((f) => (
                  <li key={f} className="px-3 py-2 rounded-[8px] bg-[#F7F8F7] border border-[#E4E7E5]">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-[12px] text-[#4B5753]">Links</div>
              <ul className="mt-1 space-y-1 text-[#1E4D3B]">
                {sub.links.map((l) => (
                  <li key={l} className="break-all">{l}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        <Card title="Rubric grading (CMP-RUBRIC)">
          <div className="space-y-5">
            {criteria.map((c) => (
              <div key={c.id} className="p-3.5 rounded-[10px] border border-[#E4E7E5] space-y-2.5">
                <div>
                  <div className="text-[14px] font-medium text-[#081611]">{c.title}</div>
                  <div className="text-[12px] text-[#4B5753]">{c.target}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Exceeds expectations', 'Meets expectations', 'Needs revision'].map((rating) => (
                    <FilterChip
                      key={rating}
                      label={rating}
                      selected={scores[c.id]?.score === rating}
                      onClick={() =>
                        setScores((prev) => ({ ...prev, [c.id]: { ...prev[c.id], score: rating } }))
                      }
                    />
                  ))}
                </div>
                <input
                  value={scores[c.id]?.comment ?? ''}
                  onChange={(e) =>
                    setScores((prev) => ({
                      ...prev,
                      [c.id]: { ...prev[c.id], comment: e.target.value },
                    }))
                  }
                  placeholder="Optional feedback on this criterion..."
                  className="w-full h-9 px-2.5 rounded-[8px] border border-[#E4E7E5] text-[13px]"
                />
              </div>
            ))}

            <div>
              <label htmlFor="overall-review-note" className="block text-[13px] font-medium text-[#081611] mb-1">
                Overall summary
              </label>
              <textarea
                id="overall-review-note"
                rows={3}
                value={overallComment}
                onChange={(e) => setOverallComment(e.target.value)}
                placeholder="Summarize what worked well and what to refine next..."
                className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2.5">
              <Button variant="secondary" onClick={() => handleSubmit('Needs revision')}>
                Request resubmission
              </Button>
              <Button variant="primary" onClick={() => handleSubmit('Meets expectations')}>
                Approve & pass
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

// MEN-08 · template: Directory
export const MentorQuestionsPage: React.FC = () => {
  const { replyEscalatedQuestion, navigate } = useApp();
  const { questions } = useMentorContext();
  const [tab, setTab] = useState<'open' | 'answered'>('open');
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const visible = questions.filter((q) => q.status === tab);

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[{ label: 'Mentor', route: '/mentor/home' }, { label: 'Questions' }]}
      pageTitle="Escalated learner questions"
      pageMeta="Sent from Tutor when a learner gets stuck. Reply within 24 hours."
    >
      <div className="space-y-4 max-w-[820px]">
        <Tabs
          value={tab}
          onChange={(v) => setTab(v as typeof tab)}
          tabs={[
            { value: 'open', label: 'Open', count: questions.filter((q) => q.status === 'open').length },
            { value: 'answered', label: 'Answered', count: questions.filter((q) => q.status === 'answered').length },
          ]}
        />

        {visible.length === 0 ? (
          <Card>
            <EmptyState
              icon="message-circle"
              title="No questions here"
              body="Questions escalated from Tutor by your mentees appear here."
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {visible.map((q) => (
              <Card key={q.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[15px] font-medium text-[#081611]">{q.learnerName}</span>
                    <span className="text-[13px] text-[#4B5753]"> · {q.lessonTitle}</span>
                  </div>
                  <StatusPill tone={q.status === 'open' ? 'warning' : 'success'} label={q.status === 'open' ? '24h SLA' : 'Answered'} />
                </div>
                <p className="text-[15px] text-[#081611]">{q.text}</p>
                {q.tutorTranscript && (
                  <div className="mt-3 p-3 rounded-[8px] bg-[#F7F8F7] text-[12px] text-[#4B5753]">
                    Tutor summary: {q.tutorTranscript}
                  </div>
                )}

                {q.status === 'open' ? (
                  <div className="mt-4 space-y-2.5">
                    <textarea
                      rows={2}
                      value={drafts[q.id] ?? ''}
                      onChange={(e) => setDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Write a plain explanation or concrete tip..."
                      className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                    />
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" size="sm" onClick={() => navigate('/mentor/schedule')}>
                        Suggest a session
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!(drafts[q.id] ?? '').trim()}
                        onClick={() => replyEscalatedQuestion(q.id, drafts[q.id] ?? '')}
                      >
                        Send reply
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 p-3 rounded-[8px] bg-[#E8F5EE] text-[14px] text-[#081611]">
                    Your reply: {q.reply}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};

// MEN-09 · template: Dashboard
export const MentorEarningsPage: React.FC = () => {
  const { hideMoney } = useApp();
  const { mentor, sessions } = useMentorContext();
  const completedCount = sessions.filter((s) => s.status === 'completed').length + 6;
  const rate = mentor?.ratePerSessionNgn ?? 12500;

  const payouts = [
    { id: 'mp-1', period: 'November 2026', sessions: 14, amountNgn: 14 * rate, status: 'Paid' },
    { id: 'mp-2', period: 'October 2026', sessions: 11, amountNgn: 11 * rate, status: 'Paid' },
  ];

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[{ label: 'Mentor', route: '/mentor/home' }, { label: 'Earnings' }]}
      pageTitle="Mentor earnings"
      pageMeta="Payouts settle monthly to your registered bank account."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard icon="wallet" title="This month (est.)" value={formatNgn(completedCount * rate, hideMoney)} />
          <StatCard icon="calendar" title="Sessions completed" value={`${completedCount}`} />
          <StatCard icon="trending-up" title="Session rate" value={formatNgn(rate, hideMoney)} />
        </div>

        <DataTable
          rows={payouts}
          columns={[
            { key: 'period', header: 'Period', render: (r) => r.period },
            { key: 'sessions', header: 'Sessions', align: 'right', render: (r) => `${r.sessions}` },
            { key: 'amount', header: 'Payout', align: 'right', render: (r) => <MoneyDisplay amountNgn={r.amountNgn} /> },
            { key: 'status', header: 'Status', render: (r) => <StatusPill tone="success" label={r.status} /> },
          ]}
        />
      </div>
    </AppShell>
  );
};

// MEN-10 · template: Settings
export const MentorProfileEditorPage: React.FC = () => {
  const { setState, showToast } = useApp();
  const { mentor } = useMentorContext();
  const [title, setTitle] = useState(mentor?.title ?? '');
  const [company, setCompany] = useState(mentor?.company ?? '');
  const [bio, setBio] = useState(mentor?.bio ?? '');
  const [rate, setRate] = useState(mentor?.ratePerSessionNgn ?? 12500);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      mentors: prev.mentors.map((m) =>
        m.userId === mentor.userId
          ? { ...m, title: title.trim(), company: company.trim(), bio: bio.trim(), ratePerSessionNgn: rate }
          : m
      ),
    }));
    showToast('Mentor profile updated.');
  };

  return (
    <AppShell
      area="mentor"
      breadcrumbs={[{ label: 'Mentor', route: '/mentor/home' }, { label: 'Profile' }]}
      pageTitle="Public mentor profile"
      pageMeta="Shown to learners choosing a primary mentor or booking extra sessions."
    >
      <Card className="max-w-[640px]">
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium mb-1">Role title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1">Company</label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1">Session rate (NGN)</label>
            <input
              type="number"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value) || 0)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px] tabular-nums"
            />
          </div>
          <Button type="submit" variant="primary">
            Save profile
          </Button>
        </form>
      </Card>
    </AppShell>
  );
};
