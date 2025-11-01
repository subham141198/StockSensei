'use server';
/**
 * @fileOverview Generates buy/sell signals for a given stock based on technical indicators and historical data.
 *
 * - generateBuySellSignals - A function that generates buy/sell signals.
 * - GenerateBuySellSignalsInput - The input type for the generateBuySellSignals function.
 * - GenerateBuySellSignalsOutput - The return type for the generateBuySellSignals function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBuySellSignalsInputSchema = z.object({
  ticker: z.string().describe('The ticker symbol of the stock.'),
  historicalData: z.string().describe('Historical stock data in JSON format.'),
});
export type GenerateBuySellSignalsInput = z.infer<typeof GenerateBuySellSignalsInputSchema>;

const GenerateBuySellSignalsOutputSchema = z.object({
  signal: z.string().describe('Buy, Sell, or Hold signal.'),
  reason: z.string().describe('Reasoning behind the generated signal.'),
});
export type GenerateBuySellSignalsOutput = z.infer<typeof GenerateBuySellSignalsOutputSchema>;

export async function generateBuySellSignals(input: GenerateBuySellSignalsInput): Promise<GenerateBuySellSignalsOutput> {
  return generateBuySellSignalsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateBuySellSignalsPrompt',
  input: {schema: GenerateBuySellSignalsInputSchema},
  output: {schema: GenerateBuySellSignalsOutputSchema},
  prompt: `You are an AI assistant that provides buy/sell signals for stocks based on technical indicators and historical data.

  Analyze the following historical stock data for ticker {{{ticker}}}:
  {{{historicalData}}}

  Based on your analysis, provide a buy, sell, or hold signal, along with a brief explanation of your reasoning.
  Ensure the outputted signal is in all caps: BUY, SELL or HOLD.`,
});

const generateBuySellSignalsFlow = ai.defineFlow(
  {
    name: 'generateBuySellSignalsFlow',
    inputSchema: GenerateBuySellSignalsInputSchema,
    outputSchema: GenerateBuySellSignalsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
