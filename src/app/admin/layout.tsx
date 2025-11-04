'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Home, ShoppingCart, Users, BarChart, ReceiptText } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login?redirect=/admin');
      } else if (!user?.isAdmin) {
        router.push('/');
      }
    }
  }, [user, loading, isAuthenticated, router]);

  if (loading || !user || !user.isAdmin) {
    return <div className="container py-8 text-center">Checking permissions...</div>;
  }

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: BarChart },
    { href: '/admin/products', label: 'Products', icon: ShoppingCart },
    { href: '/admin/orders', label: 'Orders', icon: ReceiptText },
    { href: '/admin/users', label: 'Users', icon: Users },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <nav className="lg:col-span-1 flex flex-col gap-2">
                <h2 className="font-headline text-xl font-bold mb-2">Admin Menu</h2>
                {navItems.map((item) => (
                    <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                        pathname === item.href && 'bg-muted text-primary'
                    )}
                    >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                    </Link>
                ))}
                 <Link
                    href="/"
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary mt-4 border-t pt-4"
                    >
                    <Home className="h-4 w-4" />
                    Back to Shop
                </Link>
            </nav>
            <main className="lg:col-span-4">{children}</main>
        </div>
    </div>
  );
};

export default AdminLayout;
