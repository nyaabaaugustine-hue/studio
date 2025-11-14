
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
import { Tenant, Property, properties } from "@/lib/data";
import { UploadCloud } from "lucide-react";
import Image from "next/image";
import { useState, ChangeEvent, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "../ui/calendar";
import { cn } from "@/lib/utils";

type AddEditTenantDialogProps = {
  tenant?: Tenant | null;
  onSave: (tenant: Omit<Tenant, "id" | "role">, id?: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

export function AddEditTenantDialog({
  tenant,
  onSave,
  isOpen,
  setIsOpen,
}: AddEditTenantDialogProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [status, setStatus] = useState<Tenant["status"]>("pending");
  const [rentDueDate, setRentDueDate] = useState<Date | undefined>(new Date());
  const [avatarUrl, setAvatarUrl] = useState("https://picsum.photos/seed/newtenant/100/100");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && tenant) {
      setName(tenant.name);
      setEmail(tenant.email);
      setUsername(tenant.username);
      setPassword('');
      setPropertyId(tenant.propertyId);
      setStatus(tenant.status);
      setRentDueDate(new Date(tenant.rentDueDate));
      setAvatarUrl(tenant.avatarUrl);
      setAvatarPreview(tenant.avatarUrl);
    } else if (isOpen && !tenant) {
      // Reset form for new tenant
      setName("");
      setEmail("");
      setUsername("");
      setPassword("");
      setPropertyId("");
      setStatus("pending");
      setRentDueDate(new Date());
      setAvatarUrl("https://picsum.photos/seed/newtenant/100/100");
      setAvatarPreview(null);
    }
  }, [tenant, isOpen]);
  
  const handleOpenChange = (open: boolean) => {
      setIsOpen(open);
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarUrl(result);
        setAvatarPreview(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!name || !email || !username || !propertyId || !rentDueDate) return;
    if (!tenant && !password) return; // Require password for new users

    const selectedProperty = properties.find(p => p.id === propertyId);
    if (!selectedProperty) return;

    onSave(
      {
        name,
        email,
        username,
        propertyId,
        status,
        rentDueDate: rentDueDate.toISOString(),
        avatarUrl,
        avatarHint: "new tenant",
        landlordId: selectedProperty.landlordId
      },
      tenant?.id
    );
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{tenant ? "Edit Tenant" : "Add New Tenant"}</DialogTitle>
          <DialogDescription>
            {tenant
              ? "Update the details of the tenant."
              : "Fill in the details for the new tenant."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 py-4">
            <div className="flex flex-col items-center md:items-start gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="image-upload" className="text-center md:text-left block">
                    Tenant Avatar
                    </Label>
                    <label
                        htmlFor="image-upload-tenant"
                        className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed rounded-full cursor-pointer bg-muted/50 hover:bg-muted"
                    >
                        {avatarPreview ? (
                        <div className="relative w-full h-full">
                            <Image
                            src={avatarPreview}
                            alt="Avatar preview"
                            fill
                            className="object-cover rounded-full"
                            />
                        </div>
                        ) : (
                        <div className="flex flex-col items-center justify-center">
                            <UploadCloud className="w-8 h-8 text-muted-foreground" />
                        </div>
                        )}
                        <Input
                        id="image-upload-tenant"
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageChange}
                        />
                    </label>
                </div>
                <div className="w-full space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    />
                </div>

                <div className="w-full space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john.doe@example.com"
                    />
                </div>
            </div>

            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="johndoe"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={tenant ? "Set new password" : "••••••••"}
                        />
                    </div>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                    <Label htmlFor="property">Property</Label>
                    <Select value={propertyId} onValueChange={setPropertyId}>
                        <SelectTrigger id="property">
                        <SelectValue placeholder="Select a property" />
                        </SelectTrigger>
                        <SelectContent>
                        {properties.map((prop) => (
                            <SelectItem key={prop.id} value={prop.id}>
                            {prop.name}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                        value={status}
                        onValueChange={(value) => setStatus(value as Tenant["status"])}
                    >
                        <SelectTrigger id="status">
                        <SelectValue placeholder="Select a status" />
                        </SelectTrigger>
                        <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="vacated">Vacated</SelectItem>
                        </SelectContent>
                    </Select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="date">Rent Due Date</Label>
                    <Popover>
                    <PopoverTrigger asChild>
                        <Button
                        variant={"outline"}
                        className={cn(
                            "w-full justify-start text-left font-normal",
                            !rentDueDate && "text-muted-foreground"
                        )}
                        >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {rentDueDate ? (
                            format(rentDueDate, "PPP")
                        ) : (
                            <span>Pick a date</span>
                        )}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar
                        mode="single"
                        selected={rentDueDate}
                        onSelect={setRentDueDate}
                        initialFocus
                        />
                    </PopoverContent>
                    </Popover>
                </div>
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
