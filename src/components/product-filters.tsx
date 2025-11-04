'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { categories } from '@/lib/products';
import type { Product } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { Star } from 'lucide-react';

interface ProductFiltersProps {
  products: Product[];
  onFilterChange: (filteredProducts: Product[]) => void;
}

export function ProductFilters({ products, onFilterChange }: ProductFiltersProps) {
  const [category, setCategory] = useState('all');
  const [rating, setRating] = useState(0);

  const maxPrice = useMemo(() => {
    if (products.length === 0) return 1000;
    return Math.max(...products.map(p => p.price))
  }, [products]);
  const [priceRange, setPriceRange] = useState([0, maxPrice]);

  useEffect(() => {
    setPriceRange([0, maxPrice]);
  }, [maxPrice]);
  
  const applyFilters = useCallback(() => {
    let filtered = products;

    if (category !== 'all') {
      filtered = filtered.filter((p) => p.category === category);
    }
    filtered = filtered.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);
    filtered = filtered.filter((p) => p.rating >= rating);
    
    onFilterChange(filtered);
  }, [products, category, priceRange, rating, onFilterChange]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handlePriceChange = (value: number[]) => {
    setPriceRange(value);
  };
  
  const handleReset = () => {
    setCategory('all');
    setPriceRange([0, maxPrice]);
    setRating(0);
  };

  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 items-end">
        
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="category">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 lg:col-span-2 xl:col-span-2">
          <Label>Price Range</Label>
          <Slider
            min={0}
            max={maxPrice}
            step={10}
            value={priceRange}
            onValueChange={handlePriceChange}
            className="py-2"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{formatPrice(priceRange[0])}</span>
            <span>{formatPrice(priceRange[1])}</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <Label>Minimum Rating</Label>
          <Select value={String(rating)} onValueChange={(v) => setRating(Number(v))}>
            <SelectTrigger>
              <SelectValue placeholder="Select rating" />
            </SelectTrigger>
            <SelectContent>
              {[0, 1, 2, 3, 4].map(r => (
                <SelectItem key={r} value={String(r)}>
                  <span className="flex items-center">
                    {r > 0 ? `${r} ` : 'All Ratings'} {r > 0 && <Star className="h-4 w-4 ml-1" />}
                     {r > 0 && ` & Up`}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleReset} variant="ghost" className="w-full md:w-auto">Reset</Button>
      </div>
    </div>
  );
}
