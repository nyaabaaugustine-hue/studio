
'use client';

import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  tenants as initialTenants,
  landlords as initialLandlords,
  admin as initialAdmin,
  type Tenant,
  type Landlord,
  type Admin,
  type User,
} from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, PlusCircle, ShieldCheck, User as UserIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { AddEditUserDialog } from '@/components/admin/add-edit-user-dialog';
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
import { ProtectedRoute } from '@/components/protected-route';


export default function AdminPage() {
  return (
    <ProtectedRoute allowedRoles={['Admin']}>
      <AdminPageContent />
    </ProtectedRoute>
  )
}

function AdminPageContent() {
  const [admin, setAdmin] = useState(initialAdmin);
  const [landlords, setLandlords] = useState<Landlord[]>(initialLandlords);
  const [tenants, setTenants] = useState<Tenant[]>(initialTenants);

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
  const [allowNewSignups, setAllowNewSignups] = useState(true);

  const allUsers: User[] = [
    admin,
    ...landlords,
    ...tenants,
  ];

  useEffect(() => {
    const storedAllUsers = localStorage.getItem("allUsers");
    if (storedAllUsers) {
      const users: User[] = JSON.parse(storedAllUsers);
      setAdmin(users.find(u => u.role === 'Admin') as Admin || initialAdmin);
      setLandlords(users.filter(u => u.role === 'Landlord') as Landlord[]);
      setTenants(users.filter(u => u.role === 'Tenant') as Tenant[]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("allUsers", JSON.stringify(allUsers));
  }, [allUsers]);

  const openAddDialog = () => {
    setEditingUser(null);
    setIsAddUserDialogOpen(true);
  };
  
  const openEditDialog = (user: User) => {
    setEditingUser(user);
    setIsAddUserDialogOpen(true);
  };

  const handleSaveUser = (userData: Partial<User>, id?: string) => {
     if (id === 'admin') {
        setAdmin(prev => ({...prev, ...userData, id: 'admin'} as Admin));
     } else if (id && userData.role === 'Landlord') {
        setLandlords(prev => prev.map(l => l.id === id ? { ...l, ...userData as Landlord } : l));
     } else if (id && userData.role === 'Tenant') {
        setTenants(prev => prev.map(t => t.id === id ? { ...t, ...userData as Tenant } : t));
     } else { // New user
        if (userData.role === 'Landlord') {
            const newLandlord: Landlord = {
                id: `l${landlords.length + 1}`,
                name: userData.name || 'New Landlord',
                email: userData.email || '',
                role: 'Landlord',
                username: userData.username || '',
                avatarUrl: userData.avatarUrl || 'https://picsum.photos/seed/newlandlord/100/100',
                avatarHint: 'person photo',
            };
            setLandlords(prev => [newLandlord, ...prev]);
        } else {
            const newTenant: Tenant = {
                id: `t${tenants.length + 1}`,
                name: userData.name || 'New User',
                email: userData.email || '',
                role: 'Tenant',
                username: userData.username || '',
                propertyId: (userData as Tenant).propertyId || '',
                status: 'pending',
                rentDueDate: new Date().toISOString(),
                landlordId: (userData as Tenant).landlordId || '',
                avatarUrl: userData.avatarUrl || 'https://picsum.photos/seed/newtenant/100/100',
                avatarHint: 'person photo',
            };
            setTenants(prev => [newTenant, ...prev]);
        }
     }
  };

  const handleDeleteUser = (id: string, role: string) => {
    if (role === 'Admin') {
        console.warn("Cannot delete the primary admin account.");
    } else if (role === 'Landlord') {
        setLandlords(prev => prev.filter(l => l.id !== id));
    } else if (role === 'Tenant') {
        setTenants(prev => prev.filter(t => t.id !== id));
    }
    setUserToDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Admin"
        description="Manage application-wide settings and data."
      />
       <AddEditUserDialog 
            isOpen={isAddUserDialogOpen}
            setIsOpen={setIsAddUserDialogOpen}
            onSave={handleSaveUser}
            user={editingUser}
        />

      <div className="grid gap-8">
        <Card>
          <CardHeader className="flex-row justify-between items-center">
            <div>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                View and manage all users in the system.
              </CardDescription>
            </div>
             <Button onClick={openAddDialog}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add User
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage
                            src={user.avatarUrl}
                            alt={user.name}
                          />
                          <AvatarFallback>
                            {user.name.slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="font-medium">
                           {user.role === 'Tenant' ? (
                                <Link href={`/tenants/${user.id}`} className="hover:underline">
                                    {user.name}
                                </Link>
                            ) : (
                                user.name
                            )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          user.role === 'Admin' ? 'destructive' : user.role === 'Landlord' ? 'default' : 'secondary'
                        }
                      >
                        <div className="flex items-center gap-1">
                          {user.role === 'Admin' ? (
                            <ShieldCheck className="h-3 w-3" />
                          ) : (
                            <UserIcon className="h-3 w-3" />
                          )}
                          <span>{user.role}</span>
                        </div>
                      </Badge>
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
                          <DropdownMenuItem onSelect={() => openEditDialog(user)}>Edit User</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => setUserToDelete(user)} className="text-destructive" disabled={user.role === 'Admin'}>
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Settings</CardTitle>
            <CardDescription>
              Configure global application settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="maintenance-mode" className="font-medium">Maintenance Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Temporarily disable access to the app for all users except admins.
                </p>
              </div>
              <Switch 
                id="maintenance-mode" 
                checked={isMaintenanceMode}
                onCheckedChange={setIsMaintenanceMode}
              />
            </div>
            <Separator />
             <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="new-signups" className="font-medium">Allow New Sign-ups</Label>
                <p className="text-sm text-muted-foreground">
                  Control whether new users can register for an account.
                </p>
              </div>
              <Switch 
                id="new-signups" 
                checked={allowNewSignups}
                onCheckedChange={setAllowNewSignups}
              />
            </div>
          </CardContent>
           <CardFooter>
            <Button>Save Settings</Button>
          </CardFooter>
        </Card>
        
         <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
            <CardDescription>
              Manage application data and backups.
            </CardDescription>
          </CardHeader>
          <CardFooter className="gap-4">
             <Button variant="outline">Export All Data</Button>
             <Button variant="outline">Import Data</Button>
             <Button variant="destructive">Delete All Data</Button>
          </CardFooter>
        </Card>
      </div>

       <AlertDialog
        open={!!userToDelete}
        onOpenChange={() => setUserToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this
              user and all their associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                userToDelete &&
                handleDeleteUser(userToDelete.id, userToDelete.role)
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
