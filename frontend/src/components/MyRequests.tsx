import { useState } from 'react';
import { useGetMyRankRequest, useDeleteRankRequest } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { User, Trophy, CheckCircle, XCircle, AlertCircle, Edit, Trash2 } from 'lucide-react';
import { RequestStatus, RankRequest } from '../backend';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import TranslatedText from './TranslatedText';

interface MyRequestsProps {
  onEditRequest?: (request: RankRequest) => void;
}

export default function MyRequests({ onEditRequest }: MyRequestsProps) {
  const { data: request, isLoading } = useGetMyRankRequest();
  const { identity } = useInternetIdentity();
  const deleteRequest = useDeleteRankRequest();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const requests = request ? [request] : [];

  const getStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case RequestStatus.approved:
        return <Badge className="bg-green-500/20 text-green-700 dark:text-green-400"><CheckCircle className="h-3 w-3 mr-1" /><TranslatedText text="Approved" showIndicator={false} /></Badge>;
      case RequestStatus.denied:
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" /><TranslatedText text="Denied" showIndicator={false} /></Badge>;
      case RequestStatus.pending:
        return <Badge variant="secondary"><AlertCircle className="h-3 w-3 mr-1" /><TranslatedText text="Pending" showIndicator={false} /></Badge>;
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString();
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!identity) return;

    try {
      await deleteRequest.mutateAsync(identity.getPrincipal());
      toast.success('Request deleted successfully');
      setDeleteDialogOpen(false);
    } catch (error) {
      toast.error('Failed to delete request');
      console.error(error);
    }
  };

  const handleEditClick = (req: RankRequest) => {
    if (onEditRequest) {
      onEditRequest(req);
    }
  };

  return (
    <>
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle><TranslatedText text="My Event Rank Requests" showIndicator={false} /></CardTitle>
            <CardDescription>
              <TranslatedText text="View and manage your rank requests" showIndicator={false} />
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                <TranslatedText text="Loading..." showIndicator={false} />
              </div>
            ) : !requests || requests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <TranslatedText text="No requests yet. Submit your first request!" showIndicator={false} />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead><TranslatedText text="Desired Hero" showIndicator={false} /></TableHead>
                      <TableHead><TranslatedText text="Rank" showIndicator={false} /></TableHead>
                      <TableHead><TranslatedText text="Status" showIndicator={false} /></TableHead>
                      <TableHead><TranslatedText text="Submitted" showIndicator={false} /></TableHead>
                      <TableHead><TranslatedText text="Reason" showIndicator={false} /></TableHead>
                      <TableHead className="text-right"><TranslatedText text="Actions" showIndicator={false} /></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map((req, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            {req.desiredHero}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Trophy className="h-4 w-4 text-muted-foreground" />
                            #{req.rankPosition.toString()}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(req.status)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(req.timestamp)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {req.reason || '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {req.status === RequestStatus.pending && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditClick(req)}
                                disabled={deleteRequest.isPending}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={handleDeleteClick}
                              disabled={deleteRequest.isPending}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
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
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle><TranslatedText text="Delete Request" showIndicator={false} /></AlertDialogTitle>
            <AlertDialogDescription>
              <TranslatedText text="Are you sure you want to delete this request? This action cannot be undone." showIndicator={false} />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteRequest.isPending}>
              <TranslatedText text="Cancel" showIndicator={false} />
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={deleteRequest.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <TranslatedText text={deleteRequest.isPending ? 'Deleting...' : 'Delete'} showIndicator={false} />
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
