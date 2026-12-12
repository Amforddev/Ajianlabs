import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Flag,
  Lock,
  MessageCircleQuestion,
  Play,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Lesson, Session } from '../../types/prd';
import {
  calculateReadinessScore,
  canTakeExam,
  evaluateLevelGate,
  filterJobs,
  formatNgn,
  resolveLearnerNextAction,
} from '../../utils/prdLogic';
import {
  AlertStrip,
  AppShell,
  Button,
  CalendarPicker,
  Card,
  ConfirmModal,
  DataTable,
  EmptyState,
  FilterChip,
  GateChecklist,
  GlyphIcon,
  LevelStepper,
  Modal,
  ProgressBar,
  ProgressRing,
  Segmented,
  StatusPill,
  SuccessScreen,
  Tabs,
} from '../ui/DesignSystem';

function useLearnerBundle() {
  const { state } = useApp();
  const enrollment =
    state.enrollments.find((e) => e.learnerId === state.currentUserId) ?? state.enrollments[0];
  const track = state.tracks.find((t) => t.id === enrollment.trackId) ?? state.tracks[0];
  const mentor =
    state.mentors.find((m) => m.userId === enrollment.primaryMentorId) ?? state.mentors[0];
  const profile =
    state.talentProfiles.find((p) => p.learnerId === state.currentUserId) ?? state.talentProfiles[0];
  const learnerAttempts = state.attempts.filter((a) => a.learnerId === state.currentUserId);
  const learnerSubs = state.submissions.filter((s) => s.learnerId === state.currentUserId);
  const learnerSessions = state.sessions.filter((s) => s.learnerId === state.currentUserId);
  const cert = state.certificates.find((c) => c.learnerId === state.currentUserId);

  const readiness = calculateReadinessScore({
    completedLevels: Math.max(0, enrollment.unlockedLevel - 1 + (cert?.status === 'issued' ? 1 : 0)),
    examScores: learnerAttempts.filter((a) => typeof a.scorePct === 'number').map((a) => a.scorePct!),
    projectPassRatePct: learnerSubs.some((s) => s.result === 'Exceeds expectations')
      ? 95
      : learnerSubs.some((s) => s.result === 'Meets expectations')
      ? 80
      : 0,
    mentorEndorsed: Boolean(profile.endorsement),
    profile,
  });

  return {
    enrollment,
    track,
    mentor,
    profile,
    learnerAttempts,
    learnerSubs,
    learnerSessions,
    cert,
    readiness,
  };
}

// LRN-01 · template: Dashboard
export const LearnerHomePage: React.FC = () => {
  const { state, setState, currentUser, navigate, openTutorDrawer } = useApp();
  const { enrollment, track, mentor, learnerAttempts, learnerSessions, readiness } = useLearnerBundle();
  const currentLevelObj = track.levels.find((l) => l.number === enrollment.currentLevel) ?? track.levels[0];
  const levelLessons = currentLevelObj?.modules.flatMap((m) => m.lessons) ?? [];
  const nextAction = resolveLearnerNextAction({
    enrollment,
    sessions: state.sessions,
    attempts: learnerAttempts,
    lessons: levelLessons,
    lessonProgress: state.lessonProgress,
  });

  const upcomingSessions = learnerSessions.filter((s) => s.status === 'scheduled').slice(0, 2);
  const firstName = currentUser.name.split(' ')[0];

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'Home' }]}
      pageTitle={`Good evening, ${firstName}`}
      pageMeta={`${track.name} · Level ${enrollment.currentLevel} ${currentLevelObj?.title ?? ''} · ${enrollment.plan} plan`}
    >
      <div className="space-y-6">
        {enrollment.missedSessionsCount >= 2 && (
          <AlertStrip
            tone="warning"
            title="You've missed 2 sessions. Missing another may pause your progress."
            subtitle="Reschedule at least 12 hours ahead so you keep full checkpoint access."
            actionLabel="View sessions"
            onAction={() => navigate('/app/sessions')}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* CMP-NEXT-ACTION */}
            <Card>
              <div className="text-[13px] text-[#4B5753]">Next up</div>
              <h2 className="text-[20px] leading-[28px] font-semibold text-[#081611] mt-1">
                {nextAction.title}
              </h2>
              <p className="text-[13px] text-[#4B5753] mt-1">{nextAction.meta}</p>
              <div className="mt-4">
                <ProgressBar valuePct={nextAction.progressPct} label={`${nextAction.progressPct}% of current level`} />
              </div>
              <div className="mt-5">
                <Button variant="primary" onClick={() => navigate(nextAction.route)}>
                  {nextAction.ctaLabel}
                </Button>
              </div>
            </Card>

            {/* This week plan */}
            <Card title="This week">
              <div className="divide-y divide-[#EFF1F0]">
                {enrollment.assignedItems.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <label className="flex items-center gap-3 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() =>
                          setState((prev) => ({
                            ...prev,
                            enrollments: prev.enrollments.map((e) =>
                              e.id === enrollment.id
                                ? {
                                    ...e,
                                    assignedItems: e.assignedItems.map((ai) =>
                                      ai.id === item.id ? { ...ai, done: !ai.done } : ai
                                    ),
                                  }
                                : e
                            ),
                          }))
                        }
                        className="w-4 h-4 rounded accent-[#1E4D3B]"
                      />
                      <div className="min-w-0">
                        <div className={`text-[15px] ${item.done ? 'line-through text-[#838A88]' : 'font-medium'}`}>
                          {item.title}
                        </div>
                        <div className="text-[12px] text-[#4B5753]">
                          Assigned by {item.assignedBy} · Due {item.dueDate}
                        </div>
                      </div>
                    </label>
                    {item.lessonId && (
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/app/lesson/${item.lessonId}`)}>
                        Open
                      </Button>
                    )}
                  </div>
                ))}
                <div className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[15px] font-medium">Review Level {enrollment.currentLevel} gate checklist</div>
                    <div className="text-[12px] text-[#4B5753]">Exam, project & mentor checkpoint</div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate(`/app/gate/${track.id}/${enrollment.currentLevel}`)}
                  >
                    Open gate
                  </Button>
                </div>
              </div>
            </Card>

            {/* Upcoming sessions */}
            <Card title="Upcoming sessions" actionLabel="See all" onAction={() => navigate('/app/sessions')}>
              {upcomingSessions.length === 0 ? (
                <EmptyState
                  icon="calendar"
                  title="No sessions booked"
                  body="Book a coaching call or required checkpoint with your mentor."
                  actionLabel="Book a session"
                  onAction={() => navigate(`/app/book/${mentor.userId}`)}
                />
              ) : (
                <div className="divide-y divide-[#EFF1F0]">
                  {upcomingSessions.map((s) => (
                    <div key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-[15px] font-medium">{s.title}</div>
                        <div className="text-[13px] text-[#4B5753]">
                          With {mentor.name} · {s.durationMin} min · {new Date(s.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="secondary" size="sm" onClick={() => navigate(`/app/sessions/${s.id}`)}>
                          Details
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => navigate(`/room/${s.id}`)}>
                          Join
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Recommended practice */}
            <Card title="Recommended practice">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[15px] font-medium">Practice visual hierarchy trade-offs with Tutor</div>
                  <div className="text-[13px] text-[#4B5753]">Quick 3-question drill tailored to Level 2 Wireframing</div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    openTutorDrawer({
                      label: 'L2 › Practice: Visual hierarchy trade-offs',
                      lessonId: 'les-pd-2-1-1',
                    })
                  }
                >
                  Practice with Tutor
                </Button>
              </div>
            </Card>
          </div>

          {/* Right Rail */}
          <div className="lg:col-span-4 space-y-6">
            <Card title="Track progress">
              <LevelStepper
                currentLevel={enrollment.currentLevel}
                unlockedLevel={enrollment.unlockedLevel}
                onSelectLevel={(n) => navigate(`/app/learn/${track.id}/level/${n}`)}
              />
              <div className="mt-5">
                <ProgressBar valuePct={enrollment.progressPct} label={`Overall track progress · ${enrollment.progressPct}%`} />
              </div>
              <Button
                variant="secondary"
                chevron
                className="mt-5 w-full"
                onClick={() => navigate(`/app/learn/${track.id}/level/${enrollment.currentLevel}`)}
              >
                Open Level {enrollment.currentLevel}
              </Button>
            </Card>

            <Card title="Readiness score">
              <div className="flex flex-col items-center">
                <ProgressRing valuePct={readiness.score} bandLabel={readiness.band} />
                <p className="mt-3 text-[13px] text-[#4B5753] text-center">
                  Reach 80/100 and pass Level 4 to unlock certification and the Talent Board.
                </p>
                <Button variant="secondary" chevron className="mt-4 w-full" onClick={() => navigate('/app/career')}>
                  Improve score
                </Button>
              </div>
            </Card>

            <Card title="Your mentor">
              <div className="flex items-center gap-3">
                <img src={mentor.avatarUrl} alt={mentor.name} className="w-11 h-11 rounded-full object-cover" />
                <div>
                  <div className="text-[15px] font-medium">{mentor.name}</div>
                  <div className="text-[13px] text-[#4B5753]">{mentor.title}, {mentor.company}</div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" onClick={() => navigate('/app/messages')}>
                  Message
                </Button>
                <Button variant="secondary" size="sm" onClick={() => navigate(`/app/book/${mentor.userId}`)}>
                  Book
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

// LRN-02 · template: Dashboard
export const MyLearningPage: React.FC = () => {
  const { state, navigate } = useApp();
  const { enrollment, track, learnerAttempts, learnerSubs, learnerSessions } = useLearnerBundle();
  const [tab, setTab] = useState<'levels' | 'bookmarks' | 'notes'>('levels');
  const allLessons = track.levels.flatMap((l) => l.modules.flatMap((m) => m.lessons));

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'My Learning' }]}
      pageTitle={track.name}
      pageMeta={`${enrollment.progressPct}% overall · Est. completion May 2027`}
    >
      <div className="space-y-6">
        <Card>
          <LevelStepper
            currentLevel={enrollment.currentLevel}
            unlockedLevel={enrollment.unlockedLevel}
            onSelectLevel={(n) => navigate(`/app/learn/${track.id}/level/${n}`)}
          />
        </Card>

        <Tabs
          value={tab}
          onChange={(v) => setTab(v as typeof tab)}
          tabs={[
            { value: 'levels', label: 'Levels', count: 4 },
            { value: 'bookmarks', label: 'Bookmarks', count: state.bookmarks.length },
            { value: 'notes', label: 'Notes', count: Object.keys(state.lessonNotes).length },
          ]}
        />

        {tab === 'levels' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {track.levels.map((lvl) => {
              const locked = lvl.number > enrollment.unlockedLevel;
              const gate = evaluateLevelGate({
                track,
                levelNumber: lvl.number,
                lessonProgress: state.lessonProgress,
                attempts: learnerAttempts,
                submissions: learnerSubs,
                sessions: learnerSessions,
                learnerId: state.currentUserId,
              });
              const doneItems = gate.items.filter((i) => i.status === 'done').length;

              return (
                <Card key={lvl.id} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[12px] font-medium text-[#4B5753]">LEVEL {lvl.number}</span>
                      {locked ? (
                        <StatusPill tone="neutral" label="Locked" />
                      ) : lvl.number < enrollment.unlockedLevel ? (
                        <StatusPill tone="success" label="Completed" />
                      ) : (
                        <StatusPill tone="info" label="Current" />
                      )}
                    </div>
                    <h2 className="text-[18px] font-medium text-[#081611]">{lvl.title}</h2>
                    <p className="mt-1 text-[14px] text-[#4B5753]">{lvl.description}</p>
                    <div className="mt-4 text-[13px] text-[#4B5753]">
                      {lvl.modules.length} modules · {doneItems} of {gate.items.length} gate items done
                    </div>
                  </div>
                  <Button
                    variant={lvl.number === enrollment.currentLevel ? 'primary' : 'secondary'}
                    disabled={locked}
                    title={locked ? `Complete Level ${lvl.number - 1} to unlock` : undefined}
                    onClick={() => navigate(`/app/learn/${track.id}/level/${lvl.number}`)}
                    className="mt-5 w-full"
                  >
                    {locked ? 'Locked' : lvl.number < enrollment.unlockedLevel ? 'Review' : 'Continue'}
                  </Button>
                </Card>
              );
            })}
          </div>
        )}

        {tab === 'bookmarks' && (
          <Card>
            {state.bookmarks.length === 0 ? (
              <EmptyState title="No bookmarks yet" body="Save lessons while watching or reading to revisit them here." />
            ) : (
              <div className="divide-y divide-[#EFF1F0]">
                {state.bookmarks.map((lid) => {
                  const les = allLessons.find((l) => l.id === lid);
                  if (!les) return null;
                  return (
                    <div key={lid} className="py-3 flex items-center justify-between">
                      <div>
                        <div className="text-[15px] font-medium">{les.title}</div>
                        <div className="text-[13px] text-[#4B5753]">{les.durationMin} min · {les.type}</div>
                      </div>
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/app/lesson/${les.id}`)}>
                        Open
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        )}

        {tab === 'notes' && (
          <Card>
            {Object.keys(state.lessonNotes).length === 0 ? (
              <EmptyState title="No notes yet" body="Take notes inside any lesson and they appear here automatically." />
            ) : (
              <div className="divide-y divide-[#EFF1F0]">
                {Object.entries(state.lessonNotes).map(([lid, text]) => {
                  const les = allLessons.find((l) => l.id === lid);
                  return (
                    <div key={lid} className="py-3 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[14px] font-medium">{les?.title ?? 'Lesson note'}</div>
                        <p className="text-[14px] text-[#4B5753] mt-1">{text}</p>
                      </div>
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/app/lesson/${lid}`)}>
                        Open
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        )}
      </div>
    </AppShell>
  );
};

// LRN-03 · template: Detail
export const LevelDetailPage: React.FC<{ trackId: string; levelNum: number }> = ({ trackId, levelNum }) => {
  const { state, navigate, openTutorDrawer, showToast } = useApp();
  const track = state.tracks.find((t) => t.id === trackId) ?? state.tracks[0];
  const level = track.levels.find((l) => l.number === levelNum) ?? track.levels[0];
  const { enrollment, mentor, learnerAttempts, learnerSubs, learnerSessions } = useLearnerBundle();
  const [tab, setTab] = useState<'modules' | 'gate' | 'resources'>('modules');
  const [openModuleId, setOpenModuleId] = useState<string>(level?.modules[0]?.id ?? '');

  const isLocked = levelNum > enrollment.unlockedLevel;
  const gate = evaluateLevelGate({
    track,
    levelNumber: (level?.number ?? 1) as 1 | 2 | 3 | 4,
    lessonProgress: state.lessonProgress,
    attempts: learnerAttempts,
    submissions: learnerSubs,
    sessions: learnerSessions,
    learnerId: state.currentUserId,
  });

  const allLessons = level?.modules.flatMap((m) => m.lessons) ?? [];
  const completedLessons = allLessons.filter((l) => state.lessonProgress[l.id] === 'complete').length;

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'My Learning', route: '/app/learn' }, { label: `Level ${levelNum}` }]}
      pageTitle={`Level ${levelNum}: ${level?.title ?? ''}`}
      pageMeta={level?.description}
    >
      <div className="space-y-6">
        {isLocked && (
          <AlertStrip
            tone="warning"
            title={`Locked — complete Level ${levelNum - 1} to unlock`}
            subtitle="You can preview the module titles below while finishing your current level."
            actionLabel={`Go to Level ${levelNum - 1}`}
            onAction={() => navigate(`/app/learn/${track.id}/level/${levelNum - 1}`)}
          />
        )}

        <Card>
          <ProgressBar
            valuePct={allLessons.length > 0 ? (completedLessons / allLessons.length) * 100 : 0}
            label={`${completedLessons} of ${allLessons.length} lessons complete`}
          />
        </Card>

        <Tabs
          value={tab}
          onChange={(v) => setTab(v as typeof tab)}
          tabs={[
            { value: 'modules', label: 'Modules', count: level?.modules.length ?? 0 },
            { value: 'gate', label: 'Gate', count: gate.items.length },
            { value: 'resources', label: 'Resources' },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            {tab === 'modules' &&
              (level?.modules ?? []).map((mod) => (
                <Card key={mod.id} padding="none">
                  <button
                    type="button"
                    onClick={() => setOpenModuleId(openModuleId === mod.id ? '' : mod.id)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left cursor-pointer"
                  >
                    <div>
                      <div className="text-[16px] font-medium">{mod.title}</div>
                      <div className="text-[13px] text-[#4B5753]">{mod.lessons.length} lessons</div>
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-transform ${openModuleId === mod.id ? 'rotate-90' : ''}`} />
                  </button>
                  {openModuleId === mod.id && (
                    <div className="border-t border-[#EFF1F0] divide-y divide-[#EFF1F0]">
                      {mod.lessons.map((les, idx) => {
                        const prevLes = idx > 0 ? mod.lessons[idx - 1] : null;
                        const prevDone = !prevLes || state.lessonProgress[prevLes.id] === 'complete' || mod.openOrder;
                        const lessonLocked = isLocked || !prevDone;
                        const status = state.lessonProgress[les.id] ?? 'not_started';

                        return (
                          <div key={les.id} className="px-6 py-3.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 rounded-[8px] bg-[#EFF1F0] flex items-center justify-center shrink-0">
                                  {lessonLocked ? (
                                    <Lock className="w-4 h-4 text-[#838A88]" />
                                  ) : status === 'complete' ? (
                                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C]" />
                                  ) : (
                                    <Play className="w-4 h-4 text-[#1E4D3B]" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-[15px] font-medium truncate">{les.title}</div>
                                  <div className="text-[12px] text-[#4B5753] capitalize">
                                    {les.type} · {les.durationMin} min {les.required ? '· Required' : '· Optional'}
                                  </div>
                                </div>
                              </div>
                              <Button
                                variant="secondary"
                                size="sm"
                                title={lessonLocked ? `Complete '${prevLes?.title ?? 'previous level'}' first` : undefined}
                                onClick={() => {
                                  if (lessonLocked) {
                                    showToast(`Complete '${prevLes?.title ?? `Level ${levelNum - 1}`}' first`);
                                    return;
                                  }
                                  navigate(`/app/lesson/${les.id}`);
                                }}
                              >
                                {status === 'complete' ? 'Review' : lessonLocked ? 'Locked' : 'Open'}
                              </Button>
                            </div>
                            {les.mentorNote && !isLocked && (
                              <div className="ml-11 rounded-[8px] bg-[#EFF1F0]/60 px-3 py-2 text-[13px] text-[#4B5753]">
                                <strong className="font-medium text-[#081611]">Mentor note:</strong> {les.mentorNote}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              ))}

            {tab === 'gate' && (
              <Card title={`Level ${levelNum} gate requirements`}>
                <GateChecklist items={gate.items} onNavigate={navigate} />
                {gate.allPassed && (
                  <div className="mt-5 pt-4 border-t border-[#EFF1F0]">
                    <Button variant="primary" onClick={() => navigate(`/app/gate/${track.id}/${levelNum}`)}>
                      Complete Level {levelNum}
                    </Button>
                  </div>
                )}
              </Card>
            )}

            {tab === 'resources' && (
              <Card title="Downloadable resources & recordings">
                <div className="divide-y divide-[#EFF1F0] text-[14px]">
                  {['4px spacing cheat-sheet (PDF)', 'User interview script template (DOCX)', 'Weekly critique live class recording'].map((res) => (
                    <div key={res} className="py-3 flex items-center justify-between">
                      <span>{res}</span>
                      <Button variant="secondary" size="sm" onClick={() => showToast(`Downloaded ${res}`)}>
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          <div className="lg:col-span-4 space-y-6">
            <Card title="Your mentor">
              <div className="flex items-center gap-3">
                <img src={mentor.avatarUrl} alt={mentor.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div className="text-[15px] font-medium">{mentor.name}</div>
                  <div className="text-[13px] text-[#4B5753]">{mentor.title}</div>
                </div>
              </div>
              <p className="mt-3 text-[13px] text-[#4B5753]">
                Next required check-in: Level {levelNum} Checkpoint (30 min free).
              </p>
              <Button variant="secondary" className="mt-4 w-full" onClick={() => navigate(`/app/book/${mentor.userId}?type=checkpoint`)}>
                Book checkpoint
              </Button>
            </Card>

            <Card title="Need help on a lesson?">
              <p className="text-[13px] text-[#4B5753]">Ask the Tutor for simpler explanations or quiz drills anytime.</p>
              <Button
                variant="secondary"
                className="mt-4 w-full"
                onClick={() => openTutorDrawer({ label: `Level ${levelNum} › ${level?.title}` })}
              >
                Ask Tutor
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

// LRN-04 · template: Reading (video/reading/exercise/live/quiz)
export const LessonPlayerPage: React.FC<{ lessonId: string }> = ({ lessonId }) => {
  const { state, navigate, openTutorDrawer, markLessonStatus, toggleBookmark, saveLessonNote, showToast } = useApp();
  const { track } = useLearnerBundle();

  let foundLesson: Lesson | undefined;
  let foundLevel = 1;
  let foundModuleTitle = '';
  let moduleLessons: Lesson[] = [];

  for (const lvl of track.levels) {
    for (const mod of lvl.modules) {
      const match = mod.lessons.find((l) => l.id === lessonId);
      if (match) {
        foundLesson = match;
        foundLevel = lvl.number;
        foundModuleTitle = mod.title;
        moduleLessons = mod.lessons;
        break;
      }
    }
  }

  const lesson = foundLesson ?? track.levels[0].modules[0].lessons[0];
  const idx = moduleLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = idx > 0 ? moduleLessons[idx - 1] : null;
  const nextLesson = idx >= 0 && idx < moduleLessons.length - 1 ? moduleLessons[idx + 1] : null;

  const [tab, setTab] = useState<'overview' | 'transcript' | 'notes' | 'discussion'>('overview');
  const [speed, setSpeed] = useState('1x');
  const [captions, setCaptions] = useState(true);
  const [downloaded, setDownloaded] = useState(false);
  const [noteText, setNoteText] = useState(state.lessonNotes[lesson.id] ?? '');
  const [exerciseAnswer, setExerciseAnswer] = useState('');
  const [exerciseFeedback, setExerciseFeedback] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizFailCount, setQuizFailCount] = useState(0);
  const [quizResult, setQuizResult] = useState<{ score: number; passed: boolean } | null>(null);

  const isBookmarked = state.bookmarks.includes(lesson.id);
  const isComplete = state.lessonProgress[lesson.id] === 'complete';

  const markAndAdvance = () => {
    markLessonStatus(lesson.id, 'complete');
    if (nextLesson) {
      navigate(`/app/lesson/${nextLesson.id}`);
    } else {
      navigate(`/app/gate/${track.id}/${foundLevel}`);
    }
  };

  return (
    <AppShell
      area="learner"
      breadcrumbs={[
        { label: track.name, route: '/app/learn' },
        { label: `Level ${foundLevel}`, route: `/app/learn/${track.id}/level/${foundLevel}` },
        { label: foundModuleTitle || 'Module' },
      ]}
      pageTitle={lesson.title}
      pageMeta={`Lesson ${Math.max(1, idx + 1)} of ${Math.max(1, moduleLessons.length)} · ${lesson.durationMin} min`}
      secondaryAction={{
        label: isBookmarked ? 'Bookmarked' : 'Bookmark',
        onClick: () => {
          toggleBookmark(lesson.id);
          showToast(isBookmarked ? 'Removed bookmark.' : 'Lesson bookmarked.');
        },
      }}
      primaryAction={{
        label: isComplete ? 'Completed' : 'Mark complete',
        onClick: () => {
          markLessonStatus(lesson.id, 'complete');
          showToast('Lesson marked complete.');
        },
      }}
    >
      <div className="space-y-6">
        {lesson.updatedAt && (
          <AlertStrip
            tone="info"
            title={`This lesson was updated on ${lesson.updatedAt}`}
            subtitle="Updated examples and checklist criteria are included below."
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {lesson.type === 'video' && (
              <Card padding="none" className="overflow-hidden">
                <div className="bg-[#081611] text-white p-8 sm:p-12 flex flex-col items-center justify-center min-h-[260px] text-center">
                  <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center mb-4">
                    <Play className="w-6 h-6 text-[#F5F378]" />
                  </div>
                  <div className="text-[16px] font-medium">{lesson.title}</div>
                  <p className="mt-2 text-[13px] text-white/75 max-w-[460px]">{lesson.content}</p>
                  {captions && (
                    <div className="mt-5 px-3 py-1.5 rounded bg-black/50 text-[12px] text-white/90">
                      [Captions] Start by pairing labels and inputs with consistent 6px vertical spacing.
                    </div>
                  )}
                </div>
                <div className="px-4 py-3 bg-white border-t border-[#E4E7E5] flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Playback speed"
                      value={speed}
                      onChange={(e) => setSpeed(e.target.value)}
                      className="h-8 px-2 rounded border border-[#E4E7E5]"
                    >
                      {['0.75x', '1x', '1.25x', '1.5x', '2x'].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <Button variant="secondary" size="sm" onClick={() => setCaptions(!captions)}>
                      Captions: {captions ? 'On' : 'Off'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setDownloaded(!downloaded);
                        showToast(downloaded ? 'Removed offline copy.' : 'Saved for offline viewing.');
                      }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      {downloaded ? 'Downloaded' : 'Download'}
                    </Button>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      openTutorDrawer({
                        label: `L${foundLevel} › ${foundModuleTitle} › ${lesson.title} at 04:12`,
                        lessonId: lesson.id,
                        timestampSec: 252,
                      })
                    }
                  >
                    Ask Tutor about this moment
                  </Button>
                </div>
              </Card>
            )}

            {lesson.type === 'reading' && (
              <Card>
                <div className="max-w-[760px] space-y-4 text-[17px] leading-[28px] text-[#081611] whitespace-pre-line">
                  {lesson.content}
                </div>
                <div className="mt-6 pt-4 border-t border-[#EFF1F0] flex flex-wrap items-center gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openTutorDrawer({ label: `Reading › ${lesson.title}`, lessonId: lesson.id })}
                  >
                    Ask Tutor about this reading
                  </Button>
                </div>
              </Card>
            )}

            {lesson.type === 'exercise' && (
              <Card title="Interactive exercise">
                <p className="text-[15px] text-[#4B5753] mb-4">{lesson.content}</p>
                <textarea
                  rows={5}
                  value={exerciseAnswer}
                  onChange={(e) => setExerciseAnswer(e.target.value)}
                  placeholder="Write your 3 structural improvements here..."
                  className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                />
                <div className="mt-4 flex items-center gap-3">
                  <Button
                    variant="primary"
                    disabled={!exerciseAnswer.trim()}
                    onClick={() => {
                      markLessonStatus(lesson.id, 'complete');
                      setExerciseFeedback(
                        'Good breakdown: separating the recipient confirmation from fee details reduces transfer errors, and keeping one primary Continue button clarifies the next step.'
                      );
                    }}
                  >
                    Submit exercise
                  </Button>
                </div>
                {exerciseFeedback && (
                  <div className="mt-4 rounded-[12px] bg-[#E8F5EE] p-4 text-[14px] text-[#081611]">
                    <div className="font-medium text-[#1E7A4C] mb-1">Score: 90% · Feedback</div>
                    <p>{exerciseFeedback}</p>
                  </div>
                )}
              </Card>
            )}

            {lesson.type === 'live' && (
              <Card title="Live group class">
                <p className="text-[15px] text-[#4B5753] mb-4">{lesson.content}</p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary" onClick={() => navigate('/room/ses-tolu-upcoming')}>
                    Join live room
                  </Button>
                  <Button variant="secondary" onClick={() => showToast('Added to calendar (.ics)')}>
                    Add to calendar
                  </Button>
                </div>
              </Card>
            )}

            {lesson.type === 'quiz' && (
              <Card title="Module check quiz">
                <div className="space-y-6">
                  {(lesson.quizQuestions ?? []).map((q, qIdx) => (
                    <div key={q.id} className="space-y-2">
                      <div className="text-[15px] font-medium">
                        {qIdx + 1}. {q.prompt}
                      </div>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oIdx) => (
                          <label
                            key={opt}
                            className={`flex items-center gap-2.5 p-3 rounded-[8px] border cursor-pointer text-[14px] ${
                              quizAnswers[q.id] === oIdx ? 'border-[#1E4D3B] bg-[#E6F0EA]/40' : 'border-[#E4E7E5]'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={quizAnswers[q.id] === oIdx}
                              onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: oIdx })}
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  <Button
                    variant="primary"
                    onClick={() => {
                      const qs = lesson.quizQuestions ?? [];
                      const correct = qs.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
                      const score = qs.length ? Math.round((correct / qs.length) * 100) : 100;
                      const passed = score >= 70;
                      setQuizResult({ score, passed });
                      if (passed) markLessonStatus(lesson.id, 'complete');
                      else setQuizFailCount((c) => c + 1);
                    }}
                  >
                    Submit quiz
                  </Button>

                  {quizResult && (
                    <div className={`rounded-[12px] p-4 ${quizResult.passed ? 'bg-[#E8F5EE]' : 'bg-[#FDECEA]'}`}>
                      <div className="font-medium">
                        Score: {quizResult.score}% — {quizResult.passed ? 'Passed' : 'You need 70% to pass. Review the explanations and try again.'}
                      </div>
                      {quizFailCount >= 2 && !quizResult.passed && (
                        <div className="mt-3 flex items-center justify-between bg-white rounded-[8px] p-3 border border-[#E4E7E5]">
                          <span className="text-[13px]">Want me to walk you through this?</span>
                          <Button variant="secondary" size="sm" onClick={() => openTutorDrawer({ label: `Quiz help › ${lesson.title}`, lessonId: lesson.id })}>
                            Ask Tutor
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            )}

            <Tabs
              value={tab}
              onChange={(v) => setTab(v as typeof tab)}
              tabs={[
                { value: 'overview', label: 'Overview' },
                { value: 'transcript', label: 'Transcript' },
                { value: 'notes', label: 'Notes' },
                { value: 'discussion', label: 'Discussion' },
              ]}
            />

            <Card>
              {tab === 'overview' && <p className="text-[15px] text-[#4B5753]">{lesson.summary}</p>}
              {tab === 'transcript' && (
                <div className="space-y-2 text-[14px] text-[#4B5753]">
                  <p><span className="font-mono-tabular text-[#081611]">00:00</span> — Welcome to {lesson.title}.</p>
                  <p><span className="font-mono-tabular text-[#081611]">02:15</span> — {lesson.content}</p>
                  <p><span className="font-mono-tabular text-[#081611]">04:12</span> — Notice how visual spacing communicates grouping before adding borders.</p>
                </div>
              )}
              {tab === 'notes' && (
                <div className="space-y-3">
                  <textarea
                    rows={4}
                    value={noteText}
                    onChange={(e) => {
                      setNoteText(e.target.value);
                      saveLessonNote(lesson.id, e.target.value);
                    }}
                    placeholder="Write timestamped study notes..."
                    className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[14px]"
                  />
                  <div className="text-[12px] text-[#4B5753]">Notes auto-save as you type.</div>
                </div>
              )}
              {tab === 'discussion' && (
                <div className="space-y-3 text-[14px]">
                  <div className="text-[12px] text-[#4B5753]">Read-only peer Q&A</div>
                  <div className="p-3 rounded-[8px] bg-[#EFF1F0]/60">
                    <div className="font-medium">Q: Should error messages sit above or below inputs?</div>
                    <p className="text-[#4B5753] mt-1">Mentor answer: Always place inline validation messages directly below the input field.</p>
                  </div>
                </div>
              )}
            </Card>

            <div className="flex items-center justify-between pt-2">
              <Button variant="secondary" disabled={!prevLesson} onClick={() => prevLesson && navigate(`/app/lesson/${prevLesson.id}`)}>
                Previous
              </Button>
              <Button variant="primary" onClick={markAndAdvance}>
                {nextLesson ? 'Next lesson' : 'Go to Level gate'}
              </Button>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <Card title={foundModuleTitle || 'Module lessons'} padding="none">
              <div className="divide-y divide-[#EFF1F0]">
                {moduleLessons.map((mLes) => {
                  const active = mLes.id === lesson.id;
                  const done = state.lessonProgress[mLes.id] === 'complete';
                  return (
                    <button
                      key={mLes.id}
                      type="button"
                      onClick={() => navigate(`/app/lesson/${mLes.id}`)}
                      className={`w-full px-5 py-3 text-left flex items-center justify-between gap-2 text-[14px] cursor-pointer ${
                        active ? 'bg-[#E6F0EA]/60 font-medium' : 'hover:bg-[#EFF1F0]/50'
                      }`}
                    >
                      <span className="truncate">{mLes.title}</span>
                      {done && <Check className="w-4 h-4 text-[#1E7A4C] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

// LRN-05 · template: Chat
export const TutorFullPage: React.FC = () => {
  const { state, setState, openTutorDrawer } = useApp();
  const convos = state.tutorConversations.filter((c) => c.learnerId === state.currentUserId);
  const [selectedId, setSelectedId] = useState(convos[0]?.id ?? '');
  const active = convos.find((c) => c.id === selectedId) ?? convos[0];
  const [prompt, setPrompt] = useState('');

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    const msg = { id: `u-${Date.now()}`, role: 'user' as const, text, createdAt: new Date().toISOString() };
    const reply = {
      id: `t-${Date.now() + 1}`,
      role: 'tutor' as const,
      text: 'Break the flow down into one user goal per screen, keep labels explicit, and handle empty and error states before visual polish.',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      tutorConversations: prev.tutorConversations.map((c) =>
        c.id === active?.id ? { ...c, messages: [...c.messages, msg, reply] } : c
      ),
    }));
    setPrompt('');
  };

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'Tutor' }]}
      pageTitle="Tutor"
      pageMeta="Always available across your track lessons"
      primaryAction={{
        label: 'New chat',
        onClick: () => {
          const newId = `tut-${Date.now()}`;
          setState((prev) => ({
            ...prev,
            tutorConversations: [
              { id: newId, learnerId: prev.currentUserId, title: 'New study question', mode: 'Explain', messages: [] },
              ...prev.tutorConversations,
            ],
          }));
          setSelectedId(newId);
        },
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4" title="Conversations" padding="none">
          <div className="divide-y divide-[#EFF1F0]">
            {convos.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`w-full px-5 py-3.5 text-left cursor-pointer ${
                  c.id === active?.id ? 'bg-[#EFF1F0] font-medium' : 'hover:bg-[#EFF1F0]/40'
                }`}
              >
                <div className="text-[14px] truncate">{c.title}</div>
                <div className="text-[12px] text-[#4B5753] mt-0.5">{c.messages.length} messages</div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-8 flex flex-col justify-between min-h-[480px]">
          <div className="space-y-4 overflow-y-auto max-h-[360px] pr-1">
            {(!active || active.messages.length === 0) ? (
              <EmptyState
                icon="message-circle"
                title="Ask me anything about your track"
                body="Start with a lesson concept, wireframe check, or exam topic review."
                actionLabel="Open quick Tutor drawer"
                onAction={() => openTutorDrawer()}
              />
            ) : (
              active.messages.map((m) => (
                <div key={m.id} className={m.role === 'user' ? 'flex justify-end' : 'flex items-start gap-2.5'}>
                  {m.role === 'tutor' && (
                    <div className="w-6 h-6 rounded-[6px] bg-[#EFF1F0] flex items-center justify-center shrink-0">
                      <MessageCircleQuestion className="w-3.5 h-3.5 text-[#4B5753]" />
                    </div>
                  )}
                  <div className={m.role === 'user' ? 'rounded-[12px] bg-[#EFF1F0] px-4 py-2.5 text-[14px] max-w-[75%]' : 'text-[14px] leading-relaxed'}>
                    {m.text}
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(prompt);
            }}
            className="mt-4 pt-4 border-t border-[#EFF1F0] flex gap-2"
          >
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask Tutor a question..."
              className="flex-1 h-10 px-3 rounded-[8px] border border-[#E4E7E5]"
            />
            <Button type="submit" variant="primary">Send</Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
};

// LRN-06 Mentors Directory + My Mentor
export const MentorsDirectoryPage: React.FC = () => {
  const { state, setState, searchParams, navigate, showToast } = useApp();
  const { enrollment, mentor } = useLearnerBundle();
  const [tab, setTab] = useState<'mine' | 'directory'>(searchParams.get('tab') === 'directory' ? 'directory' : 'mine');
  const [changeReason, setChangeReason] = useState('');
  const [changeTargetId, setChangeTargetId] = useState<string | null>(null);
  const approved = state.mentors.filter((m) => m.status === 'approved');
  const alreadyChangedThisLevel = enrollment.mentorChangedAtLevel === enrollment.currentLevel;

  return (
    <AppShell area="learner" breadcrumbs={[{ label: 'Mentors' }]} pageTitle="Mentors" pageMeta="Your Primary Mentor and directory">
      <div className="space-y-6">
        <Tabs
          value={tab}
          onChange={(v) => setTab(v as typeof tab)}
          tabs={[
            { value: 'mine', label: 'My mentor' },
            { value: 'directory', label: 'Find a mentor', count: approved.length },
          ]}
        />

        {tab === 'mine' ? (
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img src={mentor.avatarUrl} alt={mentor.name} className="w-16 h-16 rounded-full object-cover" />
                <div>
                  <h2 className="text-[20px] font-semibold">{mentor.name}</h2>
                  <p className="text-[14px] text-[#4B5753]">{mentor.title} at {mentor.company} · {mentor.timezone}</p>
                  <div className="text-[13px] text-[#4B5753] mt-1">Rating {mentor.rating} ({mentor.reviewsCount} reviews)</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => navigate(`/app/mentors/${mentor.userId}`)}>View profile</Button>
                <Button variant="primary" onClick={() => navigate(`/app/book/${mentor.userId}`)}>Book a session</Button>
              </div>
            </div>
            <p className="mt-4 text-[14px] text-[#4B5753]">{mentor.bio}</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {approved.map((m) => (
              <Card key={m.userId} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <img src={m.avatarUrl} alt={m.name} className="w-12 h-12 rounded-full object-cover" />
                    <div>
                      <div className="text-[15px] font-medium">{m.name}</div>
                      <div className="text-[13px] text-[#4B5753]">{m.company}</div>
                    </div>
                  </div>
                  <p className="text-[13px] text-[#4B5753]">{m.bio}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#EFF1F0] flex gap-2">
                  <Button variant="secondary" size="sm" className="flex-1" onClick={() => navigate(`/app/mentors/${m.userId}`)}>
                    Profile
                  </Button>
                  {m.userId !== mentor.userId && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={alreadyChangedThisLevel}
                      title={alreadyChangedThisLevel ? 'You can change your primary mentor once per level' : undefined}
                      onClick={() => setChangeTargetId(m.userId)}
                    >
                      Set primary
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={Boolean(changeTargetId)} onClose={() => setChangeTargetId(null)} title="Change primary mentor">
        <div className="space-y-4">
          <p className="text-[14px] text-[#4B5753]">You can change your primary mentor once per level. Share a short reason so we can improve matching.</p>
          <textarea
            rows={3}
            value={changeReason}
            onChange={(e) => setChangeReason(e.target.value)}
            placeholder="e.g. Schedule timezone fit or specialty match"
            className="w-full p-3 rounded-[8px] border border-[#E4E7E5]"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setChangeTargetId(null)}>Cancel</Button>
            <Button
              variant="primary"
              disabled={!changeReason.trim()}
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  enrollments: prev.enrollments.map((e) =>
                    e.id === enrollment.id
                      ? { ...e, primaryMentorId: changeTargetId!, mentorChangedAtLevel: enrollment.currentLevel }
                      : e
                  ),
                }));
                setChangeTargetId(null);
                setChangeReason('');
                showToast('Primary mentor updated.');
              }}
            >
              Confirm change
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
};

// LRN-07 · Mentor Profile
export const MentorProfilePage: React.FC<{ mentorId: string }> = ({ mentorId }) => {
  const { state, navigate } = useApp();
  const m = state.mentors.find((x) => x.userId === mentorId) ?? state.mentors[0];
  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'Mentors', route: '/app/mentors' }, { label: m.name }]}
      pageTitle={m.name}
      pageMeta={`${m.title} at ${m.company} · ${m.timezone}`}
      primaryAction={{ label: 'Book a session', onClick: () => navigate(`/app/book/${m.userId}`) }}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2" title="About">
          <p className="text-[15px] text-[#4B5753] leading-relaxed">{m.bio}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {m.specialties.map((s) => (
              <span key={s} className="px-3 py-1 rounded-[8px] bg-[#EFF1F0] text-[13px]">{s}</span>
            ))}
          </div>
        </Card>
        <Card title="Open slots">
          <ul className="space-y-2 text-[14px]">
            {m.availabilitySlots.map((slot) => (
              <li key={slot} className="py-1.5 border-b border-[#EFF1F0] last:border-0">{slot}</li>
            ))}
          </ul>
        </Card>
      </div>
    </AppShell>
  );
};

// LRN-08 · Book a Session Stepper
export const BookSessionPage: React.FC<{ mentorId: string }> = ({ mentorId }) => {
  const { state, searchParams, navigate, bookSession, showToast } = useApp();
  const { enrollment } = useLearnerBundle();
  const m = state.mentors.find((x) => x.userId === mentorId) ?? state.mentors[0];

  const paramType = (searchParams.get('type') as Session['type']) || 'coaching';
  const paramTopic = searchParams.get('topic') || '';
  const [step, setStep] = useState(1);
  const [sessionType, setSessionType] = useState<Session['type']>(paramType);
  const [slot, setSlot] = useState(m.availabilitySlots[0] ?? 'Thu · 7:00 PM WAT');
  const [agenda, setAgenda] = useState(paramTopic);
  const [bookedId, setBookedId] = useState<string | null>(null);

  const isFree =
    sessionType === 'kickoff' ||
    sessionType === 'checkpoint' ||
    sessionType === 'mock_interview' ||
    sessionType === 'recovery' ||
    sessionType === 'office_hours';

  if (bookedId) {
    return (
      <AppShell area="learner" breadcrumbs={[{ label: 'Book session' }]} pageTitle="Booked">
        <SuccessScreen
          title="You're booked"
          detail={`${m.name} · ${slot}`}
          stats={[
            { label: 'Duration', value: sessionType === 'mock_interview' ? '60 min' : '30 min' },
            { label: 'Timezone', value: 'WAT' },
            { label: 'Cost', value: isFree ? 'Free' : '1 credit' },
          ]}
          primaryLabel="View session"
          onPrimary={() => navigate(`/app/sessions/${bookedId}`)}
          secondaryLabel="Add to calendar (.ics)"
          onSecondary={() => showToast('Calendar invite downloaded.')}
        />
      </AppShell>
    );
  }

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'Mentors', route: '/app/mentors' }, { label: 'Book a session' }]}
      pageTitle={`Book with ${m.name}`}
      pageMeta={`Step ${step} of 4 · Session credits: ${enrollment.credits}`}
    >
      <div className="max-w-[640px] mx-auto space-y-6">
        <ProgressBar valuePct={(step / 4) * 100} label={`Step ${step} of 4`} />

        <Card>
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-[18px] font-medium">Choose session type</h2>
              {enrollment.credits === 0 && !isFree && (
                <AlertStrip
                  tone="attention"
                  title="You have 0 credits"
                  subtitle="Required checkpoints and group Office Hours are free, or buy credits to book 1:1 coaching."
                  actionLabel="Buy credits"
                  onAction={() => navigate('/app/upgrade')}
                />
              )}
              <div className="space-y-2">
                {[
                  { id: 'checkpoint' as const, label: 'Level Checkpoint (30 min)', cost: 'Free (required)' },
                  { id: 'coaching' as const, label: '1:1 Coaching (30 min)', cost: '1 credit' },
                  { id: 'project_review' as const, label: 'Project Review (45 min)', cost: '1 credit' },
                  { id: 'office_hours' as const, label: 'Office Hours (60 min group)', cost: 'Free' },
                  { id: 'recovery' as const, label: 'Recovery Session (30 min)', cost: 'Free' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSessionType(opt.id)}
                    className={`w-full p-3.5 rounded-[8px] border flex justify-between text-left cursor-pointer ${
                      sessionType === opt.id ? 'border-[#1E4D3B] bg-[#E6F0EA]/50 font-medium' : 'border-[#E4E7E5]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="text-[13px] text-[#4B5753]">{opt.cost}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <CalendarPicker slots={m.availabilitySlots} selectedSlot={slot} onSelectSlot={setSlot} />
          )}

          {step === 3 && (
            <div className="space-y-3">
              <h2 className="text-[18px] font-medium">What would you like to cover?</h2>
              <textarea
                rows={4}
                value={agenda}
                onChange={(e) => setAgenda(e.target.value)}
                placeholder="Share questions, Figma links, or topics to focus on..."
                className="w-full p-3 rounded-[8px] border border-[#E4E7E5]"
              />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3 text-[14px]">
              <h2 className="text-[18px] font-medium">Review booking</h2>
              <div className="flex justify-between py-2 border-b border-[#EFF1F0]">
                <span className="text-[#4B5753]">Mentor</span><span className="font-medium">{m.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#EFF1F0]">
                <span className="text-[#4B5753]">Type</span><span className="font-medium capitalize">{sessionType.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#EFF1F0]">
                <span className="text-[#4B5753]">Time</span><span className="font-medium">{slot}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#4B5753]">Agenda</span><span className="font-medium">{agenda || 'General check-in'}</span>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-between">
            <Button variant="secondary" disabled={step === 1} onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
            {step < 4 ? (
              <Button variant="primary" onClick={() => setStep((s) => s + 1)}>Continue</Button>
            ) : (
              <Button
                variant="primary"
                onClick={() => {
                  const res = bookSession({
                    mentorId: m.userId,
                    learnerId: state.currentUserId,
                    type: sessionType,
                    slot,
                    durationMin: sessionType === 'mock_interview' ? 60 : 30,
                    agenda,
                  });
                  if (!res.ok) {
                    showToast(res.error ?? 'Unable to book.');
                    return;
                  }
                  setBookedId(res.sessionId!);
                }}
              >
                Confirm booking
              </Button>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

// LRN-09 Sessions List & LRN-10 Session Detail
export const SessionsListPage: React.FC = () => {
  const { state, navigate } = useApp();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const sessions = state.sessions.filter((s) => s.learnerId === state.currentUserId);
  const filtered = sessions.filter((s) =>
    tab === 'upcoming' ? s.status === 'scheduled' || s.status === 'live' : s.status !== 'scheduled' && s.status !== 'live'
  );

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'Mentors', route: '/app/mentors' }, { label: 'Sessions' }]}
      pageTitle="Sessions"
      primaryAction={{ label: 'Book a session', onClick: () => navigate('/app/book/mentor-ifeoma') }}
    >
      <div className="space-y-6">
        <Tabs
          value={tab}
          onChange={(v) => setTab(v as typeof tab)}
          tabs={[
            { value: 'upcoming', label: 'Upcoming', count: sessions.filter((s) => s.status === 'scheduled').length },
            { value: 'past', label: 'Past', count: sessions.filter((s) => s.status !== 'scheduled').length },
          ]}
        />
        <DataTable
          rows={filtered}
          onRowClick={(r) => navigate(`/app/sessions/${r.id}`)}
          columns={[
            { key: 'title', header: 'Session', render: (r) => r.title },
            { key: 'duration', header: 'Duration', render: (r) => `${r.durationMin} min` },
            { key: 'status', header: 'Status', render: (r) => <StatusPill tone={r.status === 'completed' ? 'success' : r.status === 'cancelled' || r.status === 'missed' ? 'danger' : 'info'} label={r.status} /> },
          ]}
        />
      </div>
    </AppShell>
  );
};

export const SessionDetailPage: React.FC<{ sessionId: string }> = ({ sessionId }) => {
  const { state, setState, navigate, showToast } = useApp();
  const session = state.sessions.find((s) => s.id === sessionId) ?? state.sessions[0];
  const mentor = state.mentors.find((m) => m.userId === session.mentorId);
  const [cancelOpen, setCancelOpen] = useState(false);

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'Sessions', route: '/app/sessions' }, { label: session.title }]}
      pageTitle={session.title}
      pageMeta={`With ${mentor?.name ?? 'Mentor'} · ${session.durationMin} min`}
      primaryAction={session.status === 'scheduled' ? { label: 'Join room', onClick: () => navigate(`/room/${session.id}`) } : undefined}
      secondaryAction={session.status === 'scheduled' ? { label: 'Cancel session', onClick: () => setCancelOpen(true) } : undefined}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Agenda & preparation">
          <p className="text-[14px] text-[#4B5753]">{session.agenda}</p>
        </Card>
        <Card title="Notes & action items">
          <p className="text-[14px] text-[#4B5753]">{session.notes || 'Mentor notes appear after the session completes.'}</p>
          {session.actionItems.length > 0 && (
            <ul className="mt-3 space-y-2 text-[14px]">
              {session.actionItems.map((ai) => (
                <li key={ai.id} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1E7A4C]" />
                  <span>{ai.text}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <ConfirmModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this session?"
        body="Cancelling within 12 hours forfeits 1 session credit or counts toward missed required checkpoints."
        cancelLabel="Keep session"
        confirmLabel="Cancel session"
        onConfirm={() => {
          setState((prev) => ({
            ...prev,
            sessions: prev.sessions.map((s) => (s.id === session.id ? { ...s, status: 'cancelled' } : s)),
          }));
          showToast('Session cancelled.');
          navigate('/app/sessions');
        }}
      />
    </AppShell>
  );
};

// LRN-11 Assessments Hub
export const AssessmentsHubPage: React.FC = () => {
  const { state, navigate } = useApp();
  const { learnerAttempts } = useLearnerBundle();
  return (
    <AppShell area="learner" breadcrumbs={[{ label: 'Assessments' }]} pageTitle="Assessments" pageMeta="Level exams and projects">
      <DataTable
        rows={state.assessments}
        onRowClick={(row) =>
          navigate(row.type === 'project' ? `/app/projects/${row.id}` : `/app/assessments/${row.id}/intro`)
        }
        columns={[
          { key: 'title', header: 'Assessment', render: (r) => r.title },
          { key: 'type', header: 'Type', render: (r) => <span className="capitalize">{r.type}</span> },
          { key: 'level', header: 'Level', render: (r) => `Level ${r.levelNumber}` },
          {
            key: 'status',
            header: 'Status',
            render: (r) => {
              const att = learnerAttempts.find((a) => a.assessmentId === r.id);
              if (att?.passed) return <StatusPill tone="success" label={`Passed (${att.scorePct}%)`} />;
              if (att) return <StatusPill tone="warning" label={`Attempted (${att.scorePct}%)`} />;
              return <StatusPill tone="neutral" label="Ready" />;
            },
          },
        ]}
      />
    </AppShell>
  );
};

// LRN-12 Exam Intro, LRN-13 Exam Taking (Focus template), LRN-14 Exam Result
export const AssessmentFlowPage: React.FC<{ id: string; phase: 'intro' | 'take' | 'result' }> = ({ id, phase }) => {
  const { state, navigate, recordAttempt, openTutorDrawer, showToast } = useApp();
  const assessment = state.assessments.find((a) => a.id === id) ?? state.assessments[0];
  const attempts = state.attempts.filter((a) => a.learnerId === state.currentUserId && a.assessmentId === assessment.id);
  const eligibility = canTakeExam(attempts, Date.now());

  const [ready, setReady] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number | number[]>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState((assessment.durationMin ?? 45) * 60);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  useEffect(() => {
    if (phase !== 'take') return;
    const onBlur = () => {
      setTabSwitches((c) => c + 1);
      showToast('Leaving the exam window is recorded');
    };
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    window.addEventListener('blur', onBlur);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('blur', onBlur);
    };
  }, [phase]);

  const finishExam = () => {
    const qs = assessment.questions;
    let correct = 0;
    const topicScores: Record<string, number> = {};
    for (const q of qs) {
      const given = answers[q.id];
      let ok = false;
      if (q.type === 'short' && typeof given === 'string') {
        ok = given.trim().length > 8;
      } else if (Array.isArray(q.correctAnswer) && Array.isArray(given)) {
        ok = q.correctAnswer.length === given.length && q.correctAnswer.every((v) => given.includes(v));
      } else {
        ok = given === q.correctAnswer;
      }
      if (ok) correct++;
      topicScores[q.topic] = ok ? 90 : 55;
    }
    const scorePct = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 82;
    const passed = scorePct >= assessment.passPct;

    recordAttempt({
      id: `att-${Date.now()}`,
      assessmentId: assessment.id,
      learnerId: state.currentUserId,
      number: attempts.length + 1,
      startedAt: new Date().toISOString(),
      submittedAt: new Date().toISOString(),
      scorePct,
      passed,
      topicScores,
      tabSwitches,
      cooldownUntil: passed ? undefined : new Date(Date.now() + 48 * 3600000).toISOString(),
      status: 'graded',
    });
    setSubmitModalOpen(false);
    navigate(`/app/assessments/${assessment.id}/result`);
  };

  if (phase === 'intro') {
    return (
      <AppShell
        area="learner"
        breadcrumbs={[{ label: 'Assessments', route: '/app/assessments' }, { label: assessment.title }]}
        pageTitle={assessment.title}
        pageMeta={`Pass mark ${assessment.passPct}% · ${assessment.questions.length} questions · ${assessment.durationMin ?? 45} min`}
      >
        <div className="max-w-[560px] mx-auto">
          <Card>
            <div className="space-y-4">
              <div className="text-[14px] text-[#4B5753] space-y-1">
                <div>• Tutor is paused during the exam</div>
                <div>• Answers auto-save as you progress</div>
                <div>• Switching browser windows is logged</div>
                <div>• Attempts left: {eligibility.attemptsRemaining} of 3</div>
              </div>
              {!eligibility.allowed ? (
                <AlertStrip
                  tone="danger"
                  title="Retake locked"
                  subtitle={eligibility.reason ?? 'Recovery session required.'}
                  actionLabel="Book Recovery Session"
                  onAction={() => navigate('/app/book/mentor-ifeoma?type=recovery')}
                />
              ) : (
                <>
                  <label className="flex items-center gap-2 text-[14px] cursor-pointer">
                    <input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} />
                    <span>I'm ready to start</span>
                  </label>
                  <Button
                    variant="primary"
                    disabled={!ready}
                    onClick={() => navigate(`/app/assessments/${assessment.id}/take`)}
                    className="w-full"
                  >
                    Start exam
                  </Button>
                </>
              )}
            </div>
          </Card>
        </div>
      </AppShell>
    );
  }

  if (phase === 'take') {
    const q = assessment.questions[qIdx] ?? assessment.questions[0];
    const mins = Math.floor(secondsLeft / 60);
    const secs = String(secondsLeft % 60).padStart(2, '0');
    const unansweredCount = assessment.questions.filter((item) => answers[item.id] === undefined).length;

    return (
      // Focus template: no sidebar, no Ask Tutor button
      <div className="min-h-screen bg-[#F7F8F7] text-[#081611] flex flex-col">
        <header className="h-14 bg-white border-b border-[#E4E7E5] px-6 flex items-center justify-between">
          <div className="text-[15px] font-medium truncate">{assessment.title}</div>
          <div className="flex items-center gap-4">
            <span
              aria-live="polite"
              className="font-mono-tabular text-[14px] font-medium px-2.5 py-1 rounded bg-[#EFF1F0]"
            >
              {mins}:{secs}
            </span>
            <Button variant="secondary" size="sm" onClick={() => setSubmitModalOpen(true)}>
              Submit exam
            </Button>
          </div>
        </header>

        <main className="flex-1 max-w-[960px] w-full mx-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-8">
            <Card>
              <div className="flex items-center justify-between text-[13px] text-[#4B5753] mb-3">
                <span>Question {qIdx + 1} of {assessment.questions.length} · {q?.topic}</span>
                <button
                  type="button"
                  onClick={() => setFlagged({ ...flagged, [q.id]: !flagged[q.id] })}
                  className={`inline-flex items-center gap-1 cursor-pointer ${flagged[q?.id] ? 'text-[#8A6A00] font-medium' : ''}`}
                >
                  <Flag className="w-3.5 h-3.5" /> {flagged[q?.id] ? 'Flagged' : 'Flag for review'}
                </button>
              </div>
              <h2 className="text-[18px] font-medium mb-4">{q?.prompt}</h2>

              {q?.type === 'short' ? (
                <textarea
                  rows={4}
                  value={(answers[q.id] as string) ?? ''}
                  onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                  placeholder="Write your short answer..."
                  className="w-full p-3 rounded-[8px] border border-[#E4E7E5]"
                />
              ) : (
                <div className="space-y-2.5">
                  {(q?.options ?? []).map((opt, idx) => {
                    const isMulti = q.type === 'multi';
                    const checked = isMulti
                      ? Array.isArray(answers[q.id]) && (answers[q.id] as number[]).includes(idx)
                      : answers[q.id] === idx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (!isMulti) {
                            setAnswers({ ...answers, [q.id]: idx });
                          } else {
                            const prevArr = Array.isArray(answers[q.id]) ? (answers[q.id] as number[]) : [];
                            setAnswers({
                              ...answers,
                              [q.id]: prevArr.includes(idx) ? prevArr.filter((v) => v !== idx) : [...prevArr, idx],
                            });
                          }
                        }}
                        className={`w-full text-left px-4 py-3 rounded-[8px] border text-[15px] cursor-pointer ${
                          checked ? 'border-[#1E4D3B] bg-[#E6F0EA]/60 font-medium' : 'border-[#E4E7E5]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 flex justify-between">
                <Button variant="secondary" disabled={qIdx === 0} onClick={() => setQIdx((i) => i - 1)}>
                  Previous
                </Button>
                {qIdx < assessment.questions.length - 1 ? (
                  <Button variant="primary" onClick={() => setQIdx((i) => i + 1)}>Next</Button>
                ) : (
                  <Button variant="primary" onClick={() => setSubmitModalOpen(true)}>Submit exam</Button>
                )}
              </div>
            </Card>
          </div>

          <div className="md:col-span-4 space-y-4">
            <Card title="Question navigator">
              <div className="grid grid-cols-5 gap-2">
                {assessment.questions.map((item, idx) => {
                  const ans = answers[item.id] !== undefined;
                  const flg = flagged[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setQIdx(idx)}
                      className={`h-9 rounded-[6px] border text-[13px] font-medium cursor-pointer ${
                        idx === qIdx
                          ? 'border-[#1E4D3B] ring-1 ring-[#1E4D3B]'
                          : flg
                          ? 'bg-[#FDF6D8] border-[#E4E7E5]'
                          : ans
                          ? 'bg-[#E6F0EA] border-[#E4E7E5]'
                          : 'bg-white border-[#E4E7E5]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 text-[12px] text-[#4B5753]">
                Tutor is paused during exams · Tab switches logged: {tabSwitches}
              </div>
            </Card>
          </div>
        </main>

        <ConfirmModal
          open={submitModalOpen}
          onClose={() => setSubmitModalOpen(false)}
          title={`Submit with ${unansweredCount} unanswered?`}
          body="Once submitted, your answers are graded immediately."
          cancelLabel="Review answers"
          confirmLabel="Submit exam"
          danger={false}
          onConfirm={finishExam}
        />
      </div>
    );
  }

  // phase === 'result' (LRN-14)
  const latest = attempts[attempts.length - 1];
  const score = latest?.scorePct ?? 0;
  const passed = Boolean(latest?.passed);

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'Assessments', route: '/app/assessments' }, { label: 'Result' }]}
      pageTitle={assessment.title}
      pageMeta={`Attempt ${latest?.number ?? 1} of 3`}
    >
      <div className="max-w-[680px] mx-auto space-y-6">
        <Card>
          <StatusPill tone={passed ? 'success' : 'danger'} label={passed ? 'Passed' : `Not passed — you need ${assessment.passPct}%`} />
          <div className="mt-3 text-[40px] font-semibold tabular-nums">{score}%</div>
          <div className="mt-4 space-y-2 border-t border-[#EFF1F0] pt-4">
            {Object.entries(latest?.topicScores ?? {}).map(([topic, pct]) => (
              <div key={topic} className="flex justify-between text-[14px]">
                <span>{topic}</span>
                <span className="font-medium tabular-nums">{pct}%</span>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => navigate(`/app/gate/${assessment.trackId}/${assessment.levelNumber}`)}>
              Back to Level {assessment.levelNumber} gate
            </Button>
            {!passed && (
              <Button variant="secondary" onClick={() => openTutorDrawer({ label: `Exam review › ${assessment.title}` })}>
                Explain my mistakes
              </Button>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

// LRN-15 Project Submission & LRN-16 Level Gate Review
export const ProjectPage: React.FC<{ projectId: string }> = ({ projectId }) => {
  const { state, navigate, submitProject } = useApp();
  const project = state.assessments.find((a) => a.id === projectId) ?? state.assessments.find((a) => a.type === 'project')!;
  const existing = state.submissions.find((s) => s.learnerId === state.currentUserId && s.assessmentId === project.id);

  const [link, setLink] = useState(existing?.links[0] ?? 'https://figma.com/file/checkout-wireframe');
  const [note, setNote] = useState(existing?.note ?? '');

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'My Learning', route: '/app/learn' }, { label: project.title }]}
      pageTitle={project.title}
      pageMeta={`Due ${project.dueDate ?? '20 Dec 2026'}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <Card title="Project brief">
            <p className="text-[15px] text-[#4B5753]">{project.brief}</p>
            <ul className="mt-4 space-y-1.5 text-[14px]">
              {(project.deliverables ?? []).map((d) => (
                <li key={d}>• {d}</li>
              ))}
            </ul>
          </Card>

          <Card title="Rubric criteria">
            <div className="divide-y divide-[#EFF1F0]">
              {(project.rubricCriteria ?? []).map((c) => (
                <div key={c.id} className="py-3">
                  <div className="text-[15px] font-medium">{c.title}</div>
                  <div className="text-[13px] text-[#4B5753]">{c.target}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card title="Submission">
            {existing ? (
              <div className="space-y-3">
                <StatusPill
                  tone={existing.result === 'Needs revision' ? 'danger' : existing.status === 'graded' ? 'success' : 'warning'}
                  label={existing.result ?? 'In review — Ifeoma usually reviews within 3 days'}
                />
                {existing.overallComment && <p className="text-[14px] text-[#4B5753]">{existing.overallComment}</p>}
                <Button variant="secondary" onClick={() => navigate(`/app/gate/${project.trackId}/${project.levelNumber}`)}>
                  Back to gate
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitProject({
                    assessmentId: project.id,
                    projectTitle: project.title,
                    files: ['submission-pack.pdf'],
                    links: [link],
                    note,
                  });
                }}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="proj-link" className="block text-[13px] font-medium mb-1">Figma / Portfolio link</label>
                  <input id="proj-link" required value={link} onChange={(e) => setLink(e.target.value)} className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </div>
                <div>
                  <label htmlFor="proj-note" className="block text-[13px] font-medium mb-1">Notes for reviewer</label>
                  <textarea id="proj-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="w-full p-3 rounded-[8px] border border-[#E4E7E5]" />
                </div>
                <Button type="submit" variant="primary" className="w-full">Submit for review</Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
};

export const LevelGatePage: React.FC<{ trackId: string; levelNum: number }> = ({ trackId, levelNum }) => {
  const { state, setState, navigate } = useApp();
  const track = state.tracks.find((t) => t.id === trackId) ?? state.tracks[0];
  const { enrollment, learnerAttempts, learnerSubs, learnerSessions } = useLearnerBundle();
  const gate = evaluateLevelGate({
    track,
    levelNumber: levelNum as 1 | 2 | 3 | 4,
    lessonProgress: state.lessonProgress,
    attempts: learnerAttempts,
    submissions: learnerSubs,
    sessions: learnerSessions,
    learnerId: state.currentUserId,
  });

  if (gate.allPassed) {
    return (
      <AppShell area="learner" breadcrumbs={[{ label: `Level ${levelNum} Gate` }]} pageTitle={`Level ${levelNum} complete`}>
        <SuccessScreen
          title={`Level ${levelNum} complete`}
          detail="All lessons, exam requirements, and mentor checkpoints passed."
          stats={[
            { label: 'Level', value: `${levelNum} of 4` },
            { label: 'Exam', value: 'Passed' },
            { label: 'Checkpoint', value: 'Done' },
          ]}
          primaryLabel={levelNum < 4 ? `Start Level ${levelNum + 1}` : 'Go to Career hub'}
          onPrimary={() => {
            if (levelNum < 4) {
              const nextLvl = (levelNum + 1) as 1 | 2 | 3 | 4;
              setState((prev) => ({
                ...prev,
                enrollments: prev.enrollments.map((e) =>
                  e.id === enrollment.id
                    ? { ...e, currentLevel: nextLvl, unlockedLevel: Math.max(e.unlockedLevel, nextLvl) as 1 | 2 | 3 | 4 }
                    : e
                ),
              }));
              navigate(`/app/learn/${track.id}/level/${nextLvl}`);
            } else {
              navigate('/app/career');
            }
          }}
        />
      </AppShell>
    );
  }

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'My Learning', route: '/app/learn' }, { label: `Level ${levelNum} Gate` }]}
      pageTitle={`Level ${levelNum} Gate`}
      pageMeta="Complete each item below to unlock the next level"
    >
      <div className="max-w-[760px]">
        <Card>
          <GateChecklist items={gate.items} onNavigate={navigate} />
        </Card>
      </div>
    </AppShell>
  );
};

// LRN-17 Career Hub, LRN-18 Certificates, LRN-19 Talent Profile, LRN-20..21 Jobs, LRN-22 Applications, LRN-23 Offer, LRN-24 Upgrade
export const CareerHubPage: React.FC = () => {
  const { navigate } = useApp();
  const { readiness, cert, profile } = useLearnerBundle();
  const [showCalc, setShowCalc] = useState(false);

  return (
    <AppShell area="learner" breadcrumbs={[{ label: 'Career' }]} pageTitle="Career readiness" pageMeta="Progress toward certification and employer Talent Board visibility">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 flex flex-col items-center text-center">
          <ProgressRing valuePct={readiness.score} bandLabel={readiness.band} size="lg" />
          <div className="mt-4">
            {cert?.status === 'issued' ? (
              <StatusPill tone="success" label="Certified" />
            ) : (
              <StatusPill tone="warning" label={readiness.score >= 80 ? 'Certification pending review' : `Need 80/100 to certify`} />
            )}
          </div>
          <button type="button" onClick={() => setShowCalc(!showCalc)} className="mt-3 text-[13px] text-[#1E4D3B] hover:underline cursor-pointer">
            How it's calculated
          </button>
          {showCalc && (
            <div className="mt-3 w-full text-left text-[13px] bg-[#EFF1F0] rounded-[8px] p-3 space-y-1">
              <div>Levels completed: {readiness.components.levels}/40</div>
              <div>Exam average: {readiness.components.exams}/20</div>
              <div>Projects quality: {readiness.components.projects}/20</div>
              <div>Mentor endorsement: {readiness.components.endorsement}/10</div>
              <div>Profile completeness: {readiness.components.profile}/10</div>
            </div>
          )}
        </Card>

        <div className="lg:col-span-7 space-y-6">
          <Card title="Improve your score">
            <div className="divide-y divide-[#EFF1F0] text-[14px]">
              <div className="py-3 flex justify-between items-center">
                <span>Complete your talent profile</span>
                <Button variant="secondary" size="sm" onClick={() => navigate('/app/career/profile')}>Edit profile</Button>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span>Talent Board visibility: {profile.visible ? 'Live' : 'Locked until certified'}</span>
                <Button variant="secondary" size="sm" onClick={() => navigate('/app/career/jobs')}>Browse jobs</Button>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span>Certificates & verification</span>
                <Button variant="secondary" size="sm" onClick={() => navigate('/app/career/certificates')}>View certificates</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
};

export const CertificatesPage: React.FC = () => {
  const { navigate, showToast } = useApp();
  const { cert } = useLearnerBundle();
  return (
    <AppShell area="learner" breadcrumbs={[{ label: 'Career', route: '/app/career' }, { label: 'Certificates' }]} pageTitle="Certificates">
      {!cert || cert.status !== 'issued' ? (
        <Card>
          <EmptyState
            icon="shield"
            title="No certificate issued yet"
            body="Finish Level 4 and reach a Readiness Score of 80 to earn your verifiable certificate."
            actionLabel="View readiness"
            onAction={() => navigate('/app/career')}
          />
        </Card>
      ) : (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <StatusPill tone="success" label="Issued" />
              <h2 className="mt-2 text-[20px] font-semibold">{cert.trackName}</h2>
              <p className="text-[13px] text-[#4B5753] font-mono-tabular mt-1">{cert.id} · Issued {cert.issuedAt}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => showToast('Verification link copied.')}>Copy link</Button>
              <Button variant="primary" size="sm" onClick={() => navigate(`/verify/${cert.id}`)}>Open public verify page</Button>
            </div>
          </div>
        </Card>
      )}
    </AppShell>
  );
};

export const TalentProfileEditorPage: React.FC = () => {
  const { state, setState, showToast } = useApp();
  const { profile, cert } = useLearnerBundle();
  const [headline, setHeadline] = useState(profile.headline);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);
  const [confirmGoLive, setConfirmGoLive] = useState(false);

  const isCertified = cert?.status === 'issued';

  return (
    <AppShell area="learner" breadcrumbs={[{ label: 'Career', route: '/app/career' }, { label: 'Talent profile' }]} pageTitle="Talent profile">
      <div className="max-w-[760px] space-y-6">
        <Card title="Employer Talent Board visibility">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[15px] font-medium">Show me on the Talent Board</div>
              <div className="text-[13px] text-[#4B5753]">
                {isCertified ? 'Verified employers can discover your projects and request interviews.' : "Unlocks when you're certified"}
              </div>
            </div>
            <Button
              variant={profile.visible ? 'secondary' : 'primary'}
              disabled={!isCertified}
              title={!isCertified ? "Unlocks when you're certified" : undefined}
              onClick={() => {
                if (profile.visible) {
                  setState((prev) => ({
                    ...prev,
                    talentProfiles: prev.talentProfiles.map((tp) => (tp.learnerId === profile.learnerId ? { ...tp, visible: false } : tp)),
                  }));
                } else {
                  setConfirmGoLive(true);
                }
              }}
            >
              {profile.visible ? 'Visible · Hide' : 'Go live'}
            </Button>
          </div>
        </Card>

        <Card title="Profile details">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setState((prev) => ({
                ...prev,
                talentProfiles: prev.talentProfiles.map((tp) =>
                  tp.learnerId === profile.learnerId ? { ...tp, headline, bio, location } : tp
                ),
              }));
              showToast('Talent profile saved.');
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="tp-head" className="block text-[13px] font-medium mb-1">Headline</label>
              <input id="tp-head" value={headline} onChange={(e) => setHeadline(e.target.value)} className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
            </div>
            <div>
              <label htmlFor="tp-loc" className="block text-[13px] font-medium mb-1">Location</label>
              <input id="tp-loc" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
            </div>
            <div>
              <label htmlFor="tp-bio" className="block text-[13px] font-medium mb-1">Bio</label>
              <textarea id="tp-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full p-3 rounded-[8px] border border-[#E4E7E5]" />
            </div>
            <Button type="submit" variant="primary">Save profile</Button>
          </form>
        </Card>
      </div>
      <ConfirmModal
        open={confirmGoLive}
        onClose={() => setConfirmGoLive(false)}
        title="Go live on the Talent Board?"
        body="Verified employers will see your headline, verified skills, project grades, and mentor endorsement."
        cancelLabel="Not now"
        confirmLabel="Go live"
        danger={false}
        onConfirm={() => {
          setState((prev) => ({
            ...prev,
            talentProfiles: prev.talentProfiles.map((tp) => (tp.learnerId === profile.learnerId ? { ...tp, visible: true } : tp)),
          }));
          showToast('Your talent profile is live.');
        }}
      />
    </AppShell>
  );
};

export const LearnerJobsBoardPage: React.FC = () => {
  const { state, navigate } = useApp();
  const { readiness, cert } = useLearnerBundle();
  const [query, setQuery] = useState('');
  const [workMode, setWorkMode] = useState('All');
  const jobs = filterJobs(state.jobs, query, workMode);
  const isCertified = cert?.status === 'issued';

  return (
    <AppShell area="learner" breadcrumbs={[{ label: 'Career', route: '/app/career' }, { label: 'Jobs' }]} pageTitle="Jobs board">
      <div className="space-y-6">
        {!isCertified && (
          <AlertStrip
            tone="attention"
            title={`Get certified to apply — you're ${readiness.score} / 80`}
            subtitle="You can browse open roles now. Applying unlocks once your Level 4 certificate is issued."
            actionLabel="View readiness"
            onAction={() => navigate('/app/career')}
          />
        )}

        <div className="flex flex-wrap items-center gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search jobs, companies, skills..."
            className="h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white w-full sm:w-80"
          />
          {['All', 'Remote', 'Hybrid', 'On-site'].map((m) => (
            <FilterChip key={m} label={m} selected={workMode === m} onClick={() => setWorkMode(m)} />
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <Card key={job.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[16px] font-medium">{job.title}</div>
                  <div className="text-[13px] text-[#4B5753]">{job.companyName} · {job.location}</div>
                </div>
                <StatusPill tone="neutral" label={job.workMode} />
              </div>
              <div className="mt-3 text-[14px] font-medium tabular-nums">
                {formatNgn(job.salaryMinNgn)} – {formatNgn(job.salaryMaxNgn)} / mo
              </div>
              <Button variant="secondary" chevron onClick={() => navigate(`/app/career/jobs/${job.id}`)} className="mt-4 w-full">
                View job
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

export const LearnerJobDetailPage: React.FC<{ jobId: string }> = ({ jobId }) => {
  const { state, setState, navigate, showToast } = useApp();
  const { cert, readiness } = useLearnerBundle();
  const job = state.jobs.find((j) => j.id === jobId) ?? state.jobs[0];
  const isCertified = cert?.status === 'issued';
  const alreadyApplied = state.applications.some((a) => a.jobId === job.id && a.learnerId === state.currentUserId);
  const [applyOpen, setApplyOpen] = useState(false);
  const [answerText, setAnswerText] = useState('');

  return (
    <AppShell
      area="learner"
      breadcrumbs={[{ label: 'Jobs', route: '/app/career/jobs' }, { label: job.title }]}
      pageTitle={job.title}
      pageMeta={`${job.companyName} · ${job.location} · ${job.workMode}`}
      primaryAction={{
        label: alreadyApplied ? 'Applied' : isCertified ? 'Apply' : `Locked (${readiness.score}/80)`,
        disabled: alreadyApplied || !isCertified,
        onClick: () => setApplyOpen(true),
      }}
    >
      <div className="max-w-[760px] space-y-6">
        <Card title="Role overview">
          <p className="text-[15px] text-[#4B5753]">{job.description}</p>
          <div className="mt-4 font-medium tabular-nums">
            Compensation: {formatNgn(job.salaryMinNgn)} – {formatNgn(job.salaryMaxNgn)} / month
          </div>
          <ul className="mt-4 space-y-1.5 text-[14px]">
            {job.responsibilities.map((r) => (
              <li key={r}>• {r}</li>
            ))}
          </ul>
        </Card>
      </div>
      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply to ${job.companyName}`}>
        <div className="space-y-4">
          {job.screeningQuestions.length > 0 && (
            <div>
              <label className="block text-[13px] font-medium mb-1">{job.screeningQuestions[0]}</label>
              <textarea rows={3} value={answerText} onChange={(e) => setAnswerText(e.target.value)} className="w-full p-3 rounded-[8px] border border-[#E4E7E5]" />
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  applications: [
                    {
                      id: `app-${Date.now()}`,
                      jobId: job.id,
                      learnerId: prev.currentUserId,
                      stage: 'applied',
                      answers: job.screeningQuestions[0] ? [{ question: job.screeningQuestions[0], answer: answerText }] : [],
                      createdAt: new Date().toISOString().slice(0, 10),
                      updatedAt: new Date().toISOString().slice(0, 10),
                    },
                    ...prev.applications,
                  ],
                }));
                setApplyOpen(false);
                showToast('Application submitted.');
                navigate('/app/career/applications');
              }}
            >
              Submit
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
};

export const LearnerApplicationsPage: React.FC = () => {
  const { state, setState, navigate, showToast } = useApp();
  const apps = state.applications.filter((a) => a.learnerId === state.currentUserId);
  const myInterviews = state.interviews.filter((i) => i.learnerId === state.currentUserId);
  const myOffers = state.offers.filter((o) => o.learnerId === state.currentUserId);

  return (
    <AppShell area="learner" breadcrumbs={[{ label: 'Career', route: '/app/career' }, { label: 'Applications' }]} pageTitle="Applications, interviews & offers">
      <div className="space-y-6">
        {myOffers.length > 0 && (
          <Card title="Offers">
            {myOffers.map((o) => (
              <div key={o.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="text-[15px] font-medium">{o.role} at {o.companyName}</div>
                  <div className="text-[13px] text-[#4B5753] tabular-nums">{formatNgn(o.salaryNgn)}/mo · Starts {o.startDate}</div>
                </div>
                <Button variant="primary" size="sm" onClick={() => navigate(`/app/career/offers/${o.id}`)}>Review offer</Button>
              </div>
            ))}
          </Card>
        )}

        {myInterviews.length > 0 && (
          <Card title="Interview invitations">
            {myInterviews.map((intv) => (
              <div key={intv.id} className="py-3 space-y-2 border-b border-[#EFF1F0] last:border-0">
                <div className="flex justify-between">
                  <div className="font-medium">{intv.jobTitle} · {intv.companyName}</div>
                  <StatusPill tone={intv.status === 'scheduled' ? 'success' : 'warning'} label={intv.status} />
                </div>
                {intv.status === 'awaiting_candidate' && (
                  <div className="flex flex-wrap gap-2">
                    {intv.proposedSlots.map((slot) => (
                      <Button
                        key={slot}
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setState((prev) => ({
                            ...prev,
                            interviews: prev.interviews.map((x) =>
                              x.id === intv.id ? { ...x, selectedSlot: slot, status: 'scheduled' } : x
                            ),
                          }));
                          showToast(`Interview confirmed for ${slot}`);
                        }}
                      >
                        Pick {slot}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </Card>
        )}

        <DataTable
          rows={apps}
          emptyTitle="No applications yet"
          emptyBody="Apply to open roles once you are certified."
          columns={[
            { key: 'job', header: 'Job', render: (r) => state.jobs.find((j) => j.id === r.jobId)?.title ?? 'Role' },
            { key: 'stage', header: 'Stage', render: (r) => <StatusPill tone="info" label={r.stage} /> },
            { key: 'updated', header: 'Updated', render: (r) => r.updatedAt },
          ]}
        />
      </div>
    </AppShell>
  );
};

// LRN-23 Offer Review -> Hired Success -> HR Activation
export const OfferReviewPage: React.FC<{ offerId: string }> = ({ offerId }) => {
  const { state, respondToOffer, navigate } = useApp();
  const offer = state.offers.find((o) => o.id === offerId) ?? state.offers[0];
  const [confirmAccept, setConfirmAccept] = useState(false);

  if (offer.status === 'accepted') {
    return (
      <AppShell area="learner" breadcrumbs={[{ label: 'Offer' }]} pageTitle="Offer accepted">
        <SuccessScreen
          title="Congratulations, you're hired"
          detail={`${offer.role} at ${offer.companyName}`}
          stats={[
            { label: 'Salary', value: formatNgn(offer.salaryNgn) },
            { label: 'Start date', value: offer.startDate },
            { label: 'Payroll', value: offer.payViaHR ? 'Ajian Labs HR' : 'Direct' },
          ]}
          primaryLabel={offer.payViaHR ? 'Set up Ajian Labs HR' : 'Go to Home'}
          onPrimary={() => navigate(offer.payViaHR ? '/hr/onboarding/1' : '/app/home')}
        />
      </AppShell>
    );
  }

  return (
    <AppShell area="learner" breadcrumbs={[{ label: 'Applications', route: '/app/career/applications' }, { label: 'Offer' }]} pageTitle={`Offer from ${offer.companyName}`}>
      <div className="max-w-[760px]">
        <Card>
          <h2 className="text-[20px] font-semibold">{offer.role}</h2>
          <div className="mt-4 divide-y divide-[#EFF1F0] text-[15px]">
            <div className="py-3 flex justify-between"><span className="text-[#4B5753]">Monthly gross salary</span><span className="font-semibold tabular-nums">{formatNgn(offer.salaryNgn)}</span></div>
            <div className="py-3 flex justify-between"><span className="text-[#4B5753]">Start date</span><span>{offer.startDate}</span></div>
            <div className="py-3 flex justify-between"><span className="text-[#4B5753]">Probation</span><span>{offer.probationMonths} months</span></div>
            <div className="py-3 flex justify-between"><span className="text-[#4B5753]">Payroll</span><span>{offer.payViaHR ? 'Paid through Ajian Labs HR' : 'Employer direct'}</span></div>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => { respondToOffer(offer.id, 'declined'); navigate('/app/career/applications'); }}>
              Decline offer
            </Button>
            <Button variant="primary" onClick={() => setConfirmAccept(true)}>Accept offer</Button>
          </div>
        </Card>
      </div>
      <ConfirmModal
        open={confirmAccept}
        onClose={() => setConfirmAccept(false)}
        title="Accept this offer?"
        body={`You will join ${offer.companyName} as ${offer.role} starting ${offer.startDate}.`}
        cancelLabel="Review again"
        confirmLabel="Accept offer"
        danger={false}
        onConfirm={() => respondToOffer(offer.id, 'accepted')}
      />
    </AppShell>
  );
};

// LRN-24 Plans & Credits
export const UpgradePlansPage: React.FC = () => {
  const { setState, showToast } = useApp();
  const { enrollment } = useLearnerBundle();

  return (
    <AppShell area="learner" breadcrumbs={[{ label: 'Upgrade' }]} pageTitle="Plans and session credits" pageMeta={`Current plan: ${enrollment.plan} · Credits: ${enrollment.credits}`}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Standard Plan">
          <div data-placeholder="true" className="text-[28px] font-semibold tabular-nums">₦18,000<span className="text-[14px] font-normal text-[#4B5753]">/mo</span></div>
          <p className="text-[14px] text-[#4B5753] mt-2">Unlocks Levels 2–4, unlimited Tutor, and 2 session credits monthly.</p>
          <Button
            variant="primary"
            className="mt-5 w-full"
            onClick={() => {
              setState((prev) => ({
                ...prev,
                enrollments: prev.enrollments.map((e) =>
                  e.id === enrollment.id ? { ...e, plan: 'standard', credits: e.credits + 2, dailyTutorLimit: 100 } : e
                ),
              }));
              showToast('Upgraded to Standard plan (+2 credits).');
            }}
          >
            Choose Standard
          </Button>
        </Card>
        <Card title="Pro Plan">
          <div data-placeholder="true" className="text-[28px] font-semibold tabular-nums">₦35,000<span className="text-[14px] font-normal text-[#4B5753]">/mo</span></div>
          <p className="text-[14px] text-[#4B5753] mt-2">All 4 levels plus 5 coaching session credits monthly.</p>
          <Button
            variant="secondary"
            className="mt-5 w-full"
            onClick={() => {
              setState((prev) => ({
                ...prev,
                enrollments: prev.enrollments.map((e) =>
                  e.id === enrollment.id ? { ...e, plan: 'pro', credits: e.credits + 5, dailyTutorLimit: 100 } : e
                ),
              }));
              showToast('Upgraded to Pro plan (+5 credits).');
            }}
          >
            Choose Pro
          </Button>
        </Card>
        <Card title="3-Credit Pack">
          <div data-placeholder="true" className="text-[28px] font-semibold tabular-nums">₦15,000</div>
          <p className="text-[14px] text-[#4B5753] mt-2">One-time top-up for extra 1:1 mentor coaching or project reviews.</p>
          <Button
            variant="secondary"
            className="mt-5 w-full"
            onClick={() => {
              setState((prev) => ({
                ...prev,
                enrollments: prev.enrollments.map((e) =>
                  e.id === enrollment.id ? { ...e, credits: e.credits + 3 } : e
                ),
              }));
              showToast('Added 3 session credits.');
            }}
          >
            Buy 3 credits
          </Button>
        </Card>
      </div>
    </AppShell>
  );
};
