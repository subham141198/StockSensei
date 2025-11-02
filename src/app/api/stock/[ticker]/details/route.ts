'use server';

import { NextResponse } from 'next/server';
import { NseIndia } from 'stock-nse-india';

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
    const details = await nse.getEquityDetails(ticker);
    if (!details) {
      return NextResponse.json({ error: `No details found for ${ticker}` }, { status: 404 });
    }
    
    return NextResponse.json(details);
  } catch (error) {
    console.error(`Error fetching details for ${ticker} from NSE:`, error);
    return NextResponse.json({ error: 'Failed to fetch stock details' }, { status: 500 });
  }
}
