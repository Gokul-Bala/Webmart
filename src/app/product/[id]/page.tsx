import { notFound } from 'next/navigation';
import { products } from '@/lib/products';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent } from '@/components/ui/card';
import { StarRating } from '@/components/star-rating';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { AddToCartForm } from './_components/add-to-cart-form';
import { Separator } from '@/components/ui/separator';
import RecommendedProducts from '@/components/recommended-products';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = products.find((p) => p.id === params.id);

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
            <span className="text-sm text-muted-foreground">{product.rating.toFixed(1)} rating</span>
          </div>
          <p className="text-2xl font-semibold">{formatPrice(product.price)}</p>
          <p className="text-muted-foreground leading-relaxed">{product.description}</p>
          <Separator />
          <AddToCartForm product={product} />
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
