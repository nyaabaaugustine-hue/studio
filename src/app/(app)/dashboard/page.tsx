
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
import { useAuth } from '@/hooks/use-auth';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, collectionGroup } from 'firebase/firestore';
import type { Property, Tenant, Payment, MaintenanceRequest, User } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { user } = useAuth();
  const firestore = useFirestore();

  // Memoize queries to prevent re-renders
  const propertiesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    if (user.role === 'Admin') return collectionGroup(firestore, 'properties');
    if (user.role === 'Landlord') return query(collectionGroup(firestore, 'properties'), where('landlordId', '==', user.id));
    if (user.role === 'Tenant' && user.propertyId) return query(collectionGroup(firestore, 'properties'), where('__name__', '==', `landlords/${user.landlordId}/properties/${user.propertyId}`));
    return null;
  }, [firestore, user]);

  const tenantsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    if (user.role === 'Admin') return collection(firestore, 'tenants');
    if (user.role === 'Landlord') return query(collection(firestore, 'tenants'), where('landlordId', '==', user.id));
    return null; // Tenants don't need to see other tenants
  }, [firestore, user]);

  const paymentsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    // Admin can't query all payments without more specific rules, so we return null for now.
    if (user.role === 'Admin') return collectionGroup(firestore, 'payments');
    if (user.role === 'Landlord') return query(collectionGroup(firestore, 'payments'), where('landlordId', '==', user.id));
    if (user.role === 'Tenant') {
       return query(
          collectionGroup(firestore, 'payments'),
          where('tenantId', '==', user.id)
        );
    }
    return null;
  }, [firestore, user]);

  const maintenanceRequestsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
     if (user.role === 'Admin') return collectionGroup(firestore, 'maintenanceRequests');
    if (user.role === 'Landlord') return query(collectionGroup(firestore, 'maintenanceRequests'), where('landlordId', '==', user.id));
     if (user.role === 'Tenant') {
        return query(
          collectionGroup(firestore, 'maintenanceRequests'),
          where('tenantId', '==', user.id)
        );
    }
    return null;
  }, [firestore, user]);

  const allUsersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);
  
  const { data: properties, isLoading: loadingProperties } = useCollection<Property>(propertiesQuery as any);
  const { data: tenants, isLoading: loadingTenants } = useCollection<Tenant>(tenantsQuery);
  const { data: payments, isLoading: loadingPayments } = useCollection<Payment>(paymentsQuery as any);
  const { data: maintenanceRequests, isLoading: loadingMaintenance } = useCollection<MaintenanceRequest>(maintenanceRequestsQuery as any);
  const { data: allUsers, isLoading: loadingUsers } = useCollection<User>(allUsersQuery);
  
  if (!user || loadingProperties || loadingTenants || loadingPayments || loadingMaintenance || loadingUsers) {
    return (
        <>
            <PageHeader
                title="Dashboard"
                description={`Welcome back, loading your properties...`}
            />
            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
            </div>
            <div className="mt-8 grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
              <Skeleton className="h-96 xl:col-span-2" />
              <Skeleton className="h-96" />
            </div>
        </>
    );
  }

  const isTenant = user.role === 'Tenant';

  const activeTenants = tenants?.filter((t) => t.status === 'active').length || 0;
  const totalProperties = properties?.length || 0;
  const openMaintenance = maintenanceRequests?.filter(
    (m) => m.status !== 'resolved'
  ).length || 0;
  const outstandingRent = (payments || [])
    .filter((p) => p.status === 'overdue')
    .reduce((acc, p) => acc + p.amount, 0);

  const recentPayments = [...(payments || [])]
    .filter((p) => p.status === 'paid')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 2);

  const recentMaintenance = [...(maintenanceRequests || [])]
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
            <p className="text-xs text-muted-foreground">From {(payments || []).filter(p=>p.status === 'overdue').length} tenant(s)</p>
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
                  const tenant = allUsers?.find(
                    (t) => t.id === (activity as Payment).tenantId && t.role === 'Tenant'
                  );
                  const property = properties?.find(
                    (p) => p.id === (tenant as Tenant)?.propertyId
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
                  const tenant = allUsers?.find(
                    (t) => t.id === (activity as MaintenanceRequest).tenantId
                  );
                  const property = properties?.find(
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

    