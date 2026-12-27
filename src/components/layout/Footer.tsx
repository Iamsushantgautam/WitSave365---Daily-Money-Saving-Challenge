import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_CONFIG } from '@/config/app';
import { ENV } from '@/config/env';
import { BrandMark } from '@/components/common/BrandMark';
import { SocialLinks } from '@/components/common/SocialLinks';
import {
  buildSocialLinksFromProfile,
  fetchFounderPageData,
  getCachedFounderPageData,
  type FounderSocialLink,
} from '@/features/public/services/founderService';

const FOOTER_LINK_CLASS =
  'text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:underline underline-offset-4 transition-colors';

export function Footer() {
  const year = new Date().getFullYear();
  const initialData = getCachedFounderPageData();
  const [founderLinks, setFounderLinks] = useState<FounderSocialLink[]>(() =>
    buildSocialLinksFromProfile(initialData?.profile)
  );
  const [portfolioUrl, setPortfolioUrl] = useState<string>(
    () => initialData?.profile.websites.portfolio || 'https://sushant.online'
  );
  const [founderName, setFounderName] = useState<string>(
    () => initialData?.profile.fullName || APP_CONFIG.founder.name
  );

  useEffect(() => {
    if (!ENV.founderApiUrl) return;
    let cancelled = false;

    fetchFounderPageData()
      .then((data) => {
        if (cancelled || !data) return;
        const resolved = buildSocialLinksFromProfile(data.profile);
        if (resolved.length > 0) setFounderLinks(resolved);
        if (data.profile.websites.portfolio) {
          setPortfolioUrl(data.profile.websites.portfolio);
        }
        if (data.profile.fullName) {
          setFounderName(data.profile.fullName);
        }
      })
      .catch(() => {
        // Keep local fallback when Founder API is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <footer className="no-print border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-[1160px] px-4 md:px-6 py-8 md:py-10">
        <div className="grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-[minmax(0,1.65fr)_1fr_1fr_1fr] md:gap-10">
          <div className="col-span-2 md:col-span-1 space-y-3.5 pb-5 border-b border-[var(--color-border)] md:pb-0 md:border-b-0">
            <BrandMark showTagline />
            <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed max-w-[320px]">
              Simple daily savings tracking without bank logins or hidden fees. {APP_CONFIG.name}{' '}
              never collects, transfers, or holds real money.
            </p>
            <SocialLinks
              links={founderLinks.length > 0 ? founderLinks : undefined}
              className="pt-1"
            />
          </div>

          <div className="space-y-3">
            <h3 className="text-[14px] font-semibold text-[var(--color-text)]">Product</h3>
            <ul className="space-y-2 text-[14px]">
              <li><Link to="/how-it-works" className={FOOTER_LINK_CLASS}>How It Works</Link></li>
              <li><Link to="/challenges" className={FOOTER_LINK_CLASS}>Savings Challenges</Link></li>
              <li><Link to="/calculator" className={FOOTER_LINK_CLASS}>Savings Calculator</Link></li>
              <li><Link to="/faq" className={FOOTER_LINK_CLASS}>FAQ</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-[14px] font-semibold text-[var(--color-text)]">Company</h3>
            <ul className="space-y-2 text-[14px]">
              <li>
                <a
                  href={APP_CONFIG.parentBrandUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={FOOTER_LINK_CLASS}
                >
                  About Wit Tools
                </a>
              </li>
              <li><Link to="/about" className={FOOTER_LINK_CLASS}>About {APP_CONFIG.name}</Link></li>
              <li><Link to="/founder" className={FOOTER_LINK_CLASS}>Founder</Link></li>
              <li><Link to="/contact" className={FOOTER_LINK_CLASS}>Contact</Link></li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1 space-y-3 pt-4 border-t border-[var(--color-border)] md:pt-0 md:border-t-0">
            <h3 className="text-[14px] font-semibold text-[var(--color-text)]">Legal</h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 md:block md:space-y-2 text-[14px]">
              <li><Link to="/privacy" className={FOOTER_LINK_CLASS}>Privacy Policy</Link></li>
              <li><Link to="/terms" className={FOOTER_LINK_CLASS}>Terms of Service</Link></li>
              <li><Link to="/cookie-policy" className={FOOTER_LINK_CLASS}>Cookie Policy</Link></li>
              <li><Link to="/disclaimer" className={FOOTER_LINK_CLASS}>Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-7 md:mt-8 pt-5 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[14px] text-[var(--color-text-secondary)]">
          <span>
            &copy; {year} {APP_CONFIG.name}. {APP_CONFIG.brandAttribution}.
          </span>
          <span>
            Designed and developed by{' '}
            <a
              href={portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--color-text)] hover:text-[var(--color-primary)] hover:underline underline-offset-4 transition-colors"
            >
              {founderName}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
