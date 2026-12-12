import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Home,
  Kanban,
  Menu,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { DashboardTab } from '../../types/talent';

interface DashboardShellProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onBackToSite: () => void;
  candidateCount: number;
  employeeCount: number;
  pendingLeaveCount: number;
  onQuickAddCandidate: () => void;
  children: React.ReactNode;
}

const TAB_LABELS: Record<DashboardTab, string> = {
  home: 'Overview',
  people: 'Team Directory',
  'org-chart': 'Org Chart',
  'ai-sourcing': 'AI Sourcing (Aria)',
  pipeline: 'Candidate Pipeline',
  jobs: 'Open Jobs',
  'time-off': 'Time Off & Leave',
  payroll: 'Payroll Ledger',
};

export const DashboardShell: React.FC<DashboardShellProps> = ({
  activeTab,
  onSelectTab,
  onBackToSite,
  candidateCount,
  employeeCount,
  pendingLeaveCount,
  onQuickAddCandidate,
  children,
}) => {
  const [recruitmentOpen, setRecruitmentOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (tab: DashboardTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const navContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 mb-5">
          <button
            type="button"
            onClick={onBackToSite}
            className="text-[20px] font-bold tracking-[-0.04em] text-[#081611] cursor-pointer"
          >
            ajian labs
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="md:hidden p-1.5 rounded-md hover:bg-black/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="space-y-1 text-[13px]">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'home'
                ? 'bg-[#EAECE3] text-[#081611] font-medium'
                : 'text-[#4C554F] hover:bg-black/[0.04]'
            }`}
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('people')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'people'
                ? 'bg-[#EAECE3] text-[#081611] font-medium'
                : 'text-[#4C554F] hover:bg-black/[0.04]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Team</span>
            </span>
            <span className="text-[11px] font-mono-tabular text-[#7A847E]">{employeeCount}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('org-chart')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'org-chart'
                ? 'bg-[#EAECE3] text-[#081611] font-medium'
                : 'text-[#4C554F] hover:bg-black/[0.04]'
            }`}
          >
            <Building2 className="w-4 h-4" aria-hidden="true" />
            <span>Org chart</span>
          </button>

          {/* Collapsible Recruitment Section matching cercli-s2.png */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setRecruitmentOpen((prev) => !prev)}
              aria-expanded={recruitmentOpen}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-[#081611] font-medium hover:bg-black/[0.04] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Briefcase className="w-4 h-4" aria-hidden="true" />
                <span>Recruitment</span>
              </span>
              {recruitmentOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#7A847E]" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#7A847E]" aria-hidden="true" />
              )}
            </button>

            {recruitmentOpen && (
              <div className="mt-1 ml-3 pl-3 border-l border-black/[0.08] space-y-1">
                <button
                  type="button"
                  onClick={() => handleNav('ai-sourcing')}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'ai-sourcing'
                      ? 'bg-[#EAECE3] text-[#081611] font-medium'
                      : 'text-[#4C554F] hover:bg-black/[0.04]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>AI searching</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('jobs')}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'jobs'
                      ? 'bg-[#EAECE3] text-[#081611] font-medium'
                      : 'text-[#4C554F] hover:bg-black/[0.04]'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Jobs</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('pipeline')}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'pipeline'
                      ? 'bg-[#EAECE3] text-[#081611] font-medium'
                      : 'text-[#4C554F] hover:bg-black/[0.04]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Kanban className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Candidates</span>
                  </span>
                  <span className="text-[11px] font-mono-tabular text-[#7A847E]">
                    {candidateCount}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="pt-2 space-y-1">
            <button
              type="button"
              onClick={() => handleNav('payroll')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'payroll'
                  ? 'bg-[#EAECE3] text-[#081611] font-medium'
                  : 'text-[#4C554F] hover:bg-black/[0.04]'
              }`}
            >
              <CreditCard className="w-4 h-4" aria-hidden="true" />
              <span>Payrolls</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('time-off')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'time-off'
                  ? 'bg-[#EAECE3] text-[#081611] font-medium'
                  : 'text-[#4C554F] hover:bg-black/[0.04]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Time off</span>
              </span>
              {pendingLeaveCount > 0 && (
                <span className="text-[11px] font-mono-tabular px-1.5 py-0.5 rounded bg-[#F5F378] text-[#081611] font-semibold">
                  {pendingLeaveCount}
                </span>
              )}
            </button>
          </div>
        </nav>
      </div>

      <div className="pt-4 border-t border-black/[0.08]">
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium text-[#4C554F] hover:text-[#081611] hover:bg-black/[0.04] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to website</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFFFA] text-[#081611] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-[252px] shrink-0 bg-[#FAFAF6] border-r border-black/[0.08] sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-[260px] bg-[#FAFAF6] h-full border-r border-black/10 shadow-xl">
            {navContent}
          </div>
          <div
            className="flex-1 bg-black/30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[64px] bg-[#FFFFFA]/95 backdrop-blur border-b border-black/[0.08] px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 rounded-lg border border-black/10 hover:bg-black/[0.04]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-[13px] truncate">
              <span className="text-[#7A847E]">Ajian Labs</span>
              <span className="text-[#7A847E]">/</span>
              <h1 className="font-semibold text-[#081611] truncate">{TAB_LABELS[activeTab]}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onQuickAddCandidate}
              className="px-4 py-2 rounded-full bg-[#081611] hover:bg-[#132D22] text-white text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              + Add candidate
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 max-w-[1280px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
