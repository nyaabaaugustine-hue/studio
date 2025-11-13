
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
import { properties, User, landlords } from "@/lib/data";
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

type AddEditUserDialogProps = {
  user?: User | null;
  onSave: (userData: Partial<User>, id?: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

export function AddEditUserDialog({
  user,
  onSave,
  isOpen,
  setIsOpen,
}: AddEditUserDialogProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [landlordId, setLandlordId] = useState("");
  const [role, setRole] = useState<"Tenant" | "Admin" | "Landlord">("Tenant");
  const [avatarUrl, setAvatarUrl] = useState("https://picsum.photos/seed/newuser/100/100");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && user) {
      setName(user.name);
      setEmail(user.email);
      setUsername(user.username);
      setPassword('');
      setRole(user.role);
      setAvatarUrl(user.avatarUrl || "https://picsum.photos/seed/newuser/100/100");
      setAvatarPreview(user.avatarUrl || null);
      if (user.role === 'Tenant') {
        setPropertyId(user.propertyId);
        setLandlordId(user.landlordId);
      }
    } else if (isOpen && !user) {
      // Reset form for new user when dialog opens
      setName("");
      setEmail("");
      setUsername('');
      setPassword('');
      setPropertyId("");
      setLandlordId("");
      setRole("Tenant");
      setAvatarUrl("https://picsum.photos/seed/newuser/100/100");
      setAvatarPreview(null);
    }
  }, [user, isOpen]);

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
    // Basic validation
    if (!name || !email || !username || !role) return;

    let userData: Partial<User> = {
      name,
      email,
      username,
      role,
      avatarUrl,
      avatarHint: "new user",
    };

    if (role === 'Tenant') {
        if (!propertyId || !landlordId) return; // Tenant specific validation
        userData = {
            ...userData,
            propertyId,
            landlordId,
        }
    }

    onSave(
      userData,
      user?.id
    );
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{user ? "Edit User" : "Add New User"}</DialogTitle>
          <DialogDescription>
            {user
              ? "Update the user's details."
              : "Fill in the details for the new user."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 py-4">
          
          <div className="flex flex-col items-center md:items-start gap-4">
             <div className="space-y-2">
                <Label htmlFor="image-upload" className="text-center md:text-left block">
                User Avatar
                </Label>
                <div className="flex items-center">
                <label
                    htmlFor="image-upload"
                    className="flex flex-col items-center justify-center w-20 h-20 border-2 border-dashed rounded-full cursor-pointer bg-muted/50 hover:bg-muted"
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
                    id="image-upload"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                    />
                </label>
                </div>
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
                    placeholder={user ? "Set new password" : "••••••••"}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select
                    value={role}
                    onValueChange={(value) => setRole(value as "Tenant" | "Admin" | "Landlord")}
                >
                    <SelectTrigger id="role">
                    <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Landlord">Landlord</SelectItem>
                    <SelectItem value="Tenant">Tenant</SelectItem>
                    </SelectContent>
                </Select>
                </div>
            
            {role === 'Tenant' && (
              <>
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
                <Label htmlFor="landlord">Landlord</Label>
                <Select value={landlordId} onValueChange={setLandlordId}>
                    <SelectTrigger id="landlord">
                    <SelectValue placeholder="Select a landlord" />
                    </SelectTrigger>
                    <SelectContent>
                    {landlords.map((lord) => (
                        <SelectItem key={lord.id} value={lord.id}>
                        {lord.name}
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                </div>
              </>
            )}
          </div>

        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
