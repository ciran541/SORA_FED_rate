import { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RateDataPoint, initialData, chartColors, RateKey } from '@/data/interestRatesData';
import { AddDataModal } from './AddDataModal';
import { StatCard } from './StatCard';
import { RateToggleButton } from './RateToggleButton';

type TimeRange = 'all' | '5years' | '3years' | '1year' | '6months';

interface VisibleLines {
  SORA: boolean;
  'Compound SORA 1M': boolean;
  'Compound SORA 3M': boolean;
  'Fed Fund': boolean;
}

export function InterestRatesChart() {
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [data, setData] = useState<RateDataPoint[]>(initialData);
  const [visibleLines, setVisibleLines] = useState<VisibleLines>({
    SORA: true,
    'Compound SORA 1M': true,
    'Compound SORA 3M': true,
    'Fed Fund': true,
  });

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      const parseDate = (d: string) => {
        const [month, , year] = d.split('/');
        return new Date(parseInt(year), parseInt(month) - 1, 1);
      };
      return parseDate(a.month).getTime() - parseDate(b.month).getTime();
    });
  }, [data]);

  const filteredData = useMemo(() => {
    const now = new Date('11/1/2025');
    let cutoffDate: Date | null = null;

    switch (timeRange) {
      case '5years':
        cutoffDate = new Date(now);
        cutoffDate.setFullYear(now.getFullYear() - 5);
        break;
      case '3years':
        cutoffDate = new Date(now);
        cutoffDate.setFullYear(now.getFullYear() - 3);
        break;
      case '1year':
        cutoffDate = new Date(now);
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
      case '6months':
        cutoffDate = new Date(now);
        cutoffDate.setMonth(now.getMonth() - 6);
        break;
      default:
        return sortedData;
    }

    return sortedData.filter((d) => {
      const [month, , year] = d.month.split('/');
      const date = new Date(parseInt(year), parseInt(month) - 1, 1);
      return date >= cutoffDate!;
    });
  }, [sortedData, timeRange]);

  const stats = useMemo(() => {
    if (filteredData.length === 0) return null;

    const latest = filteredData[filteredData.length - 1];
    const first = filteredData[0];
    const soraValues = filteredData.map((d) => d.SORA);
    const minSora = Math.min(...soraValues);
    const maxSora = Math.max(...soraValues);
    const soraChange = latest.SORA - first.SORA;

    return { latest, first, minSora, maxSora, soraChange };
  }, [filteredData]);

  const toggleLine = (name: RateKey) => {
    setVisibleLines((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleAddData = (newData: RateDataPoint) => {
    setData((prev) => [...prev, newData]);
  };

  const existingMonths = data.map((d) => d.month);



  return (
    <div className="w-full min-h-screen gradient-bg p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto bg-card rounded-2xl shadow-xl p-4 md:p-6 animate-scale-in">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4 mb-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-6">
              <img
                src="/logo.png"
                alt="Logo"
                className="w-24 h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 xl:w-40 xl:h-40 object-contain"
              />
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
                Interest Rates Over Time
              </h1>
            </div>
            <p className="text-muted-foreground ml-28 md:ml-36 lg:ml-40 xl:ml-44">
              SORA & Fed Fund Rates • October 2005 – Present
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <AddDataModal onAddData={handleAddData} existingMonths={existingMonths} />
            <div className="w-full sm:w-56">
              <Select value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select time range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time (2005–2025)</SelectItem>
                  <SelectItem value="5years">Last 5 Years</SelectItem>
                  <SelectItem value="3years">Last 3 Years</SelectItem>
                  <SelectItem value="1year">Last 1 Year</SelectItem>
                  <SelectItem value="6months">Last 6 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Toggle Buttons */}
        <div className="flex flex-wrap gap-3 mb-6">
          {(Object.keys(chartColors) as RateKey[]).map((name) => (
            <RateToggleButton
              key={name}
              name={name}
              color={chartColors[name]}
              active={visibleLines[name]}
              onClick={() => toggleLine(name)}
            />
          ))}
        </div>

        {/* Chart */}
        <div className="h-[400px] md:h-[500px] relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none z-0">
            <div className="flex flex-col items-center">
              <img src="/logo.png" alt="Watermark" className="w-48 h-48 md:w-64 md:h-64 object-contain grayscale" />
              <span className="text-4xl md:text-6xl font-bold text-foreground mt-4">TLC</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                minTickGap={30}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                label={{
                  value: 'Rate (%)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: 'hsl(var(--muted-foreground))',
                }}
                tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
              />
              <Legend />
              {visibleLines.SORA && (
                <Line
                  type="monotone"
                  dataKey="SORA"
                  stroke={chartColors.SORA}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              )}
              {visibleLines['Compound SORA 1M'] && (
                <Line
                  type="monotone"
                  dataKey="Compound SORA 1M"
                  stroke={chartColors['Compound SORA 1M']}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              )}
              {visibleLines['Compound SORA 3M'] && (
                <Line
                  type="monotone"
                  dataKey="Compound SORA 3M"
                  stroke={chartColors['Compound SORA 3M']}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              )}
              {visibleLines['Fed Fund'] && (
                <Line
                  type="monotone"
                  dataKey="Fed Fund"
                  stroke={chartColors['Fed Fund']}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <StatCard
              title="Latest SORA"
              value={`${stats.latest.SORA.toFixed(4)}%`}
              subtitle={stats.latest.month}
              variant="blue"
            />
            <StatCard
              title="Latest Compound 1M"
              value={`${stats.latest['Compound SORA 1M'].toFixed(4)}%`}
              subtitle={stats.latest.month}
              variant="green"
            />
            <StatCard
              title="Latest Compound 3M"
              value={`${stats.latest['Compound SORA 3M'].toFixed(4)}%`}
              subtitle={stats.latest.month}
              variant="amber"
            />
            <StatCard
              title="Latest Fed Fund"
              value={`${stats.latest['Fed Fund'].toFixed(2)}%`}
              subtitle={stats.latest.month}
              variant="red"
            />

            <StatCard title="SORA Range (Period)" value="" variant="slate" className="sm:col-span-2">
              <div className="flex items-center gap-4">
                <div>
                  <div className="text-xs text-muted-foreground">Min</div>
                  <div className="text-xl font-bold font-mono text-foreground">
                    {stats.minSora.toFixed(4)}%
                  </div>
                </div>
                <div className="text-muted-foreground">→</div>
                <div>
                  <div className="text-xs text-muted-foreground">Max</div>
                  <div className="text-xl font-bold font-mono text-foreground">
                    {stats.maxSora.toFixed(4)}%
                  </div>
                </div>
              </div>
            </StatCard>

            <StatCard
              title="SORA Change"
              value={`${stats.soraChange >= 0 ? '+' : ''}${stats.soraChange.toFixed(4)}%`}
              subtitle={`From ${stats.first.month} to ${stats.latest.month}`}
              variant="purple"
              className="sm:col-span-2"
            />
          </div>
        )}

        {/* Data Count */}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          Showing {filteredData.length} data points • Total entries: {data.length}
        </div>
      </div>
    </div>
  );
}
