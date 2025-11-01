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
    const oneYearAgo = new Date(
      today.getFullYear() - 1,
      today.getMonth(),
      today.getDate()
    );
    const data = await nseIndia.getEquityHistoricalData(ticker, {
      start: oneYearAgo,
      end: today,
    });
    return data.data; 
  } catch (error) {
    console.error(`Error fetching historical data for ${ticker}:`, error);
     throw new Error('Failed to fetch historical data. The API may be unavailable.');
  }
}
