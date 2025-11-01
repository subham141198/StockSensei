import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

interface Stock {
  symbol: string;
  name: string;
}

interface MainNavProps {
  stocks: Stock[];
  activeTicker?: string;
}

export function MainNav({ stocks, activeTicker }: MainNavProps) {
  return (
    <nav className="grid items-start px-4 text-sm font-medium">
      {stocks.map((stock) => (
        <Link
          key={stock.symbol}
          href={`/?ticker=${stock.symbol}`}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
            {
              'bg-secondary text-primary': activeTicker === stock.symbol,
            }
          )}
        >
          <div className="flex flex-col">
            <span className="font-semibold">{stock.symbol}</span>
            <span className="text-xs">{stock.name}</span>
          </div>
        </Link>
      ))}
    </nav>
  );
}
