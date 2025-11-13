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
import { maintenanceRequests, properties, tenants } from '@/lib/data';

export default function MaintenancePage() {
  const pendingRequests = maintenanceRequests.filter(
    (req) => req.status === 'pending'
  );
  const inProgressRequests = maintenanceRequests.filter(
    (req) => req.status === 'in-progress'
  );
  const resolvedRequests = maintenanceRequests.filter(
    (req) => req.status === 'resolved'
  );

  const renderRequestCard = (request: typeof maintenanceRequests[0]) => {
    const property = properties.find((p) => p.id === request.propertyId);
    const tenant = tenants.find((t) => t.id === request.tenantId);
    return (
      <Card key={request.id}>
        <CardHeader>
          <CardTitle>{request.issue}</CardTitle>
          <CardDescription>
            Reported by {tenant?.name || 'N/A'} for property{' '}
            {property?.address || 'N/A'} on{' '}
            {new Date(request.dateReported).toLocaleDateString()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{request.description}</p>
        </CardContent>
        <CardFooter>
          {request.status === 'pending' && (
            <Button>Mark as In Progress</Button>
          )}
          {request.status === 'in-progress' && (
            <Button>Mark as Resolved</Button>
          )}
           {request.status === 'resolved' && (
            <p className="text-sm text-green-400">Resolved</p>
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
