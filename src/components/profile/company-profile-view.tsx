
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '../ui/textarea';

// Mock data, in a real app this would come from a database
const initialProfile = {
    name: 'RetailFlow Inc.',
    address: '123 Market Street, Suite 456, San Francisco, CA 94103',
    phone: '(123) 456-7890',
    email: 'contact@retailflow.com',
    website: 'https://www.retailflow.com',
    taxId: 'TIN-123-456-789',
};

export default function CompanyProfileView() {
  const [profile, setProfile] = useState(initialProfile);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({...prev, [name]: value}));
  }

  const handleSaveChanges = () => {
    // Here you would typically dispatch an action to save the data
    console.log("Saving profile:", profile);
    toast({
        title: "Profile Updated",
        description: "Company profile has been saved successfully.",
    });
    setIsEditing(false);
  }

  return (
    <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
            <div>
            <h2 className="text-2xl font-bold tracking-tight">Company Profile</h2>
            <p className="text-muted-foreground">
                View and manage your company's information.
            </p>
            </div>
            {!isEditing && (
                <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
            )}
        </div>
    
      <Card>
        <CardHeader>
          <CardTitle>{profile.name}</CardTitle>
          <CardDescription>This information will appear on receipts and other official documents.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="name">Company Name</Label>
                    <Input id="name" name="name" value={profile.name} onChange={handleInputChange} disabled={!isEditing} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="taxId">Tax ID / GSTIN</Label>
                    <Input id="taxId" name="taxId" value={profile.taxId} onChange={handleInputChange} disabled={!isEditing} />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" name="address" value={profile.address} onChange={handleInputChange} disabled={!isEditing} rows={3} />
            </div>
            <div className="grid md:grid-cols-3 gap-6">
                 <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" name="phone" value={profile.phone} onChange={handleInputChange} disabled={!isEditing} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" name="email" type="email" value={profile.email} onChange={handleInputChange} disabled={!isEditing} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input id="website" name="website" value={profile.website} onChange={handleInputChange} disabled={!isEditing} />
                </div>
            </div>
            {isEditing && (
                <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => { setIsEditing(false); setProfile(initialProfile); }}>Cancel</Button>
                    <Button onClick={handleSaveChanges}>Save Changes</Button>
                </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
