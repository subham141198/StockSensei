import { Suspense } from 'react';
import { getStockDetails, getStockHistoricalData } from '@/lib/nse';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { StockSummaryCard } from './stock-summary-card';
import { StockChart } from './stock-chart';
import { MarketSentiment } from './market-sentiment';
import { BuySellSignal } from './buy-sell-signal';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  BadgePercent,
  Calendar,
  DollarSign,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';

async function Chart({ ticker }: { ticker: string }) {
  const history = await getStockHistoricalData(ticker);
  if (!history || history.length === 0) {
    return <div className="flex h-[400px] items-center justify-center text-muted-foreground">No historical data available.</div>;
  }
  return <StockChart data={history} />;
}

function ChartFallback() {
    return <Skeleton className="h-[400px] rounded-lg" />;
}

function AIFallback() {
    return <Skeleton className="h-[232px] rounded-lg" />;
}

export async function StockDetails({ ticker }: { ticker: string }) {
  const details = await getStockDetails(ticker);

  const { info, priceInfo, metadata } = details;
  const isPositive = priceInfo.change > 0;
  const riskZone = isPositive ? 'green' : 'red';
  const marketCapValue = typeof info.marketCap === 'string' ? parseFloat(info.marketCap.replace(/,/g, '')) : info.marketCap;
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight font-headline sm:text-3xl">
            {metadata.symbol}
            <span
              className={cn(
                'ml-3 text-2xl',
                isPositive ? 'text-green-600' : 'text-red-600'
              )}
            >
              {isPositive ? <TrendingUp className="inline-block h-7 w-7" /> : <TrendingDown className="inline-block h-7 w-7" />}
            </span>
          </h2>
          <p className="text-muted-foreground">{info.companyName}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold">
            ₹{priceInfo.lastPrice.toLocaleString('en-IN')}
          </p>
          <p
            className={cn(
              'text-sm font-medium',
              isPositive ? 'text-green-600' : 'text-red-600'
            )}
          >
            {isPositive ? '+' : ''}
            {priceInfo.change.toFixed(2)} ({priceInfo.pChange.toFixed(2)}%)
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StockSummaryCard
          title="Day's High / Low"
          value={`₹${priceInfo.intraDayHighLow.max} / ₹${priceInfo.intraDayHighLow.min}`}
          icon={Activity}
          change={riskZone === 'green' ? 'In Green Zone' : 'In Red Zone'}
          isPositive={isPositive}
        />
        <StockSummaryCard
          title="52-Week High"
          value={`₹${priceInfo.weekHighLow.max}`}
          icon={ArrowUp}
          change={`on ${format(new Date(priceInfo.weekHighLow.maxDate), 'dd MMM yyyy')}`}
        />
        <StockSummaryCard
          title="52-Week Low"
          value={`₹${priceInfo.weekHighLow.min}`}
          icon={ArrowDown}
          change={`on ${format(new Date(priceInfo.weekHighLow.minDate), 'dd MMM yyyy')}`}
        />
        <StockSummaryCard
          title="Market Cap"
          value={`₹${(marketCapValue / 100).toFixed(2)} Cr`}
          icon={DollarSign}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Price History (1Y)</CardTitle>
            <CardDescription>
              Closing price over the last year.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<ChartFallback />}>
                <Chart ticker={ticker} />
            </Suspense>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
            <Suspense fallback={<AIFallback />}>
                <MarketSentiment ticker={ticker} />
            </Suspense>
            <Suspense fallback={<AIFallback />}>
                <BuySellSignal ticker={ticker} />
            </Suspense>
        </div>
      </div>
    </div>
  );
}