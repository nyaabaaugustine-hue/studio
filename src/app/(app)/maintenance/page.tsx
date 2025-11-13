
'use client';
import { useState } from 'react';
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
import { maintenanceRequests as initialRequests, properties, tenants, type MaintenanceRequest } from '@/lib/data';
import { Badge } from '@/components/ui/badge';

export default function MaintenancePage() {
    const [requests, setRequests] = useState<MaintenanceRequest[]>(initialRequests);

    const updateRequestStatus = (requestId: string, status: MaintenanceRequest['status']) => {
        setRequests(requests.map(r => r.id === requestId ? {...r, status} : r));
    }

  const pendingRequests = requests.filter(
    (req) => req.status === 'pending'
  );
  const inProgressRequests = requests.filter(
    (req) => req.status === 'in-progress'
  );
  const resolvedRequests = requests.filter(
    (req) => req.status === 'resolved'
  );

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
                Reported by {tenant?.name || 'N/A'} for property{' '}
                {property?.address || 'N/A'} on{' '}
                {new Date(request.dateReported).toLocaleDateString()}
              </CardDescription>
            </div>
            <Badge
                variant={
                    request.status === 'resolved'
                    ? 'default'
                    : request.status === 'pending'
                    ? 'destructive'
                    : 'secondary'
                }
                className={request.status === 'resolved' ? 'bg-green-700/20 text-green-400 border-green-700/30' : ''}
            >
                {request.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{request.description}</p>
        </CardContent>
        <CardFooter>
          {request.status === 'pending' && (
            <Button onClick={() => updateRequestStatus(request.id, 'in-progress')}>Mark as In Progress</Button>
          )}
          {request.status === 'in-progress' && (
            <Button onClick={() => updateRequestStatus(request.id, 'resolved')}>Mark as Resolved</Button>
          )}
        </CardFooter>
      </Card>
    );
  };

  return (
    <>
      <PageHeader
        title="Maintenance"
        description="Track and manage all maintenance requests."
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
    </>
  );
}
