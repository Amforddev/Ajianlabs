import React, { useState } from 'react';
import {
  Bell,
  Flag,
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  Send,
  Star,
  Video,
  VideoOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppArea, UserRole } from '../../types/prd';
import {
  AppShell,
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  FilterChip,
  Modal,
  StatusPill,
  Tabs,
} from '../ui/DesignSystem';

function detectAreaFromPath(pathname: string): Exclude<AppArea, 'public'> {
  if (pathname.startsWith('/hr')) return 'hr';
  if (pathname.startsWith('/mentor')) return 'mentor';
  if (pathname.startsWith('/employer')) return 'employer';
  if (pathname.startsWith('/admin')) return 'admin';
  return 'learner';
}

// SHR-01 · template: Focus video room
export const LiveRoomPage: React.FC<{ sessionId: string }> = ({ sessionId }) => {
  const { state, setState, navigate, currentUser, showToast } = useApp();
  const session = state.sessions.find((s) => s.id === sessionId);
  const interview = state.interviews.find((i) => i.id === sessionId);

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [sideTab, setSideTab] = useState<'chat' | 'agenda' | 'notes'>('agenda');
  const [roomNotes, setRoomNotes] = useState(session?.notes ?? '');
  const [chatMsg, setChatMsg] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { id: 'rc-1', sender: 'Host', text: 'Welcome to the room. Feel free to share your screen whenever ready.' },
  ]);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  const roomTitle = session?.title ?? interview?.jobTitle ?? 'Live Session Room';
  const partnerName = session
    ? currentUser.roles.includes('mentor')
      ? state.users.find((u) => u.id === session.learnerId)?.name ?? 'Learner'
      : state.mentors.find((m) => m.userId === session.mentorId)?.name ?? 'Mentor'
    : interview?.learnerName ?? 'Candidate';

  const returnPath = currentUser.roles.includes('mentor')
    ? '/mentor/schedule'
    : currentUser.roles.includes('employer')
    ? '/employer/interviews'
    : '/app/sessions';

  const handleEndCall = () => {
    if (session && !currentUser.roles.includes('mentor')) {
      setRatingModalOpen(true);
      return;
    }
    if (session) {
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => (s.id === session.id ? { ...s, status: 'completed', notes: roomNotes } : s)),
      }));
    }
    navigate(returnPath);
  };

  return (
    <div className="min-h-screen bg-[#081611] text-white flex flex-col">
      <header className="h-14 px-6 border-b border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-2.5 h-2.5 rounded-full bg-[#1E7A4C] shrink-0" />
          <span className="text-[15px] font-medium truncate">{roomTitle}</span>
          <span className="hidden sm:inline text-[13px] text-white/60">with {partnerName}</span>
        </div>
        <Button variant="danger" size="sm" onClick={handleEndCall}>
          <PhoneOff className="w-4 h-4" />
          End call
        </Button>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 p-6 flex flex-col justify-between gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 items-center">
            <div className="aspect-video rounded-[12px] bg-[#0E261E] border border-white/15 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-[#1E4D3B] text-white text-[20px] font-semibold flex items-center justify-center mb-3">
                {partnerName.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-[16px] font-medium">{partnerName}</div>
              <div className="text-[12px] text-white/65 mt-1">Audio & video connected</div>
            </div>

            <div className="aspect-video rounded-[12px] bg-[#0E261E] border border-white/15 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-white/10 text-white text-[20px] font-semibold flex items-center justify-center mb-3">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-[16px] font-medium">{currentUser.name} (You)</div>
              <div className="text-[12px] text-white/65 mt-1">
                {camOn ? 'Camera on' : 'Camera off'} · {micOn ? 'Mic on' : 'Muted'}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setMicOn((v) => !v)}
              className={`h-11 px-4 rounded-full text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer ${
                micOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-[#B42318] text-white'
              }`}
            >
              {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              <span>{micOn ? 'Mute' : 'Unmute'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCamOn((v) => !v)}
              className={`h-11 px-4 rounded-full text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer ${
                camOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-[#B42318] text-white'
              }`}
            >
              {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              <span>{camOn ? 'Stop video' : 'Start video'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSharing((v) => !v);
                showToast(sharing ? 'Stopped screen sharing.' : 'Screen sharing active.');
              }}
              className={`h-11 px-4 rounded-full text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer ${
                sharing ? 'bg-[#F5F378] text-[#081611]' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Monitor className="w-4 h-4" />
              <span>{sharing ? 'Sharing screen' : 'Share screen'}</span>
            </button>
          </div>
        </div>

        <aside className="bg-white text-[#081611] border-l border-[#E4E7E5] flex flex-col">
          <div className="p-4 border-b border-[#E4E7E5]">
            <Tabs
              value={sideTab}
              onChange={(v) => setSideTab(v as typeof sideTab)}
              tabs={[
                { value: 'agenda', label: 'Agenda' },
                { value: 'chat', label: 'Chat' },
                { value: 'notes', label: 'Notes' },
              ]}
            />
          </div>

          <div className="flex-1 p-4 overflow-y-auto">
            {sideTab === 'agenda' && (
              <div className="space-y-3 text-[14px]">
                <div className="font-medium text-[#081611]">Session agenda</div>
                <p className="text-[#4B5753]">
                  {session?.agenda ?? `Structured interview for ${interview?.jobTitle ?? 'role'}.`}
                </p>
              </div>
            )}

            {sideTab === 'chat' && (
              <div className="flex flex-col h-full justify-between gap-3">
                <div className="space-y-3">
                  {chatMessages.map((m) => (
                    <div key={m.id} className="p-2.5 rounded-[8px] bg-[#F7F8F7] text-[13px]">
                      <div className="font-medium text-[#081611]">{m.sender}</div>
                      <div className="text-[#4B5753] mt-0.5">{m.text}</div>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!chatMsg.trim()) return;
                    setChatMessages((prev) => [
                      ...prev,
                      { id: `rc-${Date.now()}`, sender: currentUser.name, text: chatMsg.trim() },
                    ]);
                    setChatMsg('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={chatMsg}
                    onChange={(e) => setChatMsg(e.target.value)}
                    placeholder="Send message in room..."
                    className="flex-1 h-9 px-3 rounded-[8px] border border-[#E4E7E5] text-[13px]"
                  />
                  <Button type="submit" variant="primary" size="sm">
                    Send
                  </Button>
                </form>
              </div>
            )}

            {sideTab === 'notes' && (
              <textarea
                rows={10}
                value={roomNotes}
                onChange={(e) => setRoomNotes(e.target.value)}
                placeholder="Write shared action items or personal takeaways..."
                className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
              />
            )}
          </div>
        </aside>
      </div>

      <Modal
        open={ratingModalOpen}
        onClose={() => {
          setRatingModalOpen(false);
          navigate(returnPath);
        }}
        title="Rate your session"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setRatingModalOpen(false);
                navigate(returnPath);
              }}
            >
              Skip
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (session) {
                  setState((prev) => ({
                    ...prev,
                    sessions: prev.sessions.map((s) =>
                      s.id === session.id
                        ? { ...s, status: 'completed', rating, ratingComment, notes: roomNotes }
                        : s
                    ),
                  }));
                }
                showToast('Thanks for rating your session.');
                setRatingModalOpen(false);
                navigate(returnPath);
              }}
            >
              Submit rating
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`Rate ${n} stars`}
                onClick={() => setRating(n)}
                className={`w-10 h-10 rounded-[8px] border flex items-center justify-center cursor-pointer ${
                  n <= rating ? 'bg-[#1E4D3B] border-[#1E4D3B] text-white' : 'border-[#E4E7E5] text-[#4B5753]'
                }`}
              >
                <Star className="w-4 h-4" />
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={ratingComment}
            onChange={(e) => setRatingComment(e.target.value)}
            placeholder="Optional feedback on what helped most..."
            className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
          />
        </div>
      </Modal>
    </div>
  );
};

// SHR-02 · template: Two-column messages
export const MessagesPage: React.FC = () => {
  const { state, setState, pathname, currentUser, showToast } = useApp();
  const area = detectAreaFromPath(pathname);
  const [selectedThreadId, setSelectedThreadId] = useState(state.threads[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const [reportConfirm, setReportConfirm] = useState(false);

  const activeThread = state.threads.find((t) => t.id === selectedThreadId) ?? state.threads[0];

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeThread || activeThread.blocked) return;
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              unread: false,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderId: currentUser.id,
                  text: draft.trim(),
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : t
      ),
    }));
    setDraft('');
  };

  return (
    <AppShell
      area={area}
      breadcrumbs={[{ label: 'Messages' }]}
      pageTitle="Messages"
      pageMeta="Direct conversations with mentors, candidates, and employers."
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[520px]">
        <Card padding="none" className="overflow-hidden">
          <div className="divide-y divide-[#EFF1F0]">
            {state.threads.map((thr) => (
              <button
                key={thr.id}
                type="button"
                onClick={() => {
                  setSelectedThreadId(thr.id);
                  setState((prev) => ({
                    ...prev,
                    threads: prev.threads.map((t) => (t.id === thr.id ? { ...t, unread: false } : t)),
                  }));
                }}
                className={`w-full p-4 text-left flex items-center gap-3 cursor-pointer ${
                  thr.id === activeThread?.id ? 'bg-[#EFF1F0]' : 'hover:bg-[#EFF1F0]/50'
                }`}
              >
                <img
                  src={thr.otherAvatar}
                  alt={thr.otherName}
                  className="w-10 h-10 rounded-full object-cover shrink-0 bg-[#EFF1F0]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-medium text-[#081611] truncate">{thr.otherName}</span>
                    {thr.unread && <span className="w-2 h-2 rounded-full bg-[#1E4D3B]" />}
                  </div>
                  <div className="text-[12px] text-[#4B5753] truncate">{thr.otherRole}</div>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card padding="none" className="md:col-span-2 flex flex-col justify-between overflow-hidden">
          {!activeThread ? (
            <EmptyState title="No messages yet" body="Conversations with mentors and employers start here." />
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-[#E4E7E5] flex items-center justify-between gap-3">
                <div>
                  <div className="text-[15px] font-medium text-[#081611]">{activeThread.otherName}</div>
                  <div className="text-[12px] text-[#4B5753]">
                    {activeThread.contextChip || activeThread.otherRole}
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setReportConfirm(true)}>
                  <Flag className="w-3.5 h-3.5" />
                  Report / Block
                </Button>
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                {activeThread.messages.map((m) => {
                  const isMine = m.senderId === currentUser.id;
                  return (
                    <div key={m.id} className={isMine ? 'flex justify-end' : 'flex justify-start'}>
                      <div
                        className={`max-w-[78%] rounded-[12px] px-4 py-2.5 text-[14px] ${
                          isMine ? 'bg-[#1E4D3B] text-white' : 'bg-[#EFF1F0] text-[#081611]'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={sendMessage} className="p-4 border-t border-[#E4E7E5] flex gap-2">
                <input
                  value={draft}
                  disabled={activeThread.blocked}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={activeThread.blocked ? 'Conversation blocked' : 'Write a message...'}
                  className="flex-1 h-10 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                />
                <Button type="submit" variant="primary" disabled={!draft.trim() || activeThread.blocked}>
                  <Send className="w-4 h-4" />
                  Send
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>

      <ConfirmModal
        open={reportConfirm}
        onClose={() => setReportConfirm(false)}
        title={`Block and report ${activeThread?.otherName ?? 'user'}?`}
        body="This blocks new messages in this thread and sends a safety report to the Ajian Labs moderation team."
        cancelLabel="Cancel"
        confirmLabel="Block and report"
        onConfirm={() => {
          if (activeThread) {
            setState((prev) => ({
              ...prev,
              threads: prev.threads.map((t) => (t.id === activeThread.id ? { ...t, blocked: true } : t)),
              moderationReports: [
                {
                  id: `mod-${Date.now()}`,
                  type: 'Message',
                  reportedItem: `Thread with ${activeThread.otherName}`,
                  reporterName: currentUser.name,
                  reason: 'Reported by user from Messages.',
                  date: new Date().toISOString().slice(0, 10),
                  status: 'open',
                },
                ...prev.moderationReports,
              ],
            }));
            showToast('User blocked and report submitted.');
          }
        }}
      />
    </AppShell>
  );
};

// SHR-03 · template: Directory
export const NotificationsPage: React.FC = () => {
  const { state, setState, pathname, navigate, currentUser, showToast } = useApp();
  const area = detectAreaFromPath(pathname);
  const [cat, setCat] = useState<'All' | 'Learning' | 'Sessions' | 'Career' | 'HR'>('All');

  const items = state.notifications.filter(
    (n) => (n.userId === currentUser.id || n.userId === 'user-tolu') && (cat === 'All' || n.category === cat)
  );

  const markAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read.');
  };

  return (
    <AppShell
      area={area}
      breadcrumbs={[{ label: 'Notifications' }]}
      pageTitle="Notifications"
      pageMeta="Updates across sessions, grades, career offers, and payroll."
      primaryAction={{ label: 'Mark all read', onClick: markAllRead }}
    >
      <div className="space-y-4 max-w-[780px]">
        <div className="flex flex-wrap gap-2">
          {(['All', 'Learning', 'Sessions', 'Career', 'HR'] as const).map((c) => (
            <FilterChip key={c} label={c} selected={cat === c} onClick={() => setCat(c)} />
          ))}
        </div>

        <Card padding="none">
          {items.length === 0 ? (
            <EmptyState icon="bell" title="All caught up" body="No notifications in this category." />
          ) : (
            <div className="divide-y divide-[#EFF1F0]">
              {items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setState((prev) => ({
                      ...prev,
                      notifications: prev.notifications.map((item) =>
                        item.id === n.id ? { ...item, read: true } : item
                      ),
                    }));
                    navigate(n.deepLink);
                  }}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#EFF1F0]/50 cursor-pointer"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? 'bg-transparent' : 'bg-[#1E4D3B]'}`}
                    />
                    <div>
                      <div className={`text-[14px] ${n.read ? 'text-[#4B5753]' : 'font-medium text-[#081611]'}`}>
                        {n.text}
                      </div>
                      <div className="text-[12px] text-[#838A88] mt-0.5">{n.category}</div>
                    </div>
                  </div>
                  <StatusPill tone="neutral" label={n.read ? 'Read' : 'New'} />
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
};

// SHR-04 · template: Settings
export const AccountSettingsPage: React.FC = () => {
  const { state, setState, pathname, currentUser, showToast, resetDemoData } = useApp();
  const area = detectAreaFromPath(pathname);
  const enrollment = state.enrollments.find((e) => e.learnerId === currentUser.id);
  const [name, setName] = useState(currentUser.name);
  const [timezone, setTimezone] = useState(currentUser.timezone);
  const [shareTutor, setShareTutor] = useState(enrollment?.shareTutorWithMentor ?? true);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, name: name.trim() || u.name, timezone } : u)),
      enrollments: prev.enrollments.map((en) =>
        en.learnerId === currentUser.id ? { ...en, shareTutorWithMentor: shareTutor } : en
      ),
    }));
    showToast('Account settings saved.');
  };

  return (
    <AppShell
      area={area}
      breadcrumbs={[{ label: 'Settings' }]}
      pageTitle="Account settings"
      pageMeta="Manage your display name, timezone, and Tutor privacy."
      secondaryAction={{ label: 'Reset demo data', onClick: () => setResetConfirmOpen(true) }}
    >
      <Card className="max-w-[600px]">
        <form onSubmit={saveSettings} className="space-y-4">
          <div>
            <label htmlFor="set-name" className="block text-[13px] font-medium mb-1">
              Full name
            </label>
            <input
              id="set-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
            />
          </div>
          <div>
            <label htmlFor="set-tz" className="block text-[13px] font-medium mb-1">
              Timezone
            </label>
            <select
              id="set-tz"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
            >
              <option value="WAT">West Africa Time (WAT · UTC+1)</option>
              <option value="GMT">Greenwich Mean Time (GMT · UTC+0)</option>
              <option value="EAT">East Africa Time (EAT · UTC+3)</option>
            </select>
          </div>
          {enrollment && (
            <label className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[#F7F8F7] border border-[#E4E7E5] cursor-pointer">
              <input
                type="checkbox"
                checked={shareTutor}
                onChange={(e) => setShareTutor(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#1E4D3B]"
              />
              <span className="text-[14px] text-[#081611]">
                Share Tutor topic summaries with my mentor so they can prepare before 1:1 sessions
              </span>
            </label>
          )}
          <Button type="submit" variant="primary">
            Save changes
          </Button>
        </form>
      </Card>

      <ConfirmModal
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset demo data?"
        body="Restores seed learners, payslips, savings goals, and pipeline items to initial state."
        cancelLabel="Cancel"
        confirmLabel="Reset data"
        onConfirm={resetDemoData}
      />
    </AppShell>
  );
};

// Demo Role Switcher Pill (PRD Section 24.4 — visible strictly when ?demo=1)
export const DemoRolePill: React.FC = () => {
  const { isDemoMode, state, switchDemoRole } = useApp();
  if (!isDemoMode) return null;

  const roles: { value: UserRole; label: string }[] = [
    { value: 'learner', label: 'Learner (Tolu)' },
    { value: 'employee', label: 'Employee (Amaka · HR)' },
    { value: 'mentor', label: 'Mentor (Ifeoma)' },
    { value: 'employer', label: 'Employer (Payflow NG)' },
    { value: 'admin', label: 'Admin (Kemi)' },
  ];

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 z-50 bg-[#081611] text-white border border-white/15 rounded-full pl-3.5 pr-2 py-1.5 shadow-[0_8px_40px_rgba(8,22,17,0.2)] flex items-center gap-2 text-[12px]">
      <span className="text-white/75 font-medium whitespace-nowrap">Demo role</span>
      <select
        aria-label="Demo role"
        value={state.activeDemoRole}
        onChange={(e) => switchDemoRole(e.target.value as UserRole)}
        className="bg-[#0E261E] text-white rounded-full px-2.5 py-1 text-[12px] font-medium border border-white/15 cursor-pointer"
      >
        {roles.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="min-h-screen bg-[#F7F8F7] flex items-center justify-center px-4">
      <div className="max-w-[440px] bg-white border border-[#E4E7E5] rounded-[12px] p-8 text-center">
        <div className="text-[12px] font-medium uppercase tracking-wider text-[#4B5753]">404</div>
        <h1 className="text-[28px] font-semibold text-[#081611] mt-2">We couldn't find that page</h1>
        <p className="mt-2 text-[14px] text-[#4B5753]">
          The link may have moved or the URL has a typo.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="primary" onClick={() => navigate('/')}>
            Go home
          </Button>
          <Button variant="secondary" onClick={() => navigate('/app/home')}>
            Open app
          </Button>
        </div>
      </div>
    </div>
  );
};

export const PermissionDeniedPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="min-h-screen bg-[#F7F8F7] flex items-center justify-center px-4">
      <div className="max-w-[440px] bg-white border border-[#E4E7E5] rounded-[12px] p-8 text-center">
        <div className="text-[12px] font-medium uppercase tracking-wider text-[#B42318]">403</div>
        <h1 className="text-[28px] font-semibold text-[#081611] mt-2">You don't have access to this page</h1>
        <p className="mt-2 text-[14px] text-[#4B5753]">
          Switch to an authorized account or return to your home workspace.
        </p>
        <div className="mt-6 flex justify-center">
          <Button variant="primary" onClick={() => navigate('/')}>
            Return home
          </Button>
        </div>
      </div>
    </div>
  );
};
