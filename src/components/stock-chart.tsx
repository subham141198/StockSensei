'use client';

import { format, isValid } from 'date-fns';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';

interface StockData {
  date: string;
  close: number;
}

export function StockChart({ data }: { data: StockData[] }) {
  const chartData = data
    .map((item) => ({
      date: new Date(item.date),
      close: item.close,
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <ChartContainer config={{}} className="h-[400px] w-full">
        <ResponsiveContainer>
            <AreaChart data={chartData}>
            <defs>
                <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0.1} />
                </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
                dataKey="date"
                tickFormatter={(value) => format(value, 'MMM yy')}
                tickLine={false}
                axisLine={false}
                padding={{ left: 20, right: 20 }}
            />
            <YAxis
                domain={['dataMin', 'dataMax']}
                tickFormatter={(value) => `₹${value}`}
                tickLine={false}
                axisLine={false}
                width={60}
            />
            <Tooltip
                content={
                <ChartTooltipContent
                    formatter={(value, name) => (
                    <>
                        <div className="font-semibold">
                        {name === 'close'
                            ? `₹${Number(value).toLocaleString('en-IN')}`
                            : value}
                        </div>
                    </>
                    )}
                    labelFormatter={(label) => {
                      const date = new Date(label);
                      return isValid(date) ? format(date, 'PP') : label;
                    }}
                    indicator="dot"
                />
                }
            />
            <Area
                dataKey="close"
                type="monotone"
                fill="url(#colorClose)"
                stroke="var(--color-chart-1)"
                strokeWidth={2}
                dot={false}
            />
            </AreaChart>
        </ResponsiveContainer>
    </ChartContainer>
  );
}
