import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Briefcase, Code2, MapPin } from 'lucide-react';
import { APP_CONFIG } from '@/config/app';
import { SocialLinks } from '@/components/common/SocialLinks';
import { Button } from '@/components/ui/Button';
import { PublicPageShell } from '@/features/public/components/PublicPageShell';
import witscraperLogo from '@/assets/images/extensions/witscraper.png';
import witpinLogo from '@/assets/images/extensions/witpin.png';
import witmediaLogo from '@/assets/images/extensions/witmedia.png';
import witcopyLogo from '@/assets/images/extensions/witcopy.png';
import { usePageMeta } from '@/utils/seo';

const EXTENSION_LOGOS: Record<string, string> = {
  WitScraper: witscraperLogo,
  WitPin: witpinLogo,
  WitMedia: witmediaLogo,
  WitCopy: witcopyLogo,
};

const FOUNDER_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: APP_CONFIG.founder.name,
  jobTitle: APP_CONFIG.founder.profession,
  description: APP_CONFIG.founder.bio,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Lucknow',
    addressCountry: 'IN',
  },
  worksFor: {
    '@type': 'Organization',
    name: APP_CONFIG.parentBrand,
    url: APP_CONFIG.parentBrandUrl,
  },
  sameAs: APP_CONFIG.socialLinks.map((link) => link.url),
};

export function FounderPage() {
  const { founder } = APP_CONFIG;

  usePageMeta({
    title: `${founder.name} — Founder & Developer | ${APP_CONFIG.name}`,
    description: `Meet ${founder.name}, ${founder.role}. ${founder.profession} based in ${founder.location} and creator of ${APP_CONFIG.name}.`,
    path: '/founder',
    jsonLd: FOUNDER_JSON_LD,
  });

  return (
    <PublicPageShell
      eyebrow={APP_CONFIG.brandAttribution}
      title={founder.name}
      description={founder.role}
      actions={
        <>
          <a href={APP_CONFIG.parentBrandUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline">Explore Wit Tools</Button>
          </a>
          <Link to="/contact">
            <Button>Get in Touch</Button>
          </Link>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
        <div className="space-y-8">
          <div className="space-y-5">
            <p className="text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
              {founder.bio}
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
              <div className="flex items-start gap-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-[12px] text-[var(--color-text-muted)]">Profession</dt>
                  <dd className="font-semibold text-[var(--color-text)]">{founder.profession}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-[12px] text-[var(--color-text-muted)]">Location</dt>
                  <dd className="font-semibold text-[var(--color-text)]">{founder.location}</dd>
                </div>
              </div>
            </dl>
          </div>

          <section className="space-y-4">
            <div className="space-y-1">
              <p className="text-[14px] font-semibold text-[var(--color-primary)]">
                Chrome Extensions
              </p>
              <h2 className="text-[22px] font-semibold text-[var(--color-text)]">
                Other tools built by {founder.name.split(' ')[0]}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {founder.chromeExtensions.map((ext) => (
                <article
                  key={ext.name}
                  className="flex flex-col gap-4 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5 transition-colors duration-150 hover:border-[var(--color-primary)]"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={EXTENSION_LOGOS[ext.name]}
                      alt={`${ext.name} logo`}
                      width={40}
                      height={40}
                      className="h-10 w-10 shrink-0 rounded-[8px] object-contain border border-[var(--color-border)] bg-[var(--color-background)] p-0.5"
                      loading="lazy"
                    />
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-[16px] font-semibold text-[var(--color-text)] leading-snug">
                        {ext.name}
                      </h3>
                      <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed">
                        {ext.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-1">
                    <a
                      href={ext.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex"
                    >
                      <Button>
                        Live site
                        <ArrowUpRight className="btn-reveal-arrow h-4 w-4 shrink-0" aria-hidden="true" />
                      </Button>
                    </a>
                    <a
                      href={ext.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex"
                    >
                      <Button variant="outline">
                        <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        GitHub
                        <ArrowRight className="btn-reveal-arrow h-4 w-4 shrink-0" aria-hidden="true" />
                      </Button>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5 md:p-6 space-y-3 lg:sticky lg:top-[calc(var(--header-height)+24px)]">
          <h2 className="text-[18px] font-semibold text-[var(--color-text)]">Connect</h2>
          <p className="text-[14px] text-[var(--color-text-secondary)]">
            Find projects, source code, and updates across these links.
          </p>
          <SocialLinks showLabels className="pt-1" />
        </aside>
      </div>
    </PublicPageShell>
  );
}
