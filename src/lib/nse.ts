'use server';

import { unstable_noStore as noStore } from 'next/cache';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

async function fetchFromAPI(endpoint: string, ticker: string) {
    noStore();
    try {
        const res = await fetch(`${BASE_URL}/api/stock/${ticker}/${endpoint}`);
        if (!res.ok) {
            console.error(`Error fetching ${endpoint} for ${ticker}: ${res.status} ${res.statusText}`);
            const errorBody = await res.text();
            console.error('Error body:', errorBody);
            return null;
        }
        return res.json();
    } catch (error) {
        console.error(`Exception fetching ${endpoint} for ${ticker}:`, error);
        return null;
    }
}


export async function getStockDetails(ticker: string) {
  const details = await fetchFromAPI('details', ticker);
  if (!details) return null;

  const { info, priceInfo, metadata } = details;
  const isPositive = priceInfo.change > 0;

  return {
    priceInfo: {
      lastPrice: priceInfo.lastPrice,
      change: priceInfo.change,
      pChange: priceInfo.pChange,
      high: priceInfo.intraDayHighLow.max,
      low: priceInfo.intraDayHighLow.min,
    },
    quote: {
      '10. variation (GTT)': info.purpose,
    },
    overview: {
      Symbol: info.symbol,
      Name: info.companyName,
      '52WeekHigh': priceInfo.weekHighLow.max,
      '52WeekLow': priceInfo.weekHighLow.min,
      Industry: metadata.industry,
    },
  };
}

export async function getStockHistoricalData(ticker: string) {
    const history = await fetchFromAPI('history', ticker);
    if (!history) return [];

    return history
      .map((item: any) => ({
        date: item.CH_TIMESTAMP,
        open: item.CH_OPENING_PRICE,
        high: item.CH_TRADE_HIGH_PRICE,
        low: item.CH_TRADE_LOW_PRICE,
        close: item.CH_CLOSING_PRICE,
        volume: item.CH_TOT_TRADED_QTY,
      }))
      .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
}
