'use server';

import { NseIndia } from 'stock-nse-india';
import { unstable_noStore as noStore } from 'next/cache';
import alpha from 'alphavantage';

const nseIndia = new NseIndia();
const alphaVantage = alpha({ key: process.env.ALPHA_VANTAGE_API_KEY! });

export async function getStockDetails(ticker: string) {
  noStore();
  try {
    const details = await nseIndia.getEquityDetails(ticker);
    return details;
  } catch (error) {
    console.error(`Error fetching details for ${ticker}:`, error);
    throw new Error('Failed to fetch stock details. The API may be unavailable.');
  }
}

export async function getStockHistoricalData(ticker: string) {
    noStore();
    try {
        // AlphaVantage expects a slightly different ticker format for Indian stocks.
        const avTicker = `${ticker}.BSE`;
        const data = await alphaVantage.data.daily(avTicker, 'compact', 'json');

        const timeSeries = data['Time Series (Daily)'];
        if (!timeSeries) {
            console.error(`No historical data found for ${ticker} (${avTicker}) from Alpha Vantage.`);
            return [];
        }

        return Object.entries(timeSeries).map(([date, values]) => ({
            date: date,
            open: parseFloat(values['1. open']),
            high: parseFloat(values['2. high']),
            low: parseFloat(values['3. low']),
            close: parseFloat(values['4. close']),
            volume: parseInt(values['5. volume']),
        })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    } catch (error) {
        console.error(`Error fetching historical data for ${ticker}:`, error);
        // Don't throw customer-facing error for this, as it may not be critical.
        // Return empty array and let the component handle it.
        return [];
    }
}
