'use server';

import { NseIndia } from 'stock-nse-india';
import { unstable_noStore as noStore } from 'next/cache';

const nseIndia = new NseIndia();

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
        const today = new Date();
        const oneYearAgo = new Date(today);
        oneYearAgo.setFullYear(today.getFullYear() - 1);
        
        const data = await nseIndia.getEquityHistoricalData(ticker, {
            start: oneYearAgo,
            end: today
        });
        
        return data.map(item => ({
            date: item.EOD_TIMESTAMP,
            open: item.EOD_OPEN_PRICE,
            high: item.EOD_HIGH_PRICE,
            low: item.EOD_LOW_PRICE,
            close: item.EOD_CLOSE_PRICE,
            volume: item.EOD_TRADE_QUANTITY,
        })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    } catch (error) {
        console.error(`Error fetching historical data for ${ticker}:`, error);
        // Don't throw customer-facing error for this, as it may not be critical.
        // Return empty array and let the component handle it.
        return [];
    }
}
