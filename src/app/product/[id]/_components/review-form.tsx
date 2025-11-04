'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { addDocumentNonBlocking, useFirestore } from '@/firebase';
import { collection, doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { InteractiveStarRating } from '@/components/interactive-star-rating';
import { Product } from '@/lib/types';


const reviewFormSchema = z.object({
  rating: z.number().min(1, { message: 'Please select a rating.' }).max(5),
  comment: z.string().min(10, { message: 'Review must be at least 10 characters.' }).max(500),
});

type ReviewFormValues = z.infer<typeof reviewFormSchema>;

interface ReviewFormProps {
  product: Product;
}

export function ReviewForm({ product }: ReviewFormProps) {
  const { user, isAuthenticated } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 0,
      comment: '',
    },
  });

  if (!isAuthenticated || !user) {
    return (
      <Card className="bg-secondary">
        <CardHeader>
          <CardTitle>Write a Review</CardTitle>
          <CardDescription>You need to be logged in to write a review.</CardDescription>
        </CardHeader>
        <CardContent>
            <Button asChild>
                <Link href={`/login?redirect=/product/${product.id}`}>Log in to write a review</Link>
            </Button>
        </CardContent>
      </Card>
    );
  }

  const onSubmit = async (data: ReviewFormValues) => {
    if (!firestore || !user) return;
    setIsSubmitting(true);
  
    try {
      const reviewRef = collection(firestore, `products/${product.id}/reviews`);
      const productRef = doc(firestore, 'products', product.id);
  
      // Add the new review
      addDocumentNonBlocking(reviewRef, {
        userId: user.id,
        userName: `${user.firstName} ${user.lastName}`,
        productId: product.id,
        rating: data.rating,
        comment: data.comment,
        createdAt: new Date().toISOString(),
      });
  
      // Use a transaction to update the product's average rating and review count
      await runTransaction(firestore, async (transaction) => {
        const productDoc = await transaction.get(productRef);
        if (!productDoc.exists()) {
          throw "Product does not exist!";
        }
  
        const currentData = productDoc.data();
        const currentRating = currentData.rating || 0;
        const currentReviewCount = currentData.reviewCount || 0;
  
        const newReviewCount = currentReviewCount + 1;
        // Formula: NewAvg = ((OldAvg * OldCount) + NewRating) / NewCount
        const newRating = ((currentRating * currentReviewCount) + data.rating) / newReviewCount;
  
        transaction.update(productRef, { 
          rating: newRating,
          reviewCount: newReviewCount 
        });
      });
  
      toast({
        title: 'Review Submitted!',
        description: 'Thank you for your feedback.',
      });
      form.reset();
    } catch (e) {
      console.error("Error submitting review: ", e);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: 'Could not submit your review. Please try again.',
      });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Card>
        <CardHeader>
            <CardTitle>Write a Review</CardTitle>
        </CardHeader>
        <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="rating"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Your Rating</FormLabel>
                        <FormControl>
                            <InteractiveStarRating onRatingChange={field.onChange} initialRating={field.value} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="comment"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Your Review</FormLabel>
                        <FormControl>
                        <Textarea placeholder="Share your thoughts on this product..." {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </Button>
                </form>
            </Form>
        </CardContent>
    </Card>
  );
}

    