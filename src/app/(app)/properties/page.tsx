'use client';
import Image from 'next/image';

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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Bath, BedDouble, MoreHorizontal, PlusCircle, UserCircle } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { properties as initialProperties, tenants } from '@/lib/data';
import { useState } from 'react';
import type { Property } from '@/lib/data';
import { AddEditPropertyDialog } from '@/components/property-add-dialog';

export default function PropertiesPage() {
    const [properties, setProperties] = useState<Property[]>(initialProperties);

    const handleSaveProperty = (newPropertyData: Omit<Property, "id">) => {
        const newProperty = {
            ...newPropertyData,
            id: `p${properties.length + 1}`
        }
        setProperties(prev => [...prev, newProperty]);
    }

  return (
    <>
      <PageHeader
        title="Properties"
        description="View and manage all your properties."
      >
        <AddEditPropertyDialog onSave={handleSaveProperty}>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Property
            </Button>
        </AddEditPropertyDialog>
      </PageHeader>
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
                  <CardTitle className="text-lg font-headline">{property.address}</CardTitle>
                  <CardDescription className="text-primary-foreground font-semibold">${property.rent}/month</CardDescription>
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
                            <span className="text-sm font-medium">{tenant.name}</span>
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
                    <DropdownMenuItem>Edit</DropdownMenuItem>
                    <DropdownMenuItem>Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </>
  );
}
