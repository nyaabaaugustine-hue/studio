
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
import { Landlord } from "@/lib/data";
import { UploadCloud } from "lucide-react";
import Image from "next/image";
import { useState, ChangeEvent, useEffect } from "react";

type AddEditLandlordDialogProps = {
  landlord?: Landlord | null;
  onSave: (landlord: Omit<Landlord, "id" | "role">, id?: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

export function AddEditLandlordDialog({
  landlord,
  onSave,
  isOpen,
  setIsOpen,
}: AddEditLandlordDialogProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("https://picsum.photos/seed/newlandlord/100/100");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && landlord) {
      setName(landlord.name);
      setEmail(landlord.email);
      setUsername(landlord.username);
      setPassword(''); // Don't show existing password
      setAvatarUrl(landlord.avatarUrl);
      setAvatarPreview(landlord.avatarUrl);
    } else if (isOpen && !landlord) {
      // Reset form for new landlord
      setName("");
      setEmail("");
      setUsername("");
      setPassword('');
      setAvatarUrl("https://picsum.photos/seed/newlandlord/100/100");
      setAvatarPreview(null);
    }
  }, [landlord, isOpen]);
  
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
    if (!name || !email || !username) return;
    if (!landlord && !password) return; // Require password for new users

    onSave(
      {
        name,
        email,
        username,
        avatarUrl,
        avatarHint: "new landlord",
      },
      landlord?.id
    );
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{landlord ? "Edit Landlord" : "Add New Landlord"}</DialogTitle>
          <DialogDescription>
            {landlord
              ? "Update the details of the landlord."
              : "Fill in the details for the new landlord."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 py-4">
             <div className="flex flex-col items-center md:items-start gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="image-upload" className="text-center block">
                    Landlord Avatar
                    </Label>
                    <label
                        htmlFor="image-upload-landlord"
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
                        id="image-upload-landlord"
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
                    placeholder="John Smith"
                    />
                </div>
                 <div className="w-full space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="landlord@example.com"
                    />
                </div>
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="johnsmith"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={landlord ? "Set new password" : "••••••••"}
                    />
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
