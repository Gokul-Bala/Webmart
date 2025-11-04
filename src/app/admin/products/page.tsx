'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { products as initialProducts } from '@/lib/products';
import { Product } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { ProductActions } from './_components/product-actions';
import { StarRating } from '@/components/star-rating';
import { PlusCircle } from 'lucide-react';
import { ProductForm } from './_components/product-form';

export default function AdminProductsPage() {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

    const handleSaveProduct = () => {
        // In a real app, you would refetch the products list
        // or update the state with the new product.
        setIsCreateDialogOpen(false);
    }
  
    return (
    <>
      <ProductForm 
        isOpen={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onSave={handleSaveProduct}
      />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
                <CardTitle>Manage Products</CardTitle>
                <CardDescription>View, add, edit, or delete your products.</CardDescription>
            </div>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Product
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell>{formatPrice(product.price)}</TableCell>
                  <TableCell>{product.stock}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                        <StarRating rating={product.rating} />
                        <span className="text-muted-foreground text-xs">({product.rating})</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <ProductActions product={product} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
