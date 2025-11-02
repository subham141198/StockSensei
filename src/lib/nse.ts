'use server';

import { NseIndia } from 'stock-nse-india';
import { unstable_noStore as noStore } from 'next/cache';
import { sub } from 'date-fns';
import axios from 'axios';

const nse = new NseIndia();

// Adding a user-agent header to mimic a browser request
const axiosInstance = axios.create({
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/98.0.4758.102 Safari/537.36'
  }
});
nse.getInstance = () => axiosInstance;


export async function getStockDetails(ticker: string) {
  noStore();
  try {
    const details = await nse.getEquityDetails(ticker);
    if (!details) return null;

    const { info, priceInfo, metadata } = details;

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
  } catch (error) {
    console.error(`Error fetching details for ${ticker} from NSE:`, error);
    return null;
  }
}

export async function getStockHistoricalData(ticker: string) {
  noStore();
  try {
    const toDate = new Date();
    const fromDate = sub(toDate, { days: 30 });

    const history = await nse.getEquityHistoricalData(ticker, {
      start: fromDate,
      end: toDate,
    });
    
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
  } catch (error) {
    console.error(`Error fetching historical data for ${ticker} from NSE:`, error);
    return [];
  }
}
