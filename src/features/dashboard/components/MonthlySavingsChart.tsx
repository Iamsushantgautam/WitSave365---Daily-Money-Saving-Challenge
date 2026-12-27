import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CurrencyCode, MonthlySummaryItem } from '@/types';
import { formatCurrency, fromPaise, toPaise } from '@/utils/currency';

export interface MonthlySavingsChartProps {
  data: MonthlySummaryItem[];
  currency: CurrencyCode;
  height?: number;
}

export function MonthlySavingsChart({
  data,
  currency,
  height = 260,
}: MonthlySavingsChartProps) {
  const chartData = data.map((m) => ({
    label: m.label,
    Target: Number(fromPaise(m.targetAmount).toFixed(2)),
    Actual: Number(fromPaise(m.actualAmount).toFixed(2)),
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center border-y border-[var(--color-border)] text-[13px] text-[var(--color-text-muted)]">
        No monthly data yet.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
              formatCurrency(toPaise(v), currency, { compact: true })
            }
          />
          <Tooltip
            cursor={{ fill: 'var(--color-surface-hover)' }}
            contentStyle={{
              backgroundColor: 'var(--color-background)',
              borderColor: 'var(--color-border)',
              borderRadius: '6px',
              fontSize: '12px',
              color: 'var(--color-text)',
            }}
            formatter={(value: unknown) =>
              formatCurrency(toPaise(Number(value) || 0), currency)
            }
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Bar dataKey="Target" fill="var(--color-chart-target)" radius={[3, 3, 0, 0]} maxBarSize={28} />
          <Bar dataKey="Actual" fill="var(--color-chart-actual)" radius={[3, 3, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
