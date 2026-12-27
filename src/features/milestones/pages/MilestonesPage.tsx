import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Target } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { useWorkspace } from '@/features/challenges/hooks/useWorkspace';
import { usePageMeta } from '@/utils/seo';

export function MilestonesPage() {
  usePageMeta({ title: 'Milestones & Streaks — WitSave365', noIndex: true });
  const { activeChallenge, summary, milestones, loadingChallenges } = useWorkspace();

  if (loadingChallenges) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (!activeChallenge || !summary) {
    return (
      <div className="space-y-4">
        <PageHeader title="Milestones" description="Track streaks and savings checkpoints." />
        <EmptyState
          icon={Target}
          title="No active challenge"
          description="Create a challenge to start unlocking streaks and savings milestones."
          action={
            <Link to="/app/challenges">
              <Button>Create Challenge</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const achievedCount = milestones.filter((m) => m.achieved).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Milestones & Streaks"
        description={`${activeChallenge.name} · ${achievedCount} of ${milestones.length} achieved`}
      />

      <section className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-[var(--color-border)] pb-4 text-[13px]">
        <span>
          <span className="text-[var(--color-text-muted)]">Current streak: </span>
          <strong className="tabular-nums text-[var(--color-text)]">
            {summary.currentStreak} {summary.currentStreak === 1 ? 'day' : 'days'}
          </strong>
        </span>
        <span>
          <span className="text-[var(--color-text-muted)]">Longest streak: </span>
          <strong className="tabular-nums text-[var(--color-text)]">
            {summary.longestStreak} {summary.longestStreak === 1 ? 'day' : 'days'}
          </strong>
        </span>
        <span>
          <span className="text-[var(--color-text-muted)]">Milestones achieved: </span>
          <strong className="tabular-nums text-[var(--color-primary)]">
            {achievedCount}/{milestones.length}
          </strong>
        </span>
      </section>

      <div className="divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]">
        {milestones.map((m) => (
          <div
            key={m.id}
            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              {m.achieved ? (
                <CheckCircle2
                  className="h-5 w-5 text-[var(--color-success)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="h-5 w-5 text-[var(--color-text-muted)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <h2 className="text-[14px] font-semibold text-[var(--color-text)]">{m.title}</h2>
                <p className="text-[13px] text-[var(--color-text-muted)]">{m.description}</p>
              </div>
            </div>

            <div className="w-full sm:w-[220px] shrink-0 space-y-1">
              <div className="flex items-center justify-between text-[12px] tabular-nums">
                <span className={m.achieved ? 'font-medium text-[var(--color-success)]' : 'text-[var(--color-text-muted)]'}>
                  {m.achieved ? 'Achieved' : 'In progress'}
                </span>
                <span className="text-[var(--color-text-secondary)]">
                  {m.currentLabel} / {m.targetLabel}
                </span>
              </div>
              <ProgressBar
                value={m.progress}
                height="sm"
                tone={m.achieved ? 'success' : 'primary'}
                label={m.title}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
