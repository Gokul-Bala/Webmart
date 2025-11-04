'use client';

import Link from 'next/link';
import { Logo } from './logo';
import { UserNav } from './user-nav';
import { CartSheet } from './cart-sheet';
import { ProductSearch } from './product-search';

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

        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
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
