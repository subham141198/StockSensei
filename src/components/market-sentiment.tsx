import { getMarketSentiment } from '@/ai/flows/display-market-sentiment';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';
import { MessageCircleHeart } from 'lucide-react';

export async function MarketSentiment({ ticker }: { ticker: string }) {
  let sentimentData;
  try {
    sentimentData = await getMarketSentiment({ ticker });
  } catch (e) {
    console.error("Failed to get market sentiment", e);
    return null;
  }

  const { sentiment, summary } = sentimentData;

  const getSentimentVariant = (s: string) => {
    switch (s.toLowerCase()) {
      case 'bullish':
        return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800';
      case 'bearish':
        return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700/50 dark:text-gray-300 dark:border-gray-600';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <MessageCircleHeart className="text-accent h-5 w-5" />
            <span>AI Market Sentiment</span>
        </CardTitle>
        <CardDescription>Analysis of news and social media.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Sentiment:</span>
            <Badge
                variant="outline"
                className={cn('text-lg font-bold capitalize', getSentimentVariant(sentiment))}
            >
                {sentiment}
            </Badge>
        </div>
        <div>
            <h4 className="font-semibold mb-1">Summary:</h4>
            <p className="text-sm text-muted-foreground">{summary}</p>
        </div>
      </CardContent>
    </Card>
  );
}
