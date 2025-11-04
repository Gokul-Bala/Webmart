'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function AdminUsersPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Users</CardTitle>
        <CardDescription>View and manage user accounts.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">User management functionality will be implemented here.</p>
      </CardContent>
    </Card>
  );
}
