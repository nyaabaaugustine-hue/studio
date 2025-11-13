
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
import type { Complaint } from '@/lib/data';
import { properties, tenants, landlord } from '@/lib/data';
import { useState, useEffect } from 'react';

type AddEditComplaintDialogProps = {
  complaint?: Complaint | null;
  onSave: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'resolution'>, id?: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

export function AddEditComplaintDialog({
  complaint,
  onSave,
  isOpen,
  setIsOpen,
}: AddEditComplaintDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [submittedById, setSubmittedById] = useState('');

  useEffect(() => {
    if (isOpen && complaint) {
      setTitle(complaint.title);
      setDescription(complaint.description);
      setPropertyId(complaint.propertyId);
      setSubmittedById(complaint.submittedById);
    } else if (!complaint) {
      // Reset form for new complaint
      setTitle('');
      setDescription('');
      setPropertyId('');
      setSubmittedById('');
    }
  }, [complaint, isOpen]);

  const allUsers = [landlord, ...tenants];

  const handleSave = () => {
    if (!title || !description || !propertyId || !submittedById) {
      // Maybe show a toast?
      return;
    }
    onSave(
      {
        title,
        description,
        propertyId,
        submittedById,
      },
      complaint?.id
    );
    setIsOpen(false);
  };
  
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      // Reset form when dialog is closed by any means
      setTitle('');
      setDescription('');
      setPropertyId('');
      setSubmittedById('');
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {complaint ? 'Edit Complaint' : 'Add New Complaint'}
          </DialogTitle>
          <DialogDescription>
            {complaint
              ? 'Update the details of the complaint.'
              : 'Fill in the details for the new complaint.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Title
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="col-span-3"
              placeholder="e.g., Noise Complaint"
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
            <Label htmlFor="submitter" className="text-right">
              Submitter
            </Label>
            <Select value={submittedById} onValueChange={setSubmittedById}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a user" />
              </SelectTrigger>
              <SelectContent>
                {allUsers.map((user) => (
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
          <Button onClick={handleSave}>Save Complaint</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
