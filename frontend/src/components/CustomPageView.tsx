import { useParams, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from '../hooks/useActor';
import { ContentPageResult, ContentPage } from '../backend';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Loader2, AlertTriangle, Construction, ArrowLeft, Home, RefreshCw, Globe, Zap } from 'lucide-react';
import { parseMarkdown } from '../lib/markdown';
import TranslatedText from './TranslatedText';
import { useEffect, useState, useRef } from 'react';
import { useTranslation } from '../contexts/TranslationContext';
import { executeScriptsFromHTML, containsJavaScript, sanitizeHTML, cleanupScriptTimers, type ExecutionResult } from '../lib/jsExecutor';

export default function CustomPageView() {
  const { title } = useParams({ from: '/page/$title' });
  const { actor, isFetching: actorFetching } = useActor();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [retryCount, setRetryCount] = useState(0);
  const { currentLanguage, translate } = useTranslation();
  const [contentKey, setContentKey] = useState(0);
  const [translatedContent, setTranslatedContent] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState(false);
  const contentContainerRef = useRef<HTMLDivElement>(null);
  const [jsExecutionKey, setJsExecutionKey] = useState(0);
  const executionResultsRef = useRef<ExecutionResult[]>([]);
  const mutationObserverRef = useRef<MutationObserver | null>(null);

  const decodedTitle = decodeURIComponent(title);

  // Force re-render when language changes
  useEffect(() => {
    setContentKey(prev => prev + 1);
    setJsExecutionKey(prev => prev + 1);
  }, [currentLanguage]);

  // Force re-execution when title changes (page navigation)
  useEffect(() => {
    setJsExecutionKey(prev => prev + 1);
    setTranslatedContent('');
  }, [decodedTitle]);

  const { data: pageResult, isLoading, error, refetch, isRefetching } = useQuery<ContentPageResult>({
    queryKey: ['contentPage', decodedTitle, currentLanguage],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      try {
        const result = await actor.getContentPage(decodedTitle);
        return result;
      } catch (error) {
        console.error('Error fetching content page:', error);
        throw error;
      }
    },
    enabled: !!actor && !actorFetching,
    staleTime: 30000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
  });

  // Translate content when language changes
  useEffect(() => {
    if (!pageResult || pageResult.__kind__ !== 'ok') {
      setTranslatedContent('');
      return;
    }

    const page = pageResult.ok;
    
    // If content is in English or matches current language, no translation needed
    if (currentLanguage === 'en' || page.language === currentLanguage) {
      setTranslatedContent(page.content);
      setIsTranslating(false);
      return;
    }

    // Translate content
    setIsTranslating(true);
    translate(page.content, page.language).then(translated => {
      setTranslatedContent(translated);
      setIsTranslating(false);
    }).catch(() => {
      // Fallback to original content
      setTranslatedContent(page.content);
      setIsTranslating(false);
    });
  }, [pageResult, currentLanguage, translate]);

  // Cleanup timers and observers on unmount
  useEffect(() => {
    return () => {
      // Cleanup mutation observer
      if (mutationObserverRef.current) {
        mutationObserverRef.current.disconnect();
        mutationObserverRef.current = null;
      }
      
      // Cleanup script timers and event listeners
      if (executionResultsRef.current.length > 0) {
        console.log('[CustomPageView] Cleaning up script timers and event listeners on unmount');
        cleanupScriptTimers(executionResultsRef.current);
        executionResultsRef.current = [];
      }
    };
  }, []);

  // Execute JavaScript after content is rendered and DOM is ready
  useEffect(() => {
    if (!translatedContent || isTranslating) return;

    const hasJS = containsJavaScript(translatedContent);
    if (!hasJS) return;

    // Clean up previous execution timers and event listeners
    if (executionResultsRef.current.length > 0) {
      console.log('[CustomPageView] Cleaning up previous script timers and event listeners');
      cleanupScriptTimers(executionResultsRef.current);
      executionResultsRef.current = [];
    }

    // Disconnect previous mutation observer
    if (mutationObserverRef.current) {
      mutationObserverRef.current.disconnect();
      mutationObserverRef.current = null;
    }

    // Wait for DOM to be fully rendered with MutationObserver
    const executeWhenReady = async () => {
      if (!contentContainerRef.current) {
        console.warn('[CustomPageView] Container ref not available');
        return;
      }

      console.log('[CustomPageView] Executing embedded JavaScript (inline and external) for page:', decodedTitle);
      
      try {
        const results = await executeScriptsFromHTML(translatedContent, contentContainerRef.current);
        executionResultsRef.current = results;
        
        results.forEach((result, idx) => {
          if (result.success) {
            console.log(`[CustomPageView] Script ${idx + 1} executed successfully`);
          } else {
            console.error(`[CustomPageView] Script ${idx + 1} failed:`, result.error);
          }
        });
      } catch (error) {
        console.error('[CustomPageView] JavaScript execution error:', error);
      }
    };

    // Use MutationObserver to detect when React finishes rendering
    const observeAndExecute = () => {
      if (!contentContainerRef.current) {
        // Retry after a short delay
        setTimeout(observeAndExecute, 100);
        return;
      }

      const container = contentContainerRef.current;
      
      // Check if container has content
      if (container.children.length === 0) {
        console.log('[CustomPageView] Waiting for content to render...');
        
        // Set up MutationObserver to watch for DOM changes
        mutationObserverRef.current = new MutationObserver((mutations) => {
          // Check if meaningful content was added
          const hasContent = container.children.length > 0;
          
          if (hasContent) {
            console.log('[CustomPageView] Content detected, executing scripts after short delay');
            
            // Disconnect observer
            if (mutationObserverRef.current) {
              mutationObserverRef.current.disconnect();
              mutationObserverRef.current = null;
            }
            
            // Execute scripts after a short delay to ensure DOM is stable
            setTimeout(executeWhenReady, 100);
          }
        });

        // Start observing
        mutationObserverRef.current.observe(container, {
          childList: true,
          subtree: true,
        });

        // Fallback: execute after timeout even if observer doesn't trigger
        setTimeout(() => {
          if (mutationObserverRef.current) {
            mutationObserverRef.current.disconnect();
            mutationObserverRef.current = null;
          }
          if (container.children.length > 0) {
            executeWhenReady();
          }
        }, 1000);
      } else {
        // Content already exists, execute immediately
        console.log('[CustomPageView] Content already rendered, executing scripts');
        setTimeout(executeWhenReady, 50);
      }
    };

    // Start observation and execution process
    observeAndExecute();

    return () => {
      // Cleanup on effect re-run
      if (mutationObserverRef.current) {
        mutationObserverRef.current.disconnect();
        mutationObserverRef.current = null;
      }
    };
  }, [translatedContent, isTranslating, jsExecutionKey, decodedTitle]);

  // Listen for cache invalidation events and refetch
  useEffect(() => {
    const handleInvalidation = () => {
      refetch();
      setJsExecutionKey(prev => prev + 1);
    };

    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (event?.type === 'updated') {
        const queryKey = event.query.queryKey;
        if (
          (Array.isArray(queryKey) && queryKey[0] === 'contentPages') ||
          (Array.isArray(queryKey) && queryKey[0] === 'navigationItems') ||
          (Array.isArray(queryKey) && queryKey[0] === 'visibleNavigationItems')
        ) {
          handleInvalidation();
        }
      }
    });

    return () => unsubscribe();
  }, [queryClient, refetch]);

  // Auto-retry with exponential backoff
  useEffect(() => {
    if (error && retryCount < 3) {
      const timeout = setTimeout(() => {
        setRetryCount(prev => prev + 1);
        refetch();
      }, Math.min(1000 * 2 ** retryCount, 10000));
      
      return () => clearTimeout(timeout);
    }
  }, [error, retryCount, refetch]);

  const handleGoBack = () => {
    navigate({ to: '/' });
  };

  const handleRetry = () => {
    setRetryCount(0);
    setJsExecutionKey(prev => prev + 1);
    refetch();
  };

  if (isLoading || actorFetching) {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            <TranslatedText text="Loading page..." showIndicator={false} />
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle><TranslatedText text="Error Loading Page" showIndicator={false} /></AlertTitle>
          <AlertDescription>
            <TranslatedText 
              text="Failed to load the page. This might be a temporary network issue or the page may not exist." 
              showIndicator={false} 
            />
            {retryCount > 0 && (
              <p className="mt-2 text-xs">
                <TranslatedText 
                  text={`Retry attempt ${retryCount} of 3...`} 
                  showIndicator={false} 
                />
              </p>
            )}
          </AlertDescription>
        </Alert>
        <div className="mt-4 flex gap-2">
          <Button onClick={handleGoBack} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <TranslatedText text="Go Back to Dashboard" showIndicator={false} />
          </Button>
          <Button onClick={handleRetry} disabled={isRefetching}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? 'animate-spin' : ''}`} />
            <TranslatedText text="Retry" showIndicator={false} />
          </Button>
        </div>
      </div>
    );
  }

  if (!pageResult) {
    return (
      <div className="container mx-auto px-4 py-16">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Construction className="h-8 w-8 text-muted-foreground" />
              <CardTitle>
                <TranslatedText text="Page Not Found" showIndicator={false} />
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              <TranslatedText 
                text="The page you're looking for doesn't exist or has been removed." 
                showIndicator={false} 
              />
            </p>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm font-medium mb-2">
                <TranslatedText text="Requested page:" showIndicator={false} />
              </p>
              <p className="text-sm text-muted-foreground font-mono break-all">{decodedTitle}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleGoBack}>
                <Home className="h-4 w-4 mr-2" />
                <TranslatedText text="Go to Dashboard" showIndicator={false} />
              </Button>
              <Button onClick={handleRetry} variant="outline" disabled={isRefetching}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? 'animate-spin' : ''}`} />
                <TranslatedText text="Refresh" showIndicator={false} />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (pageResult.__kind__ === 'notFound') {
    const { title: errorTitle, message, suggestedPages } = pageResult.notFound;
    return (
      <div className="container mx-auto px-4 py-16">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Construction className="h-8 w-8 text-muted-foreground" />
              <CardTitle>
                <TranslatedText text={errorTitle} showIndicator={false} />
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <TranslatedText text={message} showIndicator={false} />
              </AlertDescription>
            </Alert>
            
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm font-medium mb-2">
                <TranslatedText text="Requested page:" showIndicator={false} />
              </p>
              <p className="text-sm text-muted-foreground font-mono break-all">{decodedTitle}</p>
            </div>

            {suggestedPages.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  <TranslatedText text="Suggested pages:" showIndicator={false} />
                </p>
                <div className="grid gap-2">
                  {suggestedPages.map((pageTitle, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      className="justify-start"
                      onClick={() => {
                        queryClient.invalidateQueries({ queryKey: ['contentPage'] });
                        navigate({ to: '/page/$title', params: { title: encodeURIComponent(pageTitle) } });
                      }}
                    >
                      {pageTitle}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button onClick={handleGoBack}>
                <Home className="h-4 w-4 mr-2" />
                <TranslatedText text="Go to Dashboard" showIndicator={false} />
              </Button>
              <Button onClick={handleRetry} variant="outline" disabled={isRefetching}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? 'animate-spin' : ''}`} />
                <TranslatedText text="Refresh" showIndicator={false} />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (pageResult.__kind__ === 'error') {
    return (
      <div className="container mx-auto px-4 py-16">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle><TranslatedText text="Error" showIndicator={false} /></AlertTitle>
          <AlertDescription>
            <TranslatedText text={pageResult.error} showIndicator={false} />
          </AlertDescription>
        </Alert>
        <div className="mt-4 flex gap-2">
          <Button onClick={handleGoBack} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <TranslatedText text="Go Back to Dashboard" showIndicator={false} />
          </Button>
          <Button onClick={handleRetry} disabled={isRefetching}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? 'animate-spin' : ''}`} />
            <TranslatedText text="Retry" showIndicator={false} />
          </Button>
        </div>
      </div>
    );
  }

  const page: ContentPage = pageResult.ok;
  const hasJS = containsJavaScript(translatedContent || page.content);

  const renderContent = () => {
    const contentToRender = translatedContent || page.content;
    let processedContent = contentToRender;

    // Replace image placeholders
    processedContent = processedContent.replace(/\{\{IMAGE_(\d+)\}\}/g, (match, index) => {
      const idx = parseInt(index);
      if (idx >= 0 && idx < page.images.length) {
        return page.images[idx].getDirectURL();
      }
      return match;
    });

    // Remove script tags from HTML before rendering (we'll execute them separately)
    const contentWithoutScripts = processedContent.replace(/<script(?:\s+[^>]*)?>[\s\S]*?<\/script>/gi, '');

    // Sanitize HTML to remove dangerous attributes
    const sanitizedContent = sanitizeHTML(contentWithoutScripts);

    if (page.isHtmlContent) {
      return (
        <div key={contentKey} ref={contentContainerRef}>
          <div 
            className="prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
          />
        </div>
      );
    } else {
      try {
        const htmlContent = parseMarkdown(sanitizedContent);
        return (
          <div key={contentKey} ref={contentContainerRef}>
            <div 
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
          </div>
        );
      } catch (error) {
        return (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle><TranslatedText text="Rendering Error" showIndicator={false} /></AlertTitle>
            <AlertDescription>
              <TranslatedText text="Failed to render page content." showIndicator={false} />
            </AlertDescription>
          </Alert>
        );
      }
    }
  };

  const showTranslationIndicator = currentLanguage !== 'en' && page.language !== currentLanguage;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <Button variant="outline" onClick={handleGoBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          <TranslatedText text="Back to Dashboard" showIndicator={false} />
        </Button>
        <Button variant="ghost" size="sm" onClick={handleRetry} disabled={isRefetching}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? 'animate-spin' : ''}`} />
          <TranslatedText text="Refresh" showIndicator={false} />
        </Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            {page.title}
            {hasJS && (
              <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 dark:bg-yellow-900 px-2 py-1 rounded">
                <Zap className="h-3 w-3" />
                Interactive
              </span>
            )}
          </CardTitle>
          <div className="flex gap-2 text-sm text-muted-foreground items-center flex-wrap">
            <span className="capitalize">{page.category}</span>
            <span>•</span>
            <span>{page.language.toUpperCase()}</span>
            {page.isHtmlContent ? (
              <>
                <span>•</span>
                <span>HTML</span>
              </>
            ) : (
              <>
                <span>•</span>
                <span>Markdown</span>
              </>
            )}
            {showTranslationIndicator && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1 text-xs bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">
                  <Globe className="h-3 w-3" />
                  <span>
                    {isTranslating ? (
                      <TranslatedText text="Translating..." showIndicator={false} />
                    ) : (
                      <TranslatedText text={`Translated from ${page.language.toUpperCase()}`} showIndicator={false} />
                    )}
                  </span>
                </div>
              </>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isTranslating ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
              <span className="text-sm text-muted-foreground">
                <TranslatedText text="Translating content..." showIndicator={false} />
              </span>
            </div>
          ) : (
            renderContent()
          )}
        </CardContent>
      </Card>
    </div>
  );
}
