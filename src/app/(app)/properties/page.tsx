
'use client';
import Image from 'next/image';
import {
  collectionGroup,
  query,
  where,
  doc,
  deleteDoc,
} from 'firebase/firestore';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  Bath,
  BedDouble,
  MoreHorizontal,
  PlusCircle,
  UserCircle,
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { useState } from 'react';
import type { Property, Tenant, User } from '@/lib/data';
import { AddEditPropertyDialog } from '@/components/property-add-dialog';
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
import { Skeleton } from '@/components/ui/skeleton';
import {
  setDocumentNonBlocking,
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
} from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';

export default function PropertiesPage() {
  const { user } = useAuth();
  const firestore = useFirestore();

  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(
    null
  );

  const propertiesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    if (user.role === 'Admin') return collectionGroup(firestore, 'properties');
    if (user.role === 'Landlord')
      return query(
        collection(firestore, `landlords/${user.id}/properties`),
        where('landlordId', '==', user.id)
      );
    return null;
  }, [firestore, user]);

  const tenantsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'tenants');
  }, [firestore]);

  const { data: properties, isLoading: loadingProperties } =
    useCollection<Property>(propertiesQuery as any);
  const { data: tenants, isLoading: loadingTenants } =
    useCollection<Tenant>(tenantsQuery);

  const handleSaveProperty = (
    propertyData: Omit<Property, 'id'>,
    id?: string
  ) => {
    if (!firestore || !user || user.role === 'Tenant') return;

    const landlordId =
      user.role === 'Admin' ? propertyData.landlordId : user.id;
    if (!landlordId) return;

    const collectionRef = collection(firestore, `landlords/${landlordId}/properties`);

    if (id) {
      // Editing existing property
      const docRef = doc(collectionRef, id);
      setDocumentNonBlocking(docRef, propertyData, { merge: true });
    } else {
      // Adding new property
      addDocumentNonBlocking(collectionRef, propertyData);
    }
  };

  const handleDeleteProperty = (property: Property) => {
    if (!firestore || !property.landlordId) return;
    const docRef = doc(
      firestore,
      `landlords/${property.landlordId}/properties`,
      property.id
    );
    deleteDocumentNonBlocking(docRef);
    setPropertyToDelete(null);
  };

  const openEditDialog = (property: Property) => {
    setEditingProperty(property);
    setIsAddDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingProperty(null);
    setIsAddDialogOpen(true);
  };

  if (loadingProperties || loadingTenants) {
    return (
      <>
        <PageHeader
          title="Properties"
          description="View and manage all your properties."
        >
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Property
          </Button>
        </PageHeader>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-48 w-full" />
              <CardContent className="p-4 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/4" />
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Skeleton className="h-8 w-1/3" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Properties"
        description="View and manage all your properties."
      >
        <Button onClick={openAddDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Property
        </Button>
      </PageHeader>
      <AddEditPropertyDialog
        isOpen={isAddDialogOpen}
        setIsOpen={setIsAddDialogOpen}
        onSave={handleSaveProperty}
        property={editingProperty}
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {properties && properties.map((property) => {
          const tenant = tenants?.find((t) => t.id === property.tenantId);
          return (
            <Card key={property.id}>
              <CardHeader className="p-0">
                <div className="relative h-48 w-full">
                  <Image
                    src={property.imageUrl}
                    alt={property.address}
                    fill
                    className="object-cover rounded-t-lg"
                    data-ai-hint={property.imageHint}
                  />
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid gap-1">
                  <CardTitle className="text-lg font-headline">
                    {property.name}
                  </CardTitle>
                  <CardDescription>{property.address}</CardDescription>
                  <p className="font-semibold">${property.rent}/month</p>
                </div>
                <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <BedDouble className="h-4 w-4" />
                    <span>{property.bedrooms} beds</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Bath className="h-4 w-4" />
                    <span>{property.bathrooms} baths</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  {tenant ? (
                    <>
                      <UserCircle className="h-5 w-5 text-green-400" />
                      <span className="text-sm font-medium">
                        {tenant.name}
                      </span>
                    </>
                  ) : (
                    <Badge variant="outline">Vacant</Badge>
                  )}
                </div>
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
                      onSelect={() => openEditDialog(property)}
                    >
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() => setPropertyToDelete(property)}
                      className="text-destructive"
                    >
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardFooter>
            </Card>
          );
        })}
      </div>
      <AlertDialog
        open={!!propertyToDelete}
        onOpenChange={() => setPropertyToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              property and remove its data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                propertyToDelete && handleDeleteProperty(propertyToDelete)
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
