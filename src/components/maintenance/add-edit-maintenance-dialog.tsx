
'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Textarea } from '@/components/ui/textarea';
import type { MaintenanceRequest } from '@/lib/data';
import { properties, tenants } from '@/lib/data';
import { useState, useEffect } from 'react';

type AddEditMaintenanceDialogProps = {
  request?: MaintenanceRequest | null;
  onSave: (
    request: Omit<
      MaintenanceRequest,
      'id' | 'dateReported' | 'status' | 'updatedAt' | 'resolution'
    >,
    id?: string
  ) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

export function AddEditMaintenanceDialog({
  request,
  onSave,
  isOpen,
  setIsOpen,
}: AddEditMaintenanceDialogProps) {
  const [issue, setIssue] = useState('');
  const [description, setDescription] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [tenantId, setTenantId] = useState('');

  useEffect(() => {
    if (isOpen && request) {
      setIssue(request.issue);
      setDescription(request.description);
      setPropertyId(request.propertyId);
      setTenantId(request.tenantId);
    } else if (!request) {
      // Reset form for new request
      setIssue('');
      setDescription('');
      setPropertyId('');
      setTenantId('');
    }
  }, [request, isOpen]);

  const handleSave = () => {
    if (!issue || !description || !propertyId || !tenantId) {
      // Maybe show a toast?
      return;
    }
    onSave(
      {
        issue,
        description,
        propertyId,
        tenantId,
      },
      request?.id
    );
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      // Reset form when dialog is closed by any means
      setIssue('');
      setDescription('');
      setPropertyId('');
      setTenantId('');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {request ? 'Edit Maintenance Request' : 'Add New Maintenance Request'}
          </DialogTitle>
          <DialogDescription>
            {request
              ? 'Update the details of the maintenance request.'
              : 'Fill in the details for the new request.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="issue" className="text-right">
              Issue
            </Label>
            <Input
              id="issue"
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              className="col-span-3"
              placeholder="e.g., Leaky Faucet"
            />
          </div>
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="description" className="text-right pt-2">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="col-span-3"
              placeholder="Please provide details about the issue."
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="property" className="text-right">
              Property
            </Label>
            <Select value={propertyId} onValueChange={setPropertyId}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a property" />
              </SelectTrigger>
              <SelectContent>
                {properties.map((prop) => (
                  <SelectItem key={prop.id} value={prop.id}>
                    {prop.address}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="tenant" className="text-right">
              Tenant
            </Label>
            <Select value={tenantId} onValueChange={setTenantId}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a tenant" />
              </SelectTrigger>
              <SelectContent>
                {tenants.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Request</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
