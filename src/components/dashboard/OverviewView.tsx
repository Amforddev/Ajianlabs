import React from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { Candidate, DashboardTab, Employee, JobPosting, LeaveRequest } from '../../types/talent';
import { calculatePayrollSummary } from '../../utils/talentLogic';

interface OverviewViewProps {
  candidates: Candidate[];
  employees: Employee[];
  jobs: JobPosting[];
  leaveRequests: LeaveRequest[];
  onSelectTab: (tab: DashboardTab) => void;
  onLeaveDecision: (id: string, status: 'Approved' | 'Declined') => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  candidates,
  employees,
  jobs,
  leaveRequests,
  onSelectTab,
  onLeaveDecision,
}) => {
  const payroll = calculatePayrollSummary(employees);
  const activeCandidates = candidates.filter((c) => c.stage !== 'Hired');
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending');

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[28px] font-medium tracking-[-0.025em] text-[#081611]">
            Talent & Workforce Overview
          </h2>
          <p className="mt-1 text-[14px] text-[#5A635E]">
            Live summary across recruiting pipelines, people records, and monthly payroll.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab('pipeline')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F5F378] hover:bg-[#ECEA62] text-[#081611] text-[13px] font-medium cursor-pointer"
        >
          Review active pipeline
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* 4-column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-black/[0.08] p-5">
          <div className="text-[12px] text-[#5A635E]">Active candidates</div>
          <div className="mt-2 text-[28px] font-semibold font-mono-tabular text-[#081611]">
            {activeCandidates.length}
          </div>
          <div className="mt-1 text-[12px] text-[#166534]">
            {candidates.filter((c) => c.stage === 'Offered').length} offer stage
          </div>
        </div>

        <div className="rounded-xl bg-white border border-black/[0.08] p-5">
          <div className="text-[12px] text-[#5A635E]">Open requisitions</div>
          <div className="mt-2 text-[28px] font-semibold font-mono-tabular text-[#081611]">
            {jobs.filter((j) => j.status === 'Published').length}
          </div>
          <div className="mt-1 text-[12px] text-[#5A635E]">Engineering, Design & Ops</div>
        </div>

        <div className="rounded-xl bg-white border border-black/[0.08] p-5">
          <div className="text-[12px] text-[#5A635E]">Workforce headcount</div>
          <div className="mt-2 text-[28px] font-semibold font-mono-tabular text-[#081611]">
            {payroll.headcount}
          </div>
          <div className="mt-1 text-[12px] text-[#5A635E]">Global direct & contractor</div>
        </div>

        <div className="rounded-xl bg-white border border-black/[0.08] p-5">
          <div className="text-[12px] text-[#5A635E]">Monthly payroll run</div>
          <div className="mt-2 text-[28px] font-semibold font-mono-tabular text-[#081611]">
            ${payroll.totalMonthlyGross.toLocaleString()}
          </div>
          <div className="mt-1 text-[12px] text-[#5A635E]">USD · Next run Dec 28</div>
        </div>
      </div>

      {/* Split Workspace Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pipeline Spotlight */}
        <div className="lg:col-span-7 rounded-xl bg-white border border-black/[0.08] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[16px] font-semibold">Priority Candidates</h3>
            <button
              type="button"
              onClick={() => onSelectTab('pipeline')}
              className="text-[13px] font-medium text-[#081611] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {candidates.slice(0, 4).map((cand) => (
              <div key={cand.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={cand.avatar}
                    alt={cand.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium truncate">{cand.name}</div>
                    <div className="text-[12px] text-[#5A635E] truncate">
                      {cand.role} · {cand.location}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[12px] font-medium text-[#081611]">{cand.stage}</div>
                  <div className="text-[11px] font-mono-tabular text-[#166534]">
                    {cand.matchScore}% match
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Leave Approvals */}
        <div className="lg:col-span-5 rounded-xl bg-white border border-black/[0.08] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[16px] font-semibold">Pending Time Off</h3>
            <button
              type="button"
              onClick={() => onSelectTab('time-off')}
              className="text-[13px] font-medium text-[#081611] hover:underline cursor-pointer"
            >
              Manage leave
            </button>
          </div>

          {pendingLeaves.length === 0 ? (
            <div className="py-10 text-center text-[14px] text-[#5A635E]">
              All leave requests have been reviewed.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingLeaves.map((req) => (
                <div
                  key={req.id}
                  className="rounded-lg bg-[#F7F7F2] border border-black/[0.06] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[14px] font-medium">{req.employeeName}</div>
                    <div className="text-[12px] text-[#5A635E]">
                      {req.type} · {req.days} days ({req.startDate})
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLeaveDecision(req.id, 'Approved')}
                      aria-label={`Approve leave for ${req.employeeName}`}
                      className="p-2 rounded-lg bg-[#081611] text-white hover:bg-[#132D22] cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onLeaveDecision(req.id, 'Declined')}
                      aria-label={`Decline leave for ${req.employeeName}`}
                      className="p-2 rounded-lg border border-black/15 hover:bg-black/5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
