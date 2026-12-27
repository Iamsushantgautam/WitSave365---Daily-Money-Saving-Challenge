import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Download, LogOut, ShieldAlert, Smartphone, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import { APP_CONFIG, CURRENCY_OPTIONS } from '@/config/app';
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from '@/features/auth/schemas/authSchemas';
import {
  changeUserPassword,
  deleteFirebaseAccount,
  linkGoogleProvider,
  reauthenticateUser,
  updateUserDisplayName,
} from '@/features/auth/services/authService';
import { createChallenge } from '@/features/challenges/services/challengeService';
import { useWorkspace } from '@/features/challenges/hooks/useWorkspace';
import {
  fetchChallengeSavingsOnce,
  importChallengeEntries,
} from '@/features/savings/services/savingsService';
import { deleteAllWitSave365UserData } from '@/features/settings/services/userDataService';
import { useAuth } from '@/hooks/useAuth';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { useTheme } from '@/hooks/useTheme';
import { exportFullJsonBackup } from '@/lib/export/exporters';
import { backupPayloadSchema, type BackupPayload } from '@/lib/validation/backup';
import type { CurrencyCode, SavingsDayEntry, ThemePreference } from '@/types';
import { getFriendlyErrorMessage } from '@/utils/errors';
import { usePageMeta } from '@/utils/seo';

export function SettingsPage() {
  usePageMeta({ title: 'Settings — WitSave365', noIndex: true });
  const { user, preferences, savePreferences, signOut, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { canInstall, isInstalled, isIosSafari, promptInstall } = usePwaInstall();
  const { challenges } = useWorkspace();

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currency, setCurrency] = useState<CurrencyCode>(preferences.currency);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [exportingJson, setExportingJson] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importPreview, setImportPreview] = useState<BackupPayload | null>(null);
  const [importing, setImporting] = useState(false);

  const [deleteDataOpen, setDeleteDataOpen] = useState(false);
  const [deleteDataLoading, setDeleteDataLoading] = useState(false);
  const [cleanupStatus, setCleanupStatus] = useState('');

  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteAccountLoading, setDeleteAccountLoading] = useState(false);
  const [deleteSharedConfirm, setDeleteSharedConfirm] = useState(false);

  const hasPasswordProvider = Boolean(user?.providerData.some((p) => p.providerId === 'password'));
  const hasGoogleProvider = Boolean(user?.providerData.some((p) => p.providerId === 'google.com'));

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !displayName.trim()) return;
    setSavingProfile(true);
    try {
      await updateUserDisplayName(user, displayName);
      await refreshUser();
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePreferences = async () => {
    if (!user) return;
    setSavingPrefs(true);
    try {
      await savePreferences({
        currency,
        theme,
      });
      toast.success('Preferences saved.');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordChange = async (values: ChangePasswordFormValues) => {
    if (!user) return;
    try {
      await changeUserPassword(user, values.currentPassword, values.newPassword);
      passwordForm.reset();
      toast.success('Password changed successfully.');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    }
  };

  const handleLinkGoogle = async () => {
    if (!user) return;
    try {
      await linkGoogleProvider(user);
      await refreshUser();
      toast.success('Google account linked.');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    }
  };

  const handleExportJson = async () => {
    if (!user) return;
    setExportingJson(true);
    try {
      const map: Record<string, Record<string, SavingsDayEntry>> = {};
      for (const c of challenges) {
        map[c.id] = await fetchChallengeSavingsOnce(user.uid, c.id);
      }
      exportFullJsonBackup(challenges, map, preferences.currency);
      toast.success('JSON backup downloaded.');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    } finally {
      setExportingJson(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsedJson: unknown = JSON.parse(text);
      const validated = backupPayloadSchema.safeParse(parsedJson);
      if (!validated.success) {
        toast.error('Invalid backup file format. Please choose a valid WitSave365 JSON export.');
        return;
      }
      setImportPreview(validated.data);
    } catch {
      toast.error('Could not parse JSON backup file.');
    }
  };

  const handleConfirmImport = async () => {
    if (!user || !importPreview) return;
    setImporting(true);
    try {
      const existingNames = new Set(challenges.map((c) => `${c.name}|${c.startDate}`));
      let importedCount = 0;
      let skippedCount = 0;

      for (const ch of importPreview.challenges) {
        const key = `${ch.name}|${ch.startDate}`;
        if (existingNames.has(key)) {
          skippedCount += 1;
          continue;
        }
        const newId = await createChallenge(user.uid, {
          name: ch.name,
          description: ch.description ?? null,
          type: ch.type,
          startDate: ch.startDate,
          duration: ch.duration,
          startingAmount: ch.startingAmount,
          dailyIncrement: ch.dailyIncrement,
          fixedAmount: ch.fixedAmount,
          targetAmount: ch.targetAmount,
        });
        if (ch.entries.length > 0) {
          await importChallengeEntries(
            user.uid,
            newId,
            ch.entries.map((e) => ({
              dayNumber: e.dayNumber,
              date: e.date,
              actualAmount: e.actualAmount,
              note: e.note,
              updatedAt: e.updatedAt || new Date().toISOString(),
            }))
          );
        }
        importedCount += 1;
      }

      setImportPreview(null);
      toast.success(
        `Imported ${importedCount} challenge(s)${skippedCount > 0 ? `, skipped ${skippedCount} duplicate(s)` : ''}.`
      );
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    } finally {
      setImporting(false);
    }
  };

  const handleDeleteAllData = async () => {
    if (!user) return;
    setDeleteDataLoading(true);
    try {
      await deleteAllWitSave365UserData(user.uid, (p) => setCleanupStatus(p.step));
      toast.success('All WitSave365 challenge data has been deleted.');
      setDeleteDataOpen(false);
      setCleanupStatus('');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    } finally {
      setDeleteDataLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    if (!deleteSharedConfirm) {
      toast.error('Please confirm you understand the shared account impact.');
      return;
    }
    setDeleteAccountLoading(true);
    try {
      await reauthenticateUser(user, hasPasswordProvider ? deletePassword : undefined);
      await deleteAllWitSave365UserData(user.uid, (p) => setCleanupStatus(p.step));
      await deleteFirebaseAccount(user);
      toast.success('Your WitSave365 data and authentication account were deleted.');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    } finally {
      setDeleteAccountLoading(false);
      setCleanupStatus('');
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <PageHeader
        title="Settings"
        description="Manage your profile, preferences, account security, and backups."
      />

      {/* Profile Section */}
      <section className="space-y-4 border-b border-[var(--color-border)] pb-6">
        <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Profile</h2>
        <div className="flex items-center gap-3 text-[13px]">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className="h-10 w-10 rounded-full object-cover border border-[var(--color-border)]"
            />
          ) : (
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[15px] font-semibold text-[var(--color-primary)]">
              {(user?.displayName || user?.email || 'U').slice(0, 1).toUpperCase()}
            </span>
          )}
          <div>
            <p className="font-medium text-[var(--color-text)]">{user?.email}</p>
            <p className="text-[12px] text-[var(--color-text-muted)]">
              Account created:{' '}
              {user?.metadata?.creationTime
                ? new Date(user.metadata.creationTime).toLocaleDateString()
                : '—'}
            </p>
          </div>
        </div>
        <form onSubmit={handleSaveProfile} className="flex flex-col sm:flex-row sm:items-end gap-3 max-w-md">
          <Input
            label="Display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={100}
          />
          <Button type="submit" loading={savingProfile}>
            Save
          </Button>
        </form>
      </section>

      {/* Preferences Section */}
      <section className="space-y-4 border-b border-[var(--color-border)] pb-6">
        <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Preferences</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            options={CURRENCY_OPTIONS.map((c) => ({ value: c.code, label: c.label }))}
          />
          <Select
            label="Theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value as ThemePreference)}
            options={[
              { value: 'system', label: 'System' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        </div>
        <div>
          <Button onClick={handleSavePreferences} loading={savingPrefs}>
            Save preferences
          </Button>
        </div>

        <div className="pt-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-[14px] font-medium text-[var(--color-text)] inline-flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
              Install App
            </h3>
            <p className="text-[13px] text-[var(--color-text-muted)]">
              {isInstalled
                ? 'WitSave365 is installed on this device.'
                : isIosSafari
                  ? 'On iPhone/iPad Safari, tap Share then Add to Home Screen.'
                  : canInstall
                    ? 'Install WitSave365 for quick home-screen access.'
                    : 'Use your browser menu ("Install app" or "Add to Home Screen") to install.'}
            </p>
          </div>
          {isInstalled ? (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-success)] shrink-0">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Installed
            </span>
          ) : canInstall ? (
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                const outcome = await promptInstall();
                if (outcome === 'accepted') {
                  toast.success('WitSave365 installed!');
                }
              }}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Install App
            </Button>
          ) : null}
        </div>
      </section>

      {/* Security Section */}
      <section className="space-y-4 border-b border-[var(--color-border)] pb-6">
        <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Security</h2>
        <div className="flex flex-wrap items-center gap-3 text-[13px] text-[var(--color-text-secondary)]">
          <span>
            Connected providers:{' '}
            <strong>
              {[
                hasPasswordProvider ? 'Email/Password' : null,
                hasGoogleProvider ? 'Google' : null,
              ]
                .filter(Boolean)
                .join(', ') || 'None'}
            </strong>
          </span>
          {!hasGoogleProvider && (
            <Button variant="outline" size="sm" onClick={handleLinkGoogle}>
              Link Google
            </Button>
          )}
        </div>

        {hasPasswordProvider && (
          <form
            onSubmit={passwordForm.handleSubmit(handlePasswordChange)}
            className="space-y-3 max-w-md pt-2"
          >
            <Input
              label="Current password"
              type="password"
              autoComplete="current-password"
              error={passwordForm.formState.errors.currentPassword?.message}
              {...passwordForm.register('currentPassword')}
            />
            <Input
              label="New password"
              type="password"
              autoComplete="new-password"
              error={passwordForm.formState.errors.newPassword?.message}
              {...passwordForm.register('newPassword')}
            />
            <Input
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              error={passwordForm.formState.errors.confirmPassword?.message}
              {...passwordForm.register('confirmPassword')}
            />
            <Button
              type="submit"
              variant="outline"
              loading={passwordForm.formState.isSubmitting}
            >
              Update password
            </Button>
          </form>
        )}

        <div className="pt-2">
          <Button variant="ghost" onClick={() => signOut()}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </section>

      {/* Data Management Section */}
      <section className="space-y-4">
        <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Data Management</h2>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={handleExportJson} loading={exportingJson}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export JSON backup
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import JSON backup
          </Button>
        </div>

        <div className="pt-4 border-t border-[var(--color-border)] space-y-3">
          <div className="flex items-start gap-2 text-[13px] text-[var(--color-text-secondary)]">
            <ShieldAlert className="h-4 w-4 text-[var(--color-danger)] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Deleting challenge data removes all {APP_CONFIG.name} records only. Deleting your
              Firebase authentication account may also affect other {APP_CONFIG.parentBrand}{' '}
              applications sharing this login.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="outline"
              className="text-[var(--color-danger)] border-[var(--color-danger)]"
              onClick={() => setDeleteDataOpen(true)}
            >
              Delete all challenge data
            </Button>
            <Button variant="danger" onClick={() => setDeleteAccountOpen(true)}>
              Delete account
            </Button>
          </div>
        </div>
      </section>

      {/* JSON Import Preview Dialog */}
      <Dialog
        open={Boolean(importPreview)}
        onClose={() => setImportPreview(null)}
        title="Confirm backup import"
        description="Validated backup preview. Existing challenges with the same name and start date are skipped to prevent duplicates."
        maxWidth="md"
      >
        {importPreview && (
          <div className="space-y-4">
            <div className="text-[13px] text-[var(--color-text-secondary)]">
              <p>
                Exported: <strong>{new Date(importPreview.exportedAt).toLocaleString()}</strong>
              </p>
              <p>
                Challenges in backup: <strong>{importPreview.challenges.length}</strong>
              </p>
            </div>
            <ul className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)] text-[13px] max-h-52 overflow-y-auto">
              {importPreview.challenges.map((c, idx) => (
                <li key={`${c.name}-${idx}`} className="py-2 flex items-center justify-between gap-2">
                  <span className="font-medium text-[var(--color-text)] truncate">{c.name}</span>
                  <span className="text-[12px] text-[var(--color-text-muted)] shrink-0">
                    {c.entries.length} saved entries
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setImportPreview(null)} disabled={importing}>
                Cancel
              </Button>
              <Button onClick={handleConfirmImport} loading={importing}>
                Import challenges
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Delete All Challenge Data Confirmation */}
      <ConfirmDialog
        open={deleteDataOpen}
        onClose={() => setDeleteDataOpen(false)}
        onConfirm={handleDeleteAllData}
        title="Delete all WitSave365 challenge data?"
        description={
          cleanupStatus ||
          'This explicitly removes all challenges, monthly savings subcollections, and preferences stored under WitSave365. Your login account stays active.'
        }
        confirmLabel="Delete data"
        destructive
        loading={deleteDataLoading}
      />

      {/* Delete Account Dialog */}
      <Dialog
        open={deleteAccountOpen}
        onClose={() => setDeleteAccountOpen(false)}
        title="Delete authentication account"
        description="Removes all WitSave365 data first, then deletes your Firebase Authentication account."
        maxWidth="sm"
      >
        <div className="space-y-4">
          {cleanupStatus && (
            <p className="text-[12px] text-[var(--color-info)] font-medium">{cleanupStatus}</p>
          )}
          <p className="text-[13px] text-[var(--color-text-secondary)]">
            If you use this email or Google account with other {APP_CONFIG.parentBrand} web
            apps, deleting the authentication account will sign you out and remove login access
            there as well.
          </p>
          {hasPasswordProvider && (
            <Input
              label="Confirm current password"
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
            />
          )}
          <Checkbox
            label="I understand this permanently deletes my WitSave365 data and shared login account."
            checked={deleteSharedConfirm}
            onChange={(e) => setDeleteSharedConfirm(e.target.checked)}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setDeleteAccountOpen(false)}
              disabled={deleteAccountLoading}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleteAccountLoading}
              disabled={!deleteSharedConfirm}
              onClick={handleDeleteAccount}
            >
              Delete account
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
