'use server';

import { unstable_noStore as noStore } from 'next/cache';
import { NseIndia } from 'stock-nse-india';
import { sub, format as formatDate } from 'date-fns';

const nse = new NseIndia();

export async function getStockDetails(ticker: string) {
  noStore();
  try {
    const details = await nse.getEquityDetails(ticker);

    if (!details) {
      console.error(`No details found for ${ticker} from NSE.`);
      return null;
    }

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
  } catch (error) {
    console.error(`Error fetching details for ${ticker} from NSE:`, error);
    return null;
  }
}

export async function getStockHistoricalData(ticker: string) {
  noStore();
  try {
    const toDate = new Date();
    const fromDate = sub(toDate, { years: 1 });

    const history = await nse.getEquityHistoricalData(ticker, {
      start: fromDate,
      end: toDate,
    });

    if (!history || history.length === 0) {
      console.error(`No historical data found for ${ticker} from NSE.`);
      return [];
    }

    return history
      .map((item) => ({
        date: item.CH_TIMESTAMP,
        open: item.CH_OPENING_PRICE,
        high: item.CH_TRADE_HIGH_PRICE,
        low: item.CH_TRADE_LOW_PRICE,
        close: item.CH_CLOSING_PRICE,
        volume: item.CH_TOT_TRADED_QTY,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  } catch (error) {
    console.error(`Error fetching historical data for ${ticker} from NSE:`, error);
    return [];
  }
}
