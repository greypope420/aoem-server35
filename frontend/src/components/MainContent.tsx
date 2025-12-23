import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGetCallerCustomRole, useGetCallerUserProfile } from '../hooks/useQueries';
import { UserRole } from '../backend';
import RequestTimeSlot from './RequestTimeSlot';
import MyRequests from './MyRequests';
import RankDisplay from './RankDisplay';
import GuidesSection from './GuidesSection';
import CalculatorsSection from './CalculatorsSection';
import ChatPage from './ChatPage';
import ThreadsPage from './ThreadsPage';
import AdminRequests from './AdminRequests';
import AdminApprovals from './AdminApprovals';
import AdminGuideEditor from './AdminGuideEditor';
import AdminHtmlEditor from './AdminHtmlEditor';
import AdminNavEditor from './AdminNavEditor';
import AllUsersPage from './AllUsersPage';
import { RankRequest } from '../backend';
import TranslatedText from './TranslatedText';
import { Button } from '@/components/ui/button';
import ChangeNameDialog from './ChangeNameDialog';
import { 
  Trophy, 
  FileText, 
  TrendingUp, 
  Calculator, 
  BookOpen, 
  Users, 
  UserCog, 
  Code, 
  Menu,
  Shield,
  MessageCircle,
  MessageSquare,
  Settings
} from 'lucide-react';

export default function MainContent() {
  const [activeTab, setActiveTab] = useState('request');
  const [editingRequest, setEditingRequest] = useState<RankRequest | null>(null);
  const [changeNameDialogOpen, setChangeNameDialogOpen] = useState(false);
  const { data: customRole } = useGetCallerCustomRole();
  const { data: userProfile } = useGetCallerUserProfile();

  const isAdmin = customRole === UserRole.admin || customRole === UserRole.superUser;
  const isSuperUser = customRole === UserRole.superUser;

  const handleEditRequest = (request: RankRequest) => {
    setEditingRequest(request);
    setActiveTab('request');
  };

  const handleCancelEdit = () => {
    setEditingRequest(null);
  };

  return (
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 xl:grid-cols-12 gap-1 h-auto p-1">
          <TabsTrigger value="request" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
            <Trophy className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate"><TranslatedText text="Request" showIndicator={false} /></span>
          </TabsTrigger>
          <TabsTrigger value="my-requests" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
            <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate"><TranslatedText text="My Requests" showIndicator={false} /></span>
          </TabsTrigger>
          <TabsTrigger value="rankings" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
            <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate"><TranslatedText text="Rankings" showIndicator={false} /></span>
          </TabsTrigger>
          <TabsTrigger value="calculators" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
            <Calculator className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate"><TranslatedText text="Calculators" showIndicator={false} /></span>
          </TabsTrigger>
          <TabsTrigger value="guides" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
            <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate"><TranslatedText text="Guides" showIndicator={false} /></span>
          </TabsTrigger>
          <TabsTrigger value="chat" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate"><TranslatedText text="Chat" showIndicator={false} /></span>
          </TabsTrigger>
          <TabsTrigger value="threads" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
            <MessageSquare className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate"><TranslatedText text="Threads" showIndicator={false} /></span>
          </TabsTrigger>
          <TabsTrigger value="all-users" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
            <UserCog className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate">All Users</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
            <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate"><TranslatedText text="Settings" showIndicator={false} /></span>
          </TabsTrigger>
          
          {isAdmin && (
            <>
              <TabsTrigger value="admin-requests" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
                <Shield className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                <span className="truncate"><TranslatedText text="Admin" showIndicator={false} /></span>
              </TabsTrigger>
              <TabsTrigger value="approvals" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
                <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                <span className="truncate">Approvals</span>
              </TabsTrigger>
            </>
          )}

          {isSuperUser && (
            <>
              <TabsTrigger value="guides-editor" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
                <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                <span className="truncate"><TranslatedText text="Edit Guides" showIndicator={false} /></span>
              </TabsTrigger>
              <TabsTrigger value="html-editor" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
                <Code className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                <span className="truncate">HTML</span>
              </TabsTrigger>
              <TabsTrigger value="nav-editor" className="flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm">
                <Menu className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                <span className="truncate">Nav</span>
              </TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="request">
          <RequestTimeSlot 
            editingRequest={editingRequest} 
            onCancelEdit={handleCancelEdit}
          />
        </TabsContent>

        <TabsContent value="my-requests">
          <MyRequests onEditRequest={handleEditRequest} />
        </TabsContent>

        <TabsContent value="rankings">
          <RankDisplay />
        </TabsContent>

        <TabsContent value="calculators">
          <CalculatorsSection />
        </TabsContent>

        <TabsContent value="guides">
          <GuidesSection />
        </TabsContent>

        <TabsContent value="chat">
          <ChatPage />
        </TabsContent>

        <TabsContent value="threads">
          <ThreadsPage />
        </TabsContent>

        <TabsContent value="all-users">
          <AllUsersPage />
        </TabsContent>

        <TabsContent value="settings">
          <div className="space-y-6">
            <div className="bg-card rounded-lg border p-6">
              <h2 className="text-2xl font-bold mb-4">
                <TranslatedText text="Profile Settings" showIndicator={false} />
              </h2>
              
              {userProfile && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        <TranslatedText text="Display Name" showIndicator={false} />
                      </p>
                      <p className="text-lg font-semibold">{userProfile.name}</p>
                    </div>
                    <Button onClick={() => setChangeNameDialogOpen(true)}>
                      <TranslatedText text="Change Name" showIndicator={false} />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        <TranslatedText text="Alliance" showIndicator={false} />
                      </p>
                      <p className="text-lg font-semibold">{userProfile.alliance}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        <TranslatedText text="Role" showIndicator={false} />
                      </p>
                      <p className="text-lg font-semibold capitalize">{customRole}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {isAdmin && (
          <>
            <TabsContent value="admin-requests">
              <AdminRequests />
            </TabsContent>

            <TabsContent value="approvals">
              <AdminApprovals />
            </TabsContent>
          </>
        )}

        {isSuperUser && (
          <>
            <TabsContent value="guides-editor">
              <AdminGuideEditor />
            </TabsContent>

            <TabsContent value="html-editor">
              <AdminHtmlEditor />
            </TabsContent>

            <TabsContent value="nav-editor">
              <AdminNavEditor />
            </TabsContent>
          </>
        )}
      </Tabs>

      {/* Change Name Dialog */}
      {userProfile && (
        <ChangeNameDialog
          open={changeNameDialogOpen}
          onOpenChange={setChangeNameDialogOpen}
          currentName={userProfile.name}
        />
      )}
    </div>
  );
}
