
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
      <DialogContent className="sm:max-w-lg">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 py-4">
          <div className="space-y-4">
             <div className="space-y-2">
                <Label htmlFor="title">
                Title
                </Label>
                <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Noise Complaint"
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
                <Label htmlFor="submitter">
                Submitter
                </Label>
                <Select value={submittedById} onValueChange={setSubmittedById}>
                <SelectTrigger id="submitter">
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
          <Button onClick={handleSave}>Save Complaint</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
