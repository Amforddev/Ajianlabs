import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Plus, Search, Sparkles, UserPlus } from 'lucide-react';
import { PORTRAIT_ASSETS } from '../../data/seedData';
import { Candidate, Department, HiringStage, JobPosting } from '../../types/talent';
import { searchSourcingMatches } from '../../utils/talentLogic';

const PIPELINE_COLUMNS: HiringStage[] = [
  'Screening call',
  'Tech interview',
  'Culture fit',
  'Offered',
];

interface RecruitmentViewsProps {
  mode: 'ai-sourcing' | 'pipeline' | 'jobs';
  candidates: Candidate[];
  jobs: JobPosting[];
  onMoveStage: (candidateId: string, stage: HiringStage) => void;
  onConvertToEmployee: (candidate: Candidate) => void;
  onAddCandidate: (candidate: Candidate) => void;
  onAddJob: (job: JobPosting) => void;
}

export const RecruitmentViews: React.FC<RecruitmentViewsProps> = ({
  mode,
  candidates,
  jobs,
  onMoveStage,
  onConvertToEmployee,
  onAddCandidate,
  onAddJob,
}) => {
  const [sourcingQuery, setSourcingQuery] = useState('Go Kubernetes Distributed Systems');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'overview' | 'assessment'>('overview');
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobDept, setNewJobDept] = useState<Department>('Engineering');
  const [newJobLoc, setNewJobLoc] = useState('Remote');

  const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId) ?? null;

  if (mode === 'ai-sourcing') {
    const matches = searchSourcingMatches(candidates, sourcingQuery);
    return (
      <div className="space-y-8">
        <div className="rounded-2xl bg-gradient-to-br from-[#EAF1FC] via-[#F3EEFC] to-[#E9F5F0] border border-black/[0.06] p-8 sm:p-10 text-center">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#60A5FA] via-[#A78BFA] to-[#F472B6] mx-auto flex items-center justify-center text-white mb-4 shadow-sm">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[26px] font-medium text-[#081611]">
            Hi Layla, what role are you hiring for?
          </h2>
          <p className="mt-1.5 text-[14px] text-[#4C554F]">
            Aria searches verified talent profiles and ranks matches against your technical rubric.
          </p>

          <div className="mt-6 max-w-[660px] mx-auto">
            <label htmlFor="aria-sourcing-input" className="sr-only">
              Search role or technical skills
            </label>
            <div className="flex items-center gap-2 rounded-xl bg-white border border-black/10 p-2 shadow-sm">
              <Search className="w-4 h-4 text-[#7A847E] ml-2 shrink-0" aria-hidden="true" />
              <input
                id="aria-sourcing-input"
                type="text"
                value={sourcingQuery}
                onChange={(e) => setSourcingQuery(e.target.value)}
                placeholder="e.g. Go Kubernetes, Staff ML Python, Design Systems"
                className="flex-1 bg-transparent text-[14px] text-[#081611] focus:outline-none py-1.5"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[12px]">
              {['Go Kubernetes', 'Design Systems', 'Python LLM', 'Rust Terraform'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSourcingQuery(preset)}
                  className="px-3 py-1 rounded-full bg-white/80 border border-black/[0.08] text-[#081611] hover:bg-white cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[16px] font-semibold">
              Calibrated Talent Shortlist ({matches.length})
            </h3>
          </div>

          {matches.length === 0 ? (
            <div className="rounded-xl bg-white border border-black/[0.08] p-10 text-center text-[14px] text-[#5A635E]">
              No matching profiles found for "{sourcingQuery}". Try broader technical keywords.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matches.map((cand) => (
                <div
                  key={cand.id}
                  className="rounded-xl bg-white border border-black/[0.08] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={cand.avatar}
                        alt={cand.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div>
                        <div className="text-[15px] font-semibold text-[#081611]">{cand.name}</div>
                        <div className="text-[13px] text-[#5A635E]">
                          {cand.role} · {cand.location}
                        </div>
                      </div>
                    </div>
                    <span className="text-[12px] font-mono-tabular font-semibold px-2.5 py-1 rounded-md bg-[#F3F4EE] text-[#166534]">
                      {cand.matchScore}%
                    </span>
                  </div>

                  <p className="text-[13px] text-[#4C554F] leading-relaxed">{cand.summary}</p>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-black/[0.06]">
                    <div className="text-[12px] text-[#5A635E]">
                      {cand.skills.join(' · ')}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCandidateId(cand.id)}
                      className="text-[12px] font-medium px-3.5 py-1.5 rounded-full bg-[#081611] text-white hover:bg-[#132D22] whitespace-nowrap cursor-pointer"
                    >
                      Inspect profile
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'jobs') {
    const handleCreateJob = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newJobTitle.trim()) return;
      onAddJob({
        id: `job-${Date.now()}`,
        title: newJobTitle.trim(),
        department: newJobDept,
        location: newJobLoc.trim() || 'Remote',
        employmentType: 'Full-time',
        salaryRange: '$150k – $185k',
        status: 'Published',
        openings: 1,
      });
      setNewJobTitle('');
      setShowNewJobModal(false);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-[26px] font-medium text-[#081611]">
              Open Requisitions
            </h2>
            <p className="text-[14px] text-[#5A635E]">
              Active job openings synced across Aria sourcing and candidate pipelines.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewJobModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F5F378] hover:bg-[#ECEA62] text-[#081611] text-[13px] font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Create job
          </button>
        </div>

        <div className="rounded-xl bg-white border border-black/[0.08] overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#FAFAF6] border-b border-black/[0.07] text-[#5A635E]">
              <tr>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 font-medium">Department</th>
                <th className="py-3 px-4 font-medium">Location</th>
                <th className="py-3 px-4 font-medium">Compensation</th>
                <th className="py-3 px-4 font-medium text-right">Openings</th>
                <th className="py-3 px-4 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-[#FAFAF6]">
                  <td className="py-3.5 px-4 font-medium text-[#081611]">{job.title}</td>
                  <td className="py-3.5 px-4 text-[#4C554F]">{job.department}</td>
                  <td className="py-3.5 px-4 text-[#4C554F]">{job.location}</td>
                  <td className="py-3.5 px-4 font-mono-tabular text-[#081611]">
                    {job.salaryRange}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-tabular">{job.openings}</td>
                  <td className="py-3.5 px-4 text-right font-medium text-[#166534]">
                    {job.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showNewJobModal && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <form
              onSubmit={handleCreateJob}
              className="w-full max-w-[440px] rounded-2xl bg-white p-6 shadow-xl space-y-4"
            >
              <h3 className="text-[18px] font-semibold">Create Job Requisition</h3>
              <div>
                <label htmlFor="new-job-title" className="block text-[13px] font-medium mb-1">
                  Role title
                </label>
                <input
                  id="new-job-title"
                  type="text"
                  required
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  placeholder="e.g. Staff Security Engineer"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F5F5F0] border border-black/10 text-[14px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-job-dept" className="block text-[13px] font-medium mb-1">
                    Department
                  </label>
                  <select
                    id="new-job-dept"
                    value={newJobDept}
                    onChange={(e) => setNewJobDept(e.target.value as Department)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#F5F5F0] border border-black/10 text-[14px]"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Product">Product</option>
                    <option value="Design">Design</option>
                    <option value="Operations">Operations</option>
                    <option value="Talent & People">Talent & People</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="new-job-loc" className="block text-[13px] font-medium mb-1">
                    Location
                  </label>
                  <input
                    id="new-job-loc"
                    type="text"
                    value={newJobLoc}
                    onChange={(e) => setNewJobLoc(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#F5F5F0] border border-black/10 text-[14px]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewJobModal(false)}
                  className="px-4 py-2 rounded-full border border-black/15 text-[13px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#081611] text-white text-[13px] font-medium cursor-pointer"
                >
                  Publish role
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  /* Candidate Detail Sub-view matching cercli-tools.png */
  if (selectedCandidate) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setSelectedCandidateId(null)}
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#4C554F] hover:text-[#081611] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Pipeline</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="stage-select" className="text-[13px] text-[#5A635E]">
              Stage:
            </label>
            <select
              id="stage-select"
              value={selectedCandidate.stage}
              onChange={(e) =>
                onMoveStage(selectedCandidate.id, e.target.value as HiringStage)
              }
              className="px-3 py-2 rounded-lg bg-white border border-black/15 text-[13px] font-medium"
            >
              {[...PIPELINE_COLUMNS, 'Hired' as const].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {selectedCandidate.convertedEmployeeId ? (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#DCFCE7] text-[#166534] text-[13px] font-medium">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Converted to Employee
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onConvertToEmployee(selectedCandidate)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#F5F378] hover:bg-[#ECEA62] text-[#081611] text-[13px] font-medium cursor-pointer"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                Convert to Employee
              </button>
            )}
          </div>
        </div>

        {/* Profile Summary Card matching cercli-tools.png */}
        <div className="rounded-2xl bg-white border border-black/[0.08] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-black/[0.07]">
            <div className="flex items-center gap-4">
              <img
                src={selectedCandidate.avatar}
                alt={selectedCandidate.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-xl object-cover"
              />
              <div>
                <h2 className="text-[22px] font-semibold text-[#081611]">
                  {selectedCandidate.name}
                </h2>
                <p className="text-[14px] text-[#5A635E]">
                  {selectedCandidate.role} · {selectedCandidate.department}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[12px] text-[#5A635E]">AI Match Rating</div>
              <div className="text-[18px] font-semibold font-mono-tabular text-[#166534]">
                {selectedCandidate.matchScore}% · {selectedCandidate.matchLabel}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 text-[13px]">
            <div>
              <div className="text-[#7A847E] text-[12px]">Email</div>
              <div className="font-medium mt-0.5 truncate">{selectedCandidate.email}</div>
            </div>
            <div>
              <div className="text-[#7A847E] text-[12px]">Phone number</div>
              <div className="font-medium font-mono-tabular mt-0.5">{selectedCandidate.phone}</div>
            </div>
            <div>
              <div className="text-[#7A847E] text-[12px]">Current location</div>
              <div className="font-medium mt-0.5">{selectedCandidate.location}</div>
            </div>
            <div>
              <div className="text-[#7A847E] text-[12px]">Expected compensation</div>
              <div className="font-medium font-mono-tabular mt-0.5">
                {selectedCandidate.salaryExpectation}
              </div>
            </div>
          </div>
        </div>

        {/* Sub-tabs matching cercli-tools.png */}
        <div className="flex items-center gap-6 border-b border-black/[0.08] text-[14px]">
          <button
            type="button"
            onClick={() => setDetailTab('overview')}
            className={`pb-3 border-b-2 transition-colors cursor-pointer ${
              detailTab === 'overview'
                ? 'border-[#081611] font-medium text-[#081611]'
                : 'border-transparent text-[#7A847E]'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setDetailTab('assessment')}
            className={`pb-3 border-b-2 transition-colors cursor-pointer ${
              detailTab === 'assessment'
                ? 'border-[#081611] font-medium text-[#081611]'
                : 'border-transparent text-[#7A847E]'
            }`}
          >
            Interviews & Feedback
          </button>
        </div>

        {detailTab === 'overview' ? (
          <div className="rounded-xl bg-white border border-black/[0.08] p-6 space-y-4">
            <h3 className="text-[16px] font-semibold">Candidate Summary</h3>
            <p className="text-[14px] text-[#4C554F] leading-relaxed">
              {selectedCandidate.summary}
            </p>
            <div className="pt-2 text-[13px] text-[#5A635E]">
              Core skills: <span className="text-[#081611] font-medium">{selectedCandidate.skills.join(' · ')}</span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-white border border-black/[0.08] p-6 space-y-4">
            <h3 className="text-[16px] font-semibold">Overall Assessment</h3>
            <div className="rounded-lg bg-[#F7F7F2] p-4 border border-black/[0.06] flex items-center justify-between gap-4">
              <div>
                <div className="text-[14px] font-medium">Technical Architecture Review</div>
                <div className="text-[12px] text-[#5A635E]">
                  Reviewer: Claire Vance (VP of Engineering) · Strong system design clarity
                </div>
              </div>
              <span className="text-[12px] font-semibold text-[#166534]">Strong Hire</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* Kanban Pipeline Board matching cercli-s3.png */
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-display text-[26px] font-medium text-[#081611]">
              Recruitment Pipeline
            </h2>
            <span className="text-[12px] font-medium text-[#166534]">Published</span>
          </div>
          <p className="text-[14px] text-[#5A635E]">
            Click any candidate to inspect their scorecard, change stages, or convert into a team member.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        {PIPELINE_COLUMNS.map((stage) => {
          const items = candidates.filter((c) => c.stage === stage);
          return (
            <div
              key={stage}
              className="rounded-2xl bg-[#F3F4EE] border border-black/[0.06] p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-[13px] font-semibold text-[#081611]">{stage}</span>
                <span className="text-[12px] font-mono-tabular text-[#5A635E]">
                  {items.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {items.map((cand) => (
                  <div
                    key={cand.id}
                    className="rounded-xl bg-white border border-black/[0.07] p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCandidateId(cand.id)}
                      className="w-full text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={cand.avatar}
                          alt={cand.name}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[14px] font-semibold text-[#081611] group-hover:underline truncate">
                            {cand.name}
                          </div>
                          <div className="text-[11px] text-[#5A635E] truncate">{cand.role}</div>
                        </div>
                      </div>
                    </button>

                    <div className="text-[11px] text-[#7A847E]">
                      {cand.location.split(',')[0]} · {cand.appliedDate}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-black/[0.06]">
                      <span className="text-[11px] font-medium text-[#166534] font-mono-tabular">
                        {cand.matchScore}% · {cand.matchLabel}
                      </span>
                      {stage === 'Offered' ? (
                        <button
                          type="button"
                          onClick={() => onConvertToEmployee(cand)}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F5F378] text-[#081611] hover:bg-[#ECEA62] cursor-pointer"
                        >
                          Hire
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const nextIdx = PIPELINE_COLUMNS.indexOf(stage) + 1;
                            if (nextIdx < PIPELINE_COLUMNS.length) {
                              onMoveStage(cand.id, PIPELINE_COLUMNS[nextIdx]);
                            }
                          }}
                          className="text-[11px] font-medium text-[#081611] hover:underline cursor-pointer"
                        >
                          Advance
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  onAddCandidate({
                    id: `cand-${Date.now()}`,
                    name: 'Samira Haddad',
                    role: 'Senior Backend Engineer',
                    department: 'Engineering',
                    location: 'Berlin, Germany',
                    appliedDate: 'Applied today',
                    stage,
                    matchScore: 91,
                    matchLabel: 'Strong match',
                    email: 'samira.h@ajian-talent.io',
                    phone: '+49 30 901820',
                    source: 'Direct Referral',
                    salaryExpectation: '$172,000 / yr',
                    currency: 'USD',
                    monthlySalary: 14300,
                    skills: ['Go', 'TypeScript', 'PostgreSQL'],
                    summary: 'Distributed systems engineer specializing in low-latency APIs.',
                    avatar: PORTRAIT_ASSETS.womanDirector,
                  })
                }
                className="w-full py-2 text-[12px] font-medium text-[#5A635E] hover:text-[#081611] rounded-lg hover:bg-black/[0.04] cursor-pointer"
              >
                + Add candidate
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
