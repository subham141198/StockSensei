'use server';

/**
 * @fileOverview Retrieves and analyzes market sentiment for a given stock.
 *
 * - getMarketSentiment -  Fetches news and social media data to determine market sentiment.
 * - MarketSentimentInput - The input type for the getMarketSentiment function.
 * - MarketSentimentOutput - The return type for the getMarketSentiment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MarketSentimentInputSchema = z.object({
  ticker: z.string().describe('The ticker symbol of the stock to analyze.'),
});
export type MarketSentimentInput = z.infer<typeof MarketSentimentInputSchema>;

const MarketSentimentOutputSchema = z.object({
  sentiment: z
    .string()
    .describe(
      'Overall market sentiment (bullish, bearish, or neutral) based on recent news and social media data.'
    ),
  summary: z
    .string()
    .describe('A brief summary of the news and social media sentiment.'),
});
export type MarketSentimentOutput = z.infer<typeof MarketSentimentOutputSchema>;

export async function getMarketSentiment(input: MarketSentimentInput): Promise<MarketSentimentOutput> {
  return marketSentimentFlow(input);
}

const marketSentimentPrompt = ai.definePrompt({
  name: 'marketSentimentPrompt',
  input: {schema: MarketSentimentInputSchema},
  output: {schema: MarketSentimentOutputSchema},
  prompt: `Analyze recent news articles and social media data for the stock ticker {{{ticker}}} and determine the overall market sentiment. Summarize the key factors driving the sentiment.

    Return the market sentiment (bullish, bearish, or neutral) and a brief summary of your analysis.
  `,
});

const marketSentimentFlow = ai.defineFlow(
  {
    name: 'marketSentimentFlow',
    inputSchema: MarketSentimentInputSchema,
    outputSchema: MarketSentimentOutputSchema,
  },
  async input => {
    const {output} = await marketSentimentPrompt(input);
    return output!;
  }
);
