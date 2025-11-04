'use client';

import { useState, useEffect } from 'react';
import { ProductCard } from '@/components/product-card';
import { ProductFilters } from '@/components/product-filters';
import type { Product } from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { ProductCardSkeleton } from '@/components/product-card-skeleton';

export default function Home() {
  const firestore = useFirestore();
  const productsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, 'products')) : null
  , [firestore]);
  
  const { data: allProducts, isLoading } = useCollection<Product>(productsQuery);
  const [filteredProducts, setFilteredProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    setFilteredProducts(allProducts);
  }, [allProducts]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">Explore Our Collection</h1>
        <p className="text-lg text-muted-foreground mt-2">Find the perfect items that match your style.</p>
      </div>
      
      {allProducts && <ProductFilters products={allProducts} onFilterChange={setFilteredProducts} />}
      
      <Separator className="my-8" />
      
      {isLoading && (
         <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      )}

      {!isLoading && filteredProducts && filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : !isLoading && (
        <div className="text-center py-16">
          <p className="text-xl text-muted-foreground">No products found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
