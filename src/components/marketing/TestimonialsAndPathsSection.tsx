import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { PORTRAIT_ASSETS, TESTIMONIALS } from '../../data/seedData';
import { DashboardTab } from '../../types/talent';

interface TestimonialsAndPathsSectionProps {
  onOpenDashboard: (tab?: DashboardTab) => void;
}

export const TestimonialsAndPathsSection: React.FC<TestimonialsAndPathsSectionProps> = ({
  onOpenDashboard,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);

  const prevTestimonial = () => {
    setActiveIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const nextTestimonial = () => {
    setActiveIdx((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const current = TESTIMONIALS[activeIdx];

  return (
    <>
      {/* Full-bleed Testimonial Carousel matching cercli-s4.png */}
      <section id="testimonials" className="relative overflow-hidden py-24 sm:py-32">
        <img
          src={PORTRAIT_ASSETS.testimonialBg}
          alt="People leader outdoors reviewing team updates on mobile"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/25" />

        <div className="relative max-w-[1220px] mx-auto px-6 flex flex-col items-center">
          {/* Signature Pastel Yellow Company Badge Circle */}
          <div className="w-24 h-24 rounded-full bg-[#FAF8B8] text-[#081611] flex items-center justify-center font-display font-bold text-[18px] shadow-md mb-6">
            {current.company}
          </div>

          {/* Floating White Quote Card */}
          <div className="w-full max-w-[460px] rounded-2xl bg-white p-8 shadow-xl text-left">
            <div className="text-[13px] text-[#7A847E]">{current.author}</div>
            <div className="text-[14px] font-semibold text-[#081611] mt-0.5">{current.role}</div>

            <blockquote className="mt-8 text-[19px] sm:text-[21px] leading-[1.4] text-[#081611] font-normal">
              “{current.quote}”
            </blockquote>

            <div className="mt-8 pt-5 border-t border-black/[0.07] flex items-center justify-between">
              <span className="text-[12px] font-mono-tabular text-[#5A635E]">
                {activeIdx + 1} / {TESTIMONIALS.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevTestimonial}
                  aria-label="Previous customer story"
                  className="w-9 h-9 rounded-full border border-black/15 flex items-center justify-center hover:bg-black/[0.05] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={nextTestimonial}
                  aria-label="Next customer story"
                  className="w-9 h-9 rounded-full bg-[#081611] text-white flex items-center justify-center hover:bg-[#132D22] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Start Where You Work Dark Section matching cercli-paths.png */}
      <section id="paths" className="bg-forest-radial text-white py-24 sm:py-28">
        <div className="max-w-[1220px] mx-auto px-6">
          <div className="text-center max-w-[700px] mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/10 text-[13px] text-white/90 mb-5">
              Built around your role
            </div>
            <h2 className="font-display font-medium text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-white">
              Start where you work
            </h2>
            <p className="mt-4 text-[16px] text-white/75">
              Two ways in, pick yours: recruiting or workforce. We’ll take you straight there.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Dark Forest Card */}
            <div className="rounded-2xl bg-[#0D1D17] border border-white/15 p-10 sm:p-12 flex flex-col items-center text-center justify-between min-h-[400px]">
              <div className="w-20 h-20 rounded-full bg-[#FAF8B8] text-[#081611] flex items-center justify-center">
                <Sparkles className="w-7 h-7" aria-hidden="true" />
              </div>

              <div className="my-8">
                <h3 className="font-display text-[28px] sm:text-[32px] font-medium text-white">
                  I lead Talent Acquisition
                </h3>
                <p className="mt-3 text-[15px] text-white/70 max-w-[380px] mx-auto leading-relaxed">
                  Screen faster, source smarter, and keep the whole pipeline in one place—with AI agents handling the busywork.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenDashboard('pipeline')}
                className="px-7 py-3.5 rounded-full bg-[#F5F378] hover:bg-[#ECEA62] text-[#081611] text-[14px] font-medium transition-colors cursor-pointer"
              >
                Explore Recruitment
              </button>
            </div>

            {/* Right Soft Lavender Card matching cercli-paths.png */}
            <div className="rounded-2xl bg-[#EFE6F8] text-[#081611] p-10 sm:p-12 flex flex-col items-center text-center justify-between min-h-[400px]">
              <div className="relative flex items-center justify-center">
                <img
                  src={PORTRAIT_ASSETS.manLead}
                  alt="People operations team lead"
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-sm"
                />
                <img
                  src={PORTRAIT_ASSETS.womanEngineer}
                  alt="Engineering team member"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-white -ml-3 mt-10"
                />
                <img
                  src={PORTRAIT_ASSETS.womanDirector}
                  alt="Workforce manager"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-white -ml-14 -mt-10"
                />
              </div>

              <div className="my-8">
                <h3 className="font-display text-[28px] sm:text-[32px] font-medium text-[#081611]">
                  I lead People & Workforce
                </h3>
                <p className="mt-3 text-[15px] text-[#3F4642] max-w-[380px] mx-auto leading-relaxed">
                  People records, onboarding, time off, and payroll in one calm system—mature enough to trust from day one.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenDashboard('people')}
                className="px-7 py-3.5 rounded-full bg-[#081611] hover:bg-[#132D22] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                Explore Workforce
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
