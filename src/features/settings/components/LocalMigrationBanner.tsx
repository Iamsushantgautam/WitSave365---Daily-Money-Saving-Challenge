import { useMemo, useState } from 'react';
import { HardDriveUpload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/features/challenges/hooks/useWorkspace';
import {
  detectLocalStorageData,
  dismissLocalMigrationPrompt,
  migrateLocalDataToFirestore,
} from '@/lib/firebase/localMigration';
import { getFriendlyErrorMessage } from '@/utils/errors';

export function LocalMigrationBanner() {
  const { user } = useAuth();
  const { challenges, loadingChallenges } = useWorkspace();
  const [dismissed, setDismissed] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detected = useMemo(() => {
    if (!user || dismissed || loadingChallenges) return null;
    return detectLocalStorageData(user.uid);
  }, [user, dismissed, loadingChallenges]);

  if (!user || !detected) return null;

  const handleMigrate = async () => {
    setError(null);
    setMigrating(true);
    try {
      const result = await migrateLocalDataToFirestore(user.uid, detected, challenges);
      setDismissed(true);
      toast.success(
        `Migrated ${result.importedChallenges} challenge(s) and ${result.importedEntries} entry(ies) to cloud.${
          result.skippedDuplicates > 0
            ? ` Skipped ${result.skippedDuplicates} duplicate(s).`
            : ''
        }`
      );
    } catch (err) {
      // Original localStorage data is intentionally preserved on failure
      const msg = getFriendlyErrorMessage(
        err,
        'Migration failed. Your existing local data has been preserved safely.'
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setMigrating(false);
    }
  };

  const handleSkip = () => {
    dismissLocalMigrationPrompt(user.uid);
    setDismissed(true);
    toast.info('Skipped local migration. Your local data was not deleted.');
  };

  return (
    <div
      role="region"
      aria-label="Local data migration"
      className="no-print border-b border-[var(--color-info)] bg-[var(--color-info-light)] px-4 py-3 text-[13px] text-[var(--color-text)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <HardDriveUpload
            className="h-[18px] w-[18px] text-[var(--color-info)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="font-medium">
              Existing local savings data found ({detected.challenges.length} challenge
              {detected.challenges.length === 1 ? '' : 's'}, {detected.totalEntries} entr
              {detected.totalEntries === 1 ? 'y' : 'ies'}).
            </p>
            <p className="text-[12px] text-[var(--color-text-secondary)]">
              Would you like to migrate it to your cloud account? Your local copy is preserved if
              anything fails.
            </p>
            {error && (
              <p role="alert" className="text-[12px] font-medium text-[var(--color-danger)]">
                {error}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={handleSkip} disabled={migrating}>
            Not now
          </Button>
          <Button size="sm" onClick={handleMigrate} loading={migrating}>
            Migrate to cloud
          </Button>
        </div>
      </div>
    </div>
  );
}
