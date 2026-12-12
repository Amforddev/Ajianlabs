import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Briefcase, Building2, Calendar, Home, Search, Sparkles, Star, Users } from 'lucide-react';
import { PORTRAIT_ASSETS } from '../../data/seedData';
import { Candidate, DashboardTab, Employee } from '../../types/talent';

interface HeroSectionProps {
  employees: Employee[];
  candidates: Candidate[];
  onOpenDashboard: (tab?: DashboardTab) => void;
}

const ROTATING_VERBS = [
  'hiring',
  'sourcing',
  'screening',
  'scheduling',
  'onboarding',
  'managing',
  'offboarding',
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  employees,
  candidates,
  onOpenDashboard,
}) => {
  const [verbIdx, setVerbIdx] = useState(0);
  const [previewMode, setPreviewMode] = useState<'profile' | 'pipeline'>('profile');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setVerbIdx((prev) => (prev + 1) % ROTATING_VERBS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  const featuredEmployee = employees[0];
  const activeCandidatesCount = candidates.filter((c) => c.stage !== 'Hired').length;

  return (
    <section id="top" className="relative overflow-hidden bg-forest-radial text-white pt-16 pb-0">
      {/* Concentric Orbital Hairline Rings matching Cercli */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-start justify-center">
        <div className="w-[540px] h-[540px] mt-[80px] rounded-full border border-white/[0.06]" />
        <div className="absolute w-[920px] h-[920px] -mt-[110px] rounded-full border border-white/[0.05]" />
        <div className="absolute w-[1340px] h-[1340px] -mt-[320px] rounded-full border border-white/[0.04]" />
      </div>

      <div className="relative max-w-[1220px] mx-auto px-6 text-center">
        {/* Hero Display Headline */}
        <h1 className="font-display font-medium text-[clamp(2.5rem,5.6vw,5.4rem)] leading-[1.04] tracking-[-0.035em] text-white max-w-[1040px] mx-auto text-balance">
          <span className="block">The AI Talent Platform</span>
          <span className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-1">
            <span>that handles</span>
            <span className="inline-flex items-center -space-x-3 align-middle mx-1">
              <img
                src={PORTRAIT_ASSETS.womanEngineer}
                alt="Engineering talent lead"
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-[#081611]"
              />
              <img
                src={PORTRAIT_ASSETS.manLead}
                alt="Senior software architect"
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-[#081611]"
              />
              <img
                src={PORTRAIT_ASSETS.womanDirector}
                alt="Product operations director"
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-[#081611]"
              />
            </span>
            <span className="text-[#A8B659] transition-opacity duration-300">
              {ROTATING_VERBS[verbIdx]}
            </span>
          </span>
        </h1>

        {/* Primary CTA + Rating */}
        <div className="mt-9 flex flex-col items-center gap-5">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="#contact_us"
              className="px-7 py-3.5 text-[15px] font-medium text-[#081611] bg-[#F5F378] hover:bg-[#ECEA62] rounded-full transition-colors whitespace-nowrap"
            >
              Book a demo
            </a>
            <button
              type="button"
              onClick={() => onOpenDashboard('pipeline')}
              className="inline-flex items-center gap-1.5 px-6 py-3.5 text-[15px] font-medium text-white border border-white/25 hover:bg-white/10 rounded-full transition-colors whitespace-nowrap cursor-pointer"
            >
              Open live dashboard
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="inline-flex items-center gap-2 text-[13px] text-white/85">
            <span className="w-5 h-5 rounded-full bg-[#FF492C] text-white font-bold text-[11px] inline-flex items-center justify-center">
              G
            </span>
            <div className="flex items-center gap-0.5 text-[#FF5733]" aria-label="4.9 out of 5 stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              ))}
            </div>
            <span className="font-medium tabular-nums">4.9/5</span>
          </div>
        </div>

        {/* Interactive Peeking macOS Browser Dashboard Frame */}
        <div className="mt-14 mx-auto max-w-[1140px] rounded-t-[20px] border border-white/15 bg-[#1B2420]/90 p-2 pb-0 shadow-2xl">
          {/* Browser Chrome */}
          <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-b border-white/10 text-xs text-white/60">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-white/30" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/30" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/30" />
            </div>
            <div className="hidden sm:block px-8 py-1 rounded-md bg-white/5 text-white/75 font-mono-tabular text-[11px]">
              app.ajianlabs.com
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setPreviewMode('profile')}
                className={`px-2.5 py-1 rounded text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  previewMode === 'profile'
                    ? 'bg-[#F5F378] text-[#081611] font-medium'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                People record
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('pipeline')}
                className={`px-2.5 py-1 rounded text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  previewMode === 'pipeline'
                    ? 'bg-[#F5F378] text-[#081611] font-medium'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                ATS Pipeline
              </button>
            </div>
          </div>

          {/* Embedded White Workspace Frame */}
          <div className="bg-[#FFFFFA] text-[#081611] rounded-t-[12px] overflow-hidden text-left grid grid-cols-1 md:grid-cols-[220px_1fr] min-h-[430px]">
            {/* Mini Sidebar matching cercli-s2.png */}
            <aside className="hidden md:flex flex-col justify-between bg-[#FAFAF6] border-r border-black/[0.07] p-4">
              <div>
                <div className="text-[18px] font-bold tracking-[-0.04em] text-[#081611] mb-5 px-2">
                  ajian labs
                </div>
                <div className="space-y-1 text-[13px]">
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('home')}
                    className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[#5A635E] hover:bg-black/[0.04] cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5" aria-hidden="true" />
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('profile')}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md cursor-pointer ${
                      previewMode === 'profile'
                        ? 'bg-black/[0.06] font-medium text-[#081611]'
                        : 'text-[#5A635E] hover:bg-black/[0.04]'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    Team ({employees.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('org-chart')}
                    className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[#5A635E] hover:bg-black/[0.04] cursor-pointer"
                  >
                    <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Org chart
                  </button>

                  <div className="pt-2 pb-1 px-2.5 text-[11px] font-medium text-[#7A847E]">
                    Recruitment
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('ai-sourcing')}
                    className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[#5A635E] hover:bg-black/[0.04] cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    AI searching
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('pipeline')}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md cursor-pointer ${
                      previewMode === 'pipeline'
                        ? 'bg-black/[0.06] font-medium text-[#081611]'
                        : 'text-[#5A635E] hover:bg-black/[0.04]'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                    Candidates ({activeCandidatesCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('time-off')}
                    className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[#5A635E] hover:bg-black/[0.04] cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    Time off
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenDashboard(previewMode === 'profile' ? 'people' : 'pipeline')}
                className="w-full py-2 px-3 rounded-lg bg-[#081611] text-white text-[12px] font-medium hover:bg-[#132D22] transition-colors cursor-pointer"
              >
                Open full workspace
              </button>
            </aside>

            {/* Preview Content Area */}
            <div className="p-6 bg-white">
              {previewMode === 'profile' ? (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] pb-4 mb-5">
                    <div className="flex items-center gap-2 text-[13px] text-[#5A635E] whitespace-nowrap">
                      <span>Team Directory</span>
                      <span>/</span>
                      <span className="font-medium text-[#081611]">Org Profile</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDashboard('people')}
                      className="text-[12px] font-medium px-3 py-1.5 rounded-md border border-black/15 hover:bg-black/[0.04] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Open Dashboard
                    </button>
                  </div>

                  {/* Unified Employee Card matching cercli-hero & cercli-s2 */}
                  <div className="rounded-xl border border-black/[0.08] p-5 bg-[#FFFFFA]">
                    <div className="flex flex-wrap items-center gap-4 mb-5">
                      <img
                        src={featuredEmployee.avatar}
                        alt={featuredEmployee.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover"
                      />
                      <div>
                        <h2 className="text-[18px] font-semibold text-[#081611]">
                          {featuredEmployee.name}
                        </h2>
                        <p className="text-[13px] text-[#5A635E]">
                          {featuredEmployee.title} · {featuredEmployee.department}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 pt-4 border-t border-black/[0.07] text-[12px]">
                      <div>
                        <div className="text-[#7A847E] mb-1">People ID</div>
                        <div className="font-semibold font-mono-tabular">{featuredEmployee.peopleId}</div>
                      </div>
                      <div>
                        <div className="text-[#7A847E] mb-1">Work location</div>
                        <div className="font-semibold">{featuredEmployee.workLocation.split(',')[0]}</div>
                      </div>
                      <div>
                        <div className="text-[#7A847E] mb-1">Type of hire</div>
                        <div className="font-semibold">{featuredEmployee.typeOfHire}</div>
                      </div>
                      <div>
                        <div className="text-[#7A847E] mb-1">Tenure</div>
                        <div className="font-semibold font-mono-tabular">{featuredEmployee.tenure}</div>
                      </div>
                      <div>
                        <div className="text-[#7A847E] mb-1">Direct reports</div>
                        <div className="font-semibold font-mono-tabular">{featuredEmployee.directReportsCount}</div>
                      </div>
                      <div>
                        <div className="text-[#7A847E] mb-1">Reports to</div>
                        <div className="font-medium text-[#081611]">{featuredEmployee.reportsTo}</div>
                      </div>
                    </div>
                  </div>

                  {/* Tabs + General Information */}
                  <div className="mt-5 flex items-center gap-6 border-b border-black/[0.08] text-[13px]">
                    <span className="pb-2.5 border-b-2 border-[#081611] font-medium text-[#081611]">
                      Personal
                    </span>
                    <span className="pb-2.5 text-[#7A847E]">Work</span>
                    <span className="pb-2.5 text-[#7A847E]">Compensation</span>
                    <span className="pb-2.5 text-[#7A847E]">Time off</span>
                  </div>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
                    <div className="p-3.5 rounded-lg bg-[#F7F7F2]">
                      <div className="text-[11px] text-[#7A847E]">Work email</div>
                      <div className="font-medium mt-0.5 truncate">{featuredEmployee.email}</div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#F7F7F2]">
                      <div className="text-[11px] text-[#7A847E]">Monthly compensation</div>
                      <div className="font-medium font-mono-tabular mt-0.5">
                        ${featuredEmployee.monthlySalary.toLocaleString()} {featuredEmployee.currency}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#F7F7F2]">
                      <div className="text-[11px] text-[#7A847E]">Available leave</div>
                      <div className="font-medium font-mono-tabular mt-0.5">
                        {featuredEmployee.leaveBalanceDays} days remaining
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between border-b border-black/[0.07] pb-4 mb-4">
                    <div>
                      <div className="text-[15px] font-semibold text-[#081611]">
                        Senior Backend Engineer — Pipeline
                      </div>
                      <div className="text-[12px] text-[#5A635E]">
                        {activeCandidatesCount} active candidates · Click below to manage stages
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDashboard('pipeline')}
                      className="text-[12px] font-medium px-3 py-1.5 rounded-md bg-[#F5F378] text-[#081611] hover:bg-[#ECEA62] cursor-pointer"
                    >
                      Manage Pipeline
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(['Screening call', 'Tech interview', 'Culture fit', 'Offered'] as const).map(
                      (stage) => {
                        const stageCandidates = candidates.filter((c) => c.stage === stage);
                        return (
                          <div key={stage} className="rounded-xl bg-[#F5F5F0] p-3">
                            <div className="flex items-center justify-between text-[12px] font-medium mb-2.5">
                              <span>{stage}</span>
                              <span className="font-mono-tabular text-[#5A635E]">
                                {stageCandidates.length}
                              </span>
                            </div>
                            <div className="space-y-2">
                              {stageCandidates.slice(0, 2).map((cand) => (
                                <div
                                  key={cand.id}
                                  className="rounded-lg bg-white p-2.5 border border-black/[0.06] text-[12px]"
                                >
                                  <div className="font-semibold text-[#081611] truncate">
                                    {cand.name}
                                  </div>
                                  <div className="text-[11px] text-[#7A847E] truncate">
                                    {cand.location.split(',')[0]} · {cand.appliedDate}
                                  </div>
                                  <div className="mt-1.5 text-[11px] font-medium text-[#166534]">
                                    {cand.matchScore}% · {cand.matchLabel}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const TrustedLogosStrip: React.FC = () => {
  const companies = [
    'Platinumlist',
    'ENHANCE',
    'BackLite',
    'ZIINA',
    'Huspy',
    'Supy',
  ];

  return (
    <section className="bg-[#FFFFFA] py-16 border-b border-black/[0.06]">
      <div className="max-w-[1220px] mx-auto px-6 text-center">
        <p className="text-[14px] text-[#4C554F] mb-10">
          The platform talent and workforce leaders rely on to run their teams
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-8 items-center">
          {companies.map((brand) => (
            <div
              key={brand}
              className="text-[20px] font-semibold tracking-tight text-[#8B928D] select-none"
            >
              {brand}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
