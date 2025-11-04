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
import { Product } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { ProductActions } from './_components/product-actions';
import { StarRating } from '@/components/star-rating';
import { PlusCircle } from 'lucide-react';
import { ProductForm } from './_components/product-form';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, orderBy, query } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminProductsPage() {
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const firestore = useFirestore();

    const productsQuery = useMemoFirebase(() => 
        firestore ? query(collection(firestore, 'products'), orderBy('name')) : null
    , [firestore]);

    const { data: products, isLoading } = useCollection<Product>(productsQuery);

    const handleSaveProduct = () => {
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
              {isLoading && Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))}
              {products && products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell>{formatPrice(product.price)}</TableCell>
                  <TableCell>{product.stock}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                        <StarRating rating={product.rating} />
                        <span className="text-muted-foreground text-xs">({product.reviewCount || 0})</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <ProductActions product={product} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
           {!isLoading && products?.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
                No products found. Add your first product to get started.
            </div>
           )}
        </CardContent>
      </Card>
    </>
  );
}

    