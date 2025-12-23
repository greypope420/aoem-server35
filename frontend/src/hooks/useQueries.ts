import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import { 
  UserProfile, 
  RankRequest, 
  ContentPage, 
  ContentPageResult,
  NavigationItem,
  Alliance, 
  ApprovalStatus,
  UserApprovalInfo,
  RankPosition,
  UserRole,
  AllUsersEntry,
  ContentCategory,
  ExternalBlob,
  Variant_missedBOD_zeroedDuringEvent_missedWonder,
  ChatMessage,
  Thread,
  ThreadReply
} from '../backend';
import { Principal } from '@icp-sdk/core/principal';

const QUERY_TIMEOUT = 5000; // 5 seconds timeout for queries

// Helper to create timeout promise with safe fallback
function withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), timeoutMs))
  ]);
}

// User Profile Queries with immediate defaults
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) return null;
      try {
        const result = await withTimeout(
          actor.getCallerUserProfile(),
          QUERY_TIMEOUT,
          null
        );
        return result;
      } catch (error: any) {
        console.error('Error fetching user profile:', error);
        // Return null to allow profile setup
        return null;
      }
    },
    enabled: isAuthenticated && !!actor && !actorFetching && loginStatus !== 'initializing',
    retry: 1,
    retryDelay: 500,
    staleTime: 30000,
    // Provide immediate placeholder data
    placeholderData: undefined,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: (isAuthenticated && !!actor && query.isFetched) || query.isError,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['allUserProfiles'] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['isApproved'] });
      queryClient.invalidateQueries({ queryKey: ['customRole'] });
    },
  });
}

export function useUpdateUserName() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newName: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateUserName(newName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['allUserProfiles'] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
      queryClient.invalidateQueries({ queryKey: ['threads'] });
      queryClient.invalidateQueries({ queryKey: ['threadReplies'] });
      queryClient.invalidateQueries({ queryKey: ['allRankRequests'] });
      queryClient.invalidateQueries({ queryKey: ['approvedRankRequests'] });
    },
  });
}

export function useGetAllUserProfiles() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<UserProfile[]>({
    queryKey: ['allUserProfiles'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getAllUserProfiles();
      } catch (error) {
        console.error('Error fetching user profiles:', error);
        return [];
      }
    },
    enabled: !!identity && !!actor && !isFetching,
    retry: 1,
    staleTime: 60000,
  });
}

export function useGetUserProfile(user: Principal | null) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<UserProfile | null>({
    queryKey: ['userProfile', user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      try {
        return await actor.getUserProfile(user);
      } catch (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }
    },
    enabled: !!identity && !!actor && !isFetching && !!user,
    retry: 1,
    staleTime: 60000,
  });
}

// Admin & Approval Queries with safe defaults
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      try {
        const result = await withTimeout(
          actor.isCallerAdmin(),
          QUERY_TIMEOUT,
          false
        );
        return result;
      } catch (error) {
        console.error('Error checking admin status:', error);
        return false;
      }
    },
    enabled: isAuthenticated && !!actor && !isFetching && loginStatus !== 'initializing',
    retry: 1,
    retryDelay: 500,
    staleTime: 30000,
    // Provide immediate safe default
    placeholderData: false,
    // Initialize with safe default
    initialData: false,
  });
}

export function useIsCallerApproved() {
  const { actor, isFetching } = useActor();
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return useQuery<boolean>({
    queryKey: ['isApproved'],
    queryFn: async () => {
      if (!actor) return true; // Safe default: allow access
      try {
        const result = await withTimeout(
          actor.isCallerApproved(),
          QUERY_TIMEOUT,
          true
        );
        return result;
      } catch (error) {
        console.error('Error checking approval status:', error);
        return true; // Safe default: allow access
      }
    },
    enabled: isAuthenticated && !!actor && !isFetching && loginStatus !== 'initializing',
    retry: 1,
    retryDelay: 500,
    staleTime: 30000,
    // Provide immediate safe default
    placeholderData: true,
    // Initialize with safe default
    initialData: true,
  });
}

// Custom Role Queries with automatic fallback
export function useGetCallerCustomRole() {
  const { actor, isFetching } = useActor();
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return useQuery<UserRole>({
    queryKey: ['customRole'],
    queryFn: async () => {
      if (!actor) return UserRole.user;
      try {
        const result = await withTimeout(
          actor.getCallerCustomRole(),
          QUERY_TIMEOUT,
          UserRole.user
        );
        return result;
      } catch (error) {
        console.error('Error fetching custom role:', error);
        return UserRole.user;
      }
    },
    enabled: isAuthenticated && !!actor && !isFetching && loginStatus !== 'initializing',
    retry: 1,
    retryDelay: 500,
    staleTime: 30000,
    // Provide immediate safe default
    placeholderData: UserRole.user,
    // Initialize with safe default
    initialData: UserRole.user,
  });
}

export function useRequestRoleChange() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (role: UserRole) => {
      if (!actor) throw new Error('Actor not available');
      return actor.requestRoleChange(role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

export function useApproveRoleRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approveRoleRequest(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['customRole'] });
    },
  });
}

export function useDenyRoleRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.denyRoleRequest(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

// All Users Query
export function useGetAllUsers() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<AllUsersEntry[]>({
    queryKey: ['allUsers'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getAllUsers();
      } catch (error) {
        console.error('Error fetching all users:', error);
        return [];
      }
    },
    enabled: !!identity && !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useRequestApproval() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.requestApproval();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['isApproved'] });
    },
  });
}

export function useListApprovals() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<UserApprovalInfo[]>({
    queryKey: ['approvals'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.listApprovals();
      } catch (error) {
        console.error('Error fetching approvals:', error);
        return [];
      }
    },
    enabled: !!identity && !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useSetApproval() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, status }: { user: Principal; status: ApprovalStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setApproval(user, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['isApproved'] });
    },
  });
}

// Super User Direct Modification Hooks
export function useSetUserRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ targetUser, role }: { targetUser: Principal; role: UserRole }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setUserRole(targetUser, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['customRole'] });
    },
  });
}

export function useSetUserApprovalStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ targetUser, approved }: { targetUser: Principal; approved: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setUserApprovalStatus(targetUser, approved);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['isApproved'] });
    },
  });
}

// User Tracking Counter Hooks
export function useIncrementUserCounter() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, counterType }: { user: Principal; counterType: Variant_missedBOD_zeroedDuringEvent_missedWonder }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.incrementUserCounter(user, counterType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allUserProfiles'] });
    },
  });
}

export function useDecrementUserCounter() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, counterType }: { user: Principal; counterType: Variant_missedBOD_zeroedDuringEvent_missedWonder }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.decrementUserCounter(user, counterType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allUserProfiles'] });
    },
  });
}

export function useSetUserCounter() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, counterType, value }: { user: Principal; counterType: Variant_missedBOD_zeroedDuringEvent_missedWonder; value: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setUserCounter(user, counterType, value);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allUserProfiles'] });
    },
  });
}

// Rank Request Queries
export function useCreateRankRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ desiredHero, rankPosition }: { desiredHero: string; rankPosition: RankPosition }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createRankRequest(desiredHero, rankPosition);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myRankRequest'] });
      queryClient.invalidateQueries({ queryKey: ['allRankRequests'] });
    },
  });
}

export function useUpdateRankRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ desiredHero, rankPosition }: { desiredHero: string; rankPosition: RankPosition }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateRankRequest(desiredHero, rankPosition);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myRankRequest'] });
      queryClient.invalidateQueries({ queryKey: ['allRankRequests'] });
    },
  });
}

export function useDeleteRankRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteRankRequest(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myRankRequest'] });
      queryClient.invalidateQueries({ queryKey: ['allRankRequests'] });
      queryClient.invalidateQueries({ queryKey: ['approvedRankRequests'] });
    },
  });
}

export function useGetMyRankRequest() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<RankRequest | null>({
    queryKey: ['myRankRequest'],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getMyRankRequest();
      } catch (error) {
        console.error('Error fetching rank request:', error);
        return null;
      }
    },
    enabled: !!identity && !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useGetAllRankRequests() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<RankRequest[]>({
    queryKey: ['allRankRequests'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getAllRankRequests();
      } catch (error) {
        console.error('Error fetching rank requests:', error);
        return [];
      }
    },
    enabled: !!identity && !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useGetPendingRankRequests() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<RankRequest[]>({
    queryKey: ['pendingRankRequests'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getPendingRankRequests();
      } catch (error) {
        console.error('Error fetching pending requests:', error);
        return [];
      }
    },
    enabled: !!identity && !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useApproveRankRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, reason }: { user: Principal; reason: string | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approveRankRequest(user, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRankRequests'] });
      queryClient.invalidateQueries({ queryKey: ['pendingRankRequests'] });
      queryClient.invalidateQueries({ queryKey: ['approvedRankRequests'] });
    },
  });
}

export function useDenyRankRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, reason }: { user: Principal; reason: string | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.denyRankRequest(user, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRankRequests'] });
      queryClient.invalidateQueries({ queryKey: ['pendingRankRequests'] });
    },
  });
}

export function useGetApprovedRankRequests() {
  const { actor, isFetching } = useActor();

  return useQuery<RankRequest[]>({
    queryKey: ['approvedRankRequests'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getApprovedRankRequests();
      } catch (error) {
        console.error('Error fetching approved requests:', error);
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useResetWeeklyRankRequests() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.resetWeeklyRankRequests();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRankRequests'] });
      queryClient.invalidateQueries({ queryKey: ['myRankRequest'] });
      queryClient.invalidateQueries({ queryKey: ['approvedRankRequests'] });
      queryClient.invalidateQueries({ queryKey: ['pendingRankRequests'] });
    },
  });
}

// Direct Add/Remove Users to/from Approved Rankings
export function useAddUserToApprovedRanking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, desiredHero, rankPosition, reason }: { user: Principal; desiredHero: string; rankPosition: RankPosition; reason: string | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addUserToApprovedRanking(user, desiredHero, rankPosition, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRankRequests'] });
      queryClient.invalidateQueries({ queryKey: ['approvedRankRequests'] });
    },
  });
}

export function useRemoveUserFromApprovedRanking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeUserFromApprovedRanking(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRankRequests'] });
      queryClient.invalidateQueries({ queryKey: ['approvedRankRequests'] });
    },
  });
}

// Content Management Queries
export function useGetAllContentPages() {
  const { actor, isFetching } = useActor();

  return useQuery<ContentPage[]>({
    queryKey: ['contentPages'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getAllContentPages();
      } catch (error) {
        console.error('Error fetching content pages:', error);
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useGetContentPage(title: string) {
  const { actor, isFetching } = useActor();

  return useQuery<ContentPageResult>({
    queryKey: ['contentPage', title],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      try {
        return await actor.getContentPage(title);
      } catch (error) {
        console.error('Error fetching content page:', error);
        throw error;
      }
    },
    enabled: !!actor && !isFetching && !!title,
    staleTime: 30000,
    retry: 2,
  });
}

export function useGetContentPagesByLanguage(language: string) {
  const { actor, isFetching } = useActor();

  return useQuery<ContentPage[]>({
    queryKey: ['contentPages', language],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getContentPagesByLanguage(language);
      } catch (error) {
        console.error('Error fetching content pages:', error);
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useGetContentPagesByCategory(category: ContentCategory) {
  const { actor, isFetching } = useActor();

  return useQuery<ContentPage[]>({
    queryKey: ['contentPages', category],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getContentPagesByCategory(category);
      } catch (error) {
        console.error('Error fetching content pages:', error);
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useCreateContentPage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      title, 
      content, 
      language, 
      category, 
      images, 
      isHtmlContent 
    }: { 
      title: string; 
      content: string; 
      language: string; 
      category: ContentCategory; 
      images: ExternalBlob[]; 
      isHtmlContent: boolean;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createContentPage(title, content, language, category, images, isHtmlContent);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contentPages'] });
      queryClient.invalidateQueries({ queryKey: ['contentPage'] });
      queryClient.invalidateQueries({ queryKey: ['visibleNavigationItems'] });
    },
  });
}

export function useUpdateContentPage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      title, 
      content, 
      language, 
      category, 
      images, 
      isHtmlContent 
    }: { 
      title: string; 
      content: string; 
      language: string; 
      category: ContentCategory; 
      images: ExternalBlob[]; 
      isHtmlContent: boolean;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateContentPage(title, content, language, category, images, isHtmlContent);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contentPages'] });
      queryClient.invalidateQueries({ queryKey: ['contentPage'] });
      queryClient.invalidateQueries({ queryKey: ['visibleNavigationItems'] });
    },
  });
}

export function useDeleteContentPage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (title: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteContentPage(title);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contentPages'] });
      queryClient.invalidateQueries({ queryKey: ['contentPage'] });
      queryClient.invalidateQueries({ queryKey: ['visibleNavigationItems'] });
    },
  });
}

// Navigation Management Queries
export function useGetNavigationItems() {
  const { actor, isFetching } = useActor();

  return useQuery<NavigationItem[]>({
    queryKey: ['navigationItems'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getNavigationItems();
      } catch (error) {
        console.error('Error fetching navigation items:', error);
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useGetVisibleNavigationItems() {
  const { actor, isFetching } = useActor();

  return useQuery<NavigationItem[]>({
    queryKey: ['visibleNavigationItems'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getVisibleNavigationItems();
      } catch (error) {
        console.error('Error fetching visible navigation items:', error);
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useSaveNavigationItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (item: NavigationItem) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveNavigationItem(item);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['navigationItems'] });
      queryClient.invalidateQueries({ queryKey: ['visibleNavigationItems'] });
      queryClient.invalidateQueries({ queryKey: ['contentPage'] });
    },
  });
}

export function useDeleteNavigationItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteNavigationItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['navigationItems'] });
      queryClient.invalidateQueries({ queryKey: ['visibleNavigationItems'] });
      queryClient.invalidateQueries({ queryKey: ['contentPage'] });
    },
  });
}

export function useUpdateNavigationOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (items: NavigationItem[]) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateNavigationOrder(items);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['navigationItems'] });
      queryClient.invalidateQueries({ queryKey: ['visibleNavigationItems'] });
      queryClient.invalidateQueries({ queryKey: ['contentPage'] });
    },
  });
}

// Chat System Queries
export function useGetAllChatMessages() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<ChatMessage[]>({
    queryKey: ['chatMessages'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getAllChatMessages();
      } catch (error) {
        console.error('Error fetching chat messages:', error);
        return [];
      }
    },
    enabled: !!identity && !!actor && !isFetching,
    retry: 1,
    staleTime: 10000,
    refetchInterval: 30000,
  });
}

export function useCreateChatMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ content, images }: { content: string; images: ExternalBlob[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createChatMessage(content, images);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
    },
  });
}

export function useDeleteChatMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (messageId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteChatMessage(messageId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
    },
  });
}

// Threads System Queries
export function useGetAllThreads() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Thread[]>({
    queryKey: ['threads'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getAllThreads();
      } catch (error) {
        console.error('Error fetching threads:', error);
        return [];
      }
    },
    enabled: !!identity && !!actor && !isFetching,
    retry: 1,
    staleTime: 30000,
  });
}

export function useCreateThread() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, content, images }: { title: string; content: string; images: ExternalBlob[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createThread(title, content, images);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['threads'] });
    },
  });
}

export function useCloseThread() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (threadId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.closeThread(threadId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['threads'] });
    },
  });
}

export function useDeleteThread() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (threadId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteThread(threadId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['threads'] });
      queryClient.invalidateQueries({ queryKey: ['threadReplies'] });
    },
  });
}

// Thread Replies Queries
export function useGetRepliesForThread(threadId: bigint | null) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<ThreadReply[]>({
    queryKey: ['threadReplies', threadId?.toString()],
    queryFn: async () => {
      if (!actor || !threadId) return [];
      try {
        return await actor.getRepliesForThread(threadId);
      } catch (error) {
        console.error('Error fetching thread replies:', error);
        return [];
      }
    },
    enabled: !!identity && !!actor && !isFetching && threadId !== null,
    retry: 1,
    staleTime: 30000,
  });
}

export function useCreateReply() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ threadId, content, images }: { threadId: bigint; content: string; images: ExternalBlob[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createReply(threadId, content, images);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['threadReplies', variables.threadId.toString()] });
    },
  });
}

export function useDeleteReply() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (replyId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteReply(replyId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['threadReplies'] });
    },
  });
}
