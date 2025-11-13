
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Property, User, Landlord } from "@/lib/data";
import { UploadCloud } from "lucide-react";
import Image from "next/image";
import { useState, ChangeEvent, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";


type AddEditPropertyDialogProps = {
  property?: Property | null;
  onSave: (property: Omit<Property, "id">, id?: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

export function AddEditPropertyDialog({ property, onSave, isOpen, setIsOpen }: AddEditPropertyDialogProps) {
  const { user } = useAuth();
  const firestore = useFirestore();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [rent, setRent] = useState<number | ''>('');
  const [bedrooms, setBedrooms] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [imageUrl, setImageUrl] = useState("https://picsum.photos/seed/newprop/800/600");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [landlordId, setLandlordId] = useState('');

  const landlordsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);
  
  const { data: allUsers } = useCollection<User>(landlordsQuery);
  const landlords = allUsers?.filter(u => u.role === 'Landlord') as Landlord[] | undefined;


  useEffect(() => {
    if (isOpen && property) {
        setName(property.name);
        setAddress(property.address);
        setRent(property.rent);
        setBedrooms(property.bedrooms);
        setBathrooms(property.bathrooms);
        setImageUrl(property.imageUrl);
        setImagePreview(property.imageUrl);
        setLandlordId(property.landlordId);
    } else if (isOpen) {
        // Reset form when dialog opens for new property
        setName('');
        setAddress('');
        setRent('');
        setBedrooms(1);
        setBathrooms(1);
        setImageUrl("https://picsum.photos/seed/newprop/800/600");
        setImagePreview(null);
        setLandlordId(user?.role === 'Landlord' ? user.id : '');
    }
  }, [property, isOpen, user])


  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImageUrl(result);
        setImagePreview(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (rent === '' || !user || !landlordId) return;

    let propertyData: Omit<Property, "id"> = { 
        name, 
        address, 
        rent: Number(rent), 
        bedrooms, 
        bathrooms, 
        imageUrl, 
        imageHint: 'new property',
        landlordId: landlordId,
    };
    
    if (user.role === 'Landlord') {
        propertyData.landlordId = user.id;
    }

    onSave(propertyData, property?.id);
    setIsOpen(false);
  };
  
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{property ? "Edit Property" : "Add New Property"}</DialogTitle>
          <DialogDescription>
            {property
              ? "Update the details of your property."
              : "Fill in the details for the new property."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="image-upload">
                Property Image
                </Label>
                <label htmlFor="image-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted">
                    {imagePreview ? (
                        <div className="relative w-full h-full">
                            <Image src={imagePreview} alt="Property preview" fill className="object-contain rounded-lg" />
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <UploadCloud className="w-8 h-8 mb-2 text-muted-foreground" />
                            <p className="mb-1 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span></p>
                            <p className="text-xs text-muted-foreground">PNG, JPG, etc.</p>
                        </div>
                    )}
                    <Input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
            </div> 
            <div className="space-y-2">
              <Label htmlFor="name">
                Property Name
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sunnyvale Apartment"
              />
            </div>
          </div>
          <div className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="address">
                Address
              </Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Main St, Anytown, USA"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rent">
                  Rent
                </Label>
                <Input
                  id="rent"
                  type="number"
                  value={rent}
                  onChange={(e) => setRent(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="1500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bedrooms">
                  Beds
                </Label>
                <Input
                  id="bedrooms"
                  type="number"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bathrooms">
                  Baths
                </Label>
                <Input
                  id="bathrooms"
                  type="number"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                />
              </div>
            </div>
            {user?.role === 'Admin' && (
                <div className="space-y-2">
                    <Label htmlFor="landlord">Landlord</Label>
                    <Select value={landlordId} onValueChange={setLandlordId}>
                        <SelectTrigger id="landlord">
                            <SelectValue placeholder="Select a landlord" />
                        </SelectTrigger>
                        <SelectContent>
                            {landlords?.map((landlord) => (
                                <SelectItem key={landlord.id} value={landlord.id}>{landlord.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
