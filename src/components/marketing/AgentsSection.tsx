import React, { useState } from 'react';
import { CheckCircle2, Search, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { DashboardTab } from '../../types/talent';

interface AgentsSectionProps {
  onOpenDashboard: (tab?: DashboardTab) => void;
}

const AGENTS = [
  {
    id: 'aria',
    name: 'Aria',
    role: 'AI Sourcing Agent',
    headline: 'Find your best candidates before you finish your coffee',
    description:
      'Aria, our AI sourcing agent, maps verified technical talent across 900M+ profiles so your pipeline starts warm before you even publish the requisition.',
    bullets: [
      'Searches 900M+ global talent profiles by stack and seniority',
      'Shortlists calibrated matches with verified portfolio signals',
      'Drafts personalized outreach sequences synced to your ATS',
    ],
    prompt: 'Senior Distributed Systems Engineer in EU or remote, Go + Kubernetes',
    sampleMatches: [
      { name: 'Rahul Sharma', match: '96%', detail: 'Ex-Stripe · Go, Kafka, Postgres' },
      { name: 'Nadia Al-Mansoor', match: '92%', detail: 'Cloud Infra · Rust, Terraform' },
    ],
    accentGradient: 'from-[#A5F3FC] via-[#818CF8] to-[#C084FC]',
  },
  {
    id: 'cora',
    name: 'Cora',
    role: 'AI Screening Agent',
    headline: 'Screens every CV, so you read only the ones that matter',
    description:
      'Cora evaluates technical portfolios, role requirements, and career progression in seconds, handing interviewers structured rubrics instead of unranked PDFs.',
    bullets: [
      'Scores applicants against engineering & leadership rubrics',
      'Surfaces verified architecture & domain depth automatically',
      'Schedules qualified candidates directly onto hiring panels',
    ],
    prompt: 'Evaluating 48 applicants for Principal Product Designer · Singapore',
    sampleMatches: [
      { name: 'Maya Lin', match: '95%', detail: 'Design Systems Lead · 8 yrs enterprise' },
      { name: 'Elena Vasquez', match: '98%', detail: 'Staff ML Systems · Retrieval & Eval' },
    ],
    accentGradient: 'from-[#F472B6] via-[#C084FC] to-[#818CF8]',
  },
  {
    id: 'milo',
    name: 'Milo',
    role: 'AI Workforce Concierge',
    headline: 'Answers "how many leave days do I have left?" so you don’t have to',
    description:
      'Milo resolves policy questions, leave requests, contract updates, and onboarding tasks inside Slack or Ajian Labs without adding tickets to People Ops.',
    bullets: [
      'Instant answers grounded in your localized employee policies',
      'One-click leave balance checks and manager routing',
      'Automates Day-1 IT, payroll, and compliance checklists',
    ],
    prompt: 'Employee query: "Can I carry over 4 annual leave days into Q1 2027?"',
    sampleMatches: [
      { name: 'Policy Verified', match: 'Active', detail: 'Up to 5 days carry over until March 31' },
      { name: 'Balance Updated', match: '18 days', detail: 'Synced automatically to People record' },
    ],
    accentGradient: 'from-[#FCD34D] via-[#F59E0B] to-[#A78BFA]',
  },
] as const;

export const AgentsSection: React.FC<AgentsSectionProps> = ({ onOpenDashboard }) => {
  const [activeAgentId, setActiveAgentId] = useState<'aria' | 'cora' | 'milo'>('aria');
  const activeAgent = AGENTS.find((a) => a.id === activeAgentId) ?? AGENTS[0];

  return (
    <section id="agents" className="bg-[#FFFFFA] py-24 sm:py-28">
      <div className="max-w-[1220px] mx-auto px-6">
        <div className="text-center max-w-[760px] mx-auto">
          <h2 className="font-display font-medium text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-[#081611] text-balance">
            AI agents that clock in and get it done
          </h2>
          <p className="mt-5 text-[16px] sm:text-[17px] text-[#4C554F] leading-relaxed">
            Talent and workforce agents that source, screen, and handle the stuff nobody wants to do twice.
          </p>
        </div>

        {/* Curved Orbital Selector matching cercli-agents.png */}
        <div className="relative mt-14 mb-12">
          <div
            aria-hidden="true"
            className="hidden sm:block h-px w-full bg-gradient-to-r from-transparent via-black/15 to-transparent mb-8"
          />
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-10">
            {AGENTS.map((agent) => {
              const selected = agent.id === activeAgentId;
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => setActiveAgentId(agent.id)}
                  className={`group flex items-center gap-3 px-5 py-2.5 rounded-full border transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#081611] text-white border-[#081611] shadow-sm'
                      : 'bg-[#F3F4EE] text-[#081611] border-black/[0.06] hover:bg-[#EAECE3]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-gradient-to-br ${agent.accentGradient} inline-block shrink-0`}
                  />
                  <span className="text-[14px] font-medium whitespace-nowrap">
                    {agent.name}
                  </span>
                  <span
                    className={`text-[12px] whitespace-nowrap ${
                      selected ? 'text-white/75' : 'text-[#5A635E]'
                    }`}
                  >
                    · {agent.role}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Agent Interactive Split Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Interactive Mockup Card */}
          <div className="lg:col-span-6 rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-[#DCE8FA] via-[#EDE7FA] to-[#DCEFE8] border border-black/[0.06]">
            <div className="rounded-xl bg-white/95 backdrop-blur border border-black/[0.07] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-7 h-7 rounded-lg bg-gradient-to-br ${activeAgent.accentGradient} inline-flex items-center justify-center text-white`}
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-[13px] font-semibold text-[#081611]">
                    {activeAgent.name} · {activeAgent.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDashboard('ai-sourcing')}
                  className="text-[12px] font-medium text-[#081611] underline underline-offset-4 hover:opacity-75 cursor-pointer"
                >
                  Try live
                </button>
              </div>

              <div className="rounded-lg border border-black/[0.08] bg-[#FAFAF6] p-3.5 text-[13px] text-[#081611] flex items-center gap-2.5">
                <Search className="w-4 h-4 text-[#5A635E] shrink-0" aria-hidden="true" />
                <span>{activeAgent.prompt}</span>
              </div>

              <div className="mt-4 space-y-2.5">
                {activeAgent.sampleMatches.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-4 rounded-lg border border-black/[0.06] bg-white px-4 py-3"
                  >
                    <div>
                      <div className="text-[14px] font-medium text-[#081611]">{item.name}</div>
                      <div className="text-[12px] text-[#5A635E]">{item.detail}</div>
                    </div>
                    <span className="text-[12px] font-semibold font-mono-tabular px-2.5 py-1 rounded-md bg-[#F3F4EE] text-[#081611] whitespace-nowrap">
                      {item.match}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Editorial Copy + Checklist */}
          <div className="lg:col-span-6 lg:pl-6">
            <h3 className="font-display font-medium text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] tracking-[-0.025em] text-[#081611] text-balance">
              {activeAgent.headline}
            </h3>
            <p className="mt-4 text-[16px] text-[#4C554F] leading-relaxed">
              {activeAgent.description}
            </p>

            <div className="mt-7 space-y-3">
              {activeAgent.bullets.map((bullet) => (
                <div
                  key={bullet}
                  className="flex items-center gap-3 rounded-xl bg-[#F4F5EF] px-4 py-3.5 text-[14px] font-medium text-[#081611]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#081611] shrink-0" aria-hidden="true" />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenDashboard(activeAgent.id === 'milo' ? 'time-off' : 'ai-sourcing')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#081611] text-white text-[14px] font-medium hover:bg-[#132D22] transition-colors cursor-pointer"
              >
                {activeAgent.id === 'aria' && <Search className="w-4 h-4" aria-hidden="true" />}
                {activeAgent.id === 'cora' && <UserCheck className="w-4 h-4" aria-hidden="true" />}
                {activeAgent.id === 'milo' && <ShieldCheck className="w-4 h-4" aria-hidden="true" />}
                Open {activeAgent.name} in Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
