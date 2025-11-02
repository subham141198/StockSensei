'use server';

import { unstable_noStore as noStore } from 'next/cache';
import alpha from 'alphavantage';

const alphavantage = alpha({ key: process.env.ALPHAVANTAGE_API_KEY || 'demo' });

// Helper to format large numbers
const formatBillion = (value: number) => {
    if (value >= 1_000_000_000) {
        return `${(value / 1_000_000_000).toFixed(2)}B`;
    }
    if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(2)}M`;
    }
    if (value >= 1_000) {
        return `${(value / 1_000).toFixed(2)}K`;
    }
    return value.toString();
};

export async function getStockDetails(ticker: string) {
  noStore();
  try {
    // Note: The 'demo' API key for Alpha Vantage is limited.
    // Real applications should use a proper key.
    const [quoteData, overviewData] = await Promise.all([
      alphavantage.data.quote(ticker, { datatype: 'json' }),
      alphavantage.data.overview(ticker, { datatype: 'json' })
    ]);
    
    const quote = quoteData['Global Quote'];
    if (!quote || Object.keys(quote).length === 0) {
        console.error(`No quote data found for ${ticker} from Alpha Vantage.`);
        return null;
    }
    
    const lastPrice = parseFloat(quote['05. price']);
    const previousClose = parseFloat(quote['08. previous close']);
    const change = parseFloat(quote['09. change']);
    const pChange = parseFloat(quote['10. change percent'].replace('%', ''));
    const high = parseFloat(quote['03. high']);
    const low = parseFloat(quote['04. low']);

    return {
        priceInfo: {
            lastPrice,
            change,
            pChange,
            high,
            low,
        },
        quote,
        overview: overviewData
    };
  } catch (error) {
    console.error(`Error fetching details for ${ticker} from Alpha Vantage:`, error);
    // Return null to allow the UI to handle the error gracefully
    return null;
  }
}

export async function getStockHistoricalData(ticker: string) {
    noStore();
    try {
        const history = await alphavantage.data.daily(ticker, {
            outputsize: 'full',
            datatype: 'json',
        });
        
        const timeSeries = history['Time Series (Daily)'];
        if (!timeSeries) {
            console.error(`No historical data found for ${ticker} from Alpha Vantage.`);
            return [];
        }

        return Object.entries(timeSeries).map(([date, values]) => ({
            date,
            open: parseFloat(values['1. open']),
            high: parseFloat(values['2. high']),
            low: parseFloat(values['3. low']),
            close: parseFloat(values['4. close']),
            volume: parseInt(values['5. volume'], 10),
        })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    } catch (error) {
        console.error(`Error fetching historical data for ${ticker} from Alpha Vantage:`, error);
        return [];
    }
}
