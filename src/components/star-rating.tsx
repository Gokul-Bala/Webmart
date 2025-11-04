import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  className?: string;
  starClassName?: string;
}

export function StarRating({ rating, maxRating = 5, className, starClassName }: StarRatingProps) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 !== 0;
  const emptyStars = maxRating - fullStars - (halfStar ? 1 : 0);

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {[...Array(fullStars)].map((_, i) => (
        <Star key={`full-${i}`} className={cn('h-4 w-4 text-yellow-400 fill-yellow-400', starClassName)} />
      ))}
      {halfStar && (
        <div className="relative">
            <Star className={cn('h-4 w-4 text-yellow-400', starClassName)} />
            <div className="absolute top-0 left-0 h-full w-1/2 overflow-hidden">
                <Star className={cn('h-4 w-4 text-yellow-400 fill-yellow-400', starClassName)} />
            </div>
        </div>
      )}
      {[...Array(emptyStars)].map((_, i) => (
        <Star key={`empty-${i}`} className={cn('h-4 w-4 text-gray-300', starClassName)} />
      ))}
    </div>
  );
}
