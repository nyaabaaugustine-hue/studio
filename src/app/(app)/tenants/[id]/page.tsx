
'use client';

import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  tenants as mockTenants,
  properties as mockProperties,
  payments as mockPayments,
  maintenanceRequests as mockMaintenanceRequests,
  complaints as mockComplaints,
} from '@/lib/data';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Mail,
  Phone,
  Building,
  DollarSign,
  Wrench,
  CircleUser,
  ShieldAlert,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { notFound } from 'next/navigation';

export default function TenantDetailPage() {
  const params = useParams();
  const tenantId = params.id;

  const tenant = mockTenants.find((t) => t.id === tenantId);

  if (!tenant) {
    return notFound();
  }

  const property = mockProperties.find((p) => p.id === tenant.propertyId);
  const tenantPayments = mockPayments.filter((p) => p.tenantId === tenantId);
  const tenantMaintenanceRequests = mockMaintenanceRequests.filter(
    (req) => req.tenantId === tenantId
  );
  const tenantComplaints = mockComplaints.filter(
    (c) => c.submittedById === tenantId
  );

  const rentBalance = tenantPayments
    .filter((p) => p.status === 'overdue')
    .reduce((acc, p) => acc + p.amount, 0);

  return (
    <>
      <PageHeader
        title={tenant.name}
        description={`Viewing details for tenant #${tenant.id}`}
      />

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Tenant Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={tenant.avatarUrl} alt={tenant.name} />
                  <AvatarFallback>
                    {tenant.name.slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="text-center">
                <h2 className="text-xl font-semibold">{tenant.name}</h2>
                <p className="text-muted-foreground">{tenant.email}</p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{tenant.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>(123) 456-7890</span>
                </div>
                <div className="flex items-center gap-2">
                  <CircleUser className="h-4 w-4 text-muted-foreground" />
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
                </div>
              </div>
            </CardContent>
          </Card>

          {property && (
            <Card>
              <CardHeader>
                <CardTitle>Property & Rent</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <Link href={`/properties`} className="hover:underline">
                    {property.name}
                  </Link>
                </div>
                <p className="text-muted-foreground pl-6">{property.address}</p>
                <div className="flex items-center gap-2 pt-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>${property.rent}/month</span>
                </div>
                {rentBalance > 0 && (
                   <div className="flex items-center gap-2 text-destructive">
                    <DollarSign className="h-4 w-4" />
                    <span>${rentBalance.toLocaleString()} overdue</span>
                   </div>
                )}
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-xs">Rent due on {new Date(tenant.rentDueDate).toLocaleDateString()}</span>
                 </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="md:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>
                Recent payments for this tenant.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tenantPayments.slice(0, 5).map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>
                        {new Date(payment.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>${payment.amount.toFixed(2)}</TableCell>
                      <TableCell>{payment.paymentMethod}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            payment.status === 'paid'
                              ? 'default'
                              : payment.status === 'overdue'
                              ? 'destructive'
                              : 'secondary'
                          }
                           className={
                            payment.status === 'paid'
                                ? 'bg-green-700/20 text-green-400 border-green-700/30'
                                : ''
                            }
                        >
                          {payment.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                   {tenantPayments.length === 0 && <TableRow><TableCell colSpan={4} className="text-center">No payment history.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Maintenance Requests</CardTitle>
              <CardDescription>
                Recent maintenance requests from this tenant.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Issue</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tenantMaintenanceRequests.slice(0, 5).map((req) => (
                    <TableRow key={req.id}>
                      <TableCell>
                        {new Date(req.dateReported).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{req.issue}</TableCell>
                      <TableCell>
                       <Badge
                            variant={
                            req.status === 'resolved'
                                ? 'default'
                                : req.status === 'pending'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className={
                            req.status === 'resolved'
                                ? 'bg-green-700/20 text-green-400 border-green-700/30'
                                : ''
                            }
                        >
                          {req.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {tenantMaintenanceRequests.length === 0 && <TableRow><TableCell colSpan={3} className="text-center">No maintenance requests.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
           <Card>
            <CardHeader>
              <CardTitle>Complaints History</CardTitle>
              <CardDescription>
                Recent complaints from this tenant.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tenantComplaints.slice(0, 5).map((complaint) => (
                    <TableRow key={complaint.id}>
                      <TableCell>
                        {new Date(complaint.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{complaint.title}</TableCell>
                      <TableCell>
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
                      </TableCell>
                    </TableRow>
                  ))}
                   {tenantComplaints.length === 0 && <TableRow><TableCell colSpan={3} className="text-center">No complaints filed.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
