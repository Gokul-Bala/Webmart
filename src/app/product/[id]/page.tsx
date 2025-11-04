'use client';

import { notFound } from 'next/navigation';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent } from '@/components/ui/card';
import { StarRating } from '@/components/star-rating';
import { formatPrice } from '@/lib/utils';
import { AddToCartForm } from './_components/add-to-cart-form';
import { Separator } from '@/components/ui/separator';
import RecommendedProducts from '@/components/recommended-products';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Product } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { ReviewForm } from './_components/review-form';
import { ReviewList } from './_components/review-list';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const firestore = useFirestore();
  
  const productRef = useMemoFirebase(() => 
    firestore ? doc(firestore, 'products', params.id) : null
  , [firestore, params.id]);
  
  const { data: product, isLoading } = useDoc<Product>(productRef);

  if (isLoading) {
    return <ProductPageSkeleton />;
  }

  if (!product) {
    notFound();
  }

  const imageUrl = PlaceHolderImages.find((img) => img.id === product.image)?.imageUrl || '';
  const imageHint = PlaceHolderImages.find((img) => img.id === product.image)?.imageHint || '';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="relative aspect-square w-full">
              <Image
                src={imageUrl}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
                data-ai-hint={imageHint}
              />
            </div>
          </CardContent>
        </Card>
        
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-3xl md:text-4xl font-bold">{product.name}</h1>
          <div className="flex items-center gap-4">
            <StarRating rating={product.rating} />
            <span className="text-sm text-muted-foreground">{product.rating.toFixed(1)} ({product.reviewCount || 0} reviews)</span>
          </div>
          <p className="text-2xl font-semibold">{formatPrice(product.price)}</p>
          <p className="text-muted-foreground leading-relaxed">{product.description}</p>
          <Separator />
          <AddToCartForm product={product} />
        </div>
      </div>

      <Separator className="my-12" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div>
            <h2 className="text-3xl font-headline font-bold mb-6">Customer Reviews</h2>
            <ReviewList productId={product.id} />
        </div>
        <div>
            <ReviewForm product={product} />
        </div>
      </div>

      <div className="mt-16">
        <RecommendedProducts
            browsingHistory={[product.id]}
            preferences={product.category}
        />
      </div>
    </div>
  );
}

function ProductPageSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                <Card className="overflow-hidden">
                    <CardContent className="p-0">
                        <Skeleton className="aspect-square w-full" />
                    </CardContent>
                </Card>
                <div className="flex flex-col gap-4">
                    <Skeleton className="h-10 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-8 w-1/4" />
                    <Skeleton className="h-20 w-full" />
                    <Separator />
                    <Skeleton className="h-10 w-40" />
                </div>
            </div>
             <Separator className="my-12" />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div>
                    <Skeleton className="h-8 w-48 mb-6" />
                    <div className="space-y-6">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                </div>
                <div>
                    <Skeleton className="h-64 w-full" />
                </div>
             </div>
        </div>
    );
}
    