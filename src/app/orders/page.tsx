'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Order } from '@/lib/types';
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
  } from "@/components/ui/table"
import { formatPrice } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

// Mock order data
const mockOrders: Order[] = [
    {
      id: 'ORD-001',
      date: '2023-10-26',
      items: [{ id: 'prod_1', name: 'Elegant Gold Watch', price: 450, quantity: 1, image: 'elegant-watch' }],
      total: 450,
      status: 'Delivered',
      shippingAddress: { name: 'John Doe', address: '123 Main St', city: 'Anytown', zip: '12345' },
    },
    {
      id: 'ORD-002',
      date: '2023-10-28',
      items: [
        { id: 'prod_4', name: 'Modern Denim Jacket', price: 89, quantity: 1, image: 'denim-jacket' },
        { id: 'prod_5', name: 'Vintage Graphic Tee', price: 35, quantity: 2, image: 'graphic-tee' },
      ],
      total: 159,
      status: 'Shipped',
      shippingAddress: { name: 'John Doe', address: '123 Main St', city: 'Anytown', zip: '12345' },
    },
    {
      id: 'ORD-003',
      date: '2023-10-30',
      items: [{ id: 'prod_10', name: 'Artisan Scented Candle', price: 25, quantity: 4, image: 'scented-candle' }],
      total: 100,
      status: 'Processing',
      shippingAddress: { name: 'John Doe', address: '123 Main St', city: 'Anytown', zip: '12345' },
    },
  ];

export default function OrdersPage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login?redirect=/orders');
    }
    if(isAuthenticated) {
        // In a real app, you'd fetch this data
        setOrders(mockOrders);
    }
  }, [isAuthenticated, loading, router]);

  if (loading || !isAuthenticated) {
    return <div className="container py-8 text-center">Loading your orders...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Your Orders</CardTitle>
          <CardDescription>A list of your past orders.</CardDescription>
        </CardHeader>
        <CardContent>
            {orders.length > 0 ? (
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((order) => (
                        <TableRow key={order.id}>
                            <TableCell className="font-medium">{order.id}</TableCell>
                            <TableCell>{new Date(order.date).toLocaleDateString()}</TableCell>
                            <TableCell>
                            <Badge variant={
                                order.status === 'Delivered' ? 'default' :
                                order.status === 'Shipped' ? 'secondary' :
                                'outline'
                            }>{order.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">{formatPrice(order.total)}</TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            ) : (
                <div className="text-center py-16">
                    <p className="text-xl text-muted-foreground">You haven't placed any orders yet.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
