'use server';

import { NextResponse } from 'next/server';
import { NseIndia } from 'stock-nse-india';
import { sub } from 'date-fns';

const nse = new NseIndia();

export async function GET(
  request: Request,
  { params }: { params: { ticker: string } }
) {
  const { ticker } = params;
  if (!ticker) {
    return NextResponse.json({ error: 'Ticker symbol is required' }, { status: 400 });
  }

  try {
    const toDate = new Date();
    const fromDate = sub(toDate, { years: 1 });

    const history = await nse.getEquityHistoricalData(ticker, {
      start: fromDate,
      end: toDate,
    });

    if (!history || history.length === 0) {
      return NextResponse.json({ error: `No historical data found for ${ticker}` }, { status: 404 });
    }

    return NextResponse.json(history);
  } catch (error) {
    console.error(`Error fetching historical data for ${ticker} from NSE:`, error);
    return NextResponse.json({ error: 'Failed to fetch historical data' }, { status: 500 });
  }
}
