import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUpdateUserName } from '../hooks/useQueries';
import { Loader2, User } from 'lucide-react';
import { toast } from 'sonner';
import TranslatedText from './TranslatedText';

interface ChangeNameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentName: string;
}

export default function ChangeNameDialog({ open, onOpenChange, currentName }: ChangeNameDialogProps) {
  const [newName, setNewName] = useState('');
  const updateNameMutation = useUpdateUserName();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newName.trim()) {
      toast.error('Name cannot be empty');
      return;
    }

    if (newName.length > 50) {
      toast.error('Name must be 50 characters or less');
      return;
    }

    if (newName.trim() === currentName) {
      toast.error('New name must be different from current name');
      return;
    }

    try {
      await updateNameMutation.mutateAsync(newName.trim());
      toast.success('Display name updated successfully!');
      setNewName('');
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error updating name:', error);
      toast.error(error.message || 'Failed to update display name');
    }
  };

  const handleCancel = () => {
    setNewName('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-md !bg-card !border-2 !border-border !opacity-100" 
        data-change-name-dialog
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            <TranslatedText text="Change Display Name" showIndicator={false} />
          </DialogTitle>
          <DialogDescription>
            <TranslatedText text="Update your display name. This will be visible across the entire application." showIndicator={false} />
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-name">
              <TranslatedText text="Current Name" showIndicator={false} />
            </Label>
            <Input
              id="current-name"
              value={currentName}
              disabled
              className="!bg-muted !border-2 !border-border !opacity-100"
              data-change-name-dialog
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-name">
              <TranslatedText text="New Name" showIndicator={false} />
            </Label>
            <Input
              id="new-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Enter new display name"
              maxLength={50}
              disabled={updateNameMutation.isPending}
              autoFocus
              className="!bg-background !border-2 !border-border !opacity-100"
              data-change-name-dialog
            />
            <p className="text-xs text-muted-foreground">
              {newName.length}/50 characters
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={updateNameMutation.isPending}
            >
              <TranslatedText text="Cancel" showIndicator={false} />
            </Button>
            <Button
              type="submit"
              disabled={updateNameMutation.isPending || !newName.trim() || newName.trim() === currentName}
            >
              {updateNameMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  <TranslatedText text="Updating..." showIndicator={false} />
                </>
              ) : (
                <TranslatedText text="Update Name" showIndicator={false} />
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

