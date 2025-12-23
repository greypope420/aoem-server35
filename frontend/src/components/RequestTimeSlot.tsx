import { useState, useEffect } from 'react';
import { useCreateRankRequest, useUpdateRankRequest } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Trophy, X, User } from 'lucide-react';
import { toast } from 'sonner';
import { RankRequest } from '../backend';
import TranslatedText from './TranslatedText';

interface RequestTimeSlotProps {
  editingRequest?: RankRequest | null;
  onCancelEdit?: () => void;
}

export default function RequestTimeSlot({ editingRequest, onCancelEdit }: RequestTimeSlotProps) {
  const [desiredHero, setDesiredHero] = useState('');
  const [rankPosition, setRankPosition] = useState('');
  const createRequest = useCreateRankRequest();
  const updateRequest = useUpdateRankRequest();

  const isEditing = !!editingRequest;

  useEffect(() => {
    if (editingRequest) {
      setDesiredHero(editingRequest.desiredHero);
      setRankPosition(editingRequest.rankPosition.toString());
    }
  }, [editingRequest]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!desiredHero.trim()) {
      toast.error('Please enter a desired hero');
      return;
    }

    const rank = parseInt(rankPosition);

    if (isNaN(rank) || rank < 1 || rank > 10) {
      toast.error('Rank position must be between 1 and 10');
      return;
    }

    try {
      if (isEditing) {
        await updateRequest.mutateAsync({ 
          desiredHero: desiredHero.trim(), 
          rankPosition: BigInt(rank) 
        });
        toast.success('Request updated successfully!');
      } else {
        await createRequest.mutateAsync({ 
          desiredHero: desiredHero.trim(), 
          rankPosition: BigInt(rank) 
        });
        toast.success('Rank request submitted successfully!');
      }
      setDesiredHero('');
      setRankPosition('');
      if (onCancelEdit) {
        onCancelEdit();
      }
    } catch (error) {
      toast.error(isEditing ? 'Failed to update request' : 'Failed to submit request');
      console.error(error);
    }
  };

  const handleCancel = () => {
    setDesiredHero('');
    setRankPosition('');
    if (onCancelEdit) {
      onCancelEdit();
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                <TranslatedText 
                  text={isEditing ? 'Edit Event Rank Request' : 'Request Mightiest Empire Event Rank'} 
                  showIndicator={false} 
                />
              </CardTitle>
              <CardDescription>
                <TranslatedText 
                  text={isEditing 
                    ? 'Update your desired hero and rank position for this week'
                    : 'Submit your preferred hero and rank position for this week'
                  }
                  showIndicator={false}
                />
              </CardDescription>
            </div>
            {isEditing && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                disabled={createRequest.isPending || updateRequest.isPending}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="desiredHero" className="flex items-center gap-2">
                <User className="h-5 w-5" />
                <TranslatedText text="Desired Hero" showIndicator={false} />
              </Label>
              <Input
                id="desiredHero"
                type="text"
                placeholder="Enter hero name"
                value={desiredHero}
                onChange={(e) => setDesiredHero(e.target.value)}
                disabled={createRequest.isPending || updateRequest.isPending}
              />
              <p className="text-xs text-muted-foreground">
                <TranslatedText text="Enter the name of the hero you want to use" showIndicator={false} />
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rankPosition" className="flex items-center gap-2">
                <img src="/assets/generated/rank-trophy-icon-transparent.dim_64x64.png" alt="" className="h-5 w-5" />
                <TranslatedText text="Rank Position" showIndicator={false} />
              </Label>
              <Input
                id="rankPosition"
                type="number"
                min="1"
                max="10"
                placeholder="Enter rank (1-10)"
                value={rankPosition}
                onChange={(e) => setRankPosition(e.target.value)}
                disabled={createRequest.isPending || updateRequest.isPending}
              />
              <p className="text-xs text-muted-foreground">
                <TranslatedText text="Choose your preferred rank position (1-10)" showIndicator={false} />
              </p>
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={createRequest.isPending || updateRequest.isPending}>
                <TranslatedText 
                  text={createRequest.isPending || updateRequest.isPending
                    ? (isEditing ? 'Updating...' : 'Submitting...') 
                    : (isEditing ? 'Update Request' : 'Submit Request')
                  }
                  showIndicator={false}
                />
              </Button>
              {isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={createRequest.isPending || updateRequest.isPending}
                >
                  <TranslatedText text="Cancel" showIndicator={false} />
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
