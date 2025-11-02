import { generateBuySellSignals } from '@/ai/flows/generate-buy-sell-signals';
import { getStockHistoricalData } from '@/lib/nse';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';
import { Lightbulb } from 'lucide-react';

export async function BuySellSignal({ ticker }: { ticker: string }) {
  let signalData;
  try {
    const historicalData = await getStockHistoricalData(ticker);
    if (!historicalData || historicalData.length === 0) {
      return null;
    }
    console.log("Historical Data Json",historicalData);
    const historicalDataString = JSON.stringify(historicalData.slice(0, 50)); // Use recent data for signal
    signalData = await generateBuySellSignals({
      ticker,
      historicalData: historicalDataString,
    });
  } catch (e) {
    console.error("Failed to generate buy/sell signal", e);
    return null;
  }

  const { signal, reason } = signalData;

  const getSignalVariant = (sig: string) => {
    switch (sig.toUpperCase()) {
      case 'BUY':
        return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800';
      case 'SELL':
        return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700/50 dark:text-gray-300 dark:border-gray-600';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Lightbulb className="text-primary h-5 w-5" />
            <span>AI Buy/Sell Signal</span>
        </CardTitle>
        <CardDescription>Powered by technical analysis of historical data.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Signal:</span>
            <Badge
                variant="outline"
                className={cn('text-lg font-bold', getSignalVariant(signal))}
            >
                {signal.toUpperCase()}
            </Badge>
        </div>
        <div>
            <h4 className="font-semibold mb-1">Reasoning:</h4>
            <p className="text-sm text-muted-foreground">{reason}</p>
        </div>
      </CardContent>
    </Card>
  );
}
