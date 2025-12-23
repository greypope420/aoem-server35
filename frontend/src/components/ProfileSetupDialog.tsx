import { useState } from 'react';
import { useSaveCallerUserProfile, useRequestRoleChange } from '../hooks/useQueries';
import { Alliance, UserRole } from '../backend';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function ProfileSetupDialog() {
  const [name, setName] = useState('');
  const [alliance, setAlliance] = useState<Alliance | ''>('');
  const [desiredRole, setDesiredRole] = useState<UserRole>(UserRole.user);
  const saveProfile = useSaveCallerUserProfile();
  const requestRoleChange = useRequestRoleChange();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    
    if (!alliance) {
      toast.error('Please select your alliance');
      return;
    }

    try {
      // Save profile first - this is critical
      await saveProfile.mutateAsync({ 
        name: name.trim(), 
        alliance,
        missedBOD: 0n,
        missedWonder: 0n,
        zeroedDuringEvent: 0n
      });
      
      // Request role if not basic user - fire and forget, don't block UI
      if (desiredRole !== UserRole.user) {
        requestRoleChange.mutateAsync(desiredRole).then(() => {
          toast.success('Profile created! Your role request has been submitted for approval.');
        }).catch((error: any) => {
          console.error('Role request error:', error);
          // Still show success since profile was created
          toast.success('Profile created successfully!');
        });
      } else {
        toast.success('Profile created successfully!');
      }
    } catch (error: any) {
      console.error('Profile creation error:', error);
      toast.error(error?.message || 'Failed to create profile');
    }
  };

  return (
    <Dialog open={true}>
      <DialogContent 
        className="sm:max-w-md !bg-card !border-2 !border-border !opacity-100" 
        onInteractOutside={(e) => e.preventDefault()}
        data-profile-setup-dialog
      >
        <DialogHeader>
          <DialogTitle>Welcome! Set up your profile</DialogTitle>
          <DialogDescription>
            Please provide your name, select your alliance, and choose your desired role.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={saveProfile.isPending}
              autoFocus
              className="!bg-background !border-2 !border-border !opacity-100"
              data-profile-setup-dialog
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="alliance">Alliance</Label>
            <Select value={alliance} onValueChange={(value) => setAlliance(value as Alliance)}>
              <SelectTrigger 
                id="alliance" 
                disabled={saveProfile.isPending} 
                className="!bg-background !border-2 !border-border !opacity-100"
                data-profile-setup-dialog
              >
                <SelectValue placeholder="Select your alliance" />
              </SelectTrigger>
              <SelectContent className="!bg-popover !border-2 !border-border !opacity-100">
                <SelectItem value={Alliance.KNY}>KNY</SelectItem>
                <SelectItem value={Alliance.DXR}>DXR</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Desired Role</Label>
            <Select value={desiredRole} onValueChange={(value) => setDesiredRole(value as UserRole)}>
              <SelectTrigger 
                id="role" 
                disabled={saveProfile.isPending} 
                className="!bg-background !border-2 !border-border !opacity-100"
                data-profile-setup-dialog
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="!bg-popover !border-2 !border-border !opacity-100">
                <SelectItem value={UserRole.user}>User (Basic Access)</SelectItem>
                <SelectItem value={UserRole.admin}>Admin (Rank Management)</SelectItem>
                <SelectItem value={UserRole.superUser}>Super User (Full Site Control)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {desiredRole === UserRole.user && 'Submit rank requests and view public content'}
              {desiredRole === UserRole.admin && 'Approve rank requests and manage users (requires approval)'}
              {desiredRole === UserRole.superUser && 'Full content editing and site management (requires approval)'}
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={saveProfile.isPending}>
            {saveProfile.isPending ? 'Creating Profile...' : 'Create Profile'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
