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
  Briefcase,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';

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

  if (!details) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="p-8 text-center">
          <CardTitle>Unable to fetch stock data</CardTitle>
          <CardDescription>
            There was an issue fetching data for {ticker}. The API source might be temporarily unavailable.
          </CardDescription>
        </Card>
      </div>
    );
  }

  const { priceInfo, quote, overview } = details;
  const isPositive = priceInfo.change > 0;
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight font-headline sm:text-3xl">
            {overview.Symbol}
            <span
              className={cn(
                'ml-3 text-2xl',
                isPositive ? 'text-green-600' : 'text-red-600'
              )}
            >
              {isPositive ? <TrendingUp className="inline-block h-7 w-7" /> : <TrendingDown className="inline-block h-7 w-7" />}
            </span>
          </h2>
          <p className="text-muted-foreground">{overview.Name}</p>
          <div className="mt-2 space-y-1 text-sm text-muted-foreground">
            <div>GTT order: {quote['10. variation (GTT)']}</div>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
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
          value={`₹${priceInfo.high} / ₹${priceInfo.low}`}
          icon={Activity}
          isPositive={isPositive}
        />
        <StockSummaryCard
          title="52W High"
          value={`₹${overview['52WeekHigh']}`}
          icon={ArrowUp}
          change={`on ${format(new Date(), 'dd MMM yyyy')}`}
        />
        <StockSummaryCard
          title="52W Low"
          value={`₹${overview['52WeekLow']}`}
          icon={ArrowDown}
          change={`on ${format(new Date(), 'dd MMM yyyy')}`}
        />
        <StockSummaryCard
          title="Industry"
          value={overview.Industry}
          icon={Briefcase}
        />
      </div>
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Price History (1M)</CardTitle>
            <CardDescription>
              Closing price and volume over the last month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<ChartFallback />}>
                <Chart ticker={ticker} />
            </Suspense>
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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
