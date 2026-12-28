import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Flag,
  HelpCircle,
  Info,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Monitor,
  Moon,
  Pencil,
  Shield,
  ShieldAlert,
  Smartphone,
  StickyNote,
  Sun,
  Target,
  Trash2,
  Upload,
  UserCircle2,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { UserAvatar } from '@/components/common/UserAvatar';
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

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: typeof Monitor }[] = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

export function SettingsPage() {
  usePageMeta({ title: 'Settings — WitSave365', noIndex: true });
  const { user, preferences, savePreferences, signOut, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { canInstall, isInstalled, isIosSafari, promptInstall } = usePwaInstall();
  const { challenges } = useWorkspace();

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [displayNameError, setDisplayNameError] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currency, setCurrency] = useState<CurrencyCode>(preferences.currency);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [exportingJson, setExportingJson] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importPreview, setImportPreview] = useState<BackupPayload | null>(null);
  const [importing, setImporting] = useState(false);

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [deleteDataOpen, setDeleteDataOpen] = useState(false);
  const [deleteDataLoading, setDeleteDataLoading] = useState(false);
  const [cleanupStatus, setCleanupStatus] = useState('');

  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteAccountLoading, setDeleteAccountLoading] = useState(false);
  const [deleteSharedConfirm, setDeleteSharedConfirm] = useState(false);

  useEffect(() => {
    setDisplayName(user?.displayName ?? '');
  }, [user?.displayName]);

  useEffect(() => {
    setCurrency(preferences.currency);
  }, [preferences.currency]);

  const hasPasswordProvider = Boolean(user?.providerData.some((p) => p.providerId === 'password'));
  const hasGoogleProvider = Boolean(user?.providerData.some((p) => p.providerId === 'google.com'));
  const hasPhoneProvider = Boolean(user?.providerData.some((p) => p.providerId === 'phone'));

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = displayName.trim();
    if (trimmed.length < APP_CONFIG.minDisplayNameLength) {
      setDisplayNameError(
        `Display name must be at least ${APP_CONFIG.minDisplayNameLength} characters.`
      );
      return;
    }
    if (trimmed.length > APP_CONFIG.maxDisplayNameLength) {
      setDisplayNameError(
        `Display name must be ${APP_CONFIG.maxDisplayNameLength} characters or fewer.`
      );
      return;
    }
    setDisplayNameError('');
    setSavingProfile(true);
    try {
      await updateUserDisplayName(user, trimmed);
      await refreshUser();
      setEditingName(false);
      setProfileOpen(false);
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
      setCurrencyOpen(false);
      toast.success('Preferences saved.');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleSelectTheme = async (next: ThemePreference) => {
    setTheme(next);
    setThemeOpen(false);
    if (!user) return;
    try {
      await savePreferences({ currency, theme: next });
    } catch {
      // Theme still applies locally immediately
    }
  };

  const handlePasswordChange = async (values: ChangePasswordFormValues) => {
    if (!user) return;
    try {
      await changeUserPassword(user, values.currentPassword, values.newPassword);
      passwordForm.reset();
      setPasswordOpen(false);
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
    if (file.size > APP_CONFIG.maxBackupFileSizeBytes) {
      toast.error('Backup file is too large (maximum 5 MB).');
      return;
    }
    if (file.type && file.type !== 'application/json' && !file.name.toLowerCase().endsWith('.json')) {
      toast.error('Please select a valid .json backup file.');
      return;
    }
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
    if (hasPasswordProvider && !deletePassword) {
      toast.error('Please enter your current password to delete your account.');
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

  const connectedLabels = [
    hasPasswordProvider ? 'Email' : null,
    hasGoogleProvider ? 'Google' : null,
    hasPhoneProvider ? 'Phone' : null,
  ].filter(Boolean) as string[];

  const createdLabel = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '—';

  const themeLabel =
    THEME_OPTIONS.find((opt) => opt.value === theme)?.label ?? 'System';

  const rowClass =
    'flex w-full items-center justify-between gap-3 px-4 py-3.5 min-h-[52px] text-left cursor-pointer active:bg-[var(--color-surface-hover)]';

  return (
    <div className="space-y-6 max-w-5xl">
      {/* =========================================================
          MOBILE NATIVE-STYLE PROFILE & SETTINGS (md:hidden)
          ========================================================= */}
      <div className="md:hidden space-y-5 -mx-4 -mt-3 px-4 pt-4 pb-2 bg-[var(--color-surface)] min-h-[calc(100dvh-var(--header-height)-var(--mobile-nav-height)-env(safe-area-inset-bottom,0px))]">
        {/* Top Profile Card */}
        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          className="flex w-full items-center gap-4 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-left cursor-pointer"
        >
          <UserAvatar
            src={user?.photoURL}
            name={user?.displayName}
            email={user?.email}
            className="h-16 w-16 rounded-full border border-[var(--color-border)]"
            fallbackClassName="bg-[var(--color-primary-light)] text-[22px] font-semibold text-[var(--color-primary)]"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[18px] font-semibold leading-snug text-[var(--color-text)] [overflow-wrap:anywhere]">
              {user?.displayName || 'WitSave365 Member'}
            </p>
            <p className="text-[13px] leading-snug text-[var(--color-text-muted)] [overflow-wrap:anywhere] mt-0.5">
              {user?.email || user?.phoneNumber || 'Signed in'}
            </p>
            <p className="text-[12px] text-[var(--color-text-muted)] mt-1">
              Joined {createdLabel}
            </p>
          </div>
        </button>

        {/* Account Group */}
        <div className="space-y-2">
          <h2 className="px-1 text-[13px] font-medium text-[var(--color-text-muted)]">
            Account
          </h2>
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] divide-y divide-[var(--color-border)] overflow-hidden">
            <button type="button" onClick={() => setProfileOpen(true)} className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <UserCircle2 className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Manage Profile
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </button>

            <button type="button" onClick={() => setSecurityOpen(true)} className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <Lock className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Password &amp; Security
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </button>

            <button type="button" onClick={() => setCurrencyOpen(true)} className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <Wallet className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Currency
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="text-[13px] text-[var(--color-text-muted)]">{currency}</span>
                <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
              </span>
            </button>

            {(canInstall || isInstalled) && (
              <button
                type="button"
                disabled={isInstalled}
                onClick={async () => {
                  const outcome = await promptInstall();
                  if (outcome === 'accepted') {
                    toast.success('WitSave365 installed!');
                  }
                }}
                className={`${rowClass} disabled:cursor-default`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Smartphone className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                  <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                    App Install
                  </span>
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[13px] ${
                      isInstalled ? 'text-[var(--color-success)] font-medium' : 'text-[var(--color-text-muted)]'
                    }`}
                  >
                    {isInstalled ? 'Installed' : 'Install'}
                  </span>
                  {!isInstalled && (
                    <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                  )}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Preferences & Workspace Group */}
        <div className="space-y-2">
          <h2 className="px-1 text-[13px] font-medium text-[var(--color-text-muted)]">
            Preferences
          </h2>
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] divide-y divide-[var(--color-border)] overflow-hidden">
            <button type="button" onClick={() => setThemeOpen(true)} className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <Sun className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Theme
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="text-[13px] text-[var(--color-text-muted)]">{themeLabel}</span>
                <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
              </span>
            </button>

            <Link to="/app/challenges" className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <Target className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Challenges
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="text-[13px] text-[var(--color-text-muted)] tabular-nums">
                  {challenges.length}
                </span>
                <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
              </span>
            </Link>

            <Link to="/app/milestones" className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <Flag className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Milestones
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </Link>

            <Link to="/app/notes" className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <StickyNote className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Sticky Notes
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Data & Backup Group */}
        <div className="space-y-2">
          <h2 className="px-1 text-[13px] font-medium text-[var(--color-text-muted)]">
            Data &amp; Backup
          </h2>
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] divide-y divide-[var(--color-border)] overflow-hidden">
            <button
              type="button"
              disabled={exportingJson}
              onClick={handleExportJson}
              className={rowClass}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Download className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Export JSON Backup
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={rowClass}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Upload className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Import JSON Backup
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setDeleteDataOpen(true)}
              className={rowClass}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Trash2 className="h-[19px] w-[19px] text-[var(--color-danger)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-danger)] truncate">
                  Delete Challenge Data
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-danger)] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setDeleteAccountOpen(true)}
              className={rowClass}
            >
              <span className="flex items-center gap-3 min-w-0">
                <ShieldAlert className="h-[19px] w-[19px] text-[var(--color-danger)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-danger)] truncate">
                  Delete Account
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-danger)] shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Support Group */}
        <div className="space-y-2">
          <h2 className="px-1 text-[13px] font-medium text-[var(--color-text-muted)]">
            Support
          </h2>
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] divide-y divide-[var(--color-border)] overflow-hidden">
            <Link to="/faq" className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <HelpCircle className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Help Center
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </Link>

            <Link to="/contact" className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <Mail className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Contact Us
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </Link>

            <Link to="/about" className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <Info className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  About Us
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </Link>

            <Link to="/privacy" className={rowClass}>
              <span className="flex items-center gap-3 min-w-0">
                <Shield className="h-[19px] w-[19px] text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-[var(--color-text)] truncate">
                  Privacy Policy
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Sign Out */}
        <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] overflow-hidden">
          <button type="button" onClick={() => signOut()} className={rowClass}>
            <span className="flex items-center gap-3 min-w-0">
              <LogOut className="h-[19px] w-[19px] text-[var(--color-danger)] shrink-0" aria-hidden="true" />
              <span className="text-[15px] font-medium text-[var(--color-danger)] truncate">
                Sign out
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* =========================================================
          DESKTOP SETTINGS LAYOUT (hidden md:block)
          ========================================================= */}
      <div className="hidden md:block space-y-6">
        <PageHeader
          title="Profile & Settings"
          description="Manage your account, appearance, security, and savings backups."
        />

        {/* Profile Overview Card */}
        <section className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-6 space-y-5">
          <div className="flex items-center gap-4">
            <UserAvatar
              src={user?.photoURL}
              name={user?.displayName}
              email={user?.email}
              className="h-16 w-16 rounded-full border border-[var(--color-border)]"
              fallbackClassName="bg-[var(--color-primary-light)] text-[22px] font-semibold text-[var(--color-primary)]"
            />

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-start gap-2 min-w-0">
                <h2 className="text-[20px] font-semibold leading-snug text-[var(--color-text)] [overflow-wrap:anywhere]">
                  {user?.displayName || 'WitSave365 Member'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setDisplayName(user?.displayName ?? '');
                    setDisplayNameError('');
                    setEditingName((prev) => !prev);
                  }}
                  aria-label="Edit display name"
                  aria-expanded={editingName}
                  title="Edit display name"
                  className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-primary)] transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="text-[14px] leading-snug text-[var(--color-text-secondary)] [overflow-wrap:anywhere]">
                {user?.email || user?.phoneNumber || 'Signed in'}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-[12px] text-[var(--color-text-muted)]">
                <span>Joined {createdLabel}</span>
                {connectedLabels.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-medium text-[var(--color-text-secondary)]"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => signOut()}
              className="shrink-0"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </Button>
          </div>

          {editingName && (
            <form
              onSubmit={handleSaveProfile}
              className="pt-4 border-t border-[var(--color-border)] flex flex-wrap items-end gap-3 max-w-lg"
            >
              <div className="flex-1 min-w-[200px]">
                <Input
                  label="Display name"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (displayNameError) setDisplayNameError('');
                  }}
                  maxLength={APP_CONFIG.maxDisplayNameLength}
                  error={displayNameError || undefined}
                  hint={`${displayName.length}/${APP_CONFIG.maxDisplayNameLength} characters`}
                  placeholder="Your name"
                  autoFocus
                />
              </div>
              <div className="flex items-center gap-2 shrink-0 sm:mb-5">
                <Button
                  variant="outline"
                  onClick={() => {
                    setDisplayName(user?.displayName ?? '');
                    setDisplayNameError('');
                    setEditingName(false);
                  }}
                  disabled={savingProfile}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={savingProfile}>
                  Save name
                </Button>
              </div>
            </form>
          )}
        </section>

      {/* Two-column Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Preferences & App */}
        <section className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-4 sm:p-6 space-y-5">
          <div className="space-y-0.5">
            <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Preferences</h2>
            <p className="text-[13px] text-[var(--color-text-muted)]">
              Choose your display currency and appearance.
            </p>
          </div>

          <div className="space-y-4">
            <Select
              label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              options={CURRENCY_OPTIONS.map((c) => ({ value: c.code, label: c.label }))}
            />

            <div className="space-y-1.5">
              <span className="block text-[14px] font-medium text-[var(--color-text)]">Theme</span>
              <div
                className="grid grid-cols-3 gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1"
                role="group"
                aria-label="Theme preference"
              >
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = theme === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTheme(opt.value)}
                      aria-pressed={active}
                      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-[6px] text-[13px] font-medium cursor-pointer ${
                        active
                          ? 'bg-[var(--color-background)] text-[var(--color-primary)] border border-[var(--color-border)]'
                          : 'text-[var(--color-text-secondary)] border border-transparent'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              onClick={handleSavePreferences}
              loading={savingPrefs}
              className="w-full sm:w-auto"
            >
              Save preferences
            </Button>
          </div>

          {/* App Install Status */}
          <div className="pt-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-[14px] font-medium text-[var(--color-text)] inline-flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                <span>WitSave365 App</span>
              </h3>
              <p className="text-[13px] text-[var(--color-text-muted)]">
                {isInstalled
                  ? 'Installed on this device.'
                  : isIosSafari
                    ? 'On Safari, tap Share then Add to Home Screen.'
                    : canInstall
                      ? 'Install for faster access and offline use.'
                      : 'Install from your browser menu anytime.'}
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
                className="w-full sm:w-auto shrink-0"
                onClick={async () => {
                  const outcome = await promptInstall();
                  if (outcome === 'accepted') {
                    toast.success('WitSave365 installed!');
                  }
                }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Install
              </Button>
            ) : null}
          </div>
        </section>

        {/* Security & Data Management */}
        <div className="space-y-6">
          {/* Security */}
          <section className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-4 sm:p-6 space-y-4">
            <div className="space-y-0.5">
              <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Account Security</h2>
              <p className="text-[13px] text-[var(--color-text-muted)]">
                Manage sign-in methods and your password.
              </p>
            </div>

            <div className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
              <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[var(--color-text)]">Google Account</p>
                  <p className="text-[12px] text-[var(--color-text-muted)]">
                    {hasGoogleProvider ? 'Connected for quick sign-in' : 'Not linked yet'}
                  </p>
                </div>
                {hasGoogleProvider ? (
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-success)] shrink-0">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Linked
                  </span>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLinkGoogle}
                    className="w-full sm:w-auto shrink-0"
                  >
                    Link Google
                  </Button>
                )}
              </div>

              {hasPasswordProvider && (
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--color-text)]">Password</p>
                    <p className="text-[12px] text-[var(--color-text-muted)]">
                      Update your email/password login credentials.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPasswordOpen(true)}
                    className="w-full sm:w-auto shrink-0"
                  >
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    Change
                  </Button>
                </div>
              )}
            </div>
          </section>

          {/* Backups & Data */}
          <section className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-4 sm:p-6 space-y-4">
            <div className="space-y-0.5">
              <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Backups &amp; Data</h2>
              <p className="text-[13px] text-[var(--color-text-muted)]">
                Export your challenges as JSON or restore from a previous backup.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                onClick={handleExportJson}
                loading={exportingJson}
                fullWidth
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Export JSON
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                fullWidth
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Import JSON
              </Button>
            </div>
          </section>
        </div>
      </div>

      {/* Danger Zone */}
      <section className="rounded-[8px] border border-[var(--color-danger)]/35 bg-[var(--color-danger-light)]/25 p-4 sm:p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldAlert
            className="h-5 w-5 text-[var(--color-danger)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <h2 className="text-[16px] font-semibold text-[var(--color-text)]">Danger Zone</h2>
            <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
              Deleting challenge data removes {APP_CONFIG.name} records only. Deleting your
              authentication account may also affect other {APP_CONFIG.parentBrand} apps sharing
              this login.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Button
            variant="outline"
            className="w-full sm:w-auto text-[var(--color-danger)] border-[var(--color-danger)]"
            onClick={() => setDeleteDataOpen(true)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete challenge data
          </Button>
          <Button
            variant="danger"
            className="w-full sm:w-auto"
            onClick={() => setDeleteAccountOpen(true)}
          >
            Delete account
          </Button>
        </div>
      </section>
      </div>

      {/* Mobile Manage Profile Dialog */}
      <Dialog
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Manage Profile"
        description="Update your display name and review account details."
        maxWidth="sm"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center gap-3">
            <UserAvatar
              src={user?.photoURL}
              name={user?.displayName}
              email={user?.email}
              className="h-12 w-12 rounded-full border border-[var(--color-border)]"
              fallbackClassName="bg-[var(--color-primary-light)] text-[18px] font-semibold text-[var(--color-primary)]"
            />
            <div className="min-w-0">
              <p className="text-[14px] font-medium leading-snug text-[var(--color-text)] [overflow-wrap:anywhere]">
                {user?.email || user?.phoneNumber || 'Signed in'}
              </p>
              <p className="text-[12px] text-[var(--color-text-muted)]">Joined {createdLabel}</p>
            </div>
          </div>
          <Input
            label="Display name"
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              if (displayNameError) setDisplayNameError('');
            }}
            maxLength={APP_CONFIG.maxDisplayNameLength}
            error={displayNameError || undefined}
            hint={`${displayName.length}/${APP_CONFIG.maxDisplayNameLength} characters`}
            placeholder="Your name"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setDisplayName(user?.displayName ?? '');
                setDisplayNameError('');
                setProfileOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={savingProfile}>
              Save
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Mobile Password & Security Dialog */}
      <Dialog
        open={securityOpen}
        onClose={() => setSecurityOpen(false)}
        title="Password & Security"
        description="Connected sign-in providers and password settings."
        maxWidth="sm"
      >
        <div className="divide-y divide-[var(--color-border)]">
          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-medium text-[var(--color-text)]">Google Account</p>
              <p className="text-[12px] text-[var(--color-text-muted)]">
                {hasGoogleProvider ? 'Connected' : 'Not linked'}
              </p>
            </div>
            {hasGoogleProvider ? (
              <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-success)]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Linked
              </span>
            ) : (
              <Button variant="outline" size="sm" onClick={handleLinkGoogle}>
                Link
              </Button>
            )}
          </div>
          {hasPasswordProvider && (
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-medium text-[var(--color-text)]">Password</p>
                <p className="text-[12px] text-[var(--color-text-muted)]">Update login password</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSecurityOpen(false);
                  setPasswordOpen(true);
                }}
              >
                Change
              </Button>
            </div>
          )}
        </div>
      </Dialog>

      {/* Mobile Currency Dialog */}
      <Dialog
        open={currencyOpen}
        onClose={() => setCurrencyOpen(false)}
        title="Currency"
        description="Choose the currency used for savings calculations."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <Select
            label="Display currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            options={CURRENCY_OPTIONS.map((c) => ({ value: c.code, label: c.label }))}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCurrencyOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSavePreferences} loading={savingPrefs}>
              Save
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Mobile Theme Dialog */}
      <Dialog
        open={themeOpen}
        onClose={() => setThemeOpen(false)}
        title="Theme"
        description="Choose your preferred appearance."
        maxWidth="sm"
      >
        <div className="space-y-2">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => void handleSelectTheme(opt.value)}
                className={`flex w-full items-center justify-between rounded-[8px] border px-4 py-3 text-[14px] font-medium cursor-pointer ${
                  active
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)]/50 text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] text-[var(--color-text)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {opt.label}
                </span>
                {active && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog
        open={passwordOpen}
        onClose={() => {
          setPasswordOpen(false);
          passwordForm.reset();
        }}
        title="Change password"
        description="Enter your current password and choose a new password."
        maxWidth="sm"
      >
        <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)} className="space-y-3.5">
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            maxLength={APP_CONFIG.maxPasswordLength}
            error={passwordForm.formState.errors.currentPassword?.message}
            {...passwordForm.register('currentPassword')}
          />
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            maxLength={APP_CONFIG.maxPasswordLength}
            error={passwordForm.formState.errors.newPassword?.message}
            {...passwordForm.register('newPassword')}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            maxLength={APP_CONFIG.maxPasswordLength}
            error={passwordForm.formState.errors.confirmPassword?.message}
            {...passwordForm.register('confirmPassword')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setPasswordOpen(false);
                passwordForm.reset();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={passwordForm.formState.isSubmitting}>
              Update password
            </Button>
          </div>
        </form>
      </Dialog>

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
              autoComplete="current-password"
              maxLength={APP_CONFIG.maxPasswordLength}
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
