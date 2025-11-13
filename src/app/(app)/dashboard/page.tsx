import {
  Activity,
  ArrowUpRight,
  Building2,
  CircleDollarSign,
  Users,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/page-header';
import { maintenanceRequests, payments, properties, tenants } from '@/lib/data';
import { DashboardChart } from '@/components/dashboard/dashboard-chart';

export default function DashboardPage() {
  const activeTenants = tenants.filter(t => t.status === 'active').length;
  const totalProperties = properties.length;
  const openMaintenance = maintenanceRequests.filter(m => m.status !== 'resolved').length;
  const outstandingRent = payments.filter(p => p.status === 'overdue').reduce((acc, p) => acc + p.amount, 0);

  return (
    <>
      <PageHeader title="Dashboard" description="Welcome back, here's a look at your properties." />
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Properties
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProperties}</div>
            <p className="text-xs text-muted-foreground">
              +2 since last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tenants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeTenants}</div>
            <p className="text-xs text-muted-foreground">
              +1 since last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unresolved Maintenance</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{openMaintenance}</div>
            <p className="text-xs text-muted-foreground">
              +1 since last week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Outstanding Rent
            </CardTitle>
            <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${outstandingRent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              From 1 tenant
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="mt-8 grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <DashboardChart />
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Recent payments and maintenance requests.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-8">
             <div className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src="https://picsum.photos/seed/tenant2/100/100" alt="Avatar" />
                <AvatarFallback>JS</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  Payment Received
                </p>
                <p className="text-sm text-muted-foreground">
                  Jane Smith paid $1,550 for 456 Oak Ave.
                </p>
              </div>
              <div className="ml-auto font-medium">+$1,550.00</div>
            </div>
            <div className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src="https://picsum.photos/seed/tenant1/100/100" alt="Avatar" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  New Maintenance Request
                </p>
                <p className="text-sm text-muted-foreground">
                  From John Doe for 123 Maple St.
                </p>
              </div>
              <div className="ml-auto font-medium text-destructive">-</div>
            </div>
             <div className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src="https://picsum.photos/seed/tenant1/100/100" alt="Avatar" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  Payment Received
                </p>
                <p className="text-sm text-muted-foreground">
                  John Doe paid $1,200 for 123 Maple St.
                </p>
              </div>
              <div className="ml-auto font-medium">+$1,200.00</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
