import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  CheckCircle2,
  Pause,
  Pencil,
  Play,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Button } from '@/components/ui/Button';
import { Dropdown, type DropdownMenuItem } from '@/components/ui/Dropdown';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { CHALLENGE_TYPE_META } from '@/config/app';
import { ChallengeFormDialog } from '@/features/challenges/components/ChallengeFormDialog';
import {
  createChallenge,
  deleteChallengeRecursive,
  updateChallenge,
  type CreateChallengeInput,
} from '@/features/challenges/services/challengeService';
import { useWorkspace } from '@/features/challenges/hooks/useWorkspace';
import { useAuth } from '@/hooks/useAuth';
import type { ChallengeRecord, ChallengeStatus } from '@/types';
import { formatCurrency } from '@/utils/currency';
import { diffDateStrings, formatDisplayDate, getTodayInTimezone } from '@/utils/dates';
import { getFriendlyErrorMessage } from '@/utils/errors';
import { usePageMeta } from '@/utils/seo';

export function ChallengesPage() {
  usePageMeta({ title: 'Savings Challenges — WitSave365', noIndex: true });
  const { user, preferences } = useAuth();
  const navigate = useNavigate();
  const { challenges, activeChallenge, selectChallenge, loadingChallenges, error, retrySync } =
    useWorkspace();

  const [tab, setTab] = useState<'all' | ChallengeStatus>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ChallengeRecord | null>(null);
  const [deleting, setDeleting] = useState<ChallengeRecord | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const filtered = challenges.filter((c) => (tab === 'all' ? true : c.status === tab));

  const handleSaveChallenge = async (values: CreateChallengeInput) => {
    if (!user) return;
    if (editing) {
      await updateChallenge(user.uid, editing.id, values);
      toast.success('Challenge updated.');
    } else {
      const id = await createChallenge(user.uid, values);
      selectChallenge(id);
      toast.success('Challenge created.');
    }
    setEditing(null);
  };

  const handlePauseToggle = async (c: ChallengeRecord) => {
    if (!user) return;
    const today = getTodayInTimezone(preferences.timezone);
    try {
      if (c.status === 'paused') {
        const extraPaused = c.pausedAt ? Math.max(0, diffDateStrings(c.pausedAt, today)) : 0;
        await updateChallenge(user.uid, c.id, {
          status: 'active',
          pausedAt: null,
          totalPausedDays: (c.totalPausedDays ?? 0) + extraPaused,
        });
        toast.success(`Resumed "${c.name}".`);
      } else {
        await updateChallenge(user.uid, c.id, {
          status: 'paused',
          pausedAt: today,
        });
        toast.success(`Paused "${c.name}". Missed-day marking is suspended while paused.`);
      }
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    }
  };

  const handleStatusChange = async (c: ChallengeRecord, status: ChallengeStatus) => {
    if (!user) return;
    try {
      await updateChallenge(user.uid, c.id, { status, pausedAt: null });
      toast.success(`Updated "${c.name}" to ${status}.`);
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!user || !deleting) return;
    setDeleteLoading(true);
    try {
      await deleteChallengeRecursive(user.uid, deleting.id);
      toast.success(`Deleted "${deleting.name}" and its saved entries.`);
      setDeleting(null);
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Challenges"
        description="Manage multiple savings challenges, pause or resume plans, and archive completed goals."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Challenge
          </Button>
        }
      />

      {error && <ErrorState message={error} onRetry={retrySync} />}

      <Tabs
        ariaLabel="Filter challenges by status"
        value={tab}
        onChange={(v) => setTab(v as 'all' | ChallengeStatus)}
        items={[
          { value: 'all', label: 'All', count: challenges.length },
          {
            value: 'active',
            label: 'Active',
            count: challenges.filter((c) => c.status === 'active').length,
          },
          {
            value: 'paused',
            label: 'Paused',
            count: challenges.filter((c) => c.status === 'paused').length,
          },
          {
            value: 'completed',
            label: 'Completed',
            count: challenges.filter((c) => c.status === 'completed').length,
          },
          {
            value: 'archived',
            label: 'Archived',
            count: challenges.filter((c) => c.status === 'archived').length,
          },
        ]}
      />

      {loadingChallenges ? (
        <div className="space-y-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Target}
          title={challenges.length === 0 ? 'Start your first challenge' : 'No challenges in this view'}
          description={
            challenges.length === 0
              ? 'Create the classic 365-Day Money Saving Challenge or choose a custom goal.'
              : 'Switch tabs or create a new challenge.'
          }
          action={
            challenges.length === 0 ? (
              <Button
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Challenge
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Challenge</th>
                <th>Mode</th>
                <th>Start Date</th>
                <th>Duration</th>
                <th>Target</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const isSelected = activeChallenge?.id === c.id;
                return (
                  <tr key={c.id}>
                    <td>
                      <div className="flex flex-col">
                        <button
                          type="button"
                          onClick={() => {
                            selectChallenge(c.id);
                            navigate('/app/tracker');
                          }}
                          className="text-left font-medium text-[var(--color-text)] hover:text-[var(--color-primary)] hover:underline cursor-pointer"
                        >
                          {c.name}
                          {isSelected && (
                            <span className="ml-2 text-[11px] font-medium text-[var(--color-primary)]">
                              (Active view)
                            </span>
                          )}
                        </button>
                        {c.description && (
                          <span className="text-[12px] text-[var(--color-text-muted)] truncate max-w-[260px]">
                            {c.description}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap text-[var(--color-text-secondary)]">
                      {CHALLENGE_TYPE_META[c.type].shortLabel}
                    </td>
                    <td className="whitespace-nowrap">{formatDisplayDate(c.startDate)}</td>
                    <td className="tabular-nums whitespace-nowrap">{c.duration} days</td>
                    <td className="tabular-nums font-medium whitespace-nowrap">
                      {formatCurrency(c.targetAmount, preferences.currency)}
                    </td>
                    <td className="capitalize whitespace-nowrap text-[var(--color-text-secondary)]">
                      {c.status}
                    </td>
                    <td className="text-right whitespace-nowrap">
                      <Dropdown
                        ariaLabel={`Actions for ${c.name}`}
                        items={[
                          ...(c.status === 'active' || c.status === 'paused'
                            ? [
                                {
                                  key: 'pause-toggle',
                                  label: c.status === 'paused' ? 'Resume' : 'Pause',
                                  icon: c.status === 'paused' ? Play : Pause,
                                  onSelect: () => void handlePauseToggle(c),
                                },
                              ]
                            : []),
                          ...(c.status === 'active'
                            ? [
                                {
                                  key: 'complete',
                                  label: 'Mark completed',
                                  icon: CheckCircle2,
                                  onSelect: () => void handleStatusChange(c, 'completed'),
                                },
                              ]
                            : []),
                          ...(c.status !== 'archived'
                            ? [
                                {
                                  key: 'archive',
                                  label: 'Archive',
                                  icon: Archive,
                                  onSelect: () => void handleStatusChange(c, 'archived'),
                                },
                              ]
                            : []),
                          {
                            key: 'edit',
                            label: 'Edit',
                            icon: Pencil,
                            onSelect: () => {
                              setEditing(c);
                              setFormOpen(true);
                            },
                          },
                          {
                            key: 'delete',
                            label: 'Delete',
                            icon: Trash2,
                            danger: true,
                            onSelect: () => setDeleting(c),
                          },
                        ] satisfies DropdownMenuItem[]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-[12px] text-[var(--color-text-muted)]">
        Paused challenges suspend missed-day flags while preserving all historical savings records.
      </p>

      <ChallengeFormDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSaveChallenge}
        editing={editing}
        currency={preferences.currency}
        timeZone={preferences.timezone}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete challenge?"
        description={`This will permanently delete "${deleting?.name ?? ''}" and all of its monthly savings entries from cloud storage. This action cannot be undone.`}
        confirmLabel="Delete permanently"
        destructive
        loading={deleteLoading}
      />
    </div>
  );
}
