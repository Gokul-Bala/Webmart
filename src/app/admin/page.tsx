'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, ShoppingCart, Package } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, collectionGroup, query, orderBy, limit } from 'firebase/firestore';
import type { Order, Product, UserProfile } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const AdminDashboardPage = () => {
    const firestore = useFirestore();

    // Queries
    const usersQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'users')) : null, [firestore]);
    const productsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'products')) : null, [firestore]);
    const allOrdersQuery = useMemoFirebase(() => firestore ? query(collectionGroup(firestore, 'orders')) : null, [firestore]);
    const recentOrdersQuery = useMemoFirebase(() => firestore ? query(collectionGroup(firestore, 'orders'), orderBy('date', 'desc'), limit(5)) : null, [firestore]);

    // Data fetching
    const { data: users, isLoading: usersLoading } = useCollection<UserProfile>(usersQuery);
    const { data: products, isLoading: productsLoading } = useCollection<Product>(productsQuery);
    const { data: allOrders, isLoading: ordersLoading } = useCollection<Order>(allOrdersQuery);
    const { data: recentOrders, isLoading: recentOrdersLoading } = useCollection<Order>(recentOrdersQuery);

    const isLoading = usersLoading || productsLoading || ordersLoading || recentOrdersLoading;

    const totalRevenue = allOrders?.reduce((acc, order) => acc + order.total, 0) || 0;
    const totalOrders = allOrders?.length || 0;
    const totalUsers = users?.length || 0;
    const totalProducts = products?.length || 0;

    const stats = [
      {
        title: 'Total Revenue',
        value: formatPrice(totalRevenue),
        icon: DollarSign,
        description: 'All-time sales',
        loading: ordersLoading,
      },
      {
        title: 'Total Orders',
        value: `+${totalOrders}`,
        icon: ShoppingCart,
        description: 'All-time orders',
        loading: ordersLoading,
      },
      {
        title: 'Total Users',
        value: `+${totalUsers}`,
        icon: Users,
        description: 'Registered customers',
        loading: usersLoading,
      },
      {
        title: 'Total Products',
        value: totalProducts,
        icon: Package,
        description: 'Items in catalog',
        loading: productsLoading,
      },
    ];
  
    return (
      <div>
        <h1 className="text-3xl font-headline font-bold mb-6">Admin Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {stat.loading ? (
                    <>
                        <Skeleton className="h-8 w-3/4 mb-1" />
                        <Skeleton className="h-4 w-1/2" />
                    </>
                ) : (
                    <>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <p className="text-xs text-muted-foreground">
                            {stat.description}
                        </p>
                    </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-8">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Orders</CardTitle>
                    <CardDescription>The 5 most recent orders placed in the store.</CardDescription>
                </CardHeader>
                <CardContent>
                   <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Customer</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && Array.from({length: 5}).map((_, i) => (
                             <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                            </TableRow>
                        ))}
                        {!isLoading && recentOrders && recentOrders.map(order => (
                            <TableRow key={order.id}>
                                <TableCell>{order.shippingAddress.name}</TableCell>
                                <TableCell>
                                    <Badge variant={
                                        order.status === 'Delivered' ? 'default' :
                                        order.status === 'Shipped' ? 'secondary' :
                                        'outline'
                                    }>{order.status}</Badge>
                                </TableCell>
                                <TableCell>{new Date(order.date).toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">{formatPrice(order.total)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                   </Table>
                   {!isLoading && recentOrders?.length === 0 && (
                     <div className="text-center py-10 text-muted-foreground">
                        No recent orders to display.
                     </div>
                   )}
                </CardContent>
            </Card>
        </div>
      </div>
    );
  };
  
  export default AdminDashboardPage;  
