import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import heroPhone3dImg from '@/assets/images/hero-phone-3d.webp';

/**
 * Full-bleed sky-blue landing hero with transparent header clearance and the
 * 3D transparent WitSave365 smartphone hero graphic (`hero-phone-3d.webp`).
 */
export function HeroSection() {
  return (
    <section className="hero-sky-section overflow-hidden pt-[calc(var(--header-height)+env(safe-area-inset-top,0px)+24px)] md:pt-[calc(var(--header-height)+env(safe-area-inset-top,0px)+28px)] lg:pt-[calc(var(--header-height)+env(safe-area-inset-top,0px)+32px)] pb-6 lg:pb-8 px-4 md:px-6">
      <div className="mx-auto max-w-[1160px] grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-6 lg:gap-8 items-center">
        {/* Left: Copy + Actions + Real Challenge Summary */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <p
            className="hero-fade-up text-[14px] font-medium text-white/95"
            style={{ '--delay': '40ms' } as React.CSSProperties}
          >
            A product of Wit Tools &middot; Save Daily. Grow Yearly.
          </p>

          <h1
            className="hero-fade-up mt-2.5 max-w-xl text-[32px] lg:text-[44px] font-bold leading-[1.12] tracking-tight text-white"
            style={{ '--delay': '110ms' } as React.CSSProperties}
          >
            Small Savings.
            <br />
            Big Achievements.
          </h1>

          <p
            className="hero-fade-up mt-3.5 max-w-lg text-[16px] text-white/95 leading-relaxed"
            style={{ '--delay': '190ms' } as React.CSSProperties}
          >
            Build a daily saving habit with the 365-Day Money Saving Challenge, track every
            deposit and streak, and reach your goal. No bank linking required.
          </p>

          <div
            className="hero-fade-up mt-6 flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center justify-center lg:justify-start gap-3"
            style={{ '--delay': '260ms' } as React.CSSProperties}
          >
            <Link to="/register" className="w-full sm:w-auto">
              <Button
                fullWidth
                className="min-h-[44px] sm:min-h-[40px] sm:w-auto !bg-white !text-[#1d4ed8] hover:!bg-white/90"
              >
                Start Saving
                <ArrowRight className="btn-nudge-icon h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/calculator" className="w-full sm:w-auto">
              <Button
                variant="outline"
                fullWidth
                className="min-h-[44px] sm:min-h-[40px] sm:w-auto !border-white/70 !bg-white/15 !text-white hover:!bg-white/25"
              >
                Try Calculator
              </Button>
            </Link>
          </div>

          <dl
            className="hero-fade-up mt-6 grid grid-cols-3 gap-x-5 sm:gap-x-8 border-t border-white/25 pt-4 text-left w-full max-w-[440px] lg:mx-0"
            style={{ '--delay': '340ms' } as React.CSSProperties}
          >
            <div>
              <dt className="text-[12px] text-white/90">365-Day Total</dt>
              <dd className="mt-0.5 text-[18px] sm:text-[22px] font-bold tabular-nums text-white leading-tight">
                ₹66,795
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-white/90">Challenge Modes</dt>
              <dd className="mt-0.5 text-[18px] sm:text-[22px] font-bold tabular-nums text-white leading-tight">
                6 plans
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-white/90">Bank Login</dt>
              <dd className="mt-0.5 text-[18px] sm:text-[22px] font-bold text-white leading-tight">
                Not needed
              </dd>
            </div>
          </dl>
        </div>

        {/* Right: Transparent 3D WitSave365 Smartphone Hero Graphic */}
        <div className="flex justify-center lg:justify-end items-center">
          <img
            src={heroPhone3dImg}
            alt="3D smartphone preview of the WitSave365 app showing Day 180 progress of ₹16,290 saved out of ₹66,795, Day 181 target of ₹181, daily grid tiles, and floating fintech icons including coins, calendar, growth chart, and piggy bank"
            width={748}
            height={720}
            fetchPriority="high"
            className="hero-phone-enter w-full max-w-[420px] lg:max-w-[540px] h-auto object-contain block select-none drop-shadow-[0_18px_36px_rgba(15,23,42,0.18)]"
          />
        </div>
      </div>
    </section>
  );
}
