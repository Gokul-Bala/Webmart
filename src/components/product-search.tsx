'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function ProductSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  useEffect(() => {
    // Only perform search on the homepage
    if (pathname !== '/') {
      return;
    }

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      if (query) {
        params.set('q', query);
      } else {
        params.delete('q');
      }
      router.replace(`/${params.toString() ? '?' + params.toString() : ''}`);
    }, 300); // Debounce search input

    return () => clearTimeout(timer);
  }, [query, router, pathname, searchParams]);
  
  // When navigating away from the homepage, clear the search input
  useEffect(() => {
    if (pathname !== '/') {
      setQuery('');
    }
  }, [pathname]);

  // Don't show search bar on non-homepage routes for a cleaner look
  if (pathname !== '/') {
    return null;
  }

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="search"
        placeholder="Search products..."
        className="w-full pl-10"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
    </div>
  );
}
