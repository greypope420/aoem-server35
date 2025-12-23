import { useState } from 'react';
import { 
  useGetAllRankRequests, 
  useApproveRankRequest, 
  useDenyRankRequest, 
  useResetWeeklyRankRequests, 
  useGetUserProfile,
  useAddUserToApprovedRanking,
  useRemoveUserFromApprovedRanking,
  useGetAllUsers
} from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CheckCircle, XCircle, AlertCircle, Trash2, User, MoreVertical, UserPlus, UserMinus } from 'lucide-react';
import { RequestStatus } from '../backend';
import { Principal } from '@icp-sdk/core/principal';
import { toast } from 'sonner';

function UserNameCell({ principal }: { principal: Principal }) {
  const { data: profile } = useGetUserProfile(principal);
  
  return (
    <div>
      {profile?.name && (
        <div className="font-medium mb-1">{profile.name}</div>
      )}
      <div className="font-mono text-xs text-muted-foreground">
        {principal.toString().slice(0, 15)}...
      </div>
    </div>
  );
}

export default function AdminRequests() {
  const { data: requests, isLoading } = useGetAllRankRequests();
  const { data: allUsers } = useGetAllUsers();
  const approveRequest = useApproveRankRequest();
  const denyRequest = useDenyRankRequest();
  const clearRequests = useResetWeeklyRankRequests();
  const addUserToRanking = useAddUserToApprovedRanking();
  const removeUserFromRanking = useRemoveUserFromApprovedRanking();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'approve' | 'deny'>('approve');
  const [selectedUser, setSelectedUser] = useState<Principal | null>(null);
  const [reason, setReason] = useState('');

  const [addUserDialogOpen, setAddUserDialogOpen] = useState(false);
  const [selectedUserToAdd, setSelectedUserToAdd] = useState<string>('');
  const [addHeroName, setAddHeroName] = useState('');
  const [addRankPosition, setAddRankPosition] = useState<string>('1');
  const [addReason, setAddReason] = useState('');

  const handleOpenDialog = (user: Principal, type: 'approve' | 'deny') => {
    setSelectedUser(user);
    setDialogType(type);
    setReason('');
    setDialogOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedUser) return;

    try {
      if (dialogType === 'approve') {
        await approveRequest.mutateAsync({ user: selectedUser, reason: reason || null });
        toast.success('Request approved successfully');
      } else {
        await denyRequest.mutateAsync({ user: selectedUser, reason: reason || null });
        toast.success('Request denied');
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error(`Failed to ${dialogType} request`);
      console.error(error);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Are you sure you want to clear all requests? This action cannot be undone.')) {
      return;
    }

    try {
      await clearRequests.mutateAsync();
      toast.success('All requests cleared successfully');
    } catch (error) {
      toast.error('Failed to clear requests');
      console.error(error);
    }
  };

  const handleOpenAddUserDialog = () => {
    setSelectedUserToAdd('');
    setAddHeroName('');
    setAddRankPosition('1');
    setAddReason('');
    setAddUserDialogOpen(true);
  };

  const handleAddUserToRanking = async () => {
    if (!selectedUserToAdd || !addHeroName || !addRankPosition) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const userPrincipal = Principal.fromText(selectedUserToAdd);
      await addUserToRanking.mutateAsync({
        user: userPrincipal,
        desiredHero: addHeroName,
        rankPosition: BigInt(addRankPosition),
        reason: addReason || null,
      });
      toast.success('User added to approved ranking');
      setAddUserDialogOpen(false);
    } catch (error) {
      toast.error('Failed to add user to ranking');
      console.error(error);
    }
  };

  const handleRemoveUserFromRanking = async (user: Principal) => {
    if (!confirm('Are you sure you want to remove this user from approved rankings?')) {
      return;
    }

    try {
      await removeUserFromRanking.mutateAsync(user);
      toast.success('User removed from approved ranking');
    } catch (error) {
      toast.error('Failed to remove user from ranking');
      console.error(error);
    }
  };

  const getStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case RequestStatus.approved:
        return <Badge className="bg-green-500/20 text-green-700 dark:text-green-400"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case RequestStatus.denied:
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Denied</Badge>;
      case RequestStatus.pending:
        return <Badge variant="secondary"><AlertCircle className="h-3 w-3 mr-1" />Pending</Badge>;
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString();
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Mightiest Empire Event Rank Requests</CardTitle>
              <CardDescription>
                Review and manage all user rank requests (Admin & Super User access)
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="default" 
                size="sm" 
                onClick={handleOpenAddUserDialog}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Add User to Ranking
              </Button>
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={handleClearAll}
                disabled={clearRequests.isPending}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All Requests
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : !requests || requests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No requests to review
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Desired Hero</TableHead>
                    <TableHead>Rank</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((request, idx) => (
                    <TableRow key={idx}>
                      <TableCell>
                        <UserNameCell principal={request.user} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          {request.desiredHero}
                        </div>
                      </TableCell>
                      <TableCell>#{request.rankPosition.toString()}</TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(request.timestamp)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleOpenDialog(request.user, 'approve')}
                            disabled={approveRequest.isPending || denyRequest.isPending}
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleOpenDialog(request.user, 'deny')}
                            disabled={approveRequest.isPending || denyRequest.isPending}
                          >
                            <XCircle className="h-3 w-3 mr-1" />
                            Deny
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Ranking Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              {request.status === RequestStatus.approved ? (
                                <DropdownMenuItem 
                                  onClick={() => handleRemoveUserFromRanking(request.user)}
                                  disabled={removeUserFromRanking.isPending}
                                >
                                  <UserMinus className="h-4 w-4 mr-2 text-red-600" />
                                  Remove from Ranking
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem disabled>
                                  <UserMinus className="h-4 w-4 mr-2 text-muted-foreground" />
                                  Not in Ranking
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approve/Deny Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogType === 'approve' ? 'Approve Request' : 'Deny Request'}
            </DialogTitle>
            <DialogDescription>
              {dialogType === 'approve' 
                ? 'Optionally provide a reason for approval'
                : 'Please provide a reason for denial'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-2">
            <Label htmlFor="reason">Reason (optional)</Label>
            <Textarea
              id="reason"
              placeholder="Enter reason..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleConfirm}
              disabled={approveRequest.isPending || denyRequest.isPending}
              variant={dialogType === 'approve' ? 'default' : 'destructive'}
            >
              {dialogType === 'approve' ? 'Approve' : 'Deny'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add User to Ranking Dialog */}
      <Dialog open={addUserDialogOpen} onOpenChange={setAddUserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add User to Approved Ranking</DialogTitle>
            <DialogDescription>
              Directly add a user to the approved ranking list without requiring a request
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="user-select">Select User</Label>
              <Select value={selectedUserToAdd} onValueChange={setSelectedUserToAdd}>
                <SelectTrigger id="user-select">
                  <SelectValue placeholder="Choose a user..." />
                </SelectTrigger>
                <SelectContent>
                  {allUsers?.map((user) => (
                    <SelectItem key={user.principal.toString()} value={user.principal.toString()}>
                      {user.name} ({user.alliance})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hero-name">Hero Name</Label>
              <Input
                id="hero-name"
                placeholder="Enter hero name..."
                value={addHeroName}
                onChange={(e) => setAddHeroName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rank-position">Rank Position (1-10)</Label>
              <Select value={addRankPosition} onValueChange={setAddRankPosition}>
                <SelectTrigger id="rank-position">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((pos) => (
                    <SelectItem key={pos} value={pos.toString()}>
                      Rank #{pos}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="add-reason">Reason (optional)</Label>
              <Textarea
                id="add-reason"
                placeholder="Enter reason for adding user..."
                value={addReason}
                onChange={(e) => setAddReason(e.target.value)}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAddUserDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleAddUserToRanking}
              disabled={addUserToRanking.isPending || !selectedUserToAdd || !addHeroName}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Add to Ranking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
