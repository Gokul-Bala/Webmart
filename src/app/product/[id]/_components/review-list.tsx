'use client';

import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { Review } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "@/components/star-rating";
import { format, parseISO } from 'date-fns';
import { Skeleton } from "@/components/ui/skeleton";

interface ReviewListProps {
    productId: string;
}

export function ReviewList({ productId }: ReviewListProps) {
    const firestore = useFirestore();

    const reviewsQuery = useMemoFirebase(() =>
        firestore ? query(collection(firestore, `products/${productId}/reviews`), orderBy('createdAt', 'desc')) : null
    , [firestore, productId]);

    const { data: reviews, isLoading } = useCollection<Review>(reviewsQuery);
    
    if (isLoading) {
        return <ReviewSkeleton />;
    }

    if (!reviews || reviews.length === 0) {
        return (
            <div className="py-8 text-center text-muted-foreground">
                <p>Be the first to review this product!</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {reviews.map(review => (
                <div key={review.id} className="flex gap-4">
                    <Avatar>
                        <AvatarImage src={`https://avatar.vercel.sh/${review.userId}.png`} alt={review.userName} />
                        <AvatarFallback>{review.userName?.[0]?.toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <div className="flex items-center justify-between">
                            <p className="font-semibold">{review.userName}</p>
                            <span className="text-xs text-muted-foreground">{format(parseISO(review.createdAt), 'MMM d, yyyy')}</span>
                        </div>
                        <StarRating rating={review.rating} />
                        <p className="mt-2 text-muted-foreground">{review.comment}</p>
                    </div>
                </div>
            ))}
        </div>
    )
}

function ReviewSkeleton() {
    return (
        <div className="space-y-6">
            {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <div className="flex justify-between">
                            <Skeleton className="h-5 w-24" />
                            <Skeleton className="h-4 w-20" />
                        </div>
                        <Skeleton className="h-5 w-28" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}

    