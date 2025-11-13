
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/page-header';
import { payments as initialPayments, tenants, type Payment } from '@/lib/data';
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
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { useState } from 'react';
import { AddPaymentDialog } from '@/components/payments/add-payment-dialog';
import Link from 'next/link';

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>(initialPayments);

  const handleMarkAsPaid = (paymentId: string) => {
    setPayments((prevPayments) =>
      prevPayments.map((p) =>
        p.id === paymentId
          ? { ...p, status: 'paid', date: new Date().toISOString() }
          : p
      )
    );
  };
  
  const handleSavePayment = (newPaymentData: Omit<Payment, 'id'>) => {
    const newPayment = {
      ...newPaymentData,
      id: `pay${payments.length + 1}`,
    };
    setPayments((prev) => [newPayment, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  return (
    <>
      <PageHeader
        title="Payments"
        description="Track all rent payments from your tenants."
      >
        <AddPaymentDialog onSave={handleSavePayment}>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Payment
          </Button>
        </AddPaymentDialog>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>
            A complete record of all transactions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tenant</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="hidden md:table-cell">Method</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => {
                const tenant = tenants.find((t) => t.id === payment.tenantId);
                return (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">
                      {tenant ? (
                        <Link href={`/tenants/${tenant.id}`} className="hover:underline">
                          {tenant.name}
                        </Link>
                      ) : (
                        'N/A'
                      )}
                    </TableCell>
                    <TableCell>${payment.amount.toFixed(2)}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {payment.paymentMethod}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {new Date(payment.date).toLocaleDateString()}
                    </TableCell>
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
                          {payment.status !== 'paid' && (
                            <DropdownMenuItem
                              onSelect={() => handleMarkAsPaid(payment.id)}
                            >
                              Mark as Paid
                            </DropdownMenuItem>
                          )}
                           <DropdownMenuItem>View Details</DropdownMenuItem>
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
    </>
  );
}
