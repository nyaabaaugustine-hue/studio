
'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { Payment } from '@/lib/data';
import { tenants } from '@/lib/data';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

type AddPaymentDialogProps = {
  children: React.ReactNode;
  onSave: (payment: Omit<Payment, 'id'>) => void;
};

export function AddPaymentDialog({
  children,
  onSave,
}: AddPaymentDialogProps) {
  const [open, setOpen] = useState(false);
  const [tenantId, setTenantId] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [status, setStatus] = useState<Payment['status']>('due');
  const [paymentMethod, setPaymentMethod] = useState<Payment['paymentMethod']>('Bank Transfer');
  
  const handleSave = () => {
    if (!tenantId || amount === '' || !date || !paymentMethod) {
        // Maybe show a toast?
        return;
    }
    onSave({
      tenantId,
      amount: Number(amount),
      date: date.toISOString(),
      status,
      paymentMethod,
    });
    setOpen(false);
    // Reset form
    setTenantId('');
    setAmount('');
    setDate(new Date());
    setStatus('due');
    setPaymentMethod('Bank Transfer');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Add New Payment
          </DialogTitle>
          <DialogDescription>
            Fill in the details for the new payment record.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 py-4">
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="tenant">Tenant</Label>
                    <Select value={tenantId} onValueChange={setTenantId}>
                        <SelectTrigger id="tenant">
                            <SelectValue placeholder="Select a tenant" />
                        </SelectTrigger>
                        <SelectContent>
                            {tenants.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                                {t.name}
                            </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="amount">
                        Amount
                    </Label>
                    <Input
                        id="amount"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="1500"
                    />
                </div>
            </div>
            <div className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="paymentMethod">Payment Method</Label>
                    <Select value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as Payment['paymentMethod'])}>
                        <SelectTrigger id="paymentMethod">
                            <SelectValue placeholder="Select a method" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                            <SelectItem value="Paypal">Paypal</SelectItem>
                            <SelectItem value="Mobile Money">Mobile Money</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={status} onValueChange={(value) => setStatus(value as Payment['status'])}>
                        <SelectTrigger id="status">
                            <SelectValue placeholder="Select a status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="due">Due</SelectItem>
                            <SelectItem value="overdue">Overdue</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
             <div className="md:col-span-2 space-y-2">
              <Label htmlFor="date">Payment Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Payment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
