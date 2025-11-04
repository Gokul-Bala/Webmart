'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InteractiveStarRatingProps {
  maxRating?: number;
  className?: string;
  starClassName?: string;
  onRatingChange: (rating: number) => void;
  initialRating?: number;
}

export function InteractiveStarRating({
  maxRating = 5,
  className,
  starClassName,
  onRatingChange,
  initialRating = 0,
}: InteractiveStarRatingProps) {
  const [rating, setRating] = useState(initialRating);
  const [hoverRating, setHoverRating] = useState(0);

  const handleSetRating = (newRating: number) => {
    setRating(newRating);
    onRatingChange(newRating);
  };

  return (
    <div className={cn('flex items-center gap-1', className)} onMouseLeave={() => setHoverRating(0)}>
      {[...Array(maxRating)].map((_, i) => {
        const starValue = i + 1;
        const isFilled = starValue <= (hoverRating || rating);

        return (
          <button
            key={i}
            type="button"
            onClick={() => handleSetRating(starValue)}
            onMouseEnter={() => setHoverRating(starValue)}
            className="cursor-pointer"
            aria-label={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
          >
            <Star
              className={cn(
                'h-6 w-6 transition-colors',
                isFilled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300',
                starClassName
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

    