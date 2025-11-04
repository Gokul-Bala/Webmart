'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { Product } from "@/lib/types";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { Label } from "@/components/ui/label";

export function AddToCartForm({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  return (
    <div className="space-y-4">
        <div className="flex items-center gap-4">
        <Label htmlFor="quantity" className="text-base">Quantity</Label>
        <div className="flex items-center gap-2">
            <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => setQuantity(q => Math.max(1, q - 1))}
            >
            <Minus className="h-4 w-4" />
            </Button>
            <span id="quantity" className="w-10 text-center text-lg font-medium">{quantity}</span>
            <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
            >
            <Plus className="h-4 w-4" />
            </Button>
        </div>
        </div>
        <Button onClick={handleAddToCart} size="lg" className="w-full max-w-xs">
            <ShoppingCart className="mr-2 h-5 w-5" />
            Add to Cart
        </Button>
        <p className="text-sm text-muted-foreground">
            {product.stock > 0 ? `${product.stock} items in stock` : 'Out of stock'}
        </p>
    </div>
  );
}
