'use client';

import Link from 'next/link';
import { Logo } from './logo';
import { UserNav } from './user-nav';
import { CartSheet } from './cart-sheet';
import { ProductSearch } from './product-search';
import { Button } from './ui/button';
import { PanelLeft } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo />
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            <Link
              href="/"
              className="transition-colors hover:text-foreground/80 text-foreground"
            >
              Shop
            </Link>
          </nav>
        </div>
        
        {/* Mobile Nav */}
        <div className="md:hidden flex items-center">
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <PanelLeft className="h-5 w-5" />
                        <span className="sr-only">Toggle Menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="sm:max-w-xs">
                    <nav className="grid gap-6 text-lg font-medium">
                        <Link
                            href="/"
                            className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
                        >
                            <Logo />
                            <span className="sr-only">WebMart</span>
                        </Link>
                        <Link href="/" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">
                            Shop
                        </Link>
                    </nav>
                </SheetContent>
            </Sheet>
             <div className="ml-2">
                <Link href="/">
                    <Logo />
                </Link>
            </div>
        </div>


        <div className="flex flex-1 items-center justify-end space-x-2">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            <ProductSearch />
          </div>
          <nav className="flex items-center">
            <CartSheet />
            <UserNav />
          </nav>
        </div>
      </div>
    </header>
  );
}
