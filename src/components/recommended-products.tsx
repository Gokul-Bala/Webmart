import { recommendProducts } from '@/ai/flows/product-recommendation';
import { products as allProducts } from '@/lib/products';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { ProductCard } from './product-card';
import { Card, CardContent } from './ui/card';

interface RecommendedProductsProps {
  browsingHistory: string[];
  preferences: string;
}

export default async function RecommendedProducts({
  browsingHistory,
  preferences,
}: RecommendedProductsProps) {
  try {
    const recommendationResult = await recommendProducts({
      browsingHistory: browsingHistory.join(','),
      preferences,
    });
    
    const recommendedIds = recommendationResult.recommendedProducts.split(',').map(id => id.trim());
    
    const recommendedProducts = allProducts.filter(p => recommendedIds.includes(p.id) && !browsingHistory.includes(p.id)).slice(0, 8);

    if (recommendedProducts.length === 0) {
      return null;
    }

    return (
      <div>
        <h2 className="text-3xl font-headline font-bold mb-6">You Might Also Like</h2>
        <Carousel
          opts={{
            align: 'start',
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent>
            {recommendedProducts.map((product) => (
              <CarouselItem key={product.id} className="md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                <div className="p-1 h-full">
                  <ProductCard product={product} />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex" />
          <CarouselNext className="hidden md:flex" />
        </Carousel>
      </div>
    );
  } catch (error) {
    console.error('Failed to get product recommendations:', error);
    // Render nothing or a fallback UI on error
    return null;
  }
}
