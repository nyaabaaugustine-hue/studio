
'use client';
import Image from 'next/image';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

import {
  landlords as initialLandlords,
  properties,
  type Landlord,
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
import { AddEditLandlordDialog } from '@/components/landlords/add-edit-landlord-dialog';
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

export default function LandlordsPage() {
    return (
        <ProtectedRoute allowedRoles={['Admin']}>
            <LandlordsPageContent />
        </ProtectedRoute>
    )
}


function LandlordsPageContent() {
  const [landlords, setLandlords] = useState<Landlord[]>(initialLandlords);
  const [editingLandlord, setEditingLandlord] = useState<Landlord | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [landlordToDelete, setLandlordToDelete] = useState<Landlord | null>(null);

  useEffect(() => {
    const storedUsers = localStorage.getItem("allUsers");
    if (storedUsers) {
      const users = JSON.parse(storedUsers);
      setLandlords(users.filter((u: any) => u.role === 'Landlord'));
    } else {
      setLandlords(initialLandlords);
    }
  }, []);

  const handleSaveLandlord = (
    landlordData: Omit<Landlord, 'id' | 'role'>,
    id?: string
  ) => {
    let updatedLandlords;
    if (id) {
      updatedLandlords = landlords.map((l) =>
        l.id === id ? { ...l, ...landlordData, role: 'Landlord' } : l
      );
    } else {
      const newLandlord: Landlord = {
        ...landlordData,
        id: `l${landlords.length + Date.now()}`, // More unique ID
        role: 'Landlord' as const,
      };
      updatedLandlords = [newLandlord, ...landlords];
    }
    setLandlords(updatedLandlords);
    
    // Also update the full user list in localStorage to enable login
    const storedAllUsers = localStorage.getItem('allUsers');
    const allUsers = storedAllUsers ? JSON.parse(storedAllUsers) : initialAllUsers;
    const otherUsers = allUsers.filter((u: any) => u.role !== 'Landlord');
    localStorage.setItem('allUsers', JSON.stringify([...otherUsers, ...updatedLandlords]));
  };

  const handleDeleteLandlord = (id: string) => {
    const updatedLandlords = landlords.filter((l) => l.id !== id);
    setLandlords(updatedLandlords);
    
    const storedAllUsers = localStorage.getItem('allUsers');
    const allUsers = storedAllUsers ? JSON.parse(storedAllUsers) : initialAllUsers;
    const otherUsers = allUsers.filter((u: any) => u.role !== 'Landlord');
    localStorage.setItem('allUsers', JSON.stringify([...otherUsers, ...updatedLandlords]));

    setLandlordToDelete(null);
  };

  const openEditDialog = (landlord: Landlord) => {
    setEditingLandlord(landlord);
    setIsAddDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingLandlord(null);
    setIsAddDialogOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Landlords"
        description="Manage your landlords and their information."
      >
        <Button onClick={openAddDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Landlord
        </Button>
      </PageHeader>
       <AddEditLandlordDialog
          isOpen={isAddDialogOpen}
          setIsOpen={setIsAddDialogOpen}
          onSave={handleSaveLandlord}
          landlord={editingLandlord}
        />
      <Card>
        <CardHeader>
          <CardTitle>Landlord Roster</CardTitle>
          <CardDescription>
            A list of all landlords in the system.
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
                <TableHead>Email</TableHead>
                <TableHead className="hidden md:table-cell">Properties</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {landlords.map((landlord) => {
                const landlordProperties = properties.filter(
                  (p) => p.landlordId === landlord.id
                );
                return (
                  <TableRow key={landlord.id}>
                    <TableCell className="hidden sm:table-cell">
                      <Image
                        alt="Landlord avatar"
                        className="aspect-square rounded-full object-cover"
                        height="64"
                        src={landlord.avatarUrl}
                        width="64"
                        data-ai-hint={landlord.avatarHint}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                        {landlord.name}
                    </TableCell>
                    <TableCell>{landlord.email}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {landlordProperties.length}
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
                            onSelect={() => openEditDialog(landlord)}
                          >
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => setLandlordToDelete(landlord)}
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
        open={!!landlordToDelete}
        onOpenChange={() => setLandlordToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              landlord and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                landlordToDelete && handleDeleteLandlord(landlordToDelete.id)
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
