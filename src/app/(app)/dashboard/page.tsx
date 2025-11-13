
'use client';

import {
  Building2,
  CircleDollarSign,
  Users,
  Wrench,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/page-header';
import { DashboardChart } from '@/components/dashboard/dashboard-chart';
import {
  payments,
  properties,
  tenants,
  maintenanceRequests,
  Payment,
  MaintenanceRequest,
} from '@/lib/data';
import { useAuth } from '@/hooks/use-auth';

export default function DashboardPage() {
  const { user } = useAuth();
  
  if (!user) {
    return null; // Or some loading state
  }

  const isTenant = user.role === 'Tenant';

  const userProperties = isTenant ? [] : properties.filter(p => p.landlordId === user.id);
  const userTenants = isTenant ? [] : tenants.filter(t => t.landlordId === user.id);

  const activeTenants = userTenants.filter((t) => t.status === 'active').length;
  const totalProperties = userProperties.length;
  const openMaintenance = maintenanceRequests.filter(
    (m) => m.status !== 'resolved' && userProperties.some(p => p.id === m.propertyId)
  ).length;
  const outstandingRent = payments
    .filter((p) => p.status === 'overdue' && userTenants.some(t => t.id === p.tenantId))
    .reduce((acc, p) => acc + p.amount, 0);

  const recentPayments = [...payments]
    .filter((p) => p.status === 'paid' && userTenants.some(t => t.id === p.tenantId))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 2);

  const recentMaintenance = [...maintenanceRequests]
    .filter(m => userProperties.some(p => p.id === m.propertyId))
    .sort(
      (a, b) =>
        new Date(b.dateReported).getTime() - new Date(a.dateReported).getTime()
    )
    .slice(0, 1);

  const recentActivities = [...recentPayments, ...recentMaintenance].sort(
    (a, b) => {
      const dateA = 'date' in a ? a.date : a.dateReported;
      const dateB = 'date' in b ? b.date : b.dateReported;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    }
  );

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Welcome back ${user.name}, here's a look at your properties.`}
      />
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        {!isTenant && <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Properties
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProperties}</div>
            <p className="text-xs text-muted-foreground">
              {totalProperties > 0 ? `Your properties` : `No properties yet`}
            </p>
          </CardContent>
        </Card>}
        {!isTenant && <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tenants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeTenants}</div>
             <p className="text-xs text-muted-foreground">
              {activeTenants > 0 ? `Across your properties` : `No active tenants`}
            </p>
          </CardContent>
        </Card>}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Unresolved Maintenance
            </CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{openMaintenance}</div>
            <p className="text-xs text-muted-foreground">
              {openMaintenance > 0 ? `${openMaintenance} open requests` : `No open requests`}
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
            <div className="text-2xl font-bold">
              ${outstandingRent.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">From {payments.filter(p=>p.status === 'overdue').length} tenant(s)</p>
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
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => {
                if ('amount' in activity) {
                  // It's a Payment
                  const tenant = tenants.find(
                    (t) => t.id === (activity as Payment).tenantId
                  );
                  const property = properties.find(
                    (p) => p.id === tenant?.propertyId
                  );
                  return (
                    <div key={activity.id} className="flex items-center gap-4">
                      <Avatar className="hidden h-9 w-9 sm:flex">
                        <AvatarImage
                          src={tenant?.avatarUrl}
                          alt="Avatar"
                        />
                        <AvatarFallback>
                          {tenant?.name.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid gap-1">
                        <p className="text-sm font-medium leading-none">
                          Payment Received
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {tenant?.name} paid ${activity.amount.toFixed(2)} for{' '}
                          {property?.name}.
                        </p>
                      </div>
                      <div className="ml-auto font-medium">
                        +${activity.amount.toFixed(2)}
                      </div>
                    </div>
                  );
                } else {
                  // It's a MaintenanceRequest
                  const tenant = tenants.find(
                    (t) => t.id === (activity as MaintenanceRequest).tenantId
                  );
                  const property = properties.find(
                    (p) => p.id === (activity as MaintenanceRequest).propertyId
                  );
                  return (
                    <div key={activity.id} className="flex items-center gap-4">
                      <Avatar className="hidden h-9 w-9 sm:flex">
                        <AvatarImage
                          src={tenant?.avatarUrl}
                          alt="Avatar"
                        />
                        <AvatarFallback>
                          {tenant?.name.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid gap-1">
                        <p className="text-sm font-medium leading-none">
                          New Maintenance Request
                        </p>
                        <p className="text-sm text-muted-foreground">
                          From {tenant?.name} for {property?.name}.
                        </p>
                      </div>
                      <div className="ml-auto font-medium text-destructive">
                        -
                      </div>
                    </div>
                  );
                }
              })
            ) : (
              <p className="text-sm text-muted-foreground">
                No recent activity.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
