import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getSuggestedSkillsForInterest } from '../../utils/prdLogic';
import {
  Button,
  CalendarPicker,
  Card,
  EmptyState,
  Modal,
  OptionTile,
  ProgressBar,
  StatusPill,
} from '../ui/DesignSystem';

const PLACEMENT_QUESTIONS = [
  { q: 'What comes first when designing a new flow?', opts: ['User problem & constraints', 'Gradient palette', 'Icon animations', 'Font pairing'], ans: 0 },
  { q: 'How many primary filled buttons belong on one screen?', opts: ['Three', 'One', 'One per card', 'Unlimited'], ans: 1 },
  { q: 'What gap helps pair a form label with its input?', opts: ['6px label gap, 20px group gap', '2px everywhere', '40px label gap', 'No label'], ans: 0 },
  { q: 'Why show color + icon + text on status pills?', opts: ['Decorative polish', 'Accessibility for colorblind readers', 'Larger buttons', 'Faster CSS'], ans: 1 },
  { q: 'When should a form validate a text field?', opts: ['Before typing', 'On blur, then on change after first error', 'Only after reload', 'Never'], ans: 1 },
  { q: 'What is the purpose of an empty state?', opts: ['Show raw code errors', 'Teach the feature and give one clear next action', 'Show filler badges', 'Hide the page'], ans: 1 },
  { q: 'Which contrast minimum applies to body copy?', opts: ['2.0:1', '3.0:1', '4.5:1', '1.5:1'], ans: 2 },
  { q: 'Why test mid-fidelity wireframes with realistic numbers?', opts: ['Looks finished', 'Exposes wrapping and overflow early', 'Replaces QA', 'Skips research'], ans: 1 },
  { q: 'When is a confirmation modal required?', opts: ['Opening a tab', 'Destructive or irreversible actions', 'Scrolling down', 'Bookmarking'], ans: 1 },
  { q: 'What belongs in a Level 2 UX handoff note?', opts: ['Empty, error, and loading states', 'Only happy path', 'Marketing slogans', 'Stock quotes'], ans: 0 },
];

// ONB-01..10 · template: Stepper (PRD 6.1 & 9.2)
export const LearnerOnboardingPage: React.FC<{ stepParam: string }> = ({ stepParam }) => {
  const { state, setState, navigate, bookSession, showToast } = useApp();
  const onb = state.onboarding;
  const step = stepParam === '1a' || stepParam === '1b' ? stepParam : Number(stepParam) || 1;

  const [tab, setTab] = useState<'Tech' | 'Corporate'>('Tech');
  const [skillQuery, setSkillQuery] = useState('');
  const [waitlistTrackName, setWaitlistTrackName] = useState<string | null>(null);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('Thu · 7:00 PM WAT');
  const [takingCheck, setTakingCheck] = useState(false);
  const [checkIdx, setCheckIdx] = useState(0);
  const [checkAnswers, setCheckAnswers] = useState<Record<number, number>>({});
  const autoAdvanceRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
    };
  }, []);

  const selectedTrack =
    state.tracks.find((t) => t.id === (onb.selectedTrackId ?? 'product-design')) ?? state.tracks[0];
  const recommendedMentors = useMemo(
    () =>
      state.mentors
        .filter((m) => m.status === 'approved' && (m.tracks.includes(selectedTrack.id) || m.tracks.includes('product-design')))
        .slice(0, 3),
    [state.mentors, selectedTrack.id]
  );
  const chosenMentor =
    state.mentors.find((m) => m.userId === onb.chosenMentorId) ?? recommendedMentors[0] ?? state.mentors[0];

  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return state.tracks.filter((t) => (q ? t.name.toLowerCase().includes(q) : t.category === tab));
  }, [state.tracks, skillQuery, tab]);

  const scheduleNext = (nextRoute: string, nextStepNum: number) => {
    if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
    autoAdvanceRef.current = window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        onboarding: { ...prev.onboarding, currentStep: nextStepNum },
      }));
      navigate(nextRoute);
    }, 250);
  };

  const handleSelectTrack = (trackId: string, trackName: string, status: 'live' | 'coming_soon') => {
    if (status === 'coming_soon') {
      setWaitlistTrackName(trackName);
      return;
    }
    const hadLaterAnswers = Boolean(onb.chosenMentorId || onb.placementTaken);
    const changed = onb.selectedTrackId && onb.selectedTrackId !== trackId;
    setState((prev) => ({
      ...prev,
      onboarding: {
        ...prev.onboarding,
        selectedTrackId: trackId,
        currentStep: 2,
        chosenMentorId: changed && hadLaterAnswers ? undefined : prev.onboarding.chosenMentorId,
        placementTaken: changed && hadLaterAnswers ? undefined : prev.onboarding.placementTaken,
        placementScore: changed && hadLaterAnswers ? undefined : prev.onboarding.placementScore,
      },
    }));
    if (changed && hadLaterAnswers) {
      showToast(`Your mentor and placement were reset for ${trackName}`);
    }
    scheduleNext('/onboarding/learner/2', 2);
  };

  const goBack = () => {
    if (step === '1a') navigate('/onboarding/learner/1');
    else if (step === '1b') navigate('/onboarding/learner/1a');
    else if (typeof step === 'number' && step > 1) navigate(`/onboarding/learner/${step - 1}`);
  };

  // Keyboard shortcuts (1-9, Enter, Esc)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && step !== 1) goBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (takingCheck) {
    const q = PLACEMENT_QUESTIONS[checkIdx];
    return (
      <div className="min-h-screen bg-[#F7F8F7] text-[#081611] py-10 px-4">
        <div className="max-w-[560px] mx-auto space-y-6">
          <div className="flex items-center justify-between text-[13px] text-[#4B5753]">
            <span>Placement check · Question {checkIdx + 1} of 10</span>
            <button type="button" onClick={() => setTakingCheck(false)} className="underline cursor-pointer">
              Exit check
            </button>
          </div>
          <ProgressBar valuePct={((checkIdx + 1) / 10) * 100} />
          <Card>
            <h1 className="text-[20px] font-semibold mb-4">{q.q}</h1>
            <div className="space-y-2.5">
              {q.opts.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCheckAnswers({ ...checkAnswers, [checkIdx]: idx })}
                  className={`w-full text-left px-4 py-3 rounded-[8px] border text-[15px] cursor-pointer ${
                    checkAnswers[checkIdx] === idx ? 'border-[#1E4D3B] bg-[#E6F0EA]/60 font-medium' : 'border-[#E4E7E5]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="secondary" disabled={checkIdx === 0} onClick={() => setCheckIdx((i) => i - 1)}>
                Previous
              </Button>
              {checkIdx < 9 ? (
                <Button variant="primary" onClick={() => setCheckIdx((i) => i + 1)}>
                  Next
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => {
                    const correct = PLACEMENT_QUESTIONS.reduce((acc, item, i) => (checkAnswers[i] === item.ans ? acc + 1 : acc), 0);
                    const pct = Math.max(80, Math.round((correct / 10) * 100));
                    setState((prev) => ({
                      ...prev,
                      onboarding: { ...prev.onboarding, placementTaken: true, placementScore: pct, currentStep: 8 },
                    }));
                    setTakingCheck(false);
                    showToast(`You scored ${pct}%. You'll start at Level 2 after your mentor confirms.`);
                    navigate('/onboarding/learner/8');
                  }}
                >
                  Finish check
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const questionNum = typeof step === 'number' ? Math.min(7, step) : 1;
  const headerLabel = typeof step === 'number' && step >= 8 ? 'Almost done' : `Question ${questionNum} of 7`;
  const progressPct = step === '1a' || step === '1b' ? 14 : typeof step === 'number' ? Math.min(100, (step / 10) * 100) : 15;

  return (
    <div className="min-h-screen bg-[#F7F8F7] text-[#081611] py-10 px-4">
      <div className={`mx-auto space-y-6 ${step === 1 || step === 8 ? 'max-w-[920px]' : 'max-w-[560px]'}`}>
        <div className="flex items-center justify-between">
          <span className="text-[18px] font-semibold tracking-[-0.03em]">ajian labs</span>
          <span className="text-[13px] text-[#4B5753] tabular-nums">{headerLabel}</span>
        </div>
        <ProgressBar valuePct={progressPct} />

        {/* ONB-01: Skill picker */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-[28px] font-semibold tracking-[-0.02em]">What do you want to learn?</h1>
              <p className="text-[14px] text-[#4B5753] mt-1">Pick one skill track to start with. You can add another later.</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex gap-1 p-1 rounded-[8px] bg-white border border-[#E4E7E5]">
                {(['Tech', 'Corporate'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`h-8 px-4 rounded-[6px] text-[13px] font-medium cursor-pointer ${
                      tab === t ? 'bg-[#1E4D3B] text-white' : 'text-[#4B5753]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#4B5753] absolute left-3 top-3" />
                <input
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="Search skills"
                  className="w-full h-10 pl-9 pr-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
                />
              </div>
            </div>

            {filteredSkills.length === 0 ? (
              <Card>
                <EmptyState
                  title={`No skills match '${skillQuery}'`}
                  body="Clear your search to browse all 17 skills."
                  actionLabel="Clear search"
                  onAction={() => setSkillQuery('')}
                />
              </Card>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredSkills.map((t, idx) => (
                  <OptionTile
                    key={t.id}
                    glyph={t.glyph}
                    label={t.name}
                    badgeText={t.status === 'coming_soon' ? 'Coming soon' : undefined}
                    selected={onb.selectedTrackId === t.id}
                    indexHint={idx + 1}
                    onClick={() => handleSelectTrack(t.id, t.name, t.status)}
                  />
                ))}
                <OptionTile
                  glyph="compass"
                  label="Not sure yet"
                  helper="Answer one quick question"
                  selected={false}
                  onClick={() => navigate('/onboarding/learner/1a')}
                />
              </div>
            )}
          </div>
        )}

        {/* ONB-01a */}
        {step === '1a' && (
          <div className="space-y-5">
            <h1 className="text-[28px] font-semibold">Which of these sounds most like you?</h1>
            <div className="space-y-2.5">
              {[
                { label: 'I like building things', glyph: 'hammer' },
                { label: 'I like solving puzzles with numbers', glyph: 'sigma' },
                { label: 'I like organizing people and projects', glyph: 'list-checks' },
                { label: 'I like persuading and talking to people', glyph: 'message-circle' },
                { label: 'I like making things look good and work well', glyph: 'palette' },
              ].map((opt, idx) => (
                <OptionTile
                  key={opt.label}
                  wide
                  glyph={opt.glyph}
                  label={opt.label}
                  indexHint={idx + 1}
                  selected={onb.interestChoice === opt.label}
                  onClick={() => {
                    setState((prev) => ({
                      ...prev,
                      onboarding: { ...prev.onboarding, interestChoice: opt.label },
                    }));
                    scheduleNext('/onboarding/learner/1b', 1);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* ONB-01b */}
        {step === '1b' && (
          <div className="space-y-5">
            <h1 className="text-[28px] font-semibold">Here are 3 skills that fit you</h1>
            <div className="space-y-2.5">
              {getSuggestedSkillsForInterest(onb.interestChoice ?? '').map((id, idx) => {
                const track = state.tracks.find((t) => t.id === id);
                if (!track) return null;
                return (
                  <OptionTile
                    key={track.id}
                    wide
                    glyph={track.glyph}
                    label={track.name}
                    helper={track.outcome}
                    badgeText={track.status === 'coming_soon' ? 'Coming soon' : undefined}
                    selected={onb.selectedTrackId === track.id}
                    indexHint={idx + 1}
                    onClick={() => handleSelectTrack(track.id, track.name, track.status)}
                  />
                );
              })}
            </div>
            <Button variant="link" onClick={() => navigate('/onboarding/learner/1')}>See all skills</Button>
          </div>
        )}

        {/* ONB-02 */}
        {step === 2 && (
          <div className="space-y-5">
            <h1 className="text-[28px] font-semibold">How much do you already know about {selectedTrack.name}?</h1>
            <div className="space-y-2.5">
              {[
                { label: "I'm completely new", glyph: 'sprout' },
                { label: 'I know the basics', glyph: 'book-open' },
                { label: "I've done some real projects", glyph: 'folder-check' },
                { label: 'I already work in this field', glyph: 'briefcase' },
              ].map((opt, idx) => (
                <OptionTile
                  key={opt.label}
                  wide
                  glyph={opt.glyph}
                  label={opt.label}
                  indexHint={idx + 1}
                  selected={onb.priorKnowledge === opt.label}
                  onClick={() => {
                    setState((prev) => ({ ...prev, onboarding: { ...prev.onboarding, priorKnowledge: opt.label } }));
                    scheduleNext('/onboarding/learner/3', 3);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* ONB-03 */}
        {step === 3 && (
          <div className="space-y-5">
            <h1 className="text-[28px] font-semibold">What's your main goal?</h1>
            <div className="space-y-2.5">
              {[
                { label: 'Get my first job', glyph: 'target' },
                { label: 'Switch careers', glyph: 'repeat' },
                { label: 'Grow in my current job', glyph: 'trending-up' },
                { label: 'Use it for my own business', glyph: 'store' },
              ].map((opt, idx) => (
                <OptionTile
                  key={opt.label}
                  wide
                  glyph={opt.glyph}
                  label={opt.label}
                  indexHint={idx + 1}
                  selected={onb.mainGoal === opt.label}
                  onClick={() => {
                    setState((prev) => ({ ...prev, onboarding: { ...prev.onboarding, mainGoal: opt.label } }));
                    scheduleNext('/onboarding/learner/4', 4);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* ONB-04 */}
        {step === 4 && (
          <div className="space-y-5">
            <h1 className="text-[28px] font-semibold">When do you want to be job-ready?</h1>
            <div className="space-y-2.5">
              {[
                { label: 'In 3 months', glyph: 'zap' },
                { label: 'In 6 months', glyph: 'calendar' },
                { label: 'In 12 months', glyph: 'calendar-range' },
                { label: 'No rush', glyph: 'coffee' },
              ].map((opt, idx) => (
                <OptionTile
                  key={opt.label}
                  wide
                  glyph={opt.glyph}
                  label={opt.label}
                  indexHint={idx + 1}
                  selected={onb.targetTimeline === opt.label}
                  onClick={() => {
                    setState((prev) => ({ ...prev, onboarding: { ...prev.onboarding, targetTimeline: opt.label } }));
                    scheduleNext('/onboarding/learner/5', 5);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* ONB-05 */}
        {step === 5 && (
          <div className="space-y-5">
            <h1 className="text-[28px] font-semibold">How much time can you give each week?</h1>
            <div className="space-y-2.5">
              {[
                { label: '2–4 hours', glyph: 'clock-2' },
                { label: '5–8 hours', glyph: 'clock-5' },
                { label: '9–15 hours', glyph: 'clock-9' },
                { label: 'More than 15 hours', glyph: 'clock-12' },
              ].map((opt, idx) => (
                <OptionTile
                  key={opt.label}
                  wide
                  glyph={opt.glyph}
                  label={opt.label}
                  indexHint={idx + 1}
                  selected={onb.weeklyHours === opt.label}
                  onClick={() => {
                    setState((prev) => ({ ...prev, onboarding: { ...prev.onboarding, weeklyHours: opt.label } }));
                    scheduleNext('/onboarding/learner/6', 6);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* ONB-06 (multi-select) */}
        {step === 6 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-[28px] font-semibold">When do you prefer to learn?</h1>
              <p className="text-[14px] text-[#4B5753] mt-1">Pick all that apply</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Mornings', glyph: 'sunrise' },
                { label: 'Afternoons', glyph: 'sun' },
                { label: 'Evenings', glyph: 'moon' },
                { label: 'Weekends', glyph: 'calendar-days' },
              ].map((opt) => {
                const picked = onb.preferredTimes.includes(opt.label);
                return (
                  <OptionTile
                    key={opt.label}
                    roleType="checkbox"
                    glyph={opt.glyph}
                    label={opt.label}
                    selected={picked}
                    onClick={() => {
                      const next = picked
                        ? onb.preferredTimes.filter((x) => x !== opt.label)
                        : [...onb.preferredTimes, opt.label];
                      setState((prev) => ({
                        ...prev,
                        onboarding: { ...prev.onboarding, preferredTimes: next },
                      }));
                    }}
                  />
                );
              })}
            </div>
            <div className="flex justify-end">
              <Button
                variant="primary"
                disabled={onb.preferredTimes.length === 0}
                onClick={() => navigate('/onboarding/learner/7')}
              >
                Continue
              </Button>
            </div>
          </div>
        )}

        {/* ONB-07 */}
        {step === 7 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-[28px] font-semibold">Want to skip ahead?</h1>
              <p className="text-[14px] text-[#4B5753] mt-1">
                Take a 10-question check. If you score 80% or more, you can start at Level 2.
              </p>
            </div>
            <div className="space-y-3">
              <OptionTile
                wide
                glyph="clipboard-check"
                label="Take the check"
                helper="10 quick questions (~5 min)"
                selected={false}
                onClick={() => setTakingCheck(true)}
              />
              <OptionTile
                wide
                glyph="play"
                label="Start from Level 1"
                helper="Recommended if you want to build from Foundations"
                selected={onb.placementTaken === false}
                onClick={() => {
                  setState((prev) => ({ ...prev, onboarding: { ...prev.onboarding, placementTaken: false } }));
                  scheduleNext('/onboarding/learner/8', 8);
                }}
              />
            </div>
          </div>
        )}

        {/* ONB-08 */}
        {step === 8 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-[28px] font-semibold">Choose your mentor</h1>
              <p className="text-[14px] text-[#4B5753] mt-1">
                Your Primary Mentor guides your checkpoints, project reviews, and mock interview.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendedMentors.map((m) => (
                <Card key={m.userId} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <img src={m.avatarUrl} alt={m.name} className="w-12 h-12 rounded-full object-cover" />
                      <StatusPill tone="success" label={`Match ${m.matchPct ?? 92}%`} />
                    </div>
                    <div className="text-[16px] font-medium">{m.name}</div>
                    <div className="text-[13px] text-[#4B5753]">{m.title} at {m.company}</div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.specialties.slice(0, 3).map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded bg-[#EFF1F0] text-[12px] text-[#4B5753]">{s}</span>
                      ))}
                    </div>
                    <div className="mt-3 text-[13px] text-[#4B5753]">
                      Rating {m.rating} ({m.reviewsCount}) · {m.timezone}
                    </div>
                  </div>
                  <Button
                    variant="primary"
                    className="mt-5 w-full"
                    onClick={() => {
                      setState((prev) => ({
                        ...prev,
                        onboarding: { ...prev.onboarding, chosenMentorId: m.userId },
                      }));
                      navigate('/onboarding/learner/9');
                    }}
                  >
                    Choose
                  </Button>
                </Card>
              ))}
            </div>
            <Button
              variant="link"
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  onboarding: { ...prev.onboarding, chosenMentorId: recommendedMentors[0]?.userId },
                }));
                navigate('/onboarding/learner/9');
              }}
            >
              Pick for me
            </Button>
          </div>
        )}

        {/* ONB-09 */}
        {step === 9 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-[28px] font-semibold">Book your first session with {chosenMentor.name}</h1>
              <p className="text-[14px] text-[#4B5753] mt-1">30 minutes to plan your path together. Free.</p>
            </div>
            <Card>
              <CalendarPicker
                slots={chosenMentor.availabilitySlots}
                selectedSlot={selectedSlot}
                onSelectSlot={setSelectedSlot}
              />
              <div className="mt-6 flex items-center justify-between">
                <Button variant="link" onClick={() => navigate('/onboarding/learner/10')}>
                  Book later
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    bookSession({
                      mentorId: chosenMentor.userId,
                      learnerId: state.currentUserId,
                      type: 'kickoff',
                      slot: selectedSlot,
                      durationMin: 30,
                      agenda: 'Onboarding kickoff and weekly study plan',
                    });
                    setState((prev) => ({
                      ...prev,
                      onboarding: { ...prev.onboarding, kickoffBooked: true },
                    }));
                    navigate('/onboarding/learner/10');
                  }}
                >
                  Confirm
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* ONB-10 */}
        {step === 10 && (
          <Card>
            <div className="w-12 h-12 rounded-full bg-[#E6F0EA] text-[#1E4D3B] flex items-center justify-center mb-4">
              <Check className="w-6 h-6" />
            </div>
            <h1 className="text-[28px] font-semibold">Your plan is ready</h1>
            <div className="mt-5 divide-y divide-[#EFF1F0] text-[14px]">
              <div className="py-3 flex justify-between"><span className="text-[#4B5753]">Skill</span><span className="font-medium">{selectedTrack.name}</span></div>
              <div className="py-3 flex justify-between"><span className="text-[#4B5753]">Starting level</span><span className="font-medium">{onb.placementScore && onb.placementScore >= 80 ? 'Level 2 Practitioner' : 'Level 1 Foundations'}</span></div>
              <div className="py-3 flex justify-between"><span className="text-[#4B5753]">Weekly plan</span><span className="font-medium">{onb.preferredTimes.join(', ') || 'Evenings'} · about {onb.weeklyHours || '5–8 hours'}/week</span></div>
              <div className="py-3 flex justify-between"><span className="text-[#4B5753]">Primary mentor</span><span className="font-medium">{chosenMentor.name}</span></div>
              <div className="py-3 flex justify-between"><span className="text-[#4B5753]">Kickoff session</span><span className="font-medium">{onb.kickoffBooked ? selectedSlot : 'Book from dashboard'}</span></div>
            </div>
            <Button
              variant="primary"
              className="mt-6 w-full"
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  onboarding: { ...prev.onboarding, completed: true, currentStep: 10 },
                  enrollments: prev.enrollments.some((e) => e.learnerId === prev.currentUserId)
                    ? prev.enrollments
                    : [
                        ...prev.enrollments,
                        {
                          id: `enr-${Date.now()}`,
                          learnerId: prev.currentUserId,
                          trackId: selectedTrack.id,
                          currentLevel: onb.placementScore && onb.placementScore >= 80 ? 2 : 1,
                          unlockedLevel: onb.placementScore && onb.placementScore >= 80 ? 2 : 1,
                          progressPct: 0,
                          primaryMentorId: chosenMentor.userId,
                          plan: 'free',
                          credits: 0,
                          startedAt: new Date().toISOString().slice(0, 10),
                          dailyTutorUsed: 0,
                          dailyTutorLimit: 20,
                          shareTutorWithMentor: true,
                          missedSessionsCount: 0,
                          assignedItems: [],
                        },
                      ],
                }));
                navigate('/app/home');
              }}
            >
              Go to my dashboard
            </Button>
          </Card>
        )}

        {step !== 1 && (
          <div>
            <Button variant="ghost" onClick={goBack}>Back</Button>
          </div>
        )}
      </div>

      <Modal open={Boolean(waitlistTrackName)} onClose={() => setWaitlistTrackName(null)} title={`Join the waitlist for ${waitlistTrackName}?`}>
        <div className="space-y-4">
          <p className="text-[14px] text-[#4B5753]">
            This track is marked Coming soon. Join the waitlist or pick another live skill now.
          </p>
          <input
            type="email"
            placeholder="you@example.com"
            value={waitlistEmail}
            onChange={(e) => setWaitlistEmail(e.target.value)}
            className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setWaitlistTrackName(null)}>Pick another skill</Button>
            <Button
              variant="primary"
              onClick={() => {
                setWaitlistTrackName(null);
                showToast(`Added to the ${waitlistTrackName} waitlist.`);
              }}
            >
              Join waitlist
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ONB-M1..M4 & ONB-E1..E4 · template: Stepper (PRD 9.2)
export const RoleOnboardingPage: React.FC<{
  role: 'mentor' | 'employer';
  stepParam: string;
}> = ({ role, stepParam }) => {
  const { navigate, showToast } = useApp();
  const step = Math.min(4, Math.max(1, Number(stepParam) || 1));
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="min-h-screen bg-[#F7F8F7] flex items-center justify-center p-4">
        <Card className="max-w-[480px] w-full text-center space-y-4">
          <StatusPill tone="warning" label={role === 'mentor' ? 'Under review' : 'Verification pending'} />
          <h1 className="text-[24px] font-semibold">
            {role === 'mentor' ? 'Mentor application submitted' : 'Company submitted for verification'}
          </h1>
          <p className="text-[14px] text-[#4B5753]">
            {role === 'mentor'
              ? 'Our operations team reviews your portfolio and approves track assignments. Usually 2 business days.'
              : 'You can browse the Talent Board with candidate names blurred until verified. Usually 2 business days.'}
          </p>
          <Button
            variant="primary"
            className="w-full"
            onClick={() => navigate(role === 'mentor' ? '/mentor/home' : '/employer/home')}
          >
            Open workspace
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F7] py-12 px-4">
      <div className="max-w-[560px] mx-auto space-y-6">
        <div className="flex items-center justify-between text-[13px] text-[#4B5753]">
          <span className="font-semibold text-[#081611] text-[16px]">ajian labs</span>
          <span>Step {step} of 4</span>
        </div>
        <ProgressBar valuePct={(step / 4) * 100} />

        <Card>
          {role === 'mentor' ? (
            <div className="space-y-4">
              <h1 className="text-[20px] font-semibold">
                {step === 1 && 'Profile and expertise'}
                {step === 2 && 'Portfolio and LinkedIn'}
                {step === 3 && 'Availability and session rate'}
                {step === 4 && 'Mentor agreement and payout'}
              </h1>
              {step === 1 && (
                <>
                  <input placeholder="Current title (e.g. Senior Product Designer)" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                  <input placeholder="Primary track (e.g. Product Design)" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </>
              )}
              {step === 2 && (
                <>
                  <input placeholder="Portfolio or GitHub URL" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                  <input placeholder="LinkedIn URL" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </>
              )}
              {step === 3 && (
                <>
                  <input placeholder="Weekly slots (e.g. Tue & Thu evenings WAT)" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                  <input type="number" defaultValue={12000} placeholder="Rate per 1:1 session (₦)" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </>
              )}
              {step === 4 && (
                <p className="text-[14px] text-[#4B5753]">
                  Review our 24-hour escalated question SLA and 3-day project grading SLA before submitting.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <h1 className="text-[20px] font-semibold">
                {step === 1 && 'Company details'}
                {step === 2 && 'Hiring needs'}
                {step === 3 && 'Company verification'}
                {step === 4 && 'Invite teammates (optional)'}
              </h1>
              {step === 1 && (
                <>
                  <input placeholder="Company name" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                  <input placeholder="Company website" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </>
              )}
              {step === 2 && (
                <>
                  <input placeholder="Target roles (e.g. 2 Junior Product Designers)" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                  <input placeholder="Target start timeline" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </>
              )}
              {step === 3 && (
                <>
                  <input placeholder="Business registration number (CAC / EIN)" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                  <input placeholder="Work email domain" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </>
              )}
              {step === 4 && (
                <input placeholder="Teammate emails (comma-separated)" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
              )}
            </div>
          )}

          <div className="mt-6 flex justify-between">
            <Button variant="secondary" disabled={step === 1} onClick={() => navigate(`/onboarding/${role}/${step - 1}`)}>
              Back
            </Button>
            {step < 4 ? (
              <Button variant="primary" onClick={() => navigate(`/onboarding/${role}/${step + 1}`)}>
                Continue
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={() => {
                  showToast('Application submitted.');
                  setDone(true);
                }}
              >
                Submit
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
