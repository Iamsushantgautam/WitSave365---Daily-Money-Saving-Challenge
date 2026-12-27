import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Code2,
  Globe,
  Layers,
  MapPin,
  Puzzle,
} from 'lucide-react';
import { APP_CONFIG } from '@/config/app';
import { ENV } from '@/config/env';
import { ErrorState } from '@/components/common/ErrorState';
import { SocialIcon } from '@/components/common/SocialLinks';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { PublicPageShell } from '@/features/public/components/PublicPageShell';
import {
  buildSocialLinksFromProfile,
  fetchFounderPageData,
  getCachedFounderPageData,
  type FounderPageApiData,
} from '@/features/public/services/founderService';
import { usePageMeta } from '@/utils/seo';

function BrandThumb({
  src,
  alt,
  fallback,
}: {
  src?: string;
  alt: string;
  fallback: 'tool' | 'extension';
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-[var(--color-primary)]">
        {fallback === 'tool' ? (
          <Globe className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Puzzle className="h-6 w-6" aria-hidden="true" />
        )}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={40}
      height={40}
      onError={() => setFailed(true)}
      className="h-10 w-10 shrink-0 object-contain"
      loading="lazy"
    />
  );
}

export function FounderPage() {
  const { founder } = APP_CONFIG;
  const [apiData, setApiData] = useState<FounderPageApiData | null>(() =>
    getCachedFounderPageData()
  );
  const [loading, setLoading] = useState<boolean>(
    () => Boolean(ENV.founderApiUrl) && !getCachedFounderPageData()
  );
  const [error, setError] = useState<string | null>(
    ENV.founderApiUrl ? null : 'Founder profile API is not configured.'
  );
  const [retryCount, setRetryCount] = useState(0);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [photoLoaded, setPhotoLoaded] = useState(false);

  const handleRetry = useCallback(() => {
    if (!ENV.founderApiUrl) return;
    setError(null);
    setPhotoFailed(false);
    setPhotoLoaded(false);
    setLoading(true);
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    if (!ENV.founderApiUrl) return;
    let cancelled = false;

    fetchFounderPageData(retryCount > 0 ? { force: true } : undefined)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setError('Founder details are currently unavailable.');
          return;
        }
        setApiData(data);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn('Founder API unavailable.', err);
        setError('Unable to load founder details right now. Please try again.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const profile = apiData?.profile;
  const fullName = profile?.fullName || founder.name;
  const role = profile?.role || founder.profession;
  const bio = profile?.about || profile?.shortBio || '';
  const tagline = profile?.tagline || '';
  const photoUrl = profile?.photoUrl && !photoFailed ? profile.photoUrl : '';

  const connectLinks = useMemo(
    () => buildSocialLinksFromProfile(profile),
    [profile]
  );

  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: fullName,
      jobTitle: role,
      description: bio || founder.bio,
      ...(photoUrl ? { image: photoUrl } : {}),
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
      ...(connectLinks.length > 0 ? { sameAs: connectLinks.map((link) => link.url) } : {}),
    }),
    [fullName, role, bio, founder.bio, photoUrl, connectLinks]
  );

  usePageMeta({
    title: `${fullName} — Founder & Developer | ${APP_CONFIG.name}`,
    description: `Meet ${fullName}, ${founder.role}. ${role} based in ${founder.location} and creator of ${APP_CONFIG.name}.`,
    path: '/founder',
    jsonLd,
  });

  const showTools = apiData ? apiData.visibility.tools && apiData.tools.length > 0 : false;
  const showExtensions = apiData
    ? apiData.visibility.extensions && apiData.extensions.length > 0
    : false;
  const extensionsToRender = apiData ? apiData.extensions : [];

  return (
    <PublicPageShell
      eyebrow={APP_CONFIG.brandAttribution}
      title={fullName}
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
      <div className="space-y-10">
        {loading && !apiData && (
          <div className="space-y-10" role="status" aria-live="polite" aria-busy="true">
            <span className="sr-only">Loading founder details...</span>

            <section className="grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)] gap-6 md:gap-10 items-center">
              <div className="mx-auto md:mx-0">
                <Skeleton className="h-[315px] w-[210px] sm:h-[345px] sm:w-[230px] md:h-[360px] md:w-[240px] rounded-[8px]" />
              </div>
              <div className="space-y-5 min-w-0">
                <div className="space-y-2.5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
                  <Skeleton className="h-[68px] w-full rounded-[8px]" />
                  <Skeleton className="h-[68px] w-full rounded-[8px]" />
                </div>
                <div className="space-y-2.5 pt-1">
                  <Skeleton className="h-4 w-20" />
                  <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-2">
                    <Skeleton className="h-[42px] w-full sm:h-9 sm:w-28 rounded-[8px]" />
                    <Skeleton className="h-[42px] w-full sm:h-9 sm:w-32 rounded-[8px]" />
                    <Skeleton className="h-[42px] w-full sm:h-9 sm:w-24 rounded-[8px]" />
                    <Skeleton className="h-[42px] w-full sm:h-9 sm:w-28 rounded-[8px]" />
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-4 border-t border-[var(--color-border)] pt-8">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-7 w-64" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Skeleton className="h-44 w-full rounded-[8px]" />
                <Skeleton className="h-44 w-full rounded-[8px]" />
                <Skeleton className="h-44 w-full rounded-[8px]" />
              </div>
            </section>

            <section className="space-y-4 border-t border-[var(--color-border)] pt-8">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-7 w-64" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Skeleton className="h-44 w-full rounded-[8px]" />
                <Skeleton className="h-44 w-full rounded-[8px]" />
              </div>
            </section>
          </div>
        )}

        {!loading && error && !apiData && (
          <ErrorState
            title="Unable to load founder details"
            message={error}
            onRetry={ENV.founderApiUrl ? handleRetry : undefined}
          />
        )}

        {/* Top Profile Row: Photo Left / Bio + Details + Social Media Right */}
        {apiData && profile && (
          <section className="grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)] gap-6 md:gap-10 items-center">
            {photoUrl && (
              <div className="relative mx-auto md:mx-0 w-[210px] sm:w-[230px] md:w-[240px] max-w-full">
                {!photoLoaded && (
                  <Skeleton className="h-[315px] w-full sm:h-[345px] md:h-[360px] rounded-[8px]" />
                )}
                <img
                  src={photoUrl}
                  alt={fullName}
                  width={240}
                  height={360}
                  onLoad={() => setPhotoLoaded(true)}
                  onError={() => {
                    setPhotoFailed(true);
                    setPhotoLoaded(false);
                  }}
                  className={`block w-full h-auto object-contain transition-opacity duration-200 ${
                    photoLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0'
                  }`}
                />
              </div>
            )}

            <div className="space-y-5 min-w-0">
              {(bio || tagline) && (
                <div className="space-y-2.5">
                  {bio && (
                    <p className="text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
                      {bio}
                    </p>
                  )}
                  {tagline && (
                    <p className="text-[14px] italic text-[var(--color-text-muted)]">
                      &ldquo;{tagline}&rdquo;
                    </p>
                  )}
                </div>
              )}

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px] max-w-2xl">
                <div className="flex items-start gap-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                    <Briefcase className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[12px] text-[var(--color-text-muted)]">Profession</dt>
                    <dd className="font-semibold text-[var(--color-text)]">{role}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[12px] text-[var(--color-text-muted)]">Location</dt>
                    <dd className="font-semibold text-[var(--color-text)]">{founder.location}</dd>
                  </div>
                </div>
              </dl>

              {connectLinks.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <h2 className="text-[14px] font-semibold text-[var(--color-text)]">Connect</h2>
                  <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
                    {connectLinks.map((item, idx) => {
                      const isOddLast =
                        connectLinks.length % 2 === 1 && idx === connectLinks.length - 1;
                      return (
                        <a
                          key={item.key}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${item.label} (opens in a new tab)`}
                          className={`inline-flex min-h-[42px] sm:min-h-0 min-w-0 items-center justify-center sm:justify-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 sm:px-3.5 py-2.5 sm:py-2 text-[14px] font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-primary)] transition-colors ${
                            isOddLast ? 'col-span-2 sm:col-span-1' : ''
                          }`}
                        >
                          <span className="inline-flex shrink-0">
                            <SocialIcon kind={item.key} size={18} />
                          </span>
                          <span className="truncate">{item.label}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Web Tools & Platforms (from API) */}
        {showTools && apiData && (
          <section className="space-y-4 border-t border-[var(--color-border)] pt-8">
            <div className="space-y-1">
              <p className="text-[14px] font-semibold text-[var(--color-primary)] inline-flex items-center gap-1.5">
                <Layers className="h-4 w-4" aria-hidden="true" />
                Web Tools &amp; Products
              </p>
              <h2 className="text-[22px] font-semibold text-[var(--color-text)]">
                Platforms built by {fullName.split(' ')[0]}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {apiData.tools.map((tool) => (
                <article
                  key={tool.id}
                  className="flex flex-col gap-4 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5 transition-colors duration-150 hover:border-[var(--color-primary)]"
                >
                  <div className="flex items-start gap-3">
                    <BrandThumb src={tool.iconUrl} alt={`${tool.name} logo`} fallback="tool" />
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-[16px] font-semibold text-[var(--color-text)] leading-snug">
                        {tool.name}
                      </h3>
                      <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  {tool.liveUrl && (
                    <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-1">
                      <a
                        href={tool.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex"
                      >
                        <Button>
                          Live site
                          <ArrowUpRight
                            className="btn-reveal-arrow h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        </Button>
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Chrome Extensions (from API with local fallback) */}
        {showExtensions && extensionsToRender.length > 0 && (
          <section className="space-y-4 border-t border-[var(--color-border)] pt-8">
            <div className="space-y-1">
              <p className="text-[14px] font-semibold text-[var(--color-primary)]">
                Chrome Extensions
              </p>
              <h2 className="text-[22px] font-semibold text-[var(--color-text)]">
                Other tools built by {fullName.split(' ')[0]}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {extensionsToRender.map((ext) => (
                <article
                  key={ext.id}
                  className="flex flex-col gap-4 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5 transition-colors duration-150 hover:border-[var(--color-primary)]"
                >
                  <div className="flex items-start gap-3">
                    <BrandThumb
                      src={ext.iconUrl}
                      alt={`${ext.name} logo`}
                      fallback="extension"
                    />
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-[16px] font-semibold text-[var(--color-text)] leading-snug">
                        {ext.name}
                      </h3>
                      {ext.subtitle && (
                        <p className="text-[12px] font-medium text-[var(--color-primary)]">
                          {ext.subtitle}
                        </p>
                      )}
                      <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed">
                        {ext.description}
                      </p>
                    </div>
                  </div>

                  {(ext.storeUrl || ext.repoUrl) && (
                    <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-1">
                      {ext.storeUrl && (
                        <a
                          href={ext.storeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex"
                        >
                          <Button>
                            Live site
                            <ArrowUpRight
                              className="btn-reveal-arrow h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          </Button>
                        </a>
                      )}
                      {ext.repoUrl && (
                        <a
                          href={ext.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex"
                        >
                          <Button variant="outline">
                            <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            GitHub
                            <ArrowRight
                              className="btn-reveal-arrow h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          </Button>
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Bottom Contact Section */}
        <section className="border-t border-[var(--color-border)] pt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[22px] font-semibold text-[var(--color-text)]">
                Get in touch
              </h2>
              <p className="text-[14px] text-[var(--color-text-secondary)]">
                Have feedback, a question, or want to collaborate on a project?
              </p>
            </div>
            <Link to="/contact" className="inline-flex shrink-0">
              <Button className="w-full sm:w-auto">
                Contact
                <ArrowRight className="btn-reveal-arrow h-4 w-4 shrink-0" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
