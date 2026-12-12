import React from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { PORTRAIT_ASSETS } from '../../data/seedData';
import { Candidate, DashboardTab, Employee } from '../../types/talent';

interface PlatformSectionProps {
  candidates: Candidate[];
  employees: Employee[];
  onOpenDashboard: (tab?: DashboardTab) => void;
}

export const PlatformSection: React.FC<PlatformSectionProps> = ({
  candidates,
  employees,
  onOpenDashboard,
}) => {
  return (
    <section id="platform" className="bg-forest-radial text-white py-24 sm:py-28">
      <div className="max-w-[1220px] mx-auto px-6">
        <div className="text-center max-w-[780px] mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/10 text-[13px] text-white/90 mb-6">
            <Layers className="w-3.5 h-3.5 text-[#F5F378]" aria-hidden="true" />
            <span>The platform</span>
          </div>

          <h2 className="font-display font-medium text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-white text-balance">
            <span className="inline-flex items-center justify-center gap-3 flex-wrap">
              <span>One</span>
              <span className="inline-flex items-center -space-x-3 align-middle">
                <img
                  src={PORTRAIT_ASSETS.womanEngineer}
                  alt="Recruiting lead"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#081611]"
                />
                <img
                  src={PORTRAIT_ASSETS.manLead}
                  alt="Engineering manager"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#081611]"
                />
                <img
                  src={PORTRAIT_ASSETS.womanDirector}
                  alt="People operations director"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#081611]"
                />
              </span>
              <span>platform</span>
            </span>
            <span className="block mt-1">built for both sides of the team</span>
          </h2>

          <p className="mt-5 text-[16px] sm:text-[17px] text-white/75 leading-relaxed">
            An ATS and a Workforce HRIS built to talk to each other. A candidate becomes an employee in just a few clicks.
          </p>
        </div>

        {/* Two Split Cards matching cercli-s3.png */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Recruitment Pipeline ATS */}
          <div className="rounded-2xl bg-[#0D1D17] border border-white/10 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="rounded-xl bg-[#F4F5EF] text-[#081611] p-4 border border-black/10">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-black/[0.08]">
                  <div>
                    <div className="text-[14px] font-semibold">Senior Backend Engineer</div>
                    <div className="text-[11px] text-[#5A635E]">
                      Pipeline · {candidates.length} candidates
                    </div>
                  </div>
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-white border border-black/10">
                    Published
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {(['Screening call', 'Tech interview', 'Offered'] as const).map((col) => (
                    <div key={col} className="rounded-lg bg-white/80 p-2.5 border border-black/[0.06]">
                      <div className="text-[11px] font-medium text-[#5A635E] mb-2 truncate">
                        {col}
                      </div>
                      {candidates
                        .filter((c) => c.stage === col)
                        .slice(0, 1)
                        .map((cand) => (
                          <div key={cand.id} className="rounded bg-white p-2 border border-black/[0.06]">
                            <div className="text-[12px] font-semibold truncate">{cand.name}</div>
                            <div className="text-[10px] text-[#5A635E] truncate">{cand.appliedDate}</div>
                            <div className="mt-1 text-[10px] font-medium text-[#166534]">
                              {cand.matchLabel}
                            </div>
                          </div>
                        ))}
                    </div>
                  ))}
                </div>
              </div>

              <h3 className="mt-7 font-display text-[24px] font-medium text-white">
                Recruitment & ATS Pipeline
              </h3>
              <p className="mt-2.5 text-[15px] text-white/70 leading-relaxed">
                Structured hiring stages, AI candidate scoring, interview scorecards, and automated offer generation without switching tools.
              </p>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onOpenDashboard('pipeline')}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#F5F378] hover:underline cursor-pointer"
              >
                Explore ATS Pipeline
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Card 2: Workforce & HRIS */}
          <div className="rounded-2xl bg-[#0D1D17] border border-white/10 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="rounded-xl bg-[#FFFFFA] text-[#081611] p-4 border border-black/10">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-black/[0.08]">
                  <div>
                    <div className="text-[14px] font-semibold">Unified People Directory</div>
                    <div className="text-[11px] text-[#5A635E]">
                      {employees.length} active team members · Global compliance
                    </div>
                  </div>
                  <span className="text-[11px] font-medium font-mono-tabular px-2.5 py-1 rounded-md bg-[#F3F4EE]">
                    Synced
                  </span>
                </div>

                <div className="space-y-2">
                  {employees.slice(0, 3).map((emp) => (
                    <div
                      key={emp.id}
                      className="flex items-center justify-between gap-3 rounded-lg bg-[#F7F7F2] px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={emp.avatar}
                          alt={emp.name}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[12px] font-semibold truncate">{emp.name}</div>
                          <div className="text-[11px] text-[#5A635E] truncate">{emp.title}</div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[11px] font-mono-tabular font-medium">
                          #{emp.peopleId}
                        </div>
                        <div className="text-[10px] text-[#5A635E]">
                          {emp.workLocation.split(',')[0]}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <h3 className="mt-7 font-display text-[24px] font-medium text-white">
                Workforce, Org Chart & Payroll
              </h3>
              <p className="mt-2.5 text-[15px] text-white/70 leading-relaxed">
                Keep every employee record, reporting line, multi-currency compensation agreement, and leave balance in one calm system of record.
              </p>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onOpenDashboard('people')}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#F5F378] hover:underline cursor-pointer"
              >
                Explore Workforce Directory
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
