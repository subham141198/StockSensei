import { Suspense } from 'react';
import Link from 'next/link';

import { StockDetails } from '@/components/stock-details';
import { DEFAULT_STOCKS } from '@/lib/constants';
import { Skeleton } from '@/components/ui/skeleton';
import { Header } from '@/components/header';
import { MainNav } from '@/components/main-nav';
import { Logo } from '@/components/logo';

function StockDetailsFallback() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-64" />
        </div>
        <Skeleton className="h-10 w-24" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-32 rounded-lg" />
        <Skeleton className="h-32 rounded-lg" />
        <Skeleton className="h-32 rounded-lg" />
        <Skeleton className="h-32 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Skeleton className="h-[400px] rounded-lg" />
        </div>
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-[232px] rounded-lg" />
          <Skeleton className="h-[232px] rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default function Home({
  searchParams,
}: {
  searchParams: { ticker?: string };
}) {
  const activeTicker = searchParams.ticker || DEFAULT_STOCKS[0].symbol;

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card text-card-foreground lg:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-16 items-center border-b px-6">
            <Link href="/" className="flex items-center gap-2.5 font-semibold">
              <Logo />
              <span className="text-xl tracking-tight font-headline">Stock Sensei</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <MainNav stocks={DEFAULT_STOCKS} activeTicker={activeTicker} />
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <Header activeTicker={activeTicker} />
        <main className="flex flex-1 flex-col gap-4 bg-background p-4 sm:p-6 md:gap-8 lg:p-8">
          <Suspense fallback={<StockDetailsFallback />}>
            <StockDetails ticker={activeTicker} />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
