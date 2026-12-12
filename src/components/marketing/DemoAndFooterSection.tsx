import React, { useState } from 'react';
import { CheckCircle2, QrCode } from 'lucide-react';
import { PORTRAIT_ASSETS } from '../../data/seedData';
import { DashboardTab, DemoFormInput } from '../../types/talent';
import { validateDemoRequest } from '../../utils/talentLogic';

interface DemoAndFooterSectionProps {
  onOpenDashboard: (tab?: DashboardTab) => void;
}

export const DemoAndFooterSection: React.FC<DemoAndFooterSectionProps> = ({
  onOpenDashboard,
}) => {
  const [form, setForm] = useState<DemoFormInput>({
    firstName: '',
    lastName: '',
    company: '',
    email: '',
    teamSize: '50-200',
    focusArea: 'Both',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof DemoFormInput, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<string | null>(null);

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateDemoRequest(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      setNewsletterMsg('Please enter a valid work email.');
      return;
    }
    setNewsletterMsg('Subscribed to Ajian Labs updates.');
    setNewsletterEmail('');
  };

  return (
    <>
      {/* Book a Demo Section matching cercli-demo.png */}
      <section id="contact_us" className="relative overflow-hidden py-24 sm:py-28">
        <img
          src={PORTRAIT_ASSETS.demoSkyBg}
          alt="Ajian Labs team celebrating under clear sky"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#1B4965]/40" />

        <div className="relative max-w-[1160px] mx-auto px-6 text-center">
          <h2 className="font-display font-medium text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-white max-w-[680px] mx-auto text-balance">
            <span className="block">See how Ajian Labs</span>
            <span className="inline-flex items-center justify-center gap-3 flex-wrap mt-1">
              <span>fits your</span>
              <span className="inline-flex items-center -space-x-2 align-middle">
                <img
                  src={PORTRAIT_ASSETS.manLead}
                  alt="Engineering lead"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-white"
                />
                <img
                  src={PORTRAIT_ASSETS.womanEngineer}
                  alt="People specialist"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-white"
                />
              </span>
              <span>team</span>
            </span>
          </h2>
          <p className="mt-4 text-[16px] text-white/90 max-w-[520px] mx-auto">
            Tell us about your setup, and we’ll walk through the parts of Ajian Labs that actually matter to you.
          </p>

          <div className="mt-10 max-w-[680px] mx-auto rounded-2xl bg-white p-8 sm:p-10 shadow-xl text-left text-[#081611]">
            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#166534] mx-auto mb-4" aria-hidden="true" />
                <h3 className="text-[22px] font-semibold">Demo request confirmed</h3>
                <p className="mt-2 text-[15px] text-[#4C554F]">
                  Thanks, {form.firstName}. We’ve prepared a tailored walkthrough for {form.company} ({form.focusArea}).
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('home')}
                    className="px-6 py-3 rounded-full bg-[#081611] text-white text-[14px] font-medium hover:bg-[#132D22] cursor-pointer"
                  >
                    Explore Live Dashboard Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-3 rounded-full border border-black/15 text-[14px] font-medium hover:bg-black/[0.04] cursor-pointer"
                  >
                    Edit request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDemoSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="demo-first-name" className="block text-[13px] font-medium mb-1.5">
                      First name
                    </label>
                    <input
                      id="demo-first-name"
                      type="text"
                      value={form.firstName}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      placeholder="Enter your first name"
                      className="w-full px-4 py-3 rounded-lg bg-[#F5F5F0] border border-black/[0.06] text-[14px] focus:outline-none focus:border-[#081611]"
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-[12px] text-[#DC2626]">{errors.firstName}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="demo-last-name" className="block text-[13px] font-medium mb-1.5">
                      Last name
                    </label>
                    <input
                      id="demo-last-name"
                      type="text"
                      value={form.lastName}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      placeholder="Enter your last name"
                      className="w-full px-4 py-3 rounded-lg bg-[#F5F5F0] border border-black/[0.06] text-[14px] focus:outline-none focus:border-[#081611]"
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-[12px] text-[#DC2626]">{errors.lastName}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="demo-company" className="block text-[13px] font-medium mb-1.5">
                      Company
                    </label>
                    <input
                      id="demo-company"
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Enter your company name"
                      className="w-full px-4 py-3 rounded-lg bg-[#F5F5F0] border border-black/[0.06] text-[14px] focus:outline-none focus:border-[#081611]"
                    />
                    {errors.company && (
                      <p className="mt-1 text-[12px] text-[#DC2626]">{errors.company}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="demo-email" className="block text-[13px] font-medium mb-1.5">
                      Work email
                    </label>
                    <input
                      id="demo-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@company.com"
                      className="w-full px-4 py-3 rounded-lg bg-[#F5F5F0] border border-black/[0.06] text-[14px] focus:outline-none focus:border-[#081611]"
                    />
                    {errors.email && (
                      <p className="mt-1 text-[12px] text-[#DC2626]">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="demo-team-size" className="block text-[13px] font-medium mb-1.5">
                      Team size
                    </label>
                    <select
                      id="demo-team-size"
                      value={form.teamSize}
                      onChange={(e) => setForm({ ...form, teamSize: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-[#F5F5F0] border border-black/[0.06] text-[14px] focus:outline-none focus:border-[#081611]"
                    >
                      <option value="1-50">1–50 people</option>
                      <option value="50-200">50–200 people</option>
                      <option value="200-1000">200–1,000 people</option>
                      <option value="1000+">1,000+ people</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="demo-focus" className="block text-[13px] font-medium mb-1.5">
                      Primary focus
                    </label>
                    <select
                      id="demo-focus"
                      value={form.focusArea}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          focusArea: e.target.value as DemoFormInput['focusArea'],
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg bg-[#F5F5F0] border border-black/[0.06] text-[14px] focus:outline-none focus:border-[#081611]"
                    >
                      <option value="Both">Recruiting + Workforce</option>
                      <option value="Recruitment">Recruitment & ATS</option>
                      <option value="Workforce">Workforce & Payroll</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#081611] hover:bg-[#132D22] text-white text-[15px] font-medium transition-colors cursor-pointer"
                >
                  Book a demo
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 5-Column Footer + Newsletter & App Launch Cards matching cercli-footer.png */}
      <footer className="bg-[#FFFFFA] border-t border-black/[0.07] pt-16 pb-14 text-[#081611]">
        <div className="max-w-[1220px] mx-auto px-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-8 text-[14px]">
            <div>
              <div className="text-[#7A847E] mb-4">Recruitment</div>
              <ul className="space-y-3">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('ai-sourcing')}
                    className="hover:underline cursor-pointer"
                  >
                    Screening agent
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('ai-sourcing')}
                    className="hover:underline cursor-pointer"
                  >
                    Sourcing agent
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('pipeline')}
                    className="hover:underline cursor-pointer"
                  >
                    Applicant Tracking System
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-[#7A847E] mb-4">Workforce</div>
              <ul className="space-y-3">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('people')}
                    className="hover:underline cursor-pointer"
                  >
                    People management
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('org-chart')}
                    className="hover:underline cursor-pointer"
                  >
                    Org chart
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('time-off')}
                    className="hover:underline cursor-pointer"
                  >
                    Leave management
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-[#7A847E] mb-4">Payroll</div>
              <ul className="space-y-3">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('payroll')}
                    className="hover:underline cursor-pointer"
                  >
                    Global payroll
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('payroll')}
                    className="hover:underline cursor-pointer"
                  >
                    Remote contractors
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('payroll')}
                    className="hover:underline cursor-pointer"
                  >
                    Compensation sync
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-[#7A847E] mb-4">Resources</div>
              <ul className="space-y-3">
                <li>
                  <a href="#agents" className="hover:underline">
                    AI Agents
                  </a>
                </li>
                <li>
                  <a href="#integrations" className="hover:underline">
                    Integrations
                  </a>
                </li>
                <li>
                  <a href="#testimonials" className="hover:underline">
                    Case studies
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-[#7A847E] mb-4">Ajian Labs</div>
              <ul className="space-y-3">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('home')}
                    className="hover:underline cursor-pointer"
                  >
                    Open Dashboard
                  </button>
                </li>
                <li>
                  <a href="#contact_us" className="hover:underline">
                    Book a demo
                  </a>
                </li>
                <li>
                  <a href="#paths" className="hover:underline">
                    Solutions
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom 2 Cards matching cercli-footer.png */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#F3F4EE] p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-[20px] font-medium">Stay in the loop</h3>
                <p className="mt-2 text-[14px] text-[#4C554F] max-w-[340px]">
                  Product updates and talent market insights for recruiting and workforce teams.
                </p>
              </div>
              <form onSubmit={handleNewsletterSubmit} className="mt-6 flex flex-wrap gap-3">
                <label htmlFor="footer-newsletter" className="sr-only">
                  Work email
                </label>
                <input
                  id="footer-newsletter"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="flex-1 min-w-[200px] px-4 py-3 rounded-lg bg-[#E6E8E1] text-[14px] text-[#081611] placeholder:text-[#6D7570] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-full bg-[#081611] hover:bg-[#132D22] text-white text-[14px] font-medium cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
              {newsletterMsg && (
                <p className="mt-2 text-[13px] text-[#166534]">{newsletterMsg}</p>
              )}
            </div>

            <div className="rounded-2xl bg-[#F3F4EE] p-7 sm:p-8 flex items-center justify-between gap-6">
              <div>
                <h3 className="text-[20px] font-medium">Launch Ajian Labs workspace</h3>
                <p className="mt-2 text-[14px] text-[#4C554F] max-w-[300px]">
                  Jump straight into the live ATS pipeline, AI sourcing agent, and workforce directory.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenDashboard('home')}
                  className="mt-5 px-5 py-2.5 rounded-full bg-[#F5F378] hover:bg-[#ECEA62] text-[#081611] text-[13px] font-medium cursor-pointer"
                >
                  Open Dashboard
                </button>
              </div>
              <div className="w-24 h-24 rounded-xl bg-white border border-black/10 flex items-center justify-center shrink-0">
                <QrCode className="w-16 h-16 text-[#081611]" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-black/[0.07] flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#5A635E]">
            <span className="font-semibold text-[#081611]">ajian labs</span>
            <span>© 2026 Ajian Labs. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </>
  );
};
