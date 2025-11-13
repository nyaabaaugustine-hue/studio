
'use client';

import { useState } from 'react';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/page-header';
import {
  complaints as initialComplaints,
  properties,
  tenants,
  landlord,
  type Complaint,
} from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { AddEditComplaintDialog } from '@/components/complaints/add-complaint-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { ResolveComplaintDialog } from '@/components/complaints/resolve-complaint-dialog';
import Link from 'next/link';

type User = (typeof tenants)[0] | typeof landlord;

export default function ComplaintsPage() {
  const [complaints, setComplaints] =
    useState<Complaint[]>(initialComplaints);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false);
  const [editingComplaint, setEditingComplaint] = useState<Complaint | null>(
    null
  );
  const [complaintToResolve, setComplaintToResolve] =
    useState<Complaint | null>(null);
  const [complaintToDelete, setComplaintToDelete] = useState<Complaint | null>(
    null
  );

  const handleSaveComplaint = (
    complaintData: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'status'>,
    id?: string
  ) => {
    if (id) {
      setComplaints((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, ...complaintData, updatedAt: new Date().toISOString() }
            : c
        )
      );
    } else {
      const newComplaint: Complaint = {
        ...complaintData,
        id: `c${complaints.length + 1}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'pending',
      };
      setComplaints((prev) => [newComplaint, ...prev]);
    }
  };

  const handleDeleteComplaint = (id: string) => {
    setComplaints((prev) => prev.filter((c) => c.id !== id));
    setComplaintToDelete(null);
  };

  const openAddDialog = () => {
    setEditingComplaint(null);
    setIsAddEditDialogOpen(true);
  };

  const openEditDialog = (complaint: Complaint) => {
    setEditingComplaint(complaint);
    setIsAddEditDialogOpen(true);
  };

  const openResolveDialog = (complaint: Complaint) => {
    setComplaintToResolve(complaint);
    setIsResolveDialogOpen(true);
  };

  const handleResolveComplaint = (resolution: string) => {
    if (!complaintToResolve) return;
    updateComplaintStatus(complaintToResolve.id, 'resolved', resolution);
    setIsResolveDialogOpen(false);
    setComplaintToResolve(null);
  };

  const updateComplaintStatus = (
    complaintId: string,
    status: Complaint['status'],
    resolution?: string
  ) => {
    setComplaints(
      complaints.map((c) =>
        c.id === complaintId
          ? { ...c, status, resolution, updatedAt: new Date().toISOString() }
          : c
      )
    );
  };

  const pendingComplaints = complaints.filter(
    (req) => req.status === 'pending'
  );
  const inProgressComplaints = complaints.filter(
    (req) => req.status === 'in-progress'
  );
  const resolvedComplaints = complaints.filter(
    (req) => req.status === 'resolved'
  );

  const getUserById = (id: string): User | undefined => {
    if (id === 'landlord') return landlord;
    return tenants.find((t) => t.id === id);
  };

  const renderComplaintCard = (complaint: Complaint) => {
    const property = properties.find((p) => p.id === complaint.propertyId);
    const submitter = getUserById(complaint.submittedById);
    const tenant = tenants.find(t => t.id === complaint.submittedById);
    return (
      <Card key={complaint.id}>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>{complaint.title}</CardTitle>
              <CardDescription>
                Reported by{' '}
                {tenant ? (
                  <Link href={`/tenants/${tenant.id}`} className="font-medium hover:underline">
                    {tenant.name}
                  </Link>
                ) : (
                  submitter?.name || 'N/A'
                )}{' '}
                for property {property?.address || 'N/A'} on{' '}
                {new Date(complaint.createdAt).toLocaleDateString()}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  complaint.status === 'resolved'
                    ? 'default'
                    : complaint.status === 'pending'
                    ? 'destructive'
                    : 'secondary'
                }
                className={
                  complaint.status === 'resolved'
                    ? 'bg-green-700/20 text-green-400 border-green-700/30'
                    : ''
                }
              >
                {complaint.status}
              </Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button aria-haspopup="true" size="icon" variant="ghost">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Toggle menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => openEditDialog(complaint)}>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => setComplaintToDelete(complaint)}
                    className="text-destructive"
                  >
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {complaint.description}
          </p>
          {complaint.status === 'resolved' && complaint.resolution && (
            <div className="mt-4 p-3 bg-muted rounded-md border">
              <h4 className="font-semibold text-sm">Actions Taken</h4>
              <p className="text-sm text-muted-foreground mt-1">
                {complaint.resolution}
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter className="gap-2">
          {complaint.status === 'pending' && (
            <Button
              onClick={() => updateComplaintStatus(complaint.id, 'in-progress')}
            >
              Mark as In Progress
            </Button>
          )}
          {complaint.status === 'in-progress' && (
            <Button onClick={() => openResolveDialog(complaint)}>
              Mark as Resolved
            </Button>
          )}
          <Button variant="outline" onClick={() => openEditDialog(complaint)}>
            View Details
          </Button>
        </CardFooter>
      </Card>
    );
  };

  return (
    <>
      <PageHeader
        title="Complaints"
        description="Track and manage all complaints."
      >
        <Button onClick={openAddDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Complaint
        </Button>
      </PageHeader>
      <AddEditComplaintDialog
        isOpen={isAddEditDialogOpen}
        setIsOpen={setIsAddEditDialogOpen}
        onSave={handleSaveComplaint}
        complaint={editingComplaint}
      />
      <ResolveComplaintDialog
        isOpen={isResolveDialogOpen}
        onClose={() => setIsResolveDialogOpen(false)}
        onResolve={handleResolveComplaint}
      />
      <Tabs defaultValue="pending">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="in-progress">In Progress</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
        </TabsList>
        <TabsContent value="pending">
          <div className="grid gap-4 mt-4">
            {pendingComplaints.length > 0 ? (
              pendingComplaints.map(renderComplaintCard)
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No pending complaints.
              </p>
            )}
          </div>
        </TabsContent>
        <TabsContent value="in-progress">
          <div className="grid gap-4 mt-4">
            {inProgressComplaints.length > 0 ? (
              inProgressComplaints.map(renderComplaintCard)
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No complaints in progress.
              </p>
            )}
          </div>
        </TabsContent>
        <TabsContent value="resolved">
          <div className="grid gap-4 mt-4">
            {resolvedComplaints.length > 0 ? (
              resolvedComplaints.map(renderComplaintCard)
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No resolved complaints.
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>
      <AlertDialog
        open={!!complaintToDelete}
        onOpenChange={() => setComplaintToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this
              complaint.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                complaintToDelete &&
                handleDeleteComplaint(complaintToDelete.id)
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
