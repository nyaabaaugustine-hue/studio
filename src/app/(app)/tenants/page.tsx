
'use client';
import Image from 'next/image';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

import {
  tenants as initialTenants,
  properties,
  type Tenant,
  allUsers as initialAllUsers,
} from '@/lib/data';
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

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>(initialTenants);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState<Tenant | null>(null);

  useEffect(() => {
    const storedUsers = localStorage.getItem("allUsers");
    if (storedUsers) {
      const users = JSON.parse(storedUsers);
      setTenants(users.filter((u: any) => u.role === 'Tenant'));
    } else {
      setTenants(initialTenants);
    }
  }, []);

  const handleSaveTenant = (
    tenantData: Omit<Tenant, 'id' | 'role'>,
    id?: string
  ) => {
    let updatedTenants;
    if (id) {
      updatedTenants = tenants.map((t) =>
        t.id === id ? { ...t, ...tenantData, role: 'Tenant' } : t
      );
    } else {
      const newTenant = {
        ...tenantData,
        id: `t${tenants.length + Date.now()}`,
        role: 'Tenant' as const,
      };
      updatedTenants = [newTenant, ...tenants];
    }
    setTenants(updatedTenants);

    // Also update the full user list in localStorage to enable login
    const storedAllUsers = localStorage.getItem('allUsers');
    const allUsers = storedAllUsers ? JSON.parse(storedAllUsers) : initialAllUsers;
    const otherUsers = allUsers.filter((u: any) => u.role !== 'Tenant');
    localStorage.setItem('allUsers', JSON.stringify([...otherUsers, ...updatedTenants]));
  };

  const handleDeleteTenant = (id: string) => {
    const updatedTenants = tenants.filter((t) => t.id !== id);
    setTenants(updatedTenants);
    
    const storedAllUsers = localStorage.getItem('allUsers');
    const allUsers = storedAllUsers ? JSON.parse(storedAllUsers) : initialAllUsers;
    const otherUsers = allUsers.filter((u: any) => u.role !== 'Tenant');
    localStorage.setItem('allUsers', JSON.stringify([...otherUsers, ...updatedTenants]));
    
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
              {tenants.map((tenant) => {
                const property = properties.find(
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
