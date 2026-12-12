import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Layers,
  Menu,
  MessageCircleQuestion,
  Search,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSET_IMAGES } from '../../data/prdSeedData';
import { Track, UserRole } from '../../types/prd';
import { estimateSavingsGoalMonths, formatNgn } from '../../utils/prdLogic';
import {
  AjianLogo,
  Button,
  Card,
  EmptyState,
  GlyphIcon,
  Modal,
  StatusPill,
} from '../ui/DesignSystem';

const ROTATING_SKILLS = [
  'product design',
  'data analysis',
  'project management',
  'cybersecurity',
  'digital marketing',
  'cloud engineering',
];

type DropdownKey = 'learn' | 'hire' | 'hr' | 'resources' | null;

// Shared Marketing Navigation (PRD 9.0.1)
const MarketingHeader: React.FC = () => {
  const { state, navigate } = useApp();
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const openDropdown = (key: Exclude<DropdownKey, null>) => {
    setOpenMenu(key);
  };

  const dashboardHref =
    state.activeDemoRole === 'employer'
      ? '/employer/home'
      : state.activeDemoRole === 'mentor'
      ? '/mentor/home'
      : state.activeDemoRole === 'admin'
      ? '/admin/home'
      : state.activeDemoRole === 'employee'
      ? '/hr/home'
      : '/app/home';

  return (
    <header
      className="sticky top-0 z-40 bg-[#081611] border-b border-white/10"
      onMouseLeave={() => setOpenMenu(null)}
    >
      <div className="max-w-[1360px] mx-auto px-6 h-[74px] flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="whitespace-nowrap shrink-0 cursor-pointer"
        >
          <AjianLogo variant="dark" />
        </button>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 text-[15px] text-white/80">
          {/* Learn dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => openDropdown('learn')}
              onMouseEnter={() => openDropdown('learn')}
              aria-expanded={openMenu === 'learn'}
              className="inline-flex items-center gap-1 hover:text-white py-2 whitespace-nowrap cursor-pointer"
            >
              Learn <ChevronDown className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </button>
            {openMenu === 'learn' && (
              <div className="absolute left-0 top-full pt-2 w-72">
                <div className="rounded-[12px] bg-[#0E261E] border border-white/15 p-2 shadow-[0_8px_40px_rgba(8,22,17,0.2)] space-y-1 text-left">
                  {[
                    { icon: 'compass', title: 'All skills', desc: '17 tech and corporate tracks', to: '/tracks' },
                    { icon: 'book-open', title: 'How learning works', desc: '4 levels with real project gates', to: '/learn' },
                    { icon: 'message-circle', title: 'AI Tutor and mentors', desc: 'Instant help and human guidance', to: '/learn#support' },
                    { icon: 'clipboard-check', title: 'Tests and certification', desc: 'Graded projects and verified badges', to: '/learn#certification' },
                  ].map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        navigate(item.to);
                      }}
                      className="w-full flex items-start gap-3 px-3 py-2.5 rounded-[8px] hover:bg-white/10 text-left cursor-pointer"
                    >
                      <span className="mt-0.5 text-[#F5F378]">
                        <GlyphIcon name={item.icon} className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-[14px] font-medium text-white">{item.title}</div>
                        <div className="text-[12px] text-white/65">{item.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Hire dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => openDropdown('hire')}
              onMouseEnter={() => openDropdown('hire')}
              aria-expanded={openMenu === 'hire'}
              className="inline-flex items-center gap-1 hover:text-white py-2 whitespace-nowrap cursor-pointer"
            >
              Hire <ChevronDown className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </button>
            {openMenu === 'hire' && (
              <div className="absolute left-0 top-full pt-2 w-72">
                <div className="rounded-[12px] bg-[#0E261E] border border-white/15 p-2 shadow-[0_8px_40px_rgba(8,22,17,0.2)] space-y-1 text-left">
                  {[
                    { icon: 'users', title: 'Hire certified talent', desc: 'Browse verified scores and portfolios', to: '/employers' },
                    { icon: 'kanban-square', title: 'How hiring works', desc: 'Shortlist, interview, and send offers', to: '/employers#how' },
                    { icon: 'briefcase', title: 'Post a job', desc: 'Publish a role to certified graduates', to: '/signup?role=employer' },
                  ].map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        navigate(item.to);
                      }}
                      className="w-full flex items-start gap-3 px-3 py-2.5 rounded-[8px] hover:bg-white/10 text-left cursor-pointer"
                    >
                      <span className="mt-0.5 text-[#F5F378]">
                        <GlyphIcon name={item.icon} className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-[14px] font-medium text-white">{item.title}</div>
                        <div className="text-[12px] text-white/65">{item.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ajian Labs HR dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => openDropdown('hr')}
              onMouseEnter={() => openDropdown('hr')}
              aria-expanded={openMenu === 'hr'}
              className="inline-flex items-center gap-1 hover:text-white py-2 whitespace-nowrap cursor-pointer"
            >
              Ajian Labs HR <ChevronDown className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </button>
            {openMenu === 'hr' && (
              <div className="absolute left-0 top-full pt-2 w-72">
                <div className="rounded-[12px] bg-[#0E261E] border border-white/15 p-2 shadow-[0_8px_40px_rgba(8,22,17,0.2)] space-y-1 text-left">
                  {[
                    { icon: 'wallet', title: 'Get paid', desc: 'Clear payslips and payday tracking', to: '/hr-hub#pay' },
                    { icon: 'piggy-bank', title: 'Save', desc: 'Automated savings rules on payday', to: '/hr-hub#save' },
                    { icon: 'line-chart', title: 'Invest', desc: 'Licensed partner opportunities', to: '/hr-hub#invest' },
                    { icon: 'plane', title: 'Plan travel', desc: 'Trip budgets linked to time off', to: '/hr-hub#travel' },
                  ].map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        navigate(item.to);
                      }}
                      className="w-full flex items-start gap-3 px-3 py-2.5 rounded-[8px] hover:bg-white/10 text-left cursor-pointer"
                    >
                      <span className="mt-0.5 text-[#F5F378]">
                        <GlyphIcon name={item.icon} className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-[14px] font-medium text-white">{item.title}</div>
                        <div className="text-[12px] text-white/65">{item.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button type="button" onClick={() => navigate('/pricing')} className="hover:text-white whitespace-nowrap cursor-pointer">
            Pricing
          </button>

          {/* Resources dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => openDropdown('resources')}
              onMouseEnter={() => openDropdown('resources')}
              aria-expanded={openMenu === 'resources'}
              className="inline-flex items-center gap-1 hover:text-white py-2 whitespace-nowrap cursor-pointer"
            >
              Resources <ChevronDown className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </button>
            {openMenu === 'resources' && (
              <div className="absolute left-0 top-full pt-2 w-64">
                <div className="rounded-[12px] bg-[#0E261E] border border-white/15 p-2 shadow-[0_8px_40px_rgba(8,22,17,0.2)] space-y-1 text-left">
                  {[
                    { icon: 'book-open', title: 'Guides', desc: 'Articles on skills, hiring, and pay', to: '/resources' },
                    { icon: 'users', title: 'Become a mentor', desc: 'Teach learners and earn per session', to: '/mentors/apply' },
                    { icon: 'shield', title: 'Verify a certificate', desc: 'Check an Ajian Labs credential ID', to: '/verify' },
                  ].map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        navigate(item.to);
                      }}
                      className="w-full flex items-start gap-3 px-3 py-2.5 rounded-[8px] hover:bg-white/10 text-left cursor-pointer"
                    >
                      <span className="mt-0.5 text-[#F5F378]">
                        <GlyphIcon name={item.icon} className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-[14px] font-medium text-white">{item.title}</div>
                        <div className="text-[12px] text-white/65">{item.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button type="button" onClick={() => navigate('/about')} className="hover:text-white whitespace-nowrap cursor-pointer">
            About
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {state.isAuthenticated ? (
            <Button variant="marketing" onClick={() => navigate(dashboardHref)}>
              Go to dashboard
            </Button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="hidden sm:inline-flex px-5 py-2.5 text-[14px] font-medium text-white border border-white/25 rounded-full hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="px-5 py-2.5 text-[14px] font-medium text-[#081611] bg-[#F5F378] hover:bg-[#ECEA62] rounded-full transition-colors whitespace-nowrap cursor-pointer"
              >
                Get started
              </button>
            </>
          )}
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#0E261E] border-t border-white/10 px-6 py-4 space-y-2 text-[15px] text-white">
          {[
            { label: 'All skills', to: '/tracks' },
            { label: 'How learning works', to: '/learn' },
            { label: 'For employers', to: '/employers' },
            { label: 'Ajian Labs HR', to: '/hr-hub' },
            { label: 'Pricing', to: '/pricing' },
            { label: 'Resources', to: '/resources' },
            { label: 'Become a mentor', to: '/mentors/apply' },
            { label: 'About', to: '/about' },
            { label: 'Log in', to: '/login' },
          ].map((link) => (
            <button
              key={link.to}
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate(link.to);
              }}
              className="block w-full text-left py-2.5 border-b border-white/10 cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};

// Shared Footer (PRD 9.0.2 row 14)
const MarketingFooter: React.FC = () => {
  const { navigate } = useApp();
  return (
    <footer className="bg-[#FFFFFA] border-t border-[#E4E7E5] pt-16 pb-12 text-[#081611]">
      <div className="max-w-[1220px] mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-[14px]">
          <div className="col-span-2 md:col-span-1">
            <AjianLogo variant="light" />
            <p className="mt-3 text-[13px] text-[#4B5753]">
              Training, certification, hiring, and payroll in one calm system.
            </p>
          </div>
          <div>
            <div className="text-[#4B5753] font-medium mb-3">Learn</div>
            <ul className="space-y-2.5">
              <li><button type="button" onClick={() => navigate('/tracks')} className="hover:underline cursor-pointer">All skills</button></li>
              <li><button type="button" onClick={() => navigate('/learn')} className="hover:underline cursor-pointer">How learning works</button></li>
              <li><button type="button" onClick={() => navigate('/pricing')} className="hover:underline cursor-pointer">Pricing</button></li>
            </ul>
          </div>
          <div>
            <div className="text-[#4B5753] font-medium mb-3">Hire</div>
            <ul className="space-y-2.5">
              <li><button type="button" onClick={() => navigate('/employers')} className="hover:underline cursor-pointer">Hire talent</button></li>
              <li><button type="button" onClick={() => navigate('/employers#how')} className="hover:underline cursor-pointer">How hiring works</button></li>
              <li><button type="button" onClick={() => navigate('/signup?role=employer')} className="hover:underline cursor-pointer">Post a job</button></li>
            </ul>
          </div>
          <div>
            <div className="text-[#4B5753] font-medium mb-3">Ajian Labs HR</div>
            <ul className="space-y-2.5">
              <li><button type="button" onClick={() => navigate('/hr-hub#pay')} className="hover:underline cursor-pointer">Get paid</button></li>
              <li><button type="button" onClick={() => navigate('/hr-hub#save')} className="hover:underline cursor-pointer">Save</button></li>
              <li><button type="button" onClick={() => navigate('/hr-hub#invest')} className="hover:underline cursor-pointer">Invest</button></li>
              <li><button type="button" onClick={() => navigate('/hr-hub#travel')} className="hover:underline cursor-pointer">Plan travel</button></li>
            </ul>
          </div>
          <div>
            <div className="text-[#4B5753] font-medium mb-3">Company</div>
            <ul className="space-y-2.5">
              <li><button type="button" onClick={() => navigate('/about')} className="hover:underline cursor-pointer">About</button></li>
              <li><button type="button" onClick={() => navigate('/resources')} className="hover:underline cursor-pointer">Resources</button></li>
              <li><button type="button" onClick={() => navigate('/mentors/apply')} className="hover:underline cursor-pointer">Become a mentor</button></li>
              <li><button type="button" onClick={() => navigate('/contact')} className="hover:underline cursor-pointer">Contact</button></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#EFF1F0] flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#4B5753]">
          <span>© 2026 Ajian Labs</span>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => navigate('/privacy')} className="hover:underline cursor-pointer">Privacy</button>
            <button type="button" onClick={() => navigate('/terms')} className="hover:underline cursor-pointer">Terms</button>
            <span className="text-[#838A88]">Lagos · Nairobi · London</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// PUB-01 · template: Marketing
export const LandingPage: React.FC = () => {
  const { state, navigate } = useApp();
  const [skillIdx, setSkillIdx] = useState(0);
  const [supportTab, setSupportTab] = useState<'tutor' | 'mentor' | 'reviewer'>('tutor');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [goalForm, setGoalForm] = useState({ name: '', email: '', currentRole: '', nextGoal: '' });
  const [goalSubmitted, setGoalSubmitted] = useState(false);

  useEffect(() => {
    const t = window.setInterval(() => {
      setSkillIdx((prev) => (prev + 1) % ROTATING_SKILLS.length);
    }, 2400);
    return () => window.clearInterval(t);
  }, []);

  const faqs = [
    {
      q: 'Do I need experience to start?',
      a: 'No. Every track starts at Level 1 Foundations. If you already know the basics, you can take a 10-question check during onboarding to skip ahead to Level 2.',
    },
    {
      q: 'How long does it take?',
      a: 'Most learners reach Level 4 Job-Ready in 4 to 7 months studying 6 to 10 hours a week, depending on the track and schedule you pick.',
    },
    {
      q: 'Who are the mentors?',
      a: 'Vetted practitioners working at technology and corporate teams. Your Primary Mentor stays with you through kickoffs, checkpoints, project reviews, and mock interviews.',
    },
    {
      q: 'How do tests and certification work?',
      a: 'To advance levels you complete required lessons, pass a Level Exam (70%+), pass mentor-graded projects from Level 2 upward, and finish a Level 4 mock interview before Admin issues your verifiable certificate.',
    },
    {
      q: 'How do I get hired?',
      a: 'Once certified, your Readiness Score and verified projects go live on the employer Talent Board. Verified companies request interviews and send offers directly inside Ajian Labs.',
    },
    {
      q: 'What is Ajian Labs HR?',
      a: 'After accepting an offer paid through Ajian Labs HR, graduates track payslips, automate payday savings goals, review curated investments, and plan trips with time off in one place.',
    },
    {
      q: 'How much does it cost?',
      a: 'Level 1 Foundations is free with 20 daily Tutor messages. Standard (₦18,000/month, placeholder) and Pro (₦35,000/month, placeholder) open Levels 2–4 and optional coaching credits.',
    },
  ];

  const featuredSkills = state.tracks.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />

      {/* Section 1 & 2: Hero + Browser Frame (PUB-01) */}
      <section className="relative overflow-hidden bg-forest-radial text-white pt-16 pb-0">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-start justify-center">
          <div className="w-[540px] h-[540px] mt-[80px] rounded-full border border-white/[0.06]" />
          <div className="absolute w-[920px] h-[920px] -mt-[110px] rounded-full border border-white/[0.05]" />
          <div className="absolute w-[1340px] h-[1340px] -mt-[320px] rounded-full border border-white/[0.04]" />
        </div>

        <div className="relative max-w-[1220px] mx-auto px-6 text-center">
          <h1 className="font-display font-medium text-[clamp(2.5rem,5.4vw,4.5rem)] leading-[1.06] tracking-[-0.04em] text-white max-w-[980px] mx-auto text-balance">
            <span>Learn </span>
            <span className="inline-flex items-center -space-x-3 align-middle mx-2">
              <img src={ASSET_IMAGES.portrait1} alt="Mentor Ifeoma" className="w-11 h-11 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-[#081611]" />
              <img src={ASSET_IMAGES.portrait2} alt="Mentor Segun" className="w-11 h-11 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-[#081611]" />
              <img src={ASSET_IMAGES.portrait3} alt="Mentor Amara" className="w-11 h-11 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-[#081611]" />
            </span>
            <span className="text-[#F5F378]">{ROTATING_SKILLS[skillIdx]}</span>
            <span className="block mt-1">and get hired</span>
          </h1>

          <div className="mt-8 flex flex-col items-center gap-4">
            <Button variant="marketing" size="lg" onClick={() => navigate('/signup')}>
              Get started
            </Button>
            <button
              type="button"
              onClick={() => navigate('/employers')}
              className="text-[14px] text-white/80 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              I'm hiring
            </button>
          </div>

          {/* Browser frame showing real Learner Home LRN-01 */}
          <div className="mt-12 mx-auto max-w-[1100px] rounded-t-[20px] border border-white/15 bg-[#1B2420] p-2 pb-0">
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 text-xs text-white/60">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-white/30" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/30" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/30" />
              </div>
              <div className="hidden sm:block px-6 py-1 rounded-md bg-white/5 text-white/75 font-mono-tabular text-[11px]">
                app.ajianlabs.com
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/home?demo=1')}
                className="px-2.5 py-1 rounded bg-[#F5F378] text-[#081611] text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open demo
              </button>
            </div>

            <div className="bg-[#F7F8F7] text-[#081611] rounded-t-[12px] p-5 sm:p-7 text-left grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[18px] font-semibold">Good evening, Tolu</div>
                    <div className="text-[12px] text-[#4B5753]">Product Design (UI/UX) · Level 2 Practitioner</div>
                  </div>
                  <StatusPill tone="success" label="Level 1 Complete" />
                </div>
                <div className="rounded-[12px] bg-white border border-[#E4E7E5] p-5">
                  <div className="text-[12px] text-[#4B5753]">Next up</div>
                  <div className="text-[17px] font-semibold mt-1">Continue: Visual hierarchy, spacing, and 4px grids</div>
                  <div className="text-[13px] text-[#4B5753] mt-0.5">11 min · Level 2 · 62% complete</div>
                  <div className="mt-3 h-1.5 rounded-full bg-[#EFF1F0] overflow-hidden">
                    <div className="h-full bg-[#1E4D3B] w-[62%]" />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-[12px] text-[#4B5753]">Upcoming: Wireframe review with Ifeoma · 14 Dec, 6:00 PM WAT</span>
                    <span className="px-3 py-1.5 rounded-[8px] bg-[#1E4D3B] text-white text-[12px] font-medium">Resume</span>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-4 rounded-[12px] bg-white border border-[#E4E7E5] p-5 flex flex-col justify-between">
                <div>
                  <div className="text-[13px] font-medium text-[#4B5753]">Track progress</div>
                  <div className="text-[28px] font-semibold mt-1 tabular-nums">62%</div>
                  <div className="text-[12px] text-[#4B5753]">2 of 4 Level 2 gate items complete</div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#EFF1F0] flex items-center gap-3">
                  <img src={ASSET_IMAGES.portrait1} alt="Ifeoma Adeyemi" className="w-9 h-9 rounded-full object-cover" />
                  <div>
                    <div className="text-[13px] font-medium">Ifeoma Adeyemi</div>
                    <div className="text-[11px] text-[#4B5753]">Primary Mentor · Paystack</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: 17-Skill Marquee Strip */}
      <section className="bg-[#FFFFFA] py-12 border-b border-[#E4E7E5] overflow-hidden">
        <div className="max-w-[1220px] mx-auto px-6">
          <p className="text-[13px] text-[#4B5753] text-center mb-6">
            17 structured career tracks across Tech and Corporate roles
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {state.tracks.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => navigate(`/tracks/${track.id}`)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#EFF1F0] text-[13px] font-medium text-[#081611] hover:bg-[#E4E7E5] cursor-pointer"
              >
                <GlyphIcon name={track.glyph} className="w-4 h-4 text-[#1E4D3B]" />
                <span>{track.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4, 5, 6: Help at every step (Tutor + Mentors + Reviewer) */}
      <section className="bg-[#FFFFFA] py-24">
        <div className="max-w-[1220px] mx-auto px-6">
          <div className="text-center max-w-[740px] mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEFDC8] text-[13px] font-medium text-[#081611]">
              <MessageCircleQuestion className="w-4 h-4" aria-hidden="true" />
              Your support
            </span>
            <h2 className="mt-5 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.12] tracking-[-0.04em]">
              Help at every step, from AI and from people
            </h2>
            <p className="mt-4 text-[18px] text-[#4B5753]">
              An AI Tutor answers you instantly inside every lesson. Real mentors guide you through every level.
            </p>

            <div className="mt-8 inline-flex flex-wrap justify-center gap-2">
              {[
                { id: 'tutor' as const, label: 'Tutor', sub: 'AI, available 24/7' },
                { id: 'mentor' as const, label: 'Mentor', sub: 'your human guide' },
                { id: 'reviewer' as const, label: 'Reviewer', sub: 'grades your projects' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSupportTab(item.id)}
                  className={`px-5 py-2.5 rounded-full text-[14px] border cursor-pointer transition-colors ${
                    supportTab === item.id
                      ? 'bg-[#081611] text-white border-[#081611]'
                      : 'bg-[#F3F4EE] text-[#081611] border-[#E4E7E5]'
                  }`}
                >
                  <span className="font-medium">{item.label}</span>
                  <span className={`ml-1.5 text-[12px] ${supportTab === item.id ? 'text-white/75' : 'text-[#4B5753]'}`}>
                    · {item.sub}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Feature Row 1: Stuck at midnight? Ask the Tutor */}
          <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 rounded-[16px] bg-[#F3F4EE] border border-[#E4E7E5] p-6">
              <div className="rounded-[12px] bg-white border border-[#E4E7E5] p-5 space-y-3">
                <div className="flex items-center justify-between text-[12px] text-[#4B5753] pb-2 border-b border-[#EFF1F0]">
                  <span>Context: L2 › Hierarchy & components at 04:12</span>
                  <span>Tutor</span>
                </div>
                <div className="flex justify-end">
                  <div className="rounded-[12px] bg-[#EFF1F0] px-3.5 py-2.5 text-[13px] max-w-[85%]">
                    Why do labels sit 6px from inputs instead of spacing every row equally?
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-[13px]">
                  <div className="w-6 h-6 rounded-[6px] bg-[#EFF1F0] flex items-center justify-center shrink-0">
                    <MessageCircleQuestion className="w-3.5 h-3.5 text-[#4B5753]" />
                  </div>
                  <div>
                    <p>Putting 6px between label and input pairs them visually, while 20px between fields speeds up mobile scanning.</p>
                    <span className="inline-block mt-2 text-[#1E4D3B] font-medium">Still stuck? Ask a mentor</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <h3 className="font-display text-[32px] leading-[38px] tracking-[-0.03em]">
                Stuck at midnight? Ask the Tutor.
              </h3>
              <p className="text-[16px] text-[#4B5753] leading-relaxed">
                The Tutor knows which lesson you're on and explains it in plain words, with examples.
              </p>
              <div className="space-y-2.5">
                {[
                  'Explains any lesson, at any time',
                  'Quizzes you until it sticks',
                  'Hands you to your mentor when you need a person',
                ].map((line) => (
                  <div key={line} className="flex items-center gap-3 rounded-[10px] bg-[#EFF1F0] px-4 py-3 text-[14px] font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#1E4D3B] shrink-0" aria-hidden="true" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
              <Button variant="marketing-dark" onClick={() => navigate('/learn')}>
                See how learning works
              </Button>
            </div>
          </div>

          {/* Feature Row 2: A mentor who knows your progress */}
          <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
              <h3 className="font-display text-[32px] leading-[38px] tracking-[-0.03em]">
                A mentor who knows your progress
              </h3>
              <p className="text-[16px] text-[#4B5753] leading-relaxed">
                Book sessions in a few clicks. Your mentor sees where you're stuck before you even join.
              </p>
              <div className="space-y-2.5">
                {[
                  'Required check-ins at every level',
                  'Project reviews with clear feedback',
                  'Mock interviews before you apply',
                ].map((line) => (
                  <div key={line} className="flex items-center gap-3 rounded-[10px] bg-[#EFF1F0] px-4 py-3 text-[14px] font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#1E4D3B] shrink-0" aria-hidden="true" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
              <Button variant="marketing-dark" onClick={() => navigate('/learn#support')}>
                Meet our mentors
              </Button>
            </div>
            <div className="lg:col-span-6 rounded-[16px] bg-[#F3F4EE] border border-[#E4E7E5] p-6 order-1 lg:order-2">
              <div className="rounded-[12px] bg-white border border-[#E4E7E5] p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <img src={ASSET_IMAGES.portrait1} alt="Ifeoma Adeyemi" className="w-11 h-11 rounded-full object-cover" />
                  <div>
                    <div className="text-[15px] font-medium">Book checkpoint with Ifeoma Adeyemi</div>
                    <div className="text-[12px] text-[#4B5753]">Senior Product Designer, Paystack · 30 min · Free</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[13px]">
                  <div className="px-3 py-2.5 rounded-[8px] border border-[#E4E7E5]">Tue · 6:00 PM WAT</div>
                  <div className="px-3 py-2.5 rounded-[8px] bg-[#1E4D3B] text-white font-medium">Thu · 7:00 PM WAT</div>
                  <div className="px-3 py-2.5 rounded-[8px] border border-[#E4E7E5]">Sat · 11:00 AM WAT</div>
                  <div className="px-3 py-2.5 rounded-[8px] border border-[#E4E7E5]">Sat · 2:00 PM WAT</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: The platform */}
      <section className="bg-forest-radial text-white py-24">
        <div className="max-w-[1220px] mx-auto px-6">
          <div className="text-center max-w-[760px] mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-[13px] text-white/90">
              <Layers className="w-4 h-4 text-[#F5F378]" aria-hidden="true" />
              The platform
            </span>
            <h2 className="mt-5 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.12] tracking-[-0.04em]">
              One platform for learners and the teams that hire them
            </h2>
            <p className="mt-4 text-[18px] text-white/75">
              Training, certification and hiring, built to talk to each other. A learner becomes a hire in just a few clicks.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-[16px] bg-[#0E261E] border border-white/10 p-6">
              <div className="rounded-[12px] bg-white text-[#081611] p-5 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#EFF1F0]">
                  <div className="text-[14px] font-semibold">Level 2 Gate · Product Design</div>
                  <StatusPill tone="info" label="2 of 4 done" />
                </div>
                <div className="space-y-2 text-[13px]">
                  <div className="flex justify-between"><span>Required lessons</span><span className="text-[#1E7A4C] font-medium">Completed</span></div>
                  <div className="flex justify-between"><span>Level 2 Exam (70%+)</span><span className="text-[#8A6A00] font-medium">Ready</span></div>
                  <div className="flex justify-between"><span>Wireframe project</span><span className="text-[#8A6A00] font-medium">In progress</span></div>
                  <div className="flex justify-between"><span>Mentor Checkpoint</span><span className="text-[#4B5753]">Book 30 min</span></div>
                </div>
              </div>
              <div className="mt-5 text-[18px] font-medium">For learners</div>
              <p className="mt-1 text-[14px] text-white/70">Clear level gates and verified projects that prove readiness before applying.</p>
            </div>

            <div className="rounded-[16px] bg-[#0E261E] border border-white/10 p-6">
              <div className="rounded-[12px] bg-white text-[#081611] p-5 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#EFF1F0]">
                  <div className="text-[14px] font-semibold">Talent Board · Certified Candidates</div>
                  <StatusPill tone="success" label="Verified" />
                </div>
                <div className="space-y-2 text-[13px]">
                  <div className="flex justify-between items-center py-1">
                    <div>
                      <div className="font-medium">Adebayo Balogun</div>
                      <div className="text-[12px] text-[#4B5753]">Junior Product Designer · Lagos</div>
                    </div>
                    <span className="font-semibold tabular-nums">92/100</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-t border-[#EFF1F0]">
                    <div>
                      <div className="font-medium">Chisom Nnadi</div>
                      <div className="text-[12px] text-[#4B5753]">UI/UX Designer · Abuja</div>
                    </div>
                    <span className="font-semibold tabular-nums">88/100</span>
                  </div>
                </div>
              </div>
              <div className="mt-5 text-[18px] font-medium">For employers</div>
              <p className="mt-1 text-[14px] text-white/70">Inspect real project grades, exam breakdowns, and mentor endorsements before scheduling interviews.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8 & 9: Statement + Ajian Labs HR */}
      <section className="bg-[#FFFFFA] py-24 border-b border-[#E4E7E5]">
        <div className="max-w-[1000px] mx-auto px-6 text-center">
          <p className="font-display text-[clamp(1.6rem,3vw,2.3rem)] leading-[1.3] tracking-[-0.02em] text-[#081611]">
            Training hands a person to an employer. The employer hands them a payslip. On Ajian Labs, that's not a handoff. It's the same record, continuing.
          </p>

          <div className="mt-20">
            <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.14] tracking-[-0.03em]">
              After you're hired, Ajian Labs HR keeps working for you
            </h2>
            <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
              {[
                { icon: 'wallet', title: 'Get paid', desc: 'Salary payslips and payday tracking' },
                { icon: 'piggy-bank', title: 'Save', desc: 'Goals with automatic payday rules' },
                { icon: 'line-chart', title: 'Invest', desc: 'Curated licensed partner funds' },
                { icon: 'plane', title: 'Plan travel', desc: 'Trip budgets linked to time off' },
              ].map((tile) => (
                <div key={tile.title} className="rounded-[12px] bg-[#EFF1F0]/60 border border-[#E4E7E5] p-5">
                  <div className="w-9 h-9 rounded-[8px] bg-white border border-[#E4E7E5] flex items-center justify-center text-[#1E4D3B] mb-3">
                    <GlyphIcon name={tile.icon} className="w-5 h-5" />
                  </div>
                  <div className="text-[16px] font-medium">{tile.title}</div>
                  <p className="mt-1 text-[13px] text-[#4B5753]">{tile.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Button variant="marketing-dark" onClick={() => navigate('/hr-hub')}>
                Explore Ajian Labs HR
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Specific skill grid */}
      <section className="bg-[#FFFFFA] py-24">
        <div className="max-w-[1220px] mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.75rem)] tracking-[-0.03em]">
                Looking for a specific skill?
              </h2>
              <p className="mt-2 text-[16px] text-[#4B5753]">Explore live and upcoming career tracks.</p>
            </div>
            <Button variant="secondary" chevron onClick={() => navigate('/tracks')}>
              See all skills
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredSkills.map((track) => (
              <div key={track.id} className="rounded-[12px] bg-white border border-[#E4E7E5] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-9 h-9 rounded-[8px] bg-[#EFF1F0] flex items-center justify-center text-[#1E4D3B]">
                      <GlyphIcon name={track.glyph} className="w-5 h-5" />
                    </div>
                    <StatusPill tone="neutral" label={track.category} />
                  </div>
                  <div className="text-[16px] font-medium text-[#081611]">{track.name}</div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/tracks/${track.id}`)}
                  className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1E4D3B] hover:underline cursor-pointer"
                >
                  View skill <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 12: Two ways in */}
      <section className="bg-forest-radial text-white py-24">
        <div className="max-w-[1100px] mx-auto px-6 text-center">
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] tracking-[-0.04em]">
            Two ways in. Pick yours: learn or hire.
          </h2>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div className="rounded-[16px] bg-[#0E261E] border border-white/15 p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-[24px] font-medium">I want to learn</h3>
                <p className="mt-2 text-[15px] text-white/75">
                  Start with Level 1 free, practice with the Tutor, pass mentor checkpoints, and get certified.
                </p>
              </div>
              <div className="mt-8">
                <Button variant="marketing" onClick={() => navigate('/signup?role=learner')}>
                  Get started
                </Button>
              </div>
            </div>
            <div className="rounded-[16px] bg-[#EFE6F8] text-[#081611] p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-[24px] font-medium">I want to hire</h3>
                <p className="mt-2 text-[15px] text-[#4B5753]">
                  Browse verified junior talent, review mentor-graded work, send offers, and pay through Ajian Labs HR.
                </p>
              </div>
              <div className="mt-8">
                <Button variant="marketing-dark" onClick={() => navigate('/signup?role=employer')}>
                  Hire talent
                </Button>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <button
              type="button"
              onClick={() => navigate('/mentors/apply')}
              className="text-[14px] text-white/80 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Want to mentor? Apply here
            </button>
          </div>
        </div>
      </section>

      {/* Section 13: Skill suggestion form */}
      <section className="bg-[#FFFFFA] py-24 border-b border-[#E4E7E5]">
        <div className="max-w-[680px] mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="font-display text-[32px] leading-[38px] tracking-[-0.03em]">
              Not sure where to start? Tell us your goal and we'll suggest a skill.
            </h2>
          </div>
          <Card>
            {goalSubmitted ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#1E7A4C] mx-auto" />
                <p className="text-[16px] font-medium">Thanks. We'll email you a suggested skill within 1 business day.</p>
                <Button variant="secondary" size="sm" onClick={() => setGoalSubmitted(false)}>
                  Send another note
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!goalForm.name.trim() || !goalForm.email.trim()) return;
                  setGoalSubmitted(true);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pub-sug-name" className="block text-[13px] font-medium mb-1.5">Full name</label>
                    <input
                      id="pub-sug-name"
                      required
                      value={goalForm.name}
                      onChange={(e) => setGoalForm({ ...goalForm, name: e.target.value })}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pub-sug-email" className="block text-[13px] font-medium mb-1.5">Email</label>
                    <input
                      id="pub-sug-email"
                      type="email"
                      required
                      value={goalForm.email}
                      onChange={(e) => setGoalForm({ ...goalForm, email: e.target.value })}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="pub-sug-today" className="block text-[13px] font-medium mb-1.5">What do you do today?</label>
                  <input
                    id="pub-sug-today"
                    value={goalForm.currentRole}
                    onChange={(e) => setGoalForm({ ...goalForm, currentRole: e.target.value })}
                    className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                  />
                </div>
                <div>
                  <label htmlFor="pub-sug-next" className="block text-[13px] font-medium mb-1.5">What do you want to do next?</label>
                  <textarea
                    id="pub-sug-next"
                    rows={3}
                    value={goalForm.nextGoal}
                    onChange={(e) => setGoalForm({ ...goalForm, nextGoal: e.target.value })}
                    className="w-full p-3 rounded-[8px] border border-[#E4E7E5] text-[15px]"
                  />
                </div>
                <Button type="submit" variant="primary" className="w-full">
                  Get my suggestion
                </Button>
              </form>
            )}
          </Card>
        </div>
      </section>

      {/* NEW: PUB-01-FAQ — built from Pricing accordion (PRD 9.0.2) */}
      <section className="bg-[#FFFFFA] py-20">
        <div className="max-w-[760px] mx-auto px-6">
          <h2 className="font-display text-[32px] leading-[38px] tracking-[-0.03em] text-center mb-10">
            Frequently asked questions
          </h2>
          <div className="divide-y divide-[#E4E7E5] border-y border-[#E4E7E5]">
            {faqs.map((item, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaqIdx(open ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left text-[16px] font-medium cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`w-4 h-4 text-[#4B5753] transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && <p className="pb-5 text-[15px] text-[#4B5753] leading-relaxed">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
};

// PUB-02 · template: Marketing
export const TrackCatalogPage: React.FC = () => {
  const { state, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | 'Tech' | 'Corporate'>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.tracks.filter((t) => {
      if (category !== 'All' && t.category !== category) return false;
      if (!q) return true;
      return t.name.toLowerCase().includes(q) || t.outcome.toLowerCase().includes(q);
    });
  }, [state.tracks, query, category]);

  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />
      <main className="max-w-[1220px] mx-auto px-6 py-16">
        <h1 className="font-display text-[40px] leading-[44px] font-medium tracking-[-0.03em]">Explore tracks</h1>
        <p className="mt-2 text-[16px] text-[#4B5753]">Pick a structured career path across Tech and Corporate roles.</p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#4B5753] absolute left-3 top-3" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills..."
              className="w-full h-10 pl-9 pr-3 rounded-[8px] border border-[#E4E7E5] bg-white text-[14px]"
            />
          </div>
          <div className="flex items-center gap-2">
            {(['All', 'Tech', 'Corporate'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setCategory(tab)}
                className={`h-9 px-4 rounded-[8px] border text-[14px] cursor-pointer ${
                  category === tab ? 'bg-[#1E4D3B] text-white border-[#1E4D3B]' : 'bg-white border-[#E4E7E5] text-[#081611]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <Card className="mt-8">
            <EmptyState
              title={`No tracks match '${query}'`}
              body="Try clearing your search or switching category."
              actionLabel="Clear filters"
              onAction={() => {
                setQuery('');
                setCategory('All');
              }}
            />
          </Card>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((t) => (
              <Card key={t.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-10 h-10 rounded-[8px] bg-[#EFF1F0] flex items-center justify-center text-[#1E4D3B]">
                      <GlyphIcon name={t.glyph} className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusPill tone="neutral" label={t.category} />
                      {t.status === 'coming_soon' && <StatusPill tone="warning" label="Coming soon" />}
                    </div>
                  </div>
                  <h2 className="text-[18px] font-medium text-[#081611]">{t.name}</h2>
                  <p className="mt-1.5 text-[14px] text-[#4B5753]">{t.outcome}</p>
                  <div className="mt-4 space-y-1 text-[13px] text-[#4B5753]">
                    <div>{t.durationMonths} months · {t.hoursPerWeek} h/week</div>
                    <div>{t.mentorsCount} active mentors</div>
                    <div className="text-[#4B5753]">
                      {t.status === 'live' ? '84% placed within 6 months' : 'Cohort placement tracked'}
                    </div>
                  </div>
                </div>
                <Button variant="secondary" chevron onClick={() => navigate(`/tracks/${t.id}`)} className="mt-6 w-full">
                  View track
                </Button>
              </Card>
            ))}
          </div>
        )}
      </main>
      <MarketingFooter />
    </div>
  );
};

// PUB-03 · template: Marketing
export const TrackDetailPage: React.FC<{ trackId: string }> = ({ trackId }) => {
  const { state, setState, navigate, showToast } = useApp();
  const track: Track = state.tracks.find((t) => t.id === trackId) ?? state.tracks[0];
  const mentors = state.mentors.filter((m) => m.tracks.includes(track.id) && m.status === 'approved');
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [openLevel, setOpenLevel] = useState<number>(1);

  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611] pb-20 md:pb-0">
      <MarketingHeader />
      <section className="bg-forest-radial text-white py-16">
        <div className="max-w-[1100px] mx-auto px-6">
          <button type="button" onClick={() => navigate('/tracks')} className="text-[14px] text-white/75 hover:text-white mb-4 cursor-pointer">
            ← Back to all tracks
          </button>
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <StatusPill tone="neutral" label={track.category} />
            {track.status === 'coming_soon' && <StatusPill tone="warning" label="Coming soon" />}
          </div>
          <h1 className="font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.1]">{track.name}</h1>
          <p className="mt-3 text-[18px] text-white/80 max-w-[680px]">{track.outcome}</p>
          <div className="mt-6 flex flex-wrap items-center gap-6 text-[14px] text-white/85">
            <span>{track.durationMonths} months · {track.hoursPerWeek} h/week</span>
            <span>{track.priceLabel}</span>
          </div>
          <div className="mt-8">
            {track.status === 'live' ? (
              <Button variant="marketing" size="lg" onClick={() => navigate(`/signup?role=learner&track=${track.id}`)}>
                Start this track
              </Button>
            ) : (
              <Button variant="marketing" size="lg" onClick={() => setWaitlistOpen(true)}>
                Join waitlist
              </Button>
            )}
          </div>
        </div>
      </section>

      <main className="max-w-[1100px] mx-auto px-6 py-16 space-y-14">
        {/* Level Overview */}
        <section>
          <h2 className="text-[24px] font-medium mb-6">Curriculum across 4 levels</h2>
          {track.levels.length === 0 ? (
            <Card>
              <p className="text-[15px] text-[#4B5753]">
                Full module breakdown for {track.name} is being finalized with mentors. Join the waitlist to get notified when Level 1 opens.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {track.levels.map((lvl) => (
                <Card key={lvl.id} padding="none">
                  <button
                    type="button"
                    onClick={() => setOpenLevel(openLevel === lvl.number ? 0 : lvl.number)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left cursor-pointer"
                  >
                    <div>
                      <div className="text-[16px] font-medium">Level {lvl.number}: {lvl.title}</div>
                      <div className="text-[13px] text-[#4B5753]">{lvl.description}</div>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openLevel === lvl.number ? 'rotate-180' : ''}`} />
                  </button>
                  {openLevel === lvl.number && (
                    <div className="px-6 pb-5 pt-2 border-t border-[#EFF1F0] space-y-2">
                      {lvl.modules.map((m) => (
                        <div key={m.id} className="text-[14px]">
                          <span className="font-medium">{m.title}</span> — {m.lessons.length} lessons
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Skills + Roles */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="Skills you'll learn">
            <div className="flex flex-wrap gap-2">
              {track.skillsLearned.map((s) => (
                <span key={s} className="px-3 py-1.5 rounded-[8px] bg-[#EFF1F0] text-[13px] font-medium">{s}</span>
              ))}
            </div>
          </Card>
          <Card title="Sample roles">
            <ul className="space-y-2 text-[14px]">
              {track.sampleRoles.map((r) => (
                <li key={r} className="flex items-center justify-between">
                  <span>{r}</span>
                  <span className="text-[#4B5753] tabular-nums">₦350,000–₦550,000/mo</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Mentors */}
        {mentors.length > 0 && (
          <section>
            <h2 className="text-[24px] font-medium mb-6">Mentors for this track</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {mentors.map((m) => (
                <Card key={m.userId}>
                  <div className="flex items-center gap-3">
                    <img src={m.avatarUrl} alt={m.name} className="w-12 h-12 rounded-full object-cover" />
                    <div>
                      <div className="text-[15px] font-medium">{m.name}</div>
                      <div className="text-[13px] text-[#4B5753]">{m.title}, {m.company}</div>
                    </div>
                  </div>
                  <div className="mt-3 text-[13px] text-[#4B5753]">Rating {m.rating} ({m.reviewsCount} reviews)</div>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Sticky mobile bottom CTA */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#E4E7E5] p-3 z-30">
        <Button
          variant="primary"
          className="w-full"
          onClick={() =>
            track.status === 'live' ? navigate(`/signup?role=learner&track=${track.id}`) : setWaitlistOpen(true)
          }
        >
          {track.status === 'live' ? 'Start this track' : 'Join waitlist'}
        </Button>
      </div>

      <Modal open={waitlistOpen} onClose={() => setWaitlistOpen(false)} title={`Join waitlist for ${track.name}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!waitlistEmail.trim()) return;
            setState((prev) => ({
              ...prev,
              waitlistEmails: [...prev.waitlistEmails, { trackId: track.id, email: waitlistEmail }],
            }));
            setWaitlistOpen(false);
            setWaitlistEmail('');
            showToast(`Added to the ${track.name} waitlist.`);
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="wl-email" className="block text-[13px] font-medium mb-1.5">Email address</label>
            <input
              id="wl-email"
              type="email"
              required
              value={waitlistEmail}
              onChange={(e) => setWaitlistEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]"
            />
          </div>
          <Button type="submit" variant="primary" className="w-full">Join waitlist</Button>
        </form>
      </Modal>
      <MarketingFooter />
    </div>
  );
};

// PUB-04 · template: Marketing
export const EmployersMarketingPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />
      <section className="bg-forest-radial text-white py-20 text-center">
        <div className="max-w-[900px] mx-auto px-6">
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.08] tracking-[-0.03em]">
            Hire job-ready talent, verified by mentors
          </h1>
          <p className="mt-4 text-[18px] text-white/80 max-w-[640px] mx-auto">
            Skip unverified CVs. Every candidate on the Talent Board passed four structured levels, graded projects, and a live mentor mock interview.
          </p>
          <div className="mt-8">
            <Button variant="marketing" size="lg" onClick={() => navigate('/signup?role=employer')}>
              Hire talent
            </Button>
          </div>
        </div>
      </section>

      <main id="how" className="max-w-[1100px] mx-auto px-6 py-20 space-y-20">
        <section>
          <h2 className="text-[28px] font-medium text-center mb-10">How hiring works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[
              { step: '1', title: 'Browse the Talent Board', body: 'Filter by track, readiness score, verified skills, and location.' },
              { step: '2', title: 'Interview', body: 'Propose 3 time slots and score candidates in a built-in video room.' },
              { step: '3', title: 'Send an offer', body: 'Generate structured salary, probation, and start-date terms.' },
              { step: '4', title: 'Pay through Ajian Labs HR', body: 'Run monthly payroll and automate employee savings on payday.' },
            ].map((item) => (
              <Card key={item.step}>
                <div className="text-[12px] font-mono-tabular text-[#1E4D3B] font-medium mb-2">STEP {item.step}</div>
                <div className="text-[16px] font-medium">{item.title}</div>
                <p className="mt-1.5 text-[14px] text-[#4B5753]">{item.body}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-[28px] font-medium">What you see on every candidate</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {['Level exam scores by topic', 'Mentor-graded projects with links', 'Written mentor endorsement', 'Public verifiable certificate ID'].map((x) => (
                <li key={x} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E4D3B]" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
          <Card title="Pay your hires through Ajian Labs HR">
            <p className="text-[14px] text-[#4B5753] mb-4">
              Your company remains the employer of record while Ajian Labs HR handles monthly salary disbursement, payslips, and employee leave tracking.
            </p>
            <Button variant="primary" onClick={() => navigate('/signup?role=employer')}>
              Create employer account
            </Button>
          </Card>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
};

// PUB-07 · template: Marketing (NEW: built from Employers/HRIS section patterns)
export const LearnMarketingPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />
      <section className="bg-forest-radial text-white py-20 text-center">
        <div className="max-w-[900px] mx-auto px-6">
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.08]">
            Learn a skill the structured way
          </h1>
          <p className="mt-4 text-[18px] text-white/80 max-w-[640px] mx-auto">
            Four progressive levels with short lessons, AI Tutor explanations, human mentor check-ins, and verified projects.
          </p>
          <div className="mt-8">
            <Button variant="marketing" size="lg" onClick={() => navigate('/signup?role=learner')}>
              Get started
            </Button>
          </div>
        </div>
      </section>
      <main className="max-w-[1100px] mx-auto px-6 py-20 space-y-20">
        <section className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[
            { lvl: 'Level 1', title: 'Foundations', body: 'Required lessons, Level 1 Exam (70%+), and Kickoff + Checkpoint sessions.' },
            { lvl: 'Level 2', title: 'Practitioner', body: 'Applied modules, first mentor-graded project, exam, and checkpoint.' },
            { lvl: 'Level 3', title: 'Professional', body: 'Systems and testing project, exam, and mentor review.' },
            { lvl: 'Level 4', title: 'Job-Ready', body: 'Capstone case study, final exam, and live Mock Interview.' },
          ].map((c) => (
            <Card key={c.lvl}>
              <div className="text-[12px] font-medium text-[#1E4D3B] uppercase">{c.lvl}</div>
              <div className="text-[17px] font-medium mt-1">{c.title}</div>
              <p className="mt-1.5 text-[14px] text-[#4B5753]">{c.body}</p>
            </Card>
          ))}
        </section>

        <section id="support" className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card title="AI Tutor inside every lesson">
            <p className="text-[14px] text-[#4B5753]">
              Pause a video at any timestamp or highlight a reading paragraph to ask the Tutor. Switch between Explain, Practice, and Review my work modes, or escalate straight to your mentor.
            </p>
          </Card>
          <Card title="Vetted human mentors">
            <p className="text-[14px] text-[#4B5753]">
              Your Primary Mentor guides you through Kickoff, Level Checkpoints, project reviews, and your Level 4 Mock Interview.
            </p>
          </Card>
        </section>

        <section id="certification" className="rounded-[16px] bg-[#F3F4EE] border border-[#E4E7E5] p-8 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-[600px]">
            <h2 className="text-[24px] font-medium">Readiness Score and Certificate</h2>
            <p className="mt-2 text-[15px] text-[#4B5753]">
              Pass Level 4 and reach a Readiness Score of 80/100 to earn an employer-verifiable certificate and unlock the Talent Board.
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate('/signup?role=learner')}>
            Get started
          </Button>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
};

// PUB-08 · template: Marketing (NEW: built from Cercli payroll page mapping in PRD 9.0.3)
export const HrHubMarketingPage: React.FC = () => {
  const { navigate } = useApp();
  const [activeTab, setActiveTab] = useState<'Pay' | 'Savings' | 'Invest' | 'Travel' | 'Time off'>('Pay');
  const [calcMode, setCalcMode] = useState<'monthly' | 'target'>('monthly');
  const [goalNgn, setGoalNgn] = useState(1200000);
  const [monthlyNgn, setMonthlyNgn] = useState(150000);
  const [monthsTarget, setMonthsTarget] = useState(8);
  const [calcResult, setCalcResult] = useState<string | null>("You'll reach ₦1,200,000 in 8 months");

  const runCalc = (e: React.FormEvent) => {
    e.preventDefault();
    if (calcMode === 'monthly') {
      const n = estimateSavingsGoalMonths(goalNgn, monthlyNgn);
      setCalcResult(`You'll reach ${formatNgn(goalNgn)} in ${n} months`);
    } else {
      const perMonth = monthsTarget > 0 ? Math.ceil(goalNgn / monthsTarget) : goalNgn;
      setCalcResult(`Save ${formatNgn(perMonth)} per month to reach ${formatNgn(goalNgn)} in ${monthsTarget} months`);
    }
  };

  const tabMeta: Record<typeof activeTab, { desc: string; route: string }> = {
    Pay: { desc: 'Next payday countdown, itemized deductions, and verified payout account management.', route: '/hr/pay?demo=1' },
    Savings: { desc: 'Flexible or locked savings goals with automatic salary splits on every payday.', route: '/hr/savings?demo=1' },
    Invest: { desc: 'Risk-matched investment opportunities curated from licensed partners with plain-language risk notes.', route: '/hr/invest?demo=1' },
    Travel: { desc: 'Plan leisure or work trips with budget estimates, checklists, linked savings, and leave requests.', route: '/hr/travel?demo=1' },
    'Time off': { desc: 'Track annual, sick, and other leave balances and submit requests to your employer.', route: '/hr/time-off?demo=1' },
  };

  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />
      <section className="bg-forest-radial text-white py-20 text-center">
        <div className="max-w-[900px] mx-auto px-6">
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.08]">
            Get paid, save and plan, in one place
          </h1>
          <p className="mt-4 text-[18px] text-white/80">For people hired through Ajian Labs.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button variant="marketing" size="lg" onClick={() => navigate('/signup')}>
              Get started
            </Button>
            <Button variant="marketing-dark" size="lg" onClick={() => navigate('/hr/home?demo=1')}>
              See how it works
            </Button>
          </div>
        </div>
      </section>

      <main className="max-w-[1140px] mx-auto px-6 py-20 space-y-20">
        <section id="pay">
          <h2 className="text-[28px] font-medium text-center mb-10">Pay, save and invest from one place</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card title="Get paid">
              <p className="text-[14px] text-[#4B5753]">Payslips and payday tracking with clear tax and pension breakdowns.</p>
            </Card>
            <Card title="Save" className="scroll-mt-20">
              <p id="save" className="text-[14px] text-[#4B5753]">Goals with automatic saving from each salary into flexible or locked buckets.</p>
            </Card>
            <Card title="Invest">
              <p id="invest" className="text-[14px] text-[#4B5753]">Curated, plain-language opportunities matched to your risk profile.</p>
            </Card>
          </div>
        </section>

        <section id="travel" className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-[28px] font-medium">Your salary, handled</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {['Payslips you can understand', 'Automatic saving on payday', 'Time off and documents in one place'].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E4D3B]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <Card>
            <div className="flex flex-wrap gap-2 mb-5">
              {(['Pay', 'Savings', 'Invest', 'Travel', 'Time off'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-[8px] text-[13px] cursor-pointer ${
                    activeTab === tab ? 'bg-[#1E4D3B] text-white font-medium' : 'bg-[#EFF1F0] text-[#081611]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <p className="text-[15px] text-[#081611] mb-4">{tabMeta[activeTab].desc}</p>
            <Button variant="secondary" chevron onClick={() => navigate(tabMeta[activeTab].route)}>
              Preview {activeTab}
            </Button>
          </Card>
        </section>

        {/* Savings Goal Calculator (PRD 9.0.3) */}
        <section className="rounded-[16px] bg-[#F3F4EE] border border-[#E4E7E5] p-8 max-w-[760px] mx-auto">
          <h2 className="text-[24px] font-medium mb-2">Savings goal calculator</h2>
          <p className="text-[14px] text-[#4B5753] mb-6">Estimate how quickly your monthly salary split reaches your goal.</p>
          <div className="inline-flex gap-2 mb-5">
            <button
              type="button"
              onClick={() => setCalcMode('monthly')}
              className={`px-3.5 py-2 rounded-[8px] text-[13px] cursor-pointer ${calcMode === 'monthly' ? 'bg-[#1E4D3B] text-white' : 'bg-white border border-[#E4E7E5]'}`}
            >
              Monthly amount
            </button>
            <button
              type="button"
              onClick={() => setCalcMode('target')}
              className={`px-3.5 py-2 rounded-[8px] text-[13px] cursor-pointer ${calcMode === 'target' ? 'bg-[#1E4D3B] text-white' : 'bg-white border border-[#E4E7E5]'}`}
            >
              Target date
            </button>
          </div>
          <form onSubmit={runCalc} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="calc-goal" className="block text-[13px] font-medium mb-1.5">Goal amount (₦)</label>
              <input
                id="calc-goal"
                type="number"
                value={goalNgn}
                onChange={(e) => setGoalNgn(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white tabular-nums"
              />
            </div>
            {calcMode === 'monthly' ? (
              <div>
                <label htmlFor="calc-monthly" className="block text-[13px] font-medium mb-1.5">Monthly saving (₦)</label>
                <input
                  id="calc-monthly"
                  type="number"
                  value={monthlyNgn}
                  onChange={(e) => setMonthlyNgn(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white tabular-nums"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="calc-months" className="block text-[13px] font-medium mb-1.5">Target months</label>
                <input
                  id="calc-months"
                  type="number"
                  value={monthsTarget}
                  onChange={(e) => setMonthsTarget(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white tabular-nums"
                />
              </div>
            )}
            <Button type="submit" variant="primary">Calculate</Button>
          </form>
          {calcResult && <div className="mt-5 text-[18px] font-medium text-[#1E4D3B] tabular-nums">{calcResult}</div>}
          <p className="mt-2 text-[12px] text-[#4B5753]">This is an estimate, not financial advice.</p>
        </section>

        <p className="text-center text-[13px] text-[#4B5753]">
          Investment products are offered by licensed partners. Returns aren't guaranteed.
        </p>
      </main>
      <MarketingFooter />
    </div>
  );
};

// PUB-05 · Become a Mentor
export const BecomeMentorPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />
      <main className="max-w-[900px] mx-auto px-6 py-20 space-y-12">
        <div>
          <h1 className="font-display text-[40px] leading-[44px] font-medium">Become an Ajian Labs mentor</h1>
          <p className="mt-3 text-[18px] text-[#4B5753]">
            Guide focused career switchers through real projects and earn per 1:1 session, checkpoint, and project review.
          </p>
          <Button variant="marketing" size="lg" onClick={() => navigate('/signup?role=mentor')} className="mt-6">
            Apply now
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card title="Context before every call">
            <p className="text-[14px] text-[#4B5753]">See mentee scores, submitted files, and shared Tutor summaries before joining.</p>
          </Card>
          <Card title="Rubric-guided grading">
            <p className="text-[14px] text-[#4B5753]">Grade L2–L4 submissions cleanly with structured criteria instead of writing from scratch.</p>
          </Card>
          <Card title="Paid monthly">
            <p className="text-[14px] text-[#4B5753]">Set your own weekly availability and session rate with transparent monthly payouts.</p>
          </Card>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
};

// PUB-06 · Certificate verification (/verify/:certificateId)
export const VerifyCertificatePage: React.FC<{ certificateId?: string }> = ({ certificateId }) => {
  const { state, navigate } = useApp();
  const [lookupId, setLookupId] = useState(certificateId || 'CERT-AJ-202604');
  const cert = state.certificates.find((c) => c.id.toLowerCase() === (certificateId || lookupId).toLowerCase());

  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />
      <main className="max-w-[760px] mx-auto px-6 py-16 space-y-8">
        <div>
          <h1 className="font-display text-[32px] font-medium">Verify an Ajian Labs certificate</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (lookupId.trim()) navigate(`/verify/${encodeURIComponent(lookupId.trim())}`);
            }}
            className="mt-4 flex gap-3"
          >
            <input
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Enter certificate ID (e.g. CERT-AJ-202604)"
              className="flex-1 h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white font-mono-tabular text-[14px]"
            />
            <Button type="submit" variant="primary">Verify</Button>
          </form>
        </div>

        {!cert ? (
          <Card>
            <EmptyState
              icon="shield"
              title="We couldn't verify this certificate"
              body="Check the ID and try again."
            />
          </Card>
        ) : cert.status === 'revoked' ? (
          <Card>
            <StatusPill tone="danger" label="Revoked" />
            <h2 className="mt-3 text-[20px] font-medium">This certificate was revoked on {cert.revokedAt ?? '2026-12-01'}</h2>
          </Card>
        ) : (
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <StatusPill tone="success" label="Verified certificate" />
              <span className="font-mono-tabular text-[13px] text-[#4B5753]">{cert.id}</span>
            </div>
            <h2 className="text-[24px] font-medium">{cert.learnerName}</h2>
            <p className="text-[15px] text-[#4B5753] mt-1">{cert.trackName} · Issued {cert.issuedAt}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 py-4 border-y border-[#EFF1F0]">
              <div>
                <div className="text-[12px] text-[#4B5753]">Readiness score at issue</div>
                <div className="text-[20px] font-semibold tabular-nums">{cert.readinessAtIssue} / 100</div>
              </div>
              <div>
                <div className="text-[12px] text-[#4B5753]">Verified skills</div>
                <div className="text-[14px] font-medium mt-1">{cert.skills.join(', ')}</div>
              </div>
            </div>
            {cert.mentorEndorsement && (
              <p className="mt-4 text-[14px] text-[#4B5753] italic">“{cert.mentorEndorsement}”</p>
            )}
          </Card>
        )}
      </main>
      <MarketingFooter />
    </div>
  );
};

// PUB-09 Pricing, PUB-10 About, PUB-11 Resources, PUB-12 Contact, Privacy, Terms
export const PricingPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />
      <main className="max-w-[1100px] mx-auto px-6 py-16 space-y-16">
        <div className="text-center">
          <h1 className="font-display text-[40px] leading-[44px] font-medium">Simple pricing for learners and employers</h1>
          <p className="mt-2 text-[16px] text-[#4B5753]">Start Level 1 free, then upgrade when you are ready for Level 2–4.</p>
        </div>

        <section>
          <h2 className="text-[24px] font-medium mb-6">For learners</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card title="Free">
              <div className="text-[32px] font-semibold tabular-nums">₦0</div>
              <p className="text-[13px] text-[#4B5753] mb-4">Level 1 Foundations</p>
              <ul className="space-y-2 text-[14px] mb-6">
                <li>• Full Level 1 lessons & Level 1 Exam</li>
                <li>• 20 Tutor messages/day</li>
                <li>• Free Kickoff & L1 Checkpoint</li>
              </ul>
              <Button variant="secondary" className="w-full" onClick={() => navigate('/signup?role=learner')}>Start free</Button>
            </Card>
            <Card title="Standard">
              <div className="text-[32px] font-semibold tabular-nums">₦18,000<span className="text-[14px] font-normal text-[#4B5753]">/mo</span></div>
              <p className="text-[13px] text-[#4B5753] mb-4">Levels 1–4 + Certification</p>
              <ul className="space-y-2 text-[14px] mb-6">
                <li>• All 4 levels, projects & Mock Interview</li>
                <li>• Unlimited AI Tutor & 2 session credits/mo</li>
                <li>• Verifiable certificate & Talent Board</li>
              </ul>
              <Button variant="primary" className="w-full" onClick={() => navigate('/signup?role=learner')}>Get started</Button>
            </Card>
            <Card title="Pro">
              <div className="text-[32px] font-semibold tabular-nums">₦35,000<span className="text-[14px] font-normal text-[#4B5753]">/mo</span></div>
              <p className="text-[13px] text-[#4B5753] mb-4">Extra 1:1 coaching</p>
              <ul className="space-y-2 text-[14px] mb-6">
                <li>• Everything in Standard</li>
                <li>• 5 optional 1:1 session credits/month</li>
                <li>• Priority 24h project review</li>
              </ul>
              <Button variant="secondary" className="w-full" onClick={() => navigate('/signup?role=learner')}>Choose Pro</Button>
            </Card>
          </div>
        </section>

        <section className="rounded-[16px] bg-[#F3F4EE] border border-[#E4E7E5] p-8 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="text-[24px] font-medium">For employers</h2>
            <p className="mt-1 text-[15px] text-[#4B5753]">
              Talent Board access + placement fee per verified hire and optional Ajian Labs HR payroll.
            </p>
          </div>
          <Button variant="marketing-dark" onClick={() => navigate('/contact')}>Talk to us</Button>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
};

export const AboutPage: React.FC = () => (
  <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
    <MarketingHeader />
    <main className="max-w-[760px] mx-auto px-6 py-20 space-y-8">
      <h1 className="font-display text-[40px] leading-[44px] font-medium">
        We train people for real jobs, and stay with them after they're hired.
      </h1>
      <p className="text-[17px] leading-[28px] text-[#4B5753]">
        Ajian Labs connects structured, mentor-guided skill training directly to verified employer hiring and employee payroll, savings, and travel planning.
      </p>
      <Card title="Our story" className="mt-8 space-y-3">
        <p className="text-[15px] leading-[24px] text-[#4B5753]">
          Founded across Lagos, Nairobi, and London, Ajian Labs bridges the gap between structured cohort mastery and reliable employer hiring. Every graduate is assessed through four practical project gates and senior practitioner mock interviews before entering the Talent Board.
        </p>
        <p className="text-[15px] leading-[24px] text-[#4B5753]">
          Once hired, Ajian Labs HR handles compliant cross-border contracts, local-currency payroll settlements, automated salary savings splits, and leave scheduling in one calm system.
        </p>
      </Card>
    </main>
    <MarketingFooter />
  </div>
);

export const ResourcesPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const articles = [
    { title: 'How to frame a problem statement before opening Figma', category: 'Skills', read: '5 min read' },
    { title: 'What hiring managers check on a junior Talent Board profile', category: 'Hiring', read: '4 min read' },
    { title: 'Structuring an emergency fund with automatic payday splits', category: 'Money', read: '6 min read' },
    { title: 'Preparing for your Level 4 mock interview', category: 'Careers', read: '5 min read' },
  ].filter((a) => (cat === 'All' || a.category === cat) && (!query || a.title.toLowerCase().includes(query.toLowerCase())));

  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />
      <main className="max-w-[1000px] mx-auto px-6 py-16 space-y-8">
        <h1 className="font-display text-[36px] font-medium">Guides for learners and employers</h1>
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides..."
            className="h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white w-full sm:w-72"
          />
          {['All', 'Careers', 'Skills', 'Hiring', 'Money'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`h-9 px-3 rounded-[8px] border text-[13px] cursor-pointer ${cat === c ? 'bg-[#1E4D3B] text-white' : 'bg-white border-[#E4E7E5]'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {articles.map((a) => (
            <Card key={a.title}>
              <StatusPill tone="neutral" label={a.category} />
              <h2 className="mt-3 text-[18px] font-medium">{a.title}</h2>
              <p className="mt-2 text-[13px] text-[#4B5753]">{a.read}</p>
            </Card>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
      <MarketingHeader />
      <main className="max-w-[560px] mx-auto px-6 py-16">
        <h1 className="font-display text-[36px] font-medium mb-2">Talk to us</h1>
        <p className="text-[15px] text-[#4B5753] mb-8">Questions about hiring verified talent, team training, or partnerships.</p>
        <Card>
          {sent ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#1E7A4C] mx-auto" />
              <div className="text-[16px] font-medium">Message received</div>
              <p className="text-[14px] text-[#4B5753]">We'll reply to your work email within 1 business day.</p>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
              <div>
                <label htmlFor="c-name" className="block text-[13px] font-medium mb-1">Full name</label>
                <input id="c-name" required className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
              </div>
              <div>
                <label htmlFor="c-email" className="block text-[13px] font-medium mb-1">Work email</label>
                <input id="c-email" type="email" required className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
              </div>
              <div>
                <label htmlFor="c-company" className="block text-[13px] font-medium mb-1">Company</label>
                <input id="c-company" required className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
              </div>
              <div>
                <label htmlFor="c-need" className="block text-[13px] font-medium mb-1">What do you need?</label>
                <select id="c-need" className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5] bg-white">
                  <option>Hire talent</option>
                  <option>Train my team</option>
                  <option>Partner with us</option>
                  <option>Something else</option>
                </select>
              </div>
              <div>
                <label htmlFor="c-msg" className="block text-[13px] font-medium mb-1">Message</label>
                <textarea id="c-msg" rows={3} className="w-full p-3 rounded-[8px] border border-[#E4E7E5]" />
              </div>
              <Button type="submit" variant="primary" className="w-full">Send</Button>
            </form>
          )}
        </Card>
      </main>
      <MarketingFooter />
    </div>
  );
};

export const LegalPage: React.FC<{ title: string }> = ({ title }) => (
  <div className="min-h-screen bg-[#FFFFFA] text-[#081611]">
    <MarketingHeader />
    <main className="max-w-[760px] mx-auto px-6 py-16 space-y-6">
      <h1 className="font-display text-[36px] font-medium">{title}</h1>
      <Card className="space-y-3 text-[15px] leading-[24px] text-[#4B5753]">
        <p>
          Ajian Labs processes learner enrollment, assessment verification, employer hiring workflows, and cross-border HR payroll records solely to operate the workspace services you authorize.
        </p>
        <p>
          Credential checks, payslip receipts, and audit logs are encrypted in transit and retained according to regional labor and financial compliance rules. For data requests or account questions, write to privacy@ajianlabs.com.
        </p>
      </Card>
    </main>
    <MarketingFooter />
  </div>
);

// AUTH-01..05 · template: Auth (PRD 9.1)
export const AuthPages: React.FC<{
  mode: 'login' | 'signup' | 'forgot' | 'reset' | 'verify';
}> = ({ mode }) => {
  const { state, setState, searchParams, navigate, showToast } = useApp();
  const initialRole = (searchParams.get('role') as UserRole) || 'learner';
  const [roleStep, setRoleStep] = useState<1 | 2>(searchParams.get('role') ? 2 : 1);
  const [pickedRole, setPickedRole] = useState<'learner' | 'employer' | 'mentor'>(
    initialRole === 'employer' ? 'employer' : initialRole === 'mentor' ? 'mentor' : 'learner'
  );
  const [email, setEmail] = useState('tolu.adebayo@example.com');
  const [password, setPassword] = useState('ajianlabs2026');
  const [showPw, setShowPw] = useState(false);
  const [name, setName] = useState('');
  const [remember, setRemember] = useState(true);
  const [failCount, setFailCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [codeDigits, setCodeDigits] = useState(['1', '4', '8', '2', '0', '9']);
  const [countdown, setCountdown] = useState(60);
  const [forgotSent, setForgotSent] = useState(false);

  useEffect(() => {
    if (mode !== 'verify' || countdown <= 0) return;
    const t = window.setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [mode, countdown]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (failCount >= 5) {
      setError('Too many attempts. Try again in 15 minutes or reset your password');
      return;
    }
    const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found || password.length < 4) {
      setFailCount((c) => c + 1);
      setError('Email or password is incorrect');
      return;
    }
    if (!found.emailVerified) {
      navigate('/verify-email');
      return;
    }
    const primaryRole = found.roles[0];
    const targetArea = primaryRole === 'employee' ? 'hr' : primaryRole;
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      currentUserId: found.id,
      activeDemoRole: primaryRole,
      activeArea: targetArea,
    }));
    if (primaryRole === 'learner' && !state.onboarding.completed) {
      navigate(`/onboarding/learner/${state.onboarding.currentStep || 1}`);
    } else if (primaryRole === 'employer') {
      navigate('/employer/home');
    } else if (primaryRole === 'mentor') {
      navigate('/mentor/home');
    } else if (primaryRole === 'admin') {
      navigate('/admin/home');
    } else {
      navigate('/app/home');
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (state.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      setError('An account with this email exists. Log in instead?');
      return;
    }
    const id = `user-${Date.now()}`;
    const newUser = {
      id,
      name: name.trim() || 'New User',
      email: email.trim(),
      avatarUrl: ASSET_IMAGES.portrait3,
      roles: [pickedRole] as UserRole[],
      timezone: 'WAT',
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'active' as const,
      emailVerified: false,
    };
    const trackParam = searchParams.get('track');
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: id,
      isAuthenticated: true,
      activeDemoRole: pickedRole,
      activeArea: pickedRole,
      onboarding: {
        ...prev.onboarding,
        completed: false,
        currentStep: trackParam ? 2 : 1,
        selectedTrackId: trackParam || undefined,
      },
    }));
    navigate('/verify-email');
  };

  return (
    <div className="min-h-screen bg-[#F7F8F7] text-[#081611] flex flex-col items-center justify-center p-4">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mb-6 cursor-pointer"
      >
        <AjianLogo variant="light" />
      </button>

      <div className="w-full max-w-[400px] bg-white border border-[#E4E7E5] rounded-[12px] p-6">
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <h1 className="text-[20px] font-semibold">Log in to Ajian Labs</h1>
            {error && (
              <div className="rounded-[8px] bg-[#FDECEA] text-[#B42318] px-3 py-2 text-[13px]">{error}</div>
            )}
            <div>
              <label htmlFor="auth-email" className="block text-[13px] font-medium mb-1.5">Email</label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]"
              />
            </div>
            <div>
              <label htmlFor="auth-pw" className="block text-[13px] font-medium mb-1.5">Password</label>
              <div className="relative">
                <input
                  id="auth-pw"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 pr-16 rounded-[8px] border border-[#E4E7E5]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-2.5 text-[12px] text-[#4B5753] cursor-pointer"
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                <span>Remember me</span>
              </label>
              <button type="button" onClick={() => navigate('/forgot')} className="text-[#1E4D3B] hover:underline cursor-pointer">
                Forgot password?
              </button>
            </div>
            <Button type="submit" variant="primary" className="w-full">Log in</Button>
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  isAuthenticated: true,
                  currentUserId: 'user-tolu',
                  activeDemoRole: 'learner',
                  activeArea: 'learner',
                }));
                navigate('/app/home');
              }}
            >
              Continue with Google
            </Button>
            <div className="pt-2 text-center text-[13px] text-[#4B5753]">
              New here?{' '}
              <button type="button" onClick={() => navigate('/signup')} className="text-[#1E4D3B] font-medium hover:underline cursor-pointer">
                Create an account
              </button>
            </div>
          </form>
        )}

        {mode === 'signup' && (
          <div className="space-y-4">
            <h1 className="text-[20px] font-semibold">Create your account</h1>
            {roleStep === 1 ? (
              <div className="space-y-3">
                {[
                  { id: 'learner' as const, label: 'I want to learn', desc: 'Take structured tracks with a Tutor and mentors' },
                  { id: 'employer' as const, label: 'I want to hire', desc: 'Browse verified graduates and manage payroll' },
                  { id: 'mentor' as const, label: 'I want to mentor', desc: 'Guide learners and review real projects' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPickedRole(opt.id);
                      setRoleStep(2);
                    }}
                    className="w-full text-left p-4 rounded-[12px] border border-[#E4E7E5] hover:border-[#1E4D3B] hover:bg-[#E6F0EA]/40 cursor-pointer"
                  >
                    <div className="text-[15px] font-medium">{opt.label}</div>
                    <div className="text-[13px] text-[#4B5753] mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            ) : (
              <form onSubmit={handleSignup} className="space-y-4">
                {error && (
                  <div className="rounded-[8px] bg-[#FDECEA] text-[#B42318] px-3 py-2 text-[13px]">
                    {error}{' '}
                    <button type="button" onClick={() => navigate('/login')} className="underline cursor-pointer">Log in</button>
                  </div>
                )}
                <div>
                  <label htmlFor="su-name" className="block text-[13px] font-medium mb-1">Full name</label>
                  <input id="su-name" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </div>
                <div>
                  <label htmlFor="su-email" className="block text-[13px] font-medium mb-1">Email</label>
                  <input id="su-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </div>
                <div>
                  <label htmlFor="su-pw" className="block text-[13px] font-medium mb-1">Password</label>
                  <input id="su-pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                  <div className="text-[12px] text-[#4B5753] mt-1">
                    Strength: {password.length >= 10 ? 'Strong' : password.length >= 6 ? 'Fair' : 'Weak'}
                  </div>
                </div>
                <label className="flex items-center gap-2 text-[13px] text-[#4B5753]">
                  <input type="checkbox" required defaultChecked />
                  <span>I agree to the Terms and Privacy Policy</span>
                </label>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="secondary" onClick={() => setRoleStep(1)}>Back</Button>
                  <Button type="submit" variant="primary" className="flex-1">Create account</Button>
                </div>
              </form>
            )}
          </div>
        )}

        {mode === 'forgot' && (
          <div className="space-y-4">
            <h1 className="text-[20px] font-semibold">Reset your password</h1>
            {forgotSent ? (
              <p className="text-[14px] text-[#4B5753]">We sent a reset link to {email}.</p>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setForgotSent(true); }} className="space-y-4">
                <div>
                  <label htmlFor="fg-email" className="block text-[13px] font-medium mb-1">Email</label>
                  <input id="fg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
                </div>
                <Button type="submit" variant="primary" className="w-full">Send reset link</Button>
              </form>
            )}
            <Button variant="link" onClick={() => navigate('/login')}>Back to log in</Button>
          </div>
        )}

        {mode === 'reset' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              showToast('Password updated.');
              navigate('/login');
            }}
            className="space-y-4"
          >
            <h1 className="text-[20px] font-semibold">Choose a new password</h1>
            <div>
              <label htmlFor="rst-pw" className="block text-[13px] font-medium mb-1">New password</label>
              <input id="rst-pw" type="password" required className="w-full h-10 px-3 rounded-[8px] border border-[#E4E7E5]" />
            </div>
            <Button type="submit" variant="primary" className="w-full">Save password</Button>
          </form>
        )}

        {mode === 'verify' && (
          <div className="space-y-4">
            <h1 className="text-[20px] font-semibold">Verify your email</h1>
            <p className="text-[14px] text-[#4B5753]">Enter the 6-digit code sent to {email}.</p>
            <div className="grid grid-cols-6 gap-2">
              {codeDigits.map((d, i) => (
                <input
                  key={i}
                  aria-label={`Digit ${i + 1}`}
                  maxLength={1}
                  value={d}
                  onChange={(e) => {
                    const next = [...codeDigits];
                    next[i] = e.target.value.slice(-1);
                    setCodeDigits(next);
                  }}
                  className="h-11 text-center font-mono-tabular text-[18px] rounded-[8px] border border-[#E4E7E5]"
                />
              ))}
            </div>
            <Button
              variant="primary"
              className="w-full"
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, emailVerified: true } : u)),
                }));
                if (pickedRole === 'employer') navigate('/onboarding/employer/1');
                else if (pickedRole === 'mentor') navigate('/onboarding/mentor/1');
                else navigate(`/onboarding/learner/${state.onboarding.currentStep || 1}`);
              }}
            >
              Verify and continue
            </Button>
            <div className="text-center text-[13px] text-[#4B5753]">
              {countdown > 0 ? (
                <span>Resend code in {countdown} s</span>
              ) : (
                <button type="button" onClick={() => setCountdown(60)} className="text-[#1E4D3B] hover:underline cursor-pointer">
                  Send a new code
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Demo Sign-In Helper */}
      {mode === 'login' && (
        <div className="mt-6 flex flex-wrap justify-center gap-2 text-[12px]">
          {([
            ['Learner (Tolu)', '/app/home?demo=1', 'learner'],
            ['Employee HR (Amaka)', '/hr/home?demo=1', 'employee'],
            ['Mentor (Ifeoma)', '/mentor/home?demo=1', 'mentor'],
            ['Employer (Payflow)', '/employer/home?demo=1', 'employer'],
            ['Admin (Kemi)', '/admin/home?demo=1', 'admin'],
          ] as const).map(([label, path, r]) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                const uid = r === 'learner' ? 'user-tolu' : r === 'employee' ? 'user-amaka' : r === 'mentor' ? 'user-mentor-ifeoma' : r === 'employer' ? 'user-employer-david' : 'user-admin-kemi';
                setState((prev) => ({
                  ...prev,
                  isAuthenticated: true,
                  currentUserId: uid,
                  activeDemoRole: r,
                  activeArea: r === 'employee' ? 'hr' : r,
                }));
                navigate(path);
              }}
              className="px-2.5 py-1 rounded-full bg-white border border-[#E4E7E5] text-[#4B5753] hover:text-[#081611] cursor-pointer"
            >
              Demo: {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
