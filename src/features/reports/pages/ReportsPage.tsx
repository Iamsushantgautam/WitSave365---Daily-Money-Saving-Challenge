import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileSpreadsheet, Printer, Target } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { SectionHeader } from '@/components/common/SectionHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useWorkspace } from '@/features/challenges/hooks/useWorkspace';
import { useAuth } from '@/hooks/useAuth';
import {
  exportChallengeCsv,
  exportChallengeExcel,
  printSavingsReport,
} from '@/lib/export/exporters';
import { formatCurrency, fromPaise, toPaise } from '@/utils/currency';
import { computeMonthlySummaries } from '@/utils/calculations';
import { usePageMeta } from '@/utils/seo';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const MonthlySavingsChart = lazy(() =>
  import('@/features/dashboard/components/MonthlySavingsChart').then((m) => ({
    default: m.MonthlySavingsChart,
  }))
);

export function ReportsPage() {
  usePageMeta({ title: 'Reports & Analytics — WitSave365', noIndex: true });
  const { preferences } = useAuth();
  const {
    challenges,
    activeChallenge,
    selectChallenge,
    days,
    summary,
    loadingChallenges,
    loadingSavings,
  } = useWorkspace();

  const [periodView, setPeriodView] = useState<'monthly' | 'yearly'>('monthly');
  const [rangeFilter, setRangeFilter] = useState<'all' | 'past90' | 'ytd'>('all');
  const [exportingExcel, setExportingExcel] = useState(false);

  const filteredDays = useMemo(() => {
    if (rangeFilter === 'all') return days;
    if (rangeFilter === 'ytd') {
      const year = String(new Date().getFullYear());
      return days.filter((d) => d.date.startsWith(year));
    }
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 90);
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    return days.filter((d) => d.date >= cutoffStr);
  }, [days, rangeFilter]);

  const monthlyData = useMemo(() => computeMonthlySummaries(filteredDays), [filteredDays]);

  const yearlyData = useMemo(() => {
    const map = new Map<string, { year: string; target: number; actual: number; completed: number; missed: number }>();
    for (const d of filteredDays) {
      const year = d.date.slice(0, 4);
      const bucket = map.get(year) ?? { year, target: 0, actual: 0, completed: 0, missed: 0 };
      bucket.target += d.targetAmount;
      bucket.actual += d.actualAmount;
      if (d.status === 'completed' || d.status === 'extra') bucket.completed += 1;
      if (d.status === 'missed') bucket.missed += 1;
      map.set(year, bucket);
    }
    return Array.from(map.values());
  }, [filteredDays]);

  const cumulativeSeries = useMemo(() => {
    let runningTarget = 0;
    let runningActual = 0;
    return monthlyData.map((m) => {
      runningTarget += m.targetAmount;
      runningActual += m.actualAmount;
      return {
        label: m.label,
        Target: Number(fromPaise(runningTarget).toFixed(2)),
        Actual: Number(fromPaise(runningActual).toFixed(2)),
      };
    });
  }, [monthlyData]);

  const bestMonth = useMemo(() => {
    if (monthlyData.length === 0) return null;
    const sorted = [...monthlyData].sort((a, b) => b.actualAmount - a.actualAmount);
    return sorted[0] && sorted[0].actualAmount > 0 ? sorted[0] : null;
  }, [monthlyData]);

  const handleExcelExport = async () => {
    if (!activeChallenge) return;
    setExportingExcel(true);
    try {
      await exportChallengeExcel(activeChallenge, days, monthlyData, preferences.currency);
      toast.success('Excel report downloaded.');
    } catch {
      toast.error('Could not generate Excel export.');
    } finally {
      setExportingExcel(false);
    }
  };

  if (loadingChallenges) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (!activeChallenge || !summary) {
    return (
      <div className="space-y-4">
        <PageHeader title="Reports" description="Monthly and annual savings insights." />
        <EmptyState
          icon={Target}
          title="No challenge data to report"
          description="Create a challenge and log a few days to unlock savings analytics."
          action={
            <Link to="/app/challenges">
              <Button>Go to Challenges</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const consistencyPct = (() => {
    const elapsed = summary.completedDays + summary.extraDays + summary.partialDays + summary.missedDays;
    if (elapsed === 0) return 0;
    return Math.round(((summary.completedDays + summary.extraDays + summary.partialDays) / elapsed) * 100);
  })();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description={`${activeChallenge.name} · Target vs actual savings breakdown`}
        actions={
          <div className="no-print flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                exportChallengeCsv(activeChallenge, days, preferences.currency);
                toast.success('CSV exported.');
              }}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              loading={exportingExcel}
              onClick={handleExcelExport}
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Excel
            </Button>
            <Button variant="outline" size="sm" onClick={printSavingsReport}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / PDF
            </Button>
          </div>
        }
      />

      {/* Filter Bar */}
      <div className="no-print flex flex-wrap items-end gap-3">
        {challenges.length > 1 && (
          <div className="min-w-[200px]">
            <Select
              label="Challenge"
              value={activeChallenge.id}
              onChange={(e) => selectChallenge(e.target.value)}
              options={challenges.map((c) => ({ value: c.id, label: c.name }))}
            />
          </div>
        )}
        <div className="min-w-[160px]">
          <Select
            label="Date range"
            value={rangeFilter}
            onChange={(e) => setRangeFilter(e.target.value as 'all' | 'past90' | 'ytd')}
            options={[
              { value: 'all', label: 'Full challenge' },
              { value: 'ytd', label: 'Current year' },
              { value: 'past90', label: 'Last 90 days' },
            ]}
          />
        </div>
        <div className="min-w-[140px]">
          <Select
            label="Summary view"
            value={periodView}
            onChange={(e) => setPeriodView(e.target.value as 'monthly' | 'yearly')}
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly' },
            ]}
          />
        </div>
      </div>

      {/* Key Metrics Strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 border-y border-[var(--color-border)] divide-y md:divide-y-0 md:divide-x divide-[var(--color-border)]">
        <div className="py-3 pr-4 md:px-4 md:first:pl-0">
          <p className="text-[12px] text-[var(--color-text-muted)]">Saving Consistency</p>
          <p className="text-[20px] font-semibold tabular-nums text-[var(--color-text)]">
            {consistencyPct}%
          </p>
        </div>
        <div className="py-3 pl-4 md:px-4">
          <p className="text-[12px] text-[var(--color-text-muted)]">Average Saved Day</p>
          <p className="text-[20px] font-semibold tabular-nums text-[var(--color-text)]">
            {formatCurrency(summary.averageDailySaved, preferences.currency)}
          </p>
        </div>
        <div className="py-3 pr-4 md:px-4">
          <p className="text-[12px] text-[var(--color-text-muted)]">Best Month</p>
          <p className="text-[20px] font-semibold text-[var(--color-text)]">
            {bestMonth ? bestMonth.label : '—'}
          </p>
        </div>
        <div className="py-3 pl-4 md:pl-4">
          <p className="text-[12px] text-[var(--color-text-muted)]">Completed / Missed</p>
          <p className="text-[20px] font-semibold tabular-nums text-[var(--color-text)]">
            {summary.completedDays + summary.extraDays} / {summary.missedDays}
          </p>
        </div>
      </section>

      {loadingSavings ? (
        <Skeleton className="h-[260px] w-full" />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section>
            <SectionHeader
              title="Target vs Actual Savings"
              description="Monthly deposit comparison."
            />
            <Suspense fallback={<Skeleton className="h-[260px] w-full" />}>
              <MonthlySavingsChart data={monthlyData} currency={preferences.currency} />
            </Suspense>
          </section>

          <section>
            <SectionHeader
              title="Cumulative Savings"
              description="Running total against your planned curve."
            />
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cumulativeSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-chart-grid)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    axisLine={{ stroke: 'var(--color-border)' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                    tickFormatter={(v: number) =>
                      formatCurrency(toPaise(v), preferences.currency, { compact: true })
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-background)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                    formatter={(value: unknown) =>
                      formatCurrency(toPaise(Number(value) || 0), preferences.currency)
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="Target"
                    stroke="var(--color-chart-target)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="Actual"
                    stroke="var(--color-chart-actual)"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}

      {/* Breakdown Table */}
      <section className="pt-2 border-t border-[var(--color-border)]">
        <SectionHeader
          title={periodView === 'monthly' ? 'Monthly Summary' : 'Annual Summary'}
        />
        <div className="data-table-wrap">
          {periodView === 'monthly' ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Target</th>
                  <th>Actual Saved</th>
                  <th>Completion</th>
                  <th>Completed</th>
                  <th>Partial</th>
                  <th>Missed</th>
                </tr>
              </thead>
              <tbody>
                {monthlyData.map((m) => (
                  <tr key={m.monthId}>
                    <td className="font-medium whitespace-nowrap">{m.label}</td>
                    <td className="tabular-nums">{formatCurrency(m.targetAmount, preferences.currency)}</td>
                    <td className="tabular-nums font-medium">{formatCurrency(m.actualAmount, preferences.currency)}</td>
                    <td className="tabular-nums">{m.completionPercent.toFixed(1)}%</td>
                    <td className="tabular-nums">{m.completedDays}</td>
                    <td className="tabular-nums">{m.partialDays}</td>
                    <td className="tabular-nums">{m.missedDays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Target</th>
                  <th>Actual Saved</th>
                  <th>Completed Days</th>
                  <th>Missed Days</th>
                </tr>
              </thead>
              <tbody>
                {yearlyData.map((y) => (
                  <tr key={y.year}>
                    <td className="font-medium">{y.year}</td>
                    <td className="tabular-nums">{formatCurrency(y.target, preferences.currency)}</td>
                    <td className="tabular-nums font-medium">{formatCurrency(y.actual, preferences.currency)}</td>
                    <td className="tabular-nums">{y.completed}</td>
                    <td className="tabular-nums">{y.missed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
