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
  ShieldCheck,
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

  const { info, priceInfo, metadata } = details;
  const isPositive = priceInfo.change > 0;
  const riskZone = isPositive ? 'green' : 'red';
  const marketCapValue = typeof info.marketCap === 'string' ? parseFloat(info.marketCap.replace(/,/g, '')) : info.marketCap;
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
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
           <div className="mt-2 text-xs text-muted-foreground space-y-1">
              <div className='flex items-center gap-2'>
                <ArrowUp className="h-3 w-3 text-green-500" />
                <span>52W High: <b>₹{priceInfo.weekHighLow.max}</b> on {format(new Date(priceInfo.weekHighLow.maxDate), 'dd MMM yyyy')}</span>
              </div>
              <div className='flex items-center gap-2'>
                <ArrowDown className="h-3 w-3 text-red-500" />
                <span>52W Low: <b>₹{priceInfo.weekHighLow.min}</b> on {format(new Date(priceInfo.weekHighLow.minDate), 'dd MMM yyyy')}</span>
              </div>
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
          value={`₹${priceInfo.intraDayHighLow.max} / ₹${priceInfo.intraDayHighLow.min}`}
          icon={Activity}
          change={riskZone === 'green' ? 'In Green Zone' : 'In Red Zone'}
          isPositive={isPositive}
        />
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">GTT Status</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Badge className="text-sm bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800" variant="outline">
              Stock in green zone
            </Badge>
          </CardContent>
        </Card>
        <StockSummaryCard
          title="Market Cap"
          value={`₹${(marketCapValue / 100).toFixed(2)} Cr`}
          icon={DollarSign}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Price History (1Y)</CardTitle>
          <CardDescription>
            Closing price and volume over the last year.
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
  );
}