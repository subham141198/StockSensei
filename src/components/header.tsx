import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { MainNav } from './main-nav';
import { Logo } from './logo';
import { DEFAULT_STOCKS } from '@/lib/constants';

export function Header({ activeTicker }: { activeTicker: string }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b bg-card px-4 lg:hidden">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col p-0">
          <div className="flex h-16 items-center border-b px-6">
            <Link href="/" className="flex items-center gap-2.5 font-semibold">
              <Logo />
              <span className="text-xl tracking-tight font-headline">Stock Sensei</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <MainNav stocks={DEFAULT_STOCKS} activeTicker={activeTicker} />
          </div>
        </SheetContent>
      </Sheet>
      <div className="flex-1 text-center font-semibold text-lg font-headline">
        {activeTicker}
      </div>
    </header>
  );
}
