
'use client';
import Image from 'next/image';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PageHeader } from '@/components/page-header';
import { AddEditTenantDialog } from '@/components/tenants/add-edit-tenant-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/hooks/use-auth';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import type { Tenant, Property } from '@/lib/data';
import {
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  setDocumentNonBlocking,
} from '@/firebase/non-blocking-updates';
import { Skeleton } from '@/components/ui/skeleton';

export default function TenantsPage() {
  const { user } = useAuth();
  const firestore = useFirestore();

  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState<Tenant | null>(null);

  const tenantsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    if (user.role === 'Admin') return collection(firestore, 'users'); // Will need filtering client-side for tenants
    if (user.role === 'Landlord')
      return query(collection(firestore, 'users'), where('landlordId', '==', user.id), where('role', '==', 'Tenant'));
    return null;
  }, [firestore, user]);

  const propertiesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'properties'); // simplified for demo
  }, [firestore, user]);

  const { data: allUsers, isLoading: loadingTenants } =
    useCollection<Tenant>(tenantsQuery);
  const { data: properties, isLoading: loadingProperties } =
    useCollection<Property>(propertiesQuery);

  const tenants = allUsers?.filter(u => u.role === 'Tenant');

  const handleSaveTenant = (
    tenantData: Omit<Tenant, 'id' | 'role' | 'username'>,
    id?: string
  ) => {
    if (!firestore) return;
    const { landlordId, propertyId, ...restOfData } = tenantData;

    const dataToSave = {
      ...restOfData,
      role: 'Tenant',
      landlordId,
      propertyId,
    };

    if (id) {
      // Editing existing tenant
      const docRef = doc(firestore, 'users', id);
      setDocumentNonBlocking(docRef, dataToSave, { merge: true });
    } else {
      // Adding new tenant
      // Note: This simplified approach doesn't create a Firebase Auth user.
      // A full implementation would first create the user in Auth, get the UID,
      // and then create the Firestore document with that UID.
      addDocumentNonBlocking(collection(firestore, 'users'), dataToSave);
    }
  };

  const handleDeleteTenant = (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'users', id);
    deleteDocumentNonBlocking(docRef);
    setTenantToDelete(null);
  };

  const openEditDialog = (tenant: Tenant) => {
    setEditingTenant(tenant);
    setIsAddDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingTenant(null);
    setIsAddDialogOpen(true);
  };

  if (loadingTenants || loadingProperties) {
    return (
      <>
        <PageHeader
          title="Tenants"
          description="Manage your tenants and their information."
        >
          <Button disabled>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Tenant
          </Button>
        </PageHeader>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </CardHeader>
          <CardContent>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4">
                <Skeleton className="h-16 w-16 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Tenants"
        description="Manage your tenants and their information."
      >
        <Button onClick={openAddDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Tenant
        </Button>
      </PageHeader>
       <AddEditTenantDialog
          isOpen={isAddDialogOpen}
          setIsOpen={setIsAddDialogOpen}
          onSave={handleSaveTenant}
          tenant={editingTenant}
        />
      <Card>
        <CardHeader>
          <CardTitle>Tenant Roster</CardTitle>
          <CardDescription>
            A list of all tenants in your properties.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hidden w-[100px] sm:table-cell">
                  <span className="sr-only">Image</span>
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Property</TableHead>
                <TableHead className="hidden md:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">
                  Rent Due Date
                </TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenants && tenants.map((tenant) => {
                const property = properties?.find(
                  (p) => p.id === tenant.propertyId
                );
                return (
                  <TableRow key={tenant.id}>
                    <TableCell className="hidden sm:table-cell">
                      <Image
                        alt="Tenant avatar"
                        className="aspect-square rounded-full object-cover"
                        height="64"
                        src={tenant.avatarUrl}
                        width="64"
                        data-ai-hint={tenant.avatarHint}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      <Link href={`/tenants/${tenant.id}`} className="hover:underline">
                        {tenant.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{property?.name}</div>
                      <div className="hidden text-sm text-muted-foreground md:inline">
                        {property?.address}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge
                        variant={
                          tenant.status === 'active' ? 'default' : 'secondary'
                        }
                        className={
                          tenant.status === 'active'
                            ? 'bg-green-700/20 text-green-400 border-green-700/30'
                            : ''
                        }
                      >
                        {tenant.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {new Date(tenant.rentDueDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            aria-haspopup="true"
                            size="icon"
                            variant="ghost"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem
                            onSelect={() => openEditDialog(tenant)}
                          >
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                             <Link href={`/tenants/${tenant.id}`}>View Details</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => setTenantToDelete(tenant)}
                            className="text-destructive"
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <AlertDialog
        open={!!tenantToDelete}
        onOpenChange={() => setTenantToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              tenant and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                tenantToDelete && handleDeleteTenant(tenantToDelete.id)
              }
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
