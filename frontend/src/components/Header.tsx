import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetVisibleNavigationItems } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Moon, Sun, LogIn, LogOut, User, Menu, Edit } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useState } from 'react';
import LanguageSelector from './LanguageSelector';
import TranslatedText from './TranslatedText';
import ChangeNameDialog from './ChangeNameDialog';

export default function Header() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: navItems } = useGetVisibleNavigationItems();
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [changeNameDialogOpen, setChangeNameDialogOpen] = useState(false);

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in' || loginStatus === 'initializing';

  const visibleNavItems = navItems?.sort((a, b) => Number(a.position - b.position)) || [];

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleNavClick = async (url: string) => {
    setMobileMenuOpen(false);
    
    // Check if it's an internal route
    if (url.startsWith('/page/')) {
      // Extract the title from the URL
      const title = url.replace('/page/', '');
      const decodedTitle = decodeURIComponent(title);
      
      // Invalidate existing cache to ensure fresh data
      queryClient.invalidateQueries({ queryKey: ['contentPage', decodedTitle] });
      
      // Prefetch the page data before navigation
      await queryClient.prefetchQuery({
        queryKey: ['contentPage', decodedTitle],
        queryFn: async () => {
          // This will be fetched by the component
          return null;
        },
        staleTime: 30000,
      });
      
      // Navigate to the page
      navigate({ to: '/page/$title', params: { title } });
    } else if (url === '/' || url.startsWith('/')) {
      // Internal route
      navigate({ to: url as '/' });
    } else {
      // External URL
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleChangeNameClick = () => {
    setChangeNameDialogOpen(true);
  };

  // Prefetch page on hover
  const handleNavHover = async (url: string) => {
    if (url.startsWith('/page/')) {
      const title = url.replace('/page/', '');
      const decodedTitle = decodeURIComponent(title);
      
      await queryClient.prefetchQuery({
        queryKey: ['contentPage', decodedTitle],
        queryFn: async () => {
          return null;
        },
        staleTime: 30000,
      });
    }
  };

  return (
    <>
      <header className="border-b-2 border-border bg-card sticky top-0 z-50 !opacity-100">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
          {/* Mobile Layout */}
          <div className="flex lg:hidden flex-col gap-3">
            {/* Top row: Logo and Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer" onClick={() => navigate({ to: '/' })}>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <img src="/assets/generated/kny-alliance-logo.dim_200x200.png" alt="KNY Alliance" className="h-8 w-8 sm:h-10 sm:w-10" />
                  <img src="/assets/generated/dxr-alliance-logo.dim_200x200.png" alt="DXR Alliance" className="h-8 w-8 sm:h-10 sm:w-10" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-bold truncate">
                    <TranslatedText text="Alliance Admin" showIndicator={false} />
                  </h1>
                  <p className="text-xs text-muted-foreground hidden sm:block">
                    <TranslatedText text="KNY & DXR Management" showIndicator={false} />
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <LanguageSelector />

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="rounded-full h-9 w-9"
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>

                <Button
                  onClick={handleAuth}
                  disabled={disabled}
                  variant={isAuthenticated ? 'outline' : 'default'}
                  size="sm"
                  className="gap-1.5 h-9"
                >
                  {disabled ? (
                    <span className="text-xs"><TranslatedText text="Loading..." showIndicator={false} /></span>
                  ) : isAuthenticated ? (
                    <>
                      <LogOut className="h-3.5 w-3.5" />
                      <span className="hidden xs:inline text-xs"><TranslatedText text="Logout" showIndicator={false} /></span>
                    </>
                  ) : (
                    <>
                      <LogIn className="h-3.5 w-3.5" />
                      <span className="hidden xs:inline text-xs"><TranslatedText text="Login" showIndicator={false} /></span>
                    </>
                  )}
                </Button>

                {visibleNavItems.length > 0 && (
                  <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <Menu className="h-4 w-4" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-64 !bg-card !border-2 !border-border !opacity-100">
                      <nav className="flex flex-col gap-2 mt-8">
                        {visibleNavItems.map((item) => (
                          <Button
                            key={item.id}
                            variant="ghost"
                            onClick={() => handleNavClick(item.url)}
                            className="justify-start"
                          >
                            <TranslatedText text={item.navLabel} showIndicator={false} />
                          </Button>
                        ))}
                      </nav>
                    </SheetContent>
                  </Sheet>
                )}
              </div>
            </div>

            {/* Bottom row: User Profile (if authenticated) */}
            {isAuthenticated && userProfile && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-sm w-fit">
                <User className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="font-medium truncate">{userProfile.name}</span>
                <span className="text-xs text-muted-foreground flex-shrink-0">({userProfile.alliance})</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleChangeNameClick}
                  className="h-6 w-6 ml-1 flex-shrink-0"
                  title="Change display name"
                >
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>

          {/* Desktop Layout */}
          <div className="hidden lg:flex items-center justify-between">
            <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate({ to: '/' })}>
              <div className="flex items-center gap-3">
                <img src="/assets/generated/kny-alliance-logo.dim_200x200.png" alt="KNY Alliance" className="h-10 w-10" />
                <img src="/assets/generated/dxr-alliance-logo.dim_200x200.png" alt="DXR Alliance" className="h-10 w-10" />
              </div>
              <div>
                <h1 className="text-xl font-bold">
                  <TranslatedText text="Alliance Admin" showIndicator={false} />
                </h1>
                <p className="text-xs text-muted-foreground">
                  <TranslatedText text="KNY & DXR Management" showIndicator={false} />
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            {visibleNavItems.length > 0 && (
              <nav className="flex items-center gap-1 flex-wrap">
                {visibleNavItems.map((item) => (
                  <Button
                    key={item.id}
                    variant="ghost"
                    size="sm"
                    onClick={() => handleNavClick(item.url)}
                    onMouseEnter={() => handleNavHover(item.url)}
                    onFocus={() => handleNavHover(item.url)}
                    className="text-sm"
                  >
                    <TranslatedText text={item.navLabel} showIndicator={false} />
                  </Button>
                ))}
              </nav>
            )}

            <div className="flex items-center gap-3">
              {isAuthenticated && userProfile && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-sm">
                  <User className="h-4 w-4" />
                  <span className="font-medium">{userProfile.name}</span>
                  <span className="text-xs text-muted-foreground">({userProfile.alliance})</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleChangeNameClick}
                    className="h-6 w-6 ml-1"
                    title="Change display name"
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                </div>
              )}
              
              <LanguageSelector />

              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="rounded-full"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>

              <Button
                onClick={handleAuth}
                disabled={disabled}
                variant={isAuthenticated ? 'outline' : 'default'}
                className="gap-2"
              >
                {disabled ? (
                  <TranslatedText text="Loading..." showIndicator={false} />
                ) : isAuthenticated ? (
                  <>
                    <LogOut className="h-4 w-4" />
                    <TranslatedText text="Logout" showIndicator={false} />
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    <TranslatedText text="Login" showIndicator={false} />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Change Name Dialog */}
      {userProfile && (
        <ChangeNameDialog
          open={changeNameDialogOpen}
          onOpenChange={setChangeNameDialogOpen}
          currentName={userProfile.name}
        />
      )}
    </>
  );
}

