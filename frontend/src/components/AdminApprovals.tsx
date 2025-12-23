import { useListApprovals, useSetApproval, useGetUserProfile } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { ApprovalStatus } from '../backend';
import { toast } from 'sonner';

function UserNameCell({ principal }: { principal: any }) {
  const { data: profile } = useGetUserProfile(principal);
  
  return (
    <div>
      {profile?.name && (
        <div className="font-medium mb-1">{profile.name}</div>
      )}
      <div className="font-mono text-xs text-muted-foreground">
        {principal.toString()}
      </div>
    </div>
  );
}

export default function AdminApprovals() {
  const { data: approvals, isLoading } = useListApprovals();
  const setApproval = useSetApproval();

  const handleApprove = async (principal: any) => {
    try {
      await setApproval.mutateAsync({ user: principal, status: ApprovalStatus.approved });
      toast.success('User approved successfully');
    } catch (error) {
      toast.error('Failed to approve user');
      console.error(error);
    }
  };

  const handleReject = async (principal: any) => {
    try {
      await setApproval.mutateAsync({ user: principal, status: ApprovalStatus.rejected });
      toast.success('User rejected');
    } catch (error) {
      toast.error('Failed to reject user');
      console.error(error);
    }
  };

  const getStatusBadge = (status: ApprovalStatus) => {
    switch (status) {
      case ApprovalStatus.approved:
        return <Badge className="bg-green-500/20 text-green-700 dark:text-green-400"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case ApprovalStatus.rejected:
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      case ApprovalStatus.pending:
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Approvals</CardTitle>
        <CardDescription>
          Manage user access requests
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading...</div>
        ) : !approvals || approvals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No approval requests
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approvals.map((approval, idx) => (
                  <TableRow key={idx}>
                    <TableCell>
                      <UserNameCell principal={approval.principal} />
                    </TableCell>
                    <TableCell>{getStatusBadge(approval.status)}</TableCell>
                    <TableCell>
                      {approval.status === ApprovalStatus.pending && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleApprove(approval.principal)}
                            disabled={setApproval.isPending}
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(approval.principal)}
                            disabled={setApproval.isPending}
                          >
                            <XCircle className="h-3 w-3 mr-1" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
