'use server';

/**
 * @fileOverview Recommends products to the user based on their browsing history and preferences.
 *
 * - recommendProducts - A function that handles the product recommendation process.
 * - ProductRecommendationInput - The input type for the recommendProducts function.
 * - ProductRecommendationOutput - The return type for the recommendProducts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProductRecommendationInputSchema = z.object({
  browsingHistory: z
    .string()
    .describe('The user browsing history, as a comma separated list of product ids.'),
  preferences: z
    .string()
    .describe('The user preferences, as a comma separated list of keywords.'),
});
export type ProductRecommendationInput = z.infer<typeof ProductRecommendationInputSchema>;

const ProductRecommendationOutputSchema = z.object({
  recommendedProducts: z
    .string()
    .describe('A comma separated list of recommended product ids.'),
});
export type ProductRecommendationOutput = z.infer<typeof ProductRecommendationOutputSchema>;

export async function recommendProducts(input: ProductRecommendationInput): Promise<ProductRecommendationOutput> {
  return recommendProductsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'productRecommendationPrompt',
  input: {schema: ProductRecommendationInputSchema},
  output: {schema: ProductRecommendationOutputSchema},
  prompt: `You are an expert product recommender for WebMart.

Based on the user's browsing history and preferences, you will recommend products that they might be interested in.

User Browsing History: {{{browsingHistory}}}
User Preferences: {{{preferences}}}

Recommend products as a comma separated list of product ids.`,
});

const recommendProductsFlow = ai.defineFlow(
  {
    name: 'recommendProductsFlow',
    inputSchema: ProductRecommendationInputSchema,
    outputSchema: ProductRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
