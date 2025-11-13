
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

type ResolveMaintenanceDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onResolve: (resolution: string) => void;
};

export function ResolveMaintenanceDialog({
  isOpen,
  onClose,
  onResolve,
}: ResolveMaintenanceDialogProps) {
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
          <DialogTitle>Resolve Maintenance Request</DialogTitle>
          <DialogDescription>
            Describe the actions taken to resolve this request. This will be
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
              placeholder="e.g., Replaced the faucet washer and tested for leaks..."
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
