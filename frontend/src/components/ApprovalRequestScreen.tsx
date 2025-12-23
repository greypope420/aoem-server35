import { useRequestApproval, useGetAllUsers } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Clock, Shield, Crown, User } from 'lucide-react';
import { UserRole } from '../backend';
import { toast } from 'sonner';

export default function ApprovalRequestScreen() {
  const requestApproval = useRequestApproval();
  const { identity } = useInternetIdentity();
  const { data: allUsers } = useGetAllUsers();
  
  // Find current user's pending role request
  const currentUserPrincipal = identity?.getPrincipal().toString();
  const currentUser = allUsers?.find(u => u.principal.toString() === currentUserPrincipal);
  const roleRequestStatus = currentUser?.pendingRoleRequest;

  const handleRequest = async () => {
    try {
      await requestApproval.mutateAsync();
      toast.success('Approval request submitted! Please wait for admin approval.');
    } catch (error: any) {
      // Check if already requested
      if (error.message?.includes('already')) {
        toast.info('You have already submitted an approval request');
      } else {
        toast.error('Failed to submit approval request');
        console.error(error);
      }
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case UserRole.admin:
        return 'Admin';
      case UserRole.superUser:
        return 'Super User';
      default:
        return 'User';
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.superUser:
        return <Crown className="h-5 w-5 text-purple-600 dark:text-purple-400" />;
      case UserRole.admin:
        return <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
      default:
        return <User className="h-5 w-5 text-gray-600 dark:text-gray-400" />;
    }
  };

  const getRoleDescription = (role: UserRole) => {
    switch (role) {
      case UserRole.superUser:
        return 'Full site control including content editing, navigation management, and user administration';
      case UserRole.admin:
        return 'Rank request approval, user management, and approval workflow control';
      default:
        return 'Basic access to submit rank requests and view public content';
    }
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <AlertCircle className="h-8 w-8 text-yellow-500" />
              <CardTitle>Approval Required</CardTitle>
            </div>
            <CardDescription>
              Your account needs to be approved by an administrator before you can access the system.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {roleRequestStatus && (
              <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-3">
                  {getRoleIcon(roleRequestStatus)}
                  <div className="flex-1">
                    <AlertTitle className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4" />
                      Role Request Pending
                    </AlertTitle>
                    <AlertDescription className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Requested Role:</span>
                        <Badge variant="outline" className="font-semibold">
                          {getRoleLabel(roleRequestStatus)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {getRoleDescription(roleRequestStatus)}
                      </p>
                      <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mt-3">
                        {roleRequestStatus === UserRole.superUser 
                          ? 'A Super User will review your request and grant appropriate permissions.'
                          : 'An Admin or Super User will review your request and grant appropriate permissions.'}
                      </p>
                    </AlertDescription>
                  </div>
                </div>
              </Alert>
            )}
            
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Click the button below to request approval. An administrator will review your request and grant you access to the system.
              </p>
              
              {roleRequestStatus && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>What happens next?</AlertTitle>
                  <AlertDescription className="text-xs space-y-1 mt-2">
                    <p>• Your approval request has been submitted to the admin team</p>
                    <p>• Once approved, you'll gain access to the system features</p>
                    <p>• Your role request will be reviewed separately by authorized personnel</p>
                    <p>• You'll be notified when your access is granted</p>
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <Button 
              onClick={handleRequest} 
              disabled={requestApproval.isPending}
              className="w-full"
            >
              {requestApproval.isPending ? 'Submitting...' : 'Request Approval'}
            </Button>
          </CardContent>
        </Card>

        {roleRequestStatus && (
          <Card className="border-primary/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                {getRoleIcon(roleRequestStatus)}
                Your Requested Role: {getRoleLabel(roleRequestStatus)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <p className="font-medium">This role will grant you:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-2">
                  {roleRequestStatus === UserRole.superUser && (
                    <>
                      <li>Full content editing capabilities (guides, FAQs, HTML pages)</li>
                      <li>Navigation menu management</li>
                      <li>Direct user account modification</li>
                      <li>All admin permissions plus site-wide control</li>
                    </>
                  )}
                  {roleRequestStatus === UserRole.admin && (
                    <>
                      <li>Approve and deny rank requests</li>
                      <li>Manage user approvals</li>
                      <li>View and manage all users</li>
                      <li>Handle role requests from other users</li>
                    </>
                  )}
                  {roleRequestStatus === UserRole.user && (
                    <>
                      <li>Submit weekly rank requests</li>
                      <li>View public rankings</li>
                      <li>Access calculators and guides</li>
                    </>
                  )}
                </ul>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
