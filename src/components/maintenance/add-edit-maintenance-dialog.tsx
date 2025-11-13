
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
import { properties as allProperties, tenants as allTenants } from '@/lib/data';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';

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
  const { user } = useAuth();
  const [issue, setIssue] = useState('');
  const [description, setDescription] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [tenantId, setTenantId] = useState('');

  const properties = user?.role === 'Landlord' ? allProperties.filter(p => p.landlordId === user.id) : allProperties;
  const tenants = user?.role === 'Landlord' ? allTenants.filter(t => t.landlordId === user.id) : allTenants;

  useEffect(() => {
    if (isOpen && request) {
      setIssue(request.issue);
      setDescription(request.description);
      setPropertyId(request.propertyId);
      setTenantId(request.tenantId);
    } else if (isOpen && !request) {
      // Reset form for new request
      setIssue('');
      setDescription('');
      setPropertyId('');
      setTenantId(user?.role === 'Tenant' ? user.id : '');
    }
  }, [request, isOpen, user]);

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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {request ? 'Edit Maintenance Request' : 'New Maintenance Request'}
          </DialogTitle>
          <DialogDescription>
            {request
              ? 'Update the details of the maintenance request.'
              : 'Fill in the details for the new request.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 py-4">
             <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="issue">
                    Issue
                    </Label>
                    <Input
                    id="issue"
                    value={issue}
                    onChange={(e) => setIssue(e.target.value)}
                    placeholder="e.g., Leaky Faucet"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="property">
                    Property
                    </Label>
                    <Select value={propertyId} onValueChange={setPropertyId}>
                    <SelectTrigger id="property">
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
                <div className="space-y-2">
                    <Label htmlFor="tenant">
                    Tenant
                    </Label>
                    <Select value={tenantId} onValueChange={setTenantId} disabled={user?.role === 'Tenant'}>
                    <SelectTrigger id="tenant">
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
            <div className="space-y-2">
                <Label htmlFor="description">
                Description
                </Label>
                <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Please provide details about the issue."
                className="min-h-[200px]"
                />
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
