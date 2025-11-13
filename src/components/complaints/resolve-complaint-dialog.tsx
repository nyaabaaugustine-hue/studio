
'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type ResolveComplaintDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onResolve: (resolution: string) => void;
};

export function ResolveComplaintDialog({
  isOpen,
  onClose,
  onResolve,
}: ResolveComplaintDialogProps) {
  const [resolution, setResolution] = useState('');

  const handleResolve = () => {
    if (resolution.trim()) {
      onResolve(resolution);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Resolve Complaint</DialogTitle>
          <DialogDescription>
            Describe the actions taken to resolve this complaint. This will be
            visible to the tenant.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="resolution-notes">Resolution Notes</Label>
            <Textarea
              id="resolution-notes"
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              placeholder="e.g., Spoke with the upstairs neighbor about quiet hours..."
              className="min-h-[120px]"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleResolve}>Mark as Resolved</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
