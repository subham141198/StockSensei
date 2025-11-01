'use server';

import { NseIndia } from 'stock-nse-india';
import { unstable_noStore as noStore } from 'next/cache';
import { subYears, format } from 'date-fns';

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

export async function getStockHistoricalData(
    ticker: string,
    dateStart?: Date,
    dateEnd?: Date
    ) {
    noStore();
    try {
        const toDate = dateEnd || new Date();
        const fromDate = dateStart || subYears(toDate, 1);

        const history = await nseIndia.getEquityHistoricalData(ticker, {
            start: fromDate,
            end: toDate,
        });

        if (!history || history.length === 0) {
            console.error(`No historical data found for ${ticker} from stock-nse-india.`);
            return [];
        }

        return history.map(item => ({
            date: item.CH_TIMESTAMP,
            open: item.CH_OPENING_PRICE,
            high: item.CH_TRADE_HIGH_PRICE,
            low: item.CH_TRADE_LOW_PRICE,
            close: item.CH_CLOSING_PRICE,
            volume: item.CH_TOTAL_TRADED_VOLUME,
        }));

    } catch (error) {
        console.error(`Error fetching historical data for ${ticker}:`, error);
        // Don't throw customer-facing error for this, as it may not be critical.
        // Return empty array and let the component handle it.
        return [];
    }
}
