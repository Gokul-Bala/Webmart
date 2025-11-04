'use client'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useFirestore } from '@/firebase';
import { Order } from '@/lib/types';
import { query, orderBy, onSnapshot, collectionGroup } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useEffect, useState } from 'react';
import { OrderActions } from './_components/order-actions';

export default function AdminOrdersPage() {
  const firestore = useFirestore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!firestore) return;

    setIsLoading(true);
    const ordersQuery = query(collectionGroup(firestore, 'orders'), orderBy('date', 'desc'));
    
    const unsubscribe = onSnapshot(ordersQuery, (querySnapshot) => {
      const fetchedOrders = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return { ...data, id: doc.id } as Order;
      });
      setOrders(fetchedOrders);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching orders:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [firestore]);


  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Orders</CardTitle>
        <CardDescription>View and manage all customer orders.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {isLoading && Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                    </TableRow>
                ))}
                {!isLoading && orders.map(order => (
                    <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs">{order.id}</TableCell>
                        <TableCell>{new Date(order.date).toLocaleDateString()}</TableCell>
                        <TableCell>{order.shippingAddress.name}</TableCell>
                        <TableCell>
                            <Badge variant={
                                order.status === 'Delivered' ? 'default' :
                                order.status === 'Shipped' ? 'secondary' :
                                'outline'
                            }>{order.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right">{formatPrice(order.total)}</TableCell>
                        <TableCell>
                            <OrderActions order={order} />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
        {!isLoading && orders.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
                No orders have been placed yet.
            </div>
        )}
      </CardContent>
    </Card>
  );
}
