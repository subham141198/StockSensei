'use client';

import { format, isValid, parseISO } from 'date-fns';
import {
  Area,
  Bar,
  ComposedChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';

interface StockData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export function StockChart({ data }: { data: StockData[] }) {
  if (!data || data.length === 0) {
    return <div className="flex h-[400px] items-center justify-center text-muted-foreground">No historical data available.</div>;
  }
  
  const chartData = data
    .filter(item => item.date && typeof item.date === 'string' && isValid(parseISO(item.date))) // Ensure date is a valid string
    .map((item) => ({
      ...item,
      date: parseISO(item.date),
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

    const formatBillion = (value: number) => {
        if (value >= 1_000_000_000) {
            return `${(value / 1_000_000_000).toFixed(2)}B`;
        }
        if (value >= 1_000_000) {
            return `${(value / 1_000_000).toFixed(2)}M`;
        }
        if (value >= 1_000) {
            return `${(value / 1_000).toFixed(2)}K`;
        }
        return value.toString();
    }

  if (!chartData || chartData.length === 0) {
    return <div className="flex h-[400px] items-center justify-center text-muted-foreground">No valid historical data available to display.</div>;
  }

  return (
    <ChartContainer 
        config={{
            close: { label: 'Close', color: 'hsl(var(--chart-1))' },
            open: { label: 'Open' },
            high: { label: 'High' },
            low: { label: 'Low' },
            volume: { label: 'Volume', type: 'bar', color: 'hsl(var(--chart-2))' },
        }}
        className="h-[400px] w-full"
    >
        <ResponsiveContainer>
            <ComposedChart data={chartData}>
                <defs>
                    <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-close)" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="var(--color-close)" stopOpacity={0.1} />
                    </linearGradient>
                     <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-volume)" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="var(--color-volume)" stopOpacity={0.1} />
                    </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                    dataKey="date"
                    tickFormatter={(value) => {
                        if (isValid(value)) {
                            return format(value, 'MMM yy');
                        }
                        return '';
                    }}
                    tickLine={false}
                    axisLine={false}
                    padding={{ left: 20, right: 20 }}
                />
                <YAxis
                    yAxisId="left"
                    domain={['dataMin', 'dataMax']}
                    tickFormatter={(value) => `₹${value}`}
                    tickLine={false}
                    axisLine={false}
                    width={60}
                />
                <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={['dataMin', 'dataMax']}
                    tickFormatter={formatBillion}
                    tickLine={false}
                    axisLine={false}
                    width={60}
                />
                <Tooltip
                    content={
                    <ChartTooltipContent
                        formatter={(value, name) => {
                            if (typeof value !== 'number') return value;
                            if (name === 'volume') return formatBillion(value);
                            return `₹${value.toLocaleString('en-IN', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}`;
                        }}
                        labelFormatter={(label, payload) => {
                            if (payload?.[0]?.payload?.date && isValid(payload[0].payload.date)) {
                                return format(payload[0].payload.date, 'PP');
                            }
                            return label;
                        }}
                        indicator="dot"
                    />
                    }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Area
                    yAxisId="left"
                    dataKey="close"
                    type="monotone"
                    fill="url(#colorClose)"
                    stroke="var(--color-close)"
                    strokeWidth={2}
                    dot={false}
                />
                <Bar yAxisId="right" dataKey="volume" fill="url(#colorVolume)" radius={4} />
            </ComposedChart>
        </ResponsiveContainer>
    </ChartContainer>
  );
}