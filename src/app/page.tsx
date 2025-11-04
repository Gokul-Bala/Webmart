'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProductCard } from '@/components/product-card';
import { ProductFilters } from '@/components/product-filters';
import type { Product } from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import { useCollection, useFirestore, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { collection, query, doc, writeBatch } from 'firebase/firestore';
import { ProductCardSkeleton } from '@/components/product-card-skeleton';
import { useSearchParams } from 'next/navigation';
import { products as defaultProducts } from '@/lib/products';

export default function Home() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('q');

  const productsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, 'products')) : null
  , [firestore]);
  
  const { data: allProducts, isLoading } = useCollection<Product>(productsQuery);
  const [filteredProducts, setFilteredProducts] = useState<Product[] | null>(null);

  // Seed products if the collection is empty
  useEffect(() => {
    if (firestore && allProducts && allProducts.length === 0) {
      console.log('No products found, seeding database...');
      const batch = writeBatch(firestore);
      defaultProducts.forEach(product => {
        const docRef = doc(firestore, 'products', product.id);
        const productData = {
          ...product,
          reviewCount: product.reviewCount || 0,
        };
        batch.set(docRef, productData);
      });
      batch.commit().then(() => {
        console.log('Default products have been added to Firestore.');
        // The useCollection hook will automatically update the UI with the new products.
      }).catch(error => {
        console.error('Error seeding products:', error);
      });
    }
  }, [firestore, allProducts]);
  
  useEffect(() => {
    if (!allProducts) return;

    let products = allProducts;

    // Apply search query if it exists
    if (searchQuery) {
      products = products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredProducts(products);
  }, [allProducts, searchQuery]);

  // This function will be passed to ProductFilters
  const handleFilterChange = useCallback((products: Product[]) => {
      let updatedProducts = products;
       if (searchQuery) {
        updatedProducts = updatedProducts.filter(p => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      setFilteredProducts(updatedProducts);
  }, [searchQuery]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">Explore Our Collection</h1>
        <p className="text-lg text-muted-foreground mt-2">Find the perfect items that match your style.</p>
      </div>
      
      {allProducts && <ProductFilters products={allProducts} onFilterChange={handleFilterChange} />}
      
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
          <p className="text-xl text-muted-foreground">{searchQuery ? `No products found for "${searchQuery}"` : 'No products found.'}</p>
        </div>
      )}
    </div>
  );
}
