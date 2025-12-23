import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile, useIsCallerApproved, useGetCallerCustomRole } from './hooks/useQueries';
import { ThemeProvider } from 'next-themes';
import { TranslationProvider } from './contexts/TranslationContext';
import { Toaster } from '@/components/ui/sonner';
import Header from './components/Header';
import Footer from './components/Footer';
import ProfileSetupDialog from './components/ProfileSetupDialog';
import ApprovalRequestScreen from './components/ApprovalRequestScreen';
import MainContent from './components/MainContent';
import CustomPageView from './components/CustomPageView';
import { Loader2 } from 'lucide-react';
import { UserRole } from './backend';
import { useEffect, useState } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      gcTime: 300000,
      refetchOnWindowFocus: false,
      retry: 1,
      retryDelay: 500,
    },
  },
});

// Root layout component
function RootLayout() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <TranslationProvider>
        <div className="min-h-screen flex flex-col bg-background">
          <Header />
          <main className="flex-1">
            <Outlet />
          </main>
          <Footer />
          <Toaster />
        </div>
      </TranslationProvider>
    </ThemeProvider>
  );
}

// Main dashboard component with optimistic rendering and safe defaults
function Dashboard() {
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const [forceRender, setForceRender] = useState(false);
  
  const { data: userProfile, isLoading: profileLoading, isFetched: profileFetched } = useGetCallerUserProfile();
  const { data: isApproved = true, isLoading: approvalLoading } = useIsCallerApproved();
  const { data: customRole = UserRole.user, isLoading: roleLoading } = useGetCallerCustomRole();

  const isInitializing = loginStatus === 'initializing' || loginStatus === 'logging-in';
  
  // Aggressive timeout: force render after 2 seconds to prevent infinite loading
  useEffect(() => {
    if (isAuthenticated && !forceRender) {
      const timer = setTimeout(() => {
        setForceRender(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, forceRender]);
  
  // Reset force render when user logs out
  useEffect(() => {
    if (!isAuthenticated) {
      setForceRender(false);
    }
  }, [isAuthenticated]);
  
  // Determine UI state with optimistic defaults
  const isSuperUser = customRole === UserRole.superUser;
  const isAdmin = customRole === UserRole.admin;
  const isPrivilegedUser = isSuperUser || isAdmin;
  
  // Show profile setup if profile is explicitly null and query has completed
  const showProfileSetup = isAuthenticated && 
                           profileFetched && 
                           userProfile === null && 
                           !forceRender;
  
  // Show approval request only if:
  // - User is authenticated
  // - Profile exists
  // - Not a privileged user (admin/super user)
  // - Explicitly not approved (not using default)
  const showApprovalRequest = isAuthenticated && 
                              userProfile !== null && 
                              !isPrivilegedUser &&
                              isApproved === false &&
                              !forceRender;
  
  // Show main content if:
  // - User is authenticated
  // - Profile exists OR force render is active
  // - Either privileged user OR approved OR force render is active
  const showMainContent = isAuthenticated && 
                          (userProfile !== null || forceRender) && 
                          (isPrivilegedUser || isApproved === true || forceRender);

  // Show loading only during initial authentication
  if (isInitializing) {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Initializing...</p>
        </div>
      </div>
    );
  }

  // Welcome screen for unauthenticated users
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <h1 className="text-4xl font-bold">Welcome to Alliance Admin</h1>
          <p className="text-xl text-muted-foreground">
            Manage weekly time slots and rank positions for KNY and DXR alliance members
          </p>
          <p className="text-muted-foreground">
            Please log in to access the system
          </p>
        </div>
      </div>
    );
  }

  // Show minimal loading only if profile is actively loading and hasn't timed out
  if (profileLoading && !profileFetched && !forceRender) {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // Profile setup dialog
  if (showProfileSetup) {
    return <ProfileSetupDialog />;
  }

  // Approval request screen
  if (showApprovalRequest) {
    return <ApprovalRequestScreen />;
  }

  // Main content - always render if authenticated and not in setup/approval
  if (showMainContent) {
    return <MainContent />;
  }

  // Ultimate fallback - always show main content to prevent infinite loading
  return <MainContent />;
}

// Create root route
const rootRoute = createRootRoute({
  component: RootLayout,
});

// Create index route (dashboard)
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Dashboard,
});

// Create dynamic page route with improved loader
const pageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/page/$title',
  component: CustomPageView,
  loader: async ({ params }) => {
    const decodedTitle = decodeURIComponent(params.title);
    
    try {
      await queryClient.prefetchQuery({
        queryKey: ['contentPage', decodedTitle],
        queryFn: async () => {
          return null;
        },
        staleTime: 30000,
      });
    } catch (error) {
      console.error('Error prefetching page:', error);
    }
    
    return { title: decodedTitle };
  },
});

// Create route tree
const routeTree = rootRoute.addChildren([indexRoute, pageRoute]);

// Create router instance with prefetching enabled
const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPreloadDelay: 50,
  context: {
    queryClient,
  },
});

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
