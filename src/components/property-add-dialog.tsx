"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Property } from "@/lib/data";
import { PlusCircle } from "lucide-react";
import { useState } from "react";

type AddEditPropertyDialogProps = {
  property?: Property | null;
  children: React.ReactNode;
  onSave: (property: Omit<Property, "id">) => void;
};

export function AddEditPropertyDialog({ property, children, onSave }: AddEditPropertyDialogProps) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState(property?.address || "");
  const [rent, setRent] = useState<number | ''>(property?.rent || '');
  const [bedrooms, setBedrooms] = useState(property?.bedrooms || 1);
  const [bathrooms, setBathrooms] = useState(property?.bathrooms || 1);
  const [imageUrl] = useState(property?.imageUrl || "https://picsum.photos/seed/newprop/800/600");

  const handleSave = () => {
    if (rent === '') return;
    onSave({ address, rent: Number(rent), bedrooms, bathrooms, imageUrl, imageHint: 'new property' });
    setOpen(false);
    // Reset form
    setAddress('');
    setRent('');
    setBedrooms(1);
    setBathrooms(1);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{property ? "Edit Property" : "Add New Property"}</DialogTitle>
          <DialogDescription>
            {property
              ? "Update the details of your property."
              : "Fill in the details for the new property."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="address" className="text-right">
              Address
            </Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="col-span-3"
              placeholder="123 Main St, Anytown, USA"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="rent" className="text-right">
              Rent
            </Label>
            <Input
              id="rent"
              type="number"
              value={rent}
              onChange={(e) => setRent(e.target.value === '' ? '' : Number(e.target.value))}
              className="col-span-3"
              placeholder="1500"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="bedrooms" className="text-right">
              Bedrooms
            </Label>
            <Input
              id="bedrooms"
              type="number"
              value={bedrooms}
              onChange={(e) => setBedrooms(Number(e.target.value))}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="bathrooms" className="text-right">
              Bathrooms
            </Label>
            <Input
              id="bathrooms"
              type="number"
              value={bathrooms}
              onChange={(e) => setBathrooms(Number(e.target.value))}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
