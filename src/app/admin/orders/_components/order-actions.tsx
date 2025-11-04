'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Truck, CheckCircle, XCircle } from 'lucide-react';
import type { Order } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

interface OrderActionsProps {
  order: Order;
}

export function OrderActions({ order }: OrderActionsProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const handleStatusChange = (status: Order['status']) => {
    if (!firestore) return;

    // The document path is /users/{userId}/orders/{orderId}
    // We need the userId which should be on the order object.
    if (!order.userId) {
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: "Cannot update status: User ID is missing from the order.",
        });
        return;
    }

    const orderRef = doc(firestore, 'users', order.userId, 'orders', order.id);
    updateDocumentNonBlocking(orderRef, { status });

    toast({
      title: 'Order Status Updated',
      description: `Order ${order.id.substring(0, 7)}... marked as ${status}.`,
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handleStatusChange('Shipped')}
          disabled={order.status === 'Shipped' || order.status === 'Delivered'}
        >
          <Truck className="mr-2 h-4 w-4" />
          Mark as Shipped
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleStatusChange('Delivered')}
          disabled={order.status === 'Delivered'}
        >
          <CheckCircle className="mr-2 h-4 w-4" />
          Mark as Delivered
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleStatusChange('Cancelled')}
          disabled={order.status === 'Cancelled' || order.status === 'Delivered'}
          className="text-destructive"
        >
          <XCircle className="mr-2 h-4 w-4" />
          Cancel Order
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
