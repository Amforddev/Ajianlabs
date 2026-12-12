import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { INTEGRATIONS, PORTRAIT_ASSETS } from '../../data/seedData';
import { DashboardTab } from '../../types/talent';

interface ContinuityAndToolsSectionProps {
  onOpenDashboard: (tab?: DashboardTab) => void;
}

export const ContinuityAndToolsSection: React.FC<ContinuityAndToolsSectionProps> = ({
  onOpenDashboard,
}) => {
  const [toolFilter, setToolFilter] = useState<'All' | 'Recruiting' | 'Communication' | 'Payroll & Finance'>('All');

  const visibleTools =
    toolFilter === 'All'
      ? INTEGRATIONS
      : INTEGRATIONS.filter((tool) => tool.category === toolFilter);

  return (
    <>
      {/* Section 1: Applicant to Employee Continuity matching cercli-tools.png */}
      <section className="bg-[#FFFFFA] py-24 sm:py-28">
        <div className="max-w-[1160px] mx-auto px-6 text-center">
          <h2 className="font-display font-medium text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-[#081611] max-w-[780px] mx-auto text-balance">
            From applicant to employee without leaving the platform
          </h2>

          {/* Elliptical Photo Backdrop + Floating Candidate Window */}
          <div className="relative mt-14 max-w-[960px] mx-auto rounded-[999px] overflow-hidden border border-black/[0.08] shadow-sm">
            <img
              src={PORTRAIT_ASSETS.continuityBg}
              alt="Colleagues walking across glass office courtyard"
              referrerPolicy="no-referrer"
              className="w-full h-[460px] sm:h-[520px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/10 to-transparent" />

            <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-10">
              <div className="w-full max-w-[680px] rounded-2xl bg-white/95 backdrop-blur border border-black/10 shadow-xl text-left overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 bg-[#E9ECE8] border-b border-black/[0.07] text-[12px] text-[#4C554F]">
                  <span className="font-medium">Back to Candidates · Senior Backend Engineer</span>
                  <span className="font-mono-tabular">app.ajianlabs.com</span>
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={PORTRAIT_ASSETS.manLead}
                        alt="Rahul Sharma"
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div>
                        <div className="text-[16px] font-semibold text-[#081611]">Rahul Sharma</div>
                        <div className="text-[13px] text-[#5A635E]">
                          Senior Developer · San Francisco, California
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDashboard('pipeline')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#081611] text-white text-[12px] font-medium hover:bg-[#132D22] cursor-pointer"
                    >
                      Convert to Employee
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3 text-[12px] pt-4 border-t border-black/[0.07]">
                    <div>
                      <div className="text-[#7A847E]">Application date</div>
                      <div className="font-medium mt-0.5">Applied today</div>
                    </div>
                    <div>
                      <div className="text-[#7A847E]">Source</div>
                      <div className="font-medium mt-0.5">Aria AI Sourcing</div>
                    </div>
                    <div>
                      <div className="text-[#7A847E]">Hiring stage</div>
                      <div className="font-medium text-[#166534] mt-0.5">Offer sent · 1d</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-10 text-[16px] text-[#4C554F] max-w-[660px] mx-auto leading-relaxed">
            Recruiting hands a person to HR. HR hands a person their first day. On Ajian Labs, that’s not a handoff—it’s the same record, continuing.
          </p>
        </div>
      </section>

      {/* Section 2: Ajian Connect Integrations */}
      <section id="integrations" className="bg-[#FFFFFA] py-20 border-t border-black/[0.06]">
        <div className="max-w-[1160px] mx-auto px-6 text-center">
          <h2 className="font-display font-medium text-[clamp(2rem,3.8vw,3.2rem)] leading-[1.1] tracking-[-0.03em] text-[#081611] text-balance">
            All the tools you already use, connected
          </h2>
          <p className="mt-4 text-[16px] text-[#4C554F] max-w-[600px] mx-auto">
            Ajian Connect makes sure your talent and workforce data shows up where work already happens, in the right context.
          </p>

          {/* Interactive Category Filter */}
          <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full bg-[#F3F4EE] border border-black/[0.06]">
            {(['All', 'Recruiting', 'Communication', 'Payroll & Finance'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setToolFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  toolFilter === cat
                    ? 'bg-[#081611] text-white'
                    : 'text-[#4C554F] hover:text-[#081611]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Connected Tool Tiles */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-[880px] mx-auto">
            {visibleTools.map((tool) => (
              <div
                key={tool.name}
                className="flex items-center justify-between gap-3 rounded-xl bg-white border border-black/[0.08] px-4 py-4 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-[#F3F4EE] text-[#081611] font-mono-tabular text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                    {tool.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#081611] truncate">
                      {tool.name}
                    </div>
                    <div className="text-[11px] text-[#7A847E] truncate">{tool.category}</div>
                  </div>
                </div>
                <Check className="w-4 h-4 text-[#166534] shrink-0" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
