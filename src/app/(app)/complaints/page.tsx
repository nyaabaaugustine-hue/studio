
'use client';

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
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

type User = typeof tenants[0] | typeof landlord;

export default function ComplaintsPage() {
  const [complaints, setComplaints] =
    useState<Complaint[]>(initialComplaints);

  const handleSaveComplaint = (newComplaintData: Omit<Complaint, 'id'>) => {
    const newComplaint = {
      ...newComplaintData,
      id: `c${complaints.length + 1}`,
    };
    setComplaints((prev) => [newComplaint, ...prev]);
  };

  const updateComplaintStatus = (complaintId: string, status: Complaint['status']) => {
    setComplaints(complaints.map(c => c.id === complaintId ? {...c, status} : c));
  }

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
    return (
      <Card key={complaint.id}>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
                <CardTitle>{complaint.title}</CardTitle>
                <CardDescription>
                    Reported by {submitter?.name || 'N/A'} for property{' '}
                    {property?.address || 'N/A'} on{' '}
                    {new Date(complaint.createdAt).toLocaleDateString()}
                </CardDescription>
            </div>
            <Badge
                variant={
                    complaint.status === 'resolved'
                    ? 'default'
                    : complaint.status === 'pending'
                    ? 'destructive'
                    : 'secondary'
                }
                className={complaint.status === 'resolved' ? 'bg-green-700/20 text-green-400 border-green-700/30' : ''}
            >
                {complaint.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {complaint.description}
          </p>
        </CardContent>
        <CardFooter className="gap-2">
          {complaint.status === 'pending' && (
            <Button onClick={() => updateComplaintStatus(complaint.id, 'in-progress')}>Mark as In Progress</Button>
          )}
          {complaint.status === 'in-progress' && (
            <Button onClick={() => updateComplaintStatus(complaint.id, 'resolved')}>Mark as Resolved</Button>
          )}
          <Button variant="outline">View Details</Button>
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
        <AddEditComplaintDialog onSave={handleSaveComplaint}>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Complaint
          </Button>
        </AddEditComplaintDialog>
      </PageHeader>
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
    </>
  );
}
