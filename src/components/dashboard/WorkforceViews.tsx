import React, { useState } from 'react';
import { ArrowLeft, Check, Search, X } from 'lucide-react';
import { Employee, LeaveRequest } from '../../types/talent';
import { calculatePayrollSummary, filterEmployees } from '../../utils/talentLogic';

interface WorkforceViewsProps {
  mode: 'people' | 'org-chart' | 'time-off' | 'payroll';
  employees: Employee[];
  leaveRequests: LeaveRequest[];
  onLeaveDecision: (id: string, status: 'Approved' | 'Declined') => void;
}

export const WorkforceViews: React.FC<WorkforceViewsProps> = ({
  mode,
  employees,
  leaveRequests,
  onLeaveDecision,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(employees[0]?.id ?? null);
  const [profileTab, setProfileTab] = useState<'Personal' | 'Work' | 'Compensation' | 'Time off'>(
    'Personal'
  );
  const [showListOnMobile, setShowListOnMobile] = useState(true);

  if (mode === 'org-chart') {
    const ceo = employees.find((e) => e.reportsTo === 'Board') ?? employees[0];
    const directReports = employees.filter((e) => e.id !== ceo?.id);

    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-[26px] font-medium text-[#081611]">Org Chart</h2>
          <p className="text-[14px] text-[#5A635E]">
            Live reporting hierarchy automatically updated as candidates convert into team members.
          </p>
        </div>

        {ceo && (
          <div className="flex flex-col items-center space-y-8 pt-4">
            <div className="rounded-xl bg-white border border-black/15 p-5 w-full max-w-[300px] text-center shadow-sm">
              <img
                src={ceo.avatar}
                alt={ceo.name}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-xl object-cover mx-auto mb-3"
              />
              <div className="text-[16px] font-semibold">{ceo.name}</div>
              <div className="text-[13px] text-[#5A635E]">{ceo.title}</div>
              <div className="mt-2 text-[11px] font-mono-tabular text-[#7A847E]">
                People ID #{ceo.peopleId} · {ceo.workLocation.split(',')[0]}
              </div>
            </div>

            <div className="w-px h-6 bg-black/15" aria-hidden="true" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
              {directReports.map((emp) => (
                <div
                  key={emp.id}
                  className="rounded-xl bg-white border border-black/[0.08] p-4 flex flex-col justify-between"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={emp.avatar}
                      alt={emp.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold truncate">{emp.name}</div>
                      <div className="text-[12px] text-[#5A635E] truncate">{emp.title}</div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-black/[0.06] flex items-center justify-between text-[11px] text-[#5A635E]">
                    <span>{emp.department}</span>
                    <span className="font-mono-tabular">Reports to {emp.reportsTo}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'time-off') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-[26px] font-medium text-[#081611]">
            Time Off & Leave Management
          </h2>
          <p className="text-[14px] text-[#5A635E]">
            Review team leave requests and keep regional balances automatically synchronized.
          </p>
        </div>

        <div className="rounded-xl bg-white border border-black/[0.08] overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#FAFAF6] border-b border-black/[0.07] text-[#5A635E]">
              <tr>
                <th className="py-3 px-4 font-medium">Employee</th>
                <th className="py-3 px-4 font-medium">Department</th>
                <th className="py-3 px-4 font-medium">Leave type</th>
                <th className="py-3 px-4 font-medium">Dates</th>
                <th className="py-3 px-4 font-medium text-right">Days</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {leaveRequests.map((req) => (
                <tr key={req.id} className="hover:bg-[#FAFAF6]">
                  <td className="py-3.5 px-4 font-medium">{req.employeeName}</td>
                  <td className="py-3.5 px-4 text-[#4C554F]">{req.department}</td>
                  <td className="py-3.5 px-4 text-[#4C554F]">{req.type}</td>
                  <td className="py-3.5 px-4 font-mono-tabular text-[#4C554F]">
                    {req.startDate} → {req.endDate}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-tabular">{req.days}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-[12px] font-medium ${
                        req.status === 'Approved'
                          ? 'text-[#166534]'
                          : req.status === 'Declined'
                          ? 'text-[#DC2626]'
                          : 'text-[#B45309]'
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {req.status === 'Pending' ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLeaveDecision(req.id, 'Approved')}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#081611] text-white text-[12px] cursor-pointer"
                        >
                          <Check className="w-3 h-3" aria-hidden="true" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => onLeaveDecision(req.id, 'Declined')}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-black/15 text-[12px] cursor-pointer"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                          Decline
                        </button>
                      </div>
                    ) : (
                      <span className="text-[12px] text-[#7A847E]">Reviewed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'payroll') {
    const summary = calculatePayrollSummary(employees);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[26px] font-medium text-[#081611]">
              December 2026 Payroll Run
            </h2>
            <p className="text-[14px] text-[#5A635E]">
              Consolidated compensation ledger for direct employees and global contractors.
            </p>
          </div>
          <div className="rounded-xl bg-[#081611] text-white px-5 py-3 text-right">
            <div className="text-[11px] text-white/70">Total monthly gross</div>
            <div className="text-[20px] font-semibold font-mono-tabular text-[#F5F378]">
              ${summary.totalMonthlyGross.toLocaleString()} USD
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-black/[0.08] overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#FAFAF6] border-b border-black/[0.07] text-[#5A635E]">
              <tr>
                <th className="py-3 px-4 font-medium">People ID</th>
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Type</th>
                <th className="py-3 px-4 font-medium">Location</th>
                <th className="py-3 px-4 font-medium text-right">Monthly Gross</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-[#FAFAF6]">
                  <td className="py-3.5 px-4 font-mono-tabular text-[#5A635E]">#{emp.peopleId}</td>
                  <td className="py-3.5 px-4 font-medium text-[#081611]">{emp.name}</td>
                  <td className="py-3.5 px-4 text-[#4C554F]">{emp.typeOfHire}</td>
                  <td className="py-3.5 px-4 text-[#4C554F]">{emp.workLocation}</td>
                  <td className="py-3.5 px-4 text-right font-mono-tabular font-medium">
                    ${emp.monthlySalary.toLocaleString()} {emp.currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* People Directory + Cercli-matched Employee Profile View (cercli-hero & cercli-s2) */
  const filteredEmployees = filterEmployees(employees, searchQuery, deptFilter);
  const selectedEmployee =
    filteredEmployees.find((e) => e.id === selectedEmpId) ??
    employees.find((e) => e.id === selectedEmpId) ??
    filteredEmployees[0] ??
    null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[26px] font-medium text-[#081611]">Team Directory</h2>
          <p className="text-[14px] text-[#5A635E]">
            Unified employee records synced directly from hiring offers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#7A847E] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="people-search" className="sr-only">
              Search team members
            </label>
            <input
              id="people-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, role, or ID..."
              className="pl-9 pr-4 py-2 rounded-lg bg-white border border-black/15 text-[13px] focus:outline-none focus:border-[#081611]"
            />
          </div>

          <label htmlFor="dept-filter" className="sr-only">
            Filter by department
          </label>
          <select
            id="dept-filter"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white border border-black/15 text-[13px]"
          >
            <option value="All">All departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Product">Product</option>
            <option value="Design">Design</option>
            <option value="Operations">Operations</option>
            <option value="Talent & People">Talent & People</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Roster List */}
        <div
          className={`lg:col-span-4 rounded-xl bg-white border border-black/[0.08] overflow-hidden ${
            showListOnMobile ? 'block' : 'hidden lg:block'
          }`}
        >
          {filteredEmployees.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#5A635E]">
              No team members match your search.
            </div>
          ) : (
            <div className="divide-y divide-black/[0.06]">
              {filteredEmployees.map((emp) => {
                const isSelected = selectedEmployee?.id === emp.id;
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => {
                      setSelectedEmpId(emp.id);
                      setShowListOnMobile(false);
                    }}
                    className={`w-full text-left p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#F3F4EE]' : 'hover:bg-[#FAFAF6]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={emp.avatar}
                        alt={emp.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[#081611] truncate">
                          {emp.name}
                        </div>
                        <div className="text-[12px] text-[#5A635E] truncate">{emp.title}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono-tabular text-[#7A847E] shrink-0">
                      #{emp.peopleId}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Employee Profile matching cercli-s2.png */}
        <div
          className={`lg:col-span-8 space-y-5 ${
            !showListOnMobile ? 'block' : 'hidden lg:block'
          }`}
        >
          {selectedEmployee && (
            <>
              <button
                type="button"
                onClick={() => setShowListOnMobile(true)}
                className="lg:hidden inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4C554F]"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to team list
              </button>

              <div className="rounded-xl bg-white border border-black/[0.08] p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-black/[0.07]">
                  <div className="flex items-center gap-4">
                    <img
                      src={selectedEmployee.avatar}
                      alt={selectedEmployee.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <div>
                      <h3 className="text-[20px] font-semibold text-[#081611]">
                        {selectedEmployee.name}
                      </h3>
                      <p className="text-[14px] text-[#5A635E]">
                        {selectedEmployee.title} · {selectedEmployee.department}
                      </p>
                    </div>
                  </div>
                  <span className="text-[12px] font-medium text-[#166534]">
                    {selectedEmployee.status}
                  </span>
                </div>

                {/* Metadata Grid matching cercli-s2.png */}
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 pt-5 text-[12px]">
                  <div>
                    <div className="text-[#7A847E] mb-1">People ID</div>
                    <div className="font-semibold font-mono-tabular">
                      {selectedEmployee.peopleId}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#7A847E] mb-1">Work location</div>
                    <div className="font-semibold">
                      {selectedEmployee.workLocation.split(',')[0]}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#7A847E] mb-1">Type of hire</div>
                    <div className="font-semibold">{selectedEmployee.typeOfHire}</div>
                  </div>
                  <div>
                    <div className="text-[#7A847E] mb-1">Tenure</div>
                    <div className="font-semibold font-mono-tabular">
                      {selectedEmployee.tenure}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#7A847E] mb-1">Direct reports</div>
                    <div className="font-semibold font-mono-tabular">
                      {selectedEmployee.directReportsCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#7A847E] mb-1">Reports to</div>
                    <div className="font-medium text-[#081611]">{selectedEmployee.reportsTo}</div>
                  </div>
                </div>
              </div>

              {/* Profile Underline Tabs matching cercli-s2.png */}
              <div className="flex items-center gap-6 border-b border-black/[0.08] text-[14px]">
                {(['Personal', 'Work', 'Compensation', 'Time off'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setProfileTab(tab)}
                    className={`pb-3 border-b-2 transition-colors cursor-pointer ${
                      profileTab === tab
                        ? 'border-[#081611] font-medium text-[#081611]'
                        : 'border-transparent text-[#7A847E] hover:text-[#081611]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-white border border-black/[0.08] p-6">
                <h4 className="text-[16px] font-semibold mb-4">
                  {profileTab === 'Personal' && 'General information'}
                  {profileTab === 'Work' && 'Employment details'}
                  {profileTab === 'Compensation' && 'Compensation & payroll'}
                  {profileTab === 'Time off' && 'Leave balances'}
                </h4>

                {profileTab === 'Personal' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
                    <div className="p-4 rounded-lg bg-[#F7F7F2]">
                      <div className="text-[12px] text-[#7A847E]">Work email</div>
                      <div className="font-medium mt-1">{selectedEmployee.email}</div>
                    </div>
                    <div className="p-4 rounded-lg bg-[#F7F7F2]">
                      <div className="text-[12px] text-[#7A847E]">Phone number</div>
                      <div className="font-medium font-mono-tabular mt-1">
                        {selectedEmployee.phone}
                      </div>
                    </div>
                  </div>
                )}

                {profileTab === 'Work' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
                    <div className="p-4 rounded-lg bg-[#F7F7F2]">
                      <div className="text-[12px] text-[#7A847E]">Start date</div>
                      <div className="font-medium font-mono-tabular mt-1">
                        {selectedEmployee.startDate}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-[#F7F7F2]">
                      <div className="text-[12px] text-[#7A847E]">Work location</div>
                      <div className="font-medium mt-1">{selectedEmployee.workLocation}</div>
                    </div>
                  </div>
                )}

                {profileTab === 'Compensation' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
                    <div className="p-4 rounded-lg bg-[#F7F7F2]">
                      <div className="text-[12px] text-[#7A847E]">Monthly gross salary</div>
                      <div className="font-medium font-mono-tabular mt-1">
                        ${selectedEmployee.monthlySalary.toLocaleString()} {selectedEmployee.currency}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-[#F7F7F2]">
                      <div className="text-[12px] text-[#7A847E]">Annualized base</div>
                      <div className="font-medium font-mono-tabular mt-1">
                        ${(selectedEmployee.monthlySalary * 12).toLocaleString()}{' '}
                        {selectedEmployee.currency}
                      </div>
                    </div>
                  </div>
                )}

                {profileTab === 'Time off' && (
                  <div className="p-4 rounded-lg bg-[#F7F7F2] text-[13px]">
                    <div className="text-[12px] text-[#7A847E]">Annual leave balance</div>
                    <div className="font-medium font-mono-tabular mt-1">
                      {selectedEmployee.leaveBalanceDays} days available
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
