import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DashboardTab } from '../../types/talent';

interface MarketingHeaderProps {
  onOpenDashboard: (tab?: DashboardTab) => void;
}

type MenuKey = 'recruitment' | 'workforce' | 'payroll' | null;

export const MarketingHeader: React.FC<MarketingHeaderProps> = ({ onOpenDashboard }) => {
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);

  const openDropdown = (key: Exclude<MenuKey, null>) => {
    setOpenMenu(key);
  };

  return (
    <header
      className="sticky top-0 z-50 bg-[#081611]/95 backdrop-blur-md border-b border-white/10"
      onMouseLeave={() => setOpenMenu(null)}
    >
      <div className="max-w-[1360px] mx-auto px-6 h-[74px] flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <a
          href="#top"
          className="text-[22px] font-bold tracking-[-0.04em] text-white whitespace-nowrap shrink-0"
        >
          ajian labs
        </a>

        {/* Zone 2: Clean single-line nav links with real interactive dropdown panels */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-[14px] font-medium text-white/85"
        >
          <div className="relative">
            <button
              type="button"
              onClick={() => openDropdown('recruitment')}
              onMouseEnter={() => openDropdown('recruitment')}
              aria-expanded={openMenu === 'recruitment'}
              className="inline-flex items-center gap-1 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
            >
              Recruitment <ChevronDown className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
            </button>
            {openMenu === 'recruitment' && (
              <div className="absolute left-0 top-full pt-2 w-64">
                <div className="rounded-xl bg-[#0D1D17] border border-white/15 p-2 shadow-xl space-y-1 text-left">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenDashboard('ai-sourcing');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    <div className="text-[13px] font-medium text-white">Aria · AI Sourcing</div>
                    <div className="text-[11px] text-white/60">Search & shortlist calibrated talent</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenDashboard('pipeline');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    <div className="text-[13px] font-medium text-white">Pipeline Management</div>
                    <div className="text-[11px] text-white/60">One pipeline, from application to offer</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenDashboard('jobs');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    <div className="text-[13px] font-medium text-white">Open Requisitions</div>
                    <div className="text-[11px] text-white/60">Manage active hiring roles</div>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => openDropdown('workforce')}
              onMouseEnter={() => openDropdown('workforce')}
              aria-expanded={openMenu === 'workforce'}
              className="inline-flex items-center gap-1 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
            >
              Workforce <ChevronDown className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
            </button>
            {openMenu === 'workforce' && (
              <div className="absolute left-0 top-full pt-2 w-64">
                <div className="rounded-xl bg-[#0D1D17] border border-white/15 p-2 shadow-xl space-y-1 text-left">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenDashboard('people');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    <div className="text-[13px] font-medium text-white">Team Directory</div>
                    <div className="text-[11px] text-white/60">Keep every person’s records in one place</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenDashboard('org-chart');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    <div className="text-[13px] font-medium text-white">Org Chart</div>
                    <div className="text-[11px] text-white/60">Live reporting lines and departments</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenDashboard('time-off');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    <div className="text-[13px] font-medium text-white">Leave Management</div>
                    <div className="text-[11px] text-white/60">Manage requests, balances and policies</div>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => openDropdown('payroll')}
              onMouseEnter={() => openDropdown('payroll')}
              aria-expanded={openMenu === 'payroll'}
              className="inline-flex items-center gap-1 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
            >
              Payroll <ChevronDown className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
            </button>
            {openMenu === 'payroll' && (
              <div className="absolute left-0 top-full pt-2 w-60">
                <div className="rounded-xl bg-[#0D1D17] border border-white/15 p-2 shadow-xl space-y-1 text-left">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenDashboard('payroll');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    <div className="text-[13px] font-medium text-white">Global Payroll</div>
                    <div className="text-[11px] text-white/60">Run multi-currency payroll ledger</div>
                  </button>
                </div>
              </div>
            )}
          </div>

          <a
            href="#paths"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Solutions
          </a>
          <a
            href="#testimonials"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Customers
          </a>
        </nav>

        {/* Zone 3: Log in + Book a demo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenDashboard('home')}
            className="px-5 py-2.5 text-[14px] font-medium text-white border border-white/25 rounded-full hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Log in
          </button>
          <a
            href="#contact_us"
            className="px-5 py-2.5 text-[14px] font-medium text-[#081611] bg-[#F5F378] hover:bg-[#ECEA62] rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            Book a demo
          </a>
        </div>
      </div>
    </header>
  );
};
