import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useGetCallerCustomRole } from '../hooks/useQueries';
import { UserRole } from '../backend';
import AdminRequests from './AdminRequests';
import AdminApprovals from './AdminApprovals';
import AdminGuideEditor from './AdminGuideEditor';
import AdminHtmlEditor from './AdminHtmlEditor';
import AdminNavEditor from './AdminNavEditor';
import AllUsersPage from './AllUsersPage';
import RequestTimeSlot from './RequestTimeSlot';
import MyRequests from './MyRequests';
import CalculatorsSection from './CalculatorsSection';
import { Users, FileText, BookOpen, Code, Trophy, Calculator, Menu, UserCog } from 'lucide-react';
import { Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  const { data: customRole, isLoading } = useGetCallerCustomRole();
  const isSuperUser = customRole === UserRole.superUser;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-2xl">Admin Dashboard</CardTitle>
          <CardDescription>
            {isSuperUser 
              ? 'Super User: Full access to rank management, user management, and content editing'
              : 'Admin: Manage rank requests, user approvals, and view all users'}
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="requests" className="w-full">
        <TabsList className={`grid w-full ${isSuperUser ? 'grid-cols-8' : 'grid-cols-5'}`}>
          <TabsTrigger value="requests">
            <FileText className="h-4 w-4 mr-2" />
            All Requests
          </TabsTrigger>
          <TabsTrigger value="my-request">
            <Trophy className="h-4 w-4 mr-2" />
            My Request
          </TabsTrigger>
          <TabsTrigger value="approvals">
            <Users className="h-4 w-4 mr-2" />
            User Approvals
          </TabsTrigger>
          <TabsTrigger value="all-users">
            <UserCog className="h-4 w-4 mr-2" />
            All Users
          </TabsTrigger>
          <TabsTrigger value="calculators">
            <Calculator className="h-4 w-4 mr-2" />
            Calculators
          </TabsTrigger>
          {isSuperUser && (
            <>
              <TabsTrigger value="guides">
                <BookOpen className="h-4 w-4 mr-2" />
                Guides & FAQ
              </TabsTrigger>
              <TabsTrigger value="html">
                <Code className="h-4 w-4 mr-2" />
                HTML Editor
              </TabsTrigger>
              <TabsTrigger value="navigation">
                <Menu className="h-4 w-4 mr-2" />
                Nav Editor
              </TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="requests" className="mt-6">
          <AdminRequests />
        </TabsContent>

        <TabsContent value="my-request" className="mt-6">
          <div className="space-y-6">
            <RequestTimeSlot />
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">My Requests</h3>
              <MyRequests />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="approvals" className="mt-6">
          <AdminApprovals />
        </TabsContent>

        <TabsContent value="all-users" className="mt-6">
          <AllUsersPage />
        </TabsContent>

        <TabsContent value="calculators" className="mt-6">
          <CalculatorsSection />
        </TabsContent>

        {isSuperUser && (
          <>
            <TabsContent value="guides" className="mt-6">
              <AdminGuideEditor />
            </TabsContent>

            <TabsContent value="html" className="mt-6">
              <AdminHtmlEditor />
            </TabsContent>

            <TabsContent value="navigation" className="mt-6">
              <AdminNavEditor />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
