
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
  maintenanceRequests as initialRequests,
  properties,
  tenants,
  type MaintenanceRequest,
} from '@/lib/data';
import { Badge } from '@/components/ui/badge';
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
import { AddEditMaintenanceDialog } from '@/components/maintenance/add-edit-maintenance-dialog';
import { ResolveMaintenanceDialog } from '@/components/maintenance/resolve-maintenance-dialog';
import Link from 'next/link';

export default function MaintenancePage() {
  const [requests, setRequests] =
    useState<MaintenanceRequest[]>(initialRequests);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false);
  const [editingRequest, setEditingRequest] =
    useState<MaintenanceRequest | null>(null);
  const [requestToResolve, setRequestToResolve] =
    useState<MaintenanceRequest | null>(null);
  const [requestToDelete, setRequestToDelete] =
    useState<MaintenanceRequest | null>(null);

  const handleSaveRequest = (
    requestData: Omit<
      MaintenanceRequest,
      'id' | 'dateReported' | 'status' | 'updatedAt' | 'resolution'
    >,
    id?: string
  ) => {
    if (id) {
      setRequests((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, ...requestData, updatedAt: new Date().toISOString() }
            : r
        )
      );
    } else {
      const newRequest: MaintenanceRequest = {
        ...requestData,
        id: `m${requests.length + 1}`,
        dateReported: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'pending',
      };
      setRequests((prev) => [newRequest, ...prev]);
    }
  };

  const handleDeleteRequest = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    setRequestToDelete(null);
  };

  const openAddDialog = () => {
    setEditingRequest(null);
    setIsAddEditDialogOpen(true);
  };

  const openEditDialog = (request: MaintenanceRequest) => {
    setEditingRequest(request);
    setIsAddEditDialogOpen(true);
  };

  const openResolveDialog = (request: MaintenanceRequest) => {
    setRequestToResolve(request);
    setIsResolveDialogOpen(true);
  };

  const handleResolveRequest = (resolution: string) => {
    if (!requestToResolve) return;
    updateRequestStatus(requestToResolve.id, 'resolved', resolution);
    setIsResolveDialogOpen(false);
    setRequestToResolve(null);
  };

  const updateRequestStatus = (
    requestId: string,
    status: MaintenanceRequest['status'],
    resolution?: string
  ) => {
    setRequests(
      requests.map((r) =>
        r.id === requestId
          ? { ...r, status, resolution, updatedAt: new Date().toISOString() }
          : r
      )
    );
  };

  const pendingRequests = requests.filter((req) => req.status === 'pending');
  const inProgressRequests = requests.filter(
    (req) => req.status === 'in-progress'
  );
  const resolvedRequests = requests.filter((req) => req.status === 'resolved');

  const renderRequestCard = (request: MaintenanceRequest) => {
    const property = properties.find((p) => p.id === request.propertyId);
    const tenant = tenants.find((t) => t.id === request.tenantId);
    return (
      <Card key={request.id}>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>{request.issue}</CardTitle>
              <CardDescription>
                Reported by{' '}
                {tenant ? (
                  <Link
                    href={`/tenants/${tenant.id}`}
                    className="font-medium hover:underline"
                  >
                    {tenant.name}
                  </Link>
                ) : (
                  'N/A'
                )}{' '}
                for property {property?.address || 'N/A'} on{' '}
                {new Date(request.dateReported).toLocaleDateString()}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  request.status === 'resolved'
                    ? 'default'
                    : request.status === 'pending'
                    ? 'destructive'
                    : 'secondary'
                }
                className={
                  request.status === 'resolved'
                    ? 'bg-green-700/20 text-green-400 border-green-700/30'
                    : ''
                }
              >
                {request.status}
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
                  <DropdownMenuItem onSelect={() => openEditDialog(request)}>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => setRequestToDelete(request)}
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
          <p className="text-sm text-muted-foreground">{request.description}</p>
          {request.status === 'resolved' && request.resolution && (
            <div className="mt-4 p-3 bg-muted rounded-md border">
              <h4 className="font-semibold text-sm">Actions Taken</h4>
              <p className="text-sm text-muted-foreground mt-1">
                {request.resolution}
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter className="gap-2">
          {request.status === 'pending' && (
            <Button
              onClick={() => updateRequestStatus(request.id, 'in-progress')}
            >
              Mark as In Progress
            </Button>
          )}
          {request.status === 'in-progress' && (
            <Button onClick={() => openResolveDialog(request)}>
              Mark as Resolved
            </Button>
          )}
          <Button variant="outline" onClick={() => openEditDialog(request)}>
            View Details
          </Button>
        </CardFooter>
      </Card>
    );
  };

  return (
    <>
      <PageHeader
        title="Maintenance"
        description="Track and manage all maintenance requests."
      >
        <Button onClick={openAddDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Request
        </Button>
      </PageHeader>
      <AddEditMaintenanceDialog
        isOpen={isAddEditDialogOpen}
        setIsOpen={setIsAddEditDialogOpen}
        onSave={handleSaveRequest}
        request={editingRequest}
      />
      <ResolveMaintenanceDialog
        isOpen={isResolveDialogOpen}
        onClose={() => setIsResolveDialogOpen(false)}
        onResolve={handleResolveRequest}
      />
      <Tabs defaultValue="pending">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="in-progress">In Progress</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
        </TabsList>
        <TabsContent value="pending">
          <div className="grid gap-4 mt-4">
            {pendingRequests.length > 0 ? (
              pendingRequests.map(renderRequestCard)
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No pending requests.
              </p>
            )}
          </div>
        </TabsContent>
        <TabsContent value="in-progress">
          <div className="grid gap-4 mt-4">
            {inProgressRequests.length > 0 ? (
              inProgressRequests.map(renderRequestCard)
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No requests in progress.
              </p>
            )}
          </div>
        </TabsContent>
        <TabsContent value="resolved">
          <div className="grid gap-4 mt-4">
            {resolvedRequests.length > 0 ? (
              resolvedRequests.map(renderRequestCard)
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No resolved requests.
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>
      <AlertDialog
        open={!!requestToDelete}
        onOpenChange={() => setRequestToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this
              maintenance request.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                requestToDelete && handleDeleteRequest(requestToDelete.id)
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
