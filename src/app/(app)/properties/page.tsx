
'use client';
import Image from 'next/image';
import {
  properties as initialProperties,
  tenants as initialTenants,
  type Property,
  type Tenant,
} from '@/lib/data';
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

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [tenants, setTenants] = useState<Tenant[]>(initialTenants);

  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(
    null
  );

  const handleSaveProperty = (
    propertyData: Omit<Property, 'id'>,
    id?: string
  ) => {
    if (id) {
      setProperties(
        properties.map((p) => (p.id === id ? { ...p, ...propertyData } : p))
      );
    } else {
      const newProperty = {
        ...propertyData,
        id: `p${properties.length + 1}`,
      };
      setProperties([newProperty, ...properties]);
    }
  };

  const handleDeleteProperty = (id: string) => {
    setProperties(properties.filter((p) => p.id !== id));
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
        {properties.map((property) => {
          const tenant = tenants.find((t) => t.id === property.tenantId);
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
                propertyToDelete && handleDeleteProperty(propertyToDelete.id)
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
