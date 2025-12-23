import { useState, useRef, useEffect } from 'react';
import { useGetAllContentPages, useCreateContentPage, useUpdateContentPage, useDeleteContentPage } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Plus, Trash2, Edit, Upload, X, Code, Eye, AlertTriangle, Info, FileText, Zap, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { ContentCategory, ExternalBlob } from '../backend';
import TranslatedText from './TranslatedText';
import { parseMarkdown } from '../lib/markdown';
import { executeScriptsFromHTML, containsJavaScript, cleanupScriptTimers, extractScripts, type ExecutionResult } from '../lib/jsExecutor';

interface UploadedImage {
  blob: ExternalBlob;
  preview: string;
  uploading: boolean;
  progress: number;
}

type PageType = 'html' | 'calculator' | 'guide' | 'faq' | 'custom';
type EditorMode = 'html' | 'markdown';

export default function AdminHtmlEditor() {
  const { data: pages, isLoading } = useGetAllContentPages();
  const createPage = useCreateContentPage();
  const updatePage = useUpdateContentPage();
  const deletePage = useDeleteContentPage();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<ContentCategory>(ContentCategory.html);
  const [pageType, setPageType] = useState<PageType>('html');
  const [editorMode, setEditorMode] = useState<EditorMode>('html');
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [editorTab, setEditorTab] = useState<'code' | 'preview'>('code');
  const [showSyncWarning, setShowSyncWarning] = useState(true);
  const [previewKey, setPreviewKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const executionResultsRef = useRef<ExecutionResult[]>([]);

  const allEditablePages = pages || [];
  const hasJavaScript = containsJavaScript(content);
  const scriptInfo = hasJavaScript ? extractScripts(content) : [];

  // Cleanup script timers when dialog closes or component unmounts
  useEffect(() => {
    return () => {
      if (executionResultsRef.current.length > 0) {
        console.log('[AdminHtmlEditor] Cleaning up script timers and event listeners on unmount');
        cleanupScriptTimers(executionResultsRef.current);
        executionResultsRef.current = [];
      }
    };
  }, []);

  // Re-execute scripts when switching to preview tab or content changes
  useEffect(() => {
    if (editorTab !== 'preview' || !content || !hasJavaScript) return;

    // Clean up previous execution timers and event listeners
    if (executionResultsRef.current.length > 0) {
      console.log('[AdminHtmlEditor] Cleaning up previous preview script timers and event listeners');
      cleanupScriptTimers(executionResultsRef.current);
      executionResultsRef.current = [];
    }

    // Execute scripts with retry mechanism
    const executeWhenReady = async () => {
      if (!previewContainerRef.current) {
        console.warn('[AdminHtmlEditor] Preview container not ready, retrying...');
        return false;
      }

      const hasContent = previewContainerRef.current.children.length > 0;
      if (!hasContent) {
        console.warn('[AdminHtmlEditor] Preview container has no children yet, retrying...');
        return false;
      }

      console.log('[AdminHtmlEditor] Executing preview JavaScript (inline and external)...');
      try {
        const results = await executeScriptsFromHTML(content, previewContainerRef.current);
        executionResultsRef.current = results;
        
        results.forEach((result, idx) => {
          if (result.success) {
            console.log(`[AdminHtmlEditor] Preview script ${idx + 1} executed successfully`);
          } else {
            console.error(`[AdminHtmlEditor] Preview script ${idx + 1} failed:`, result.error);
          }
        });

        return true;
      } catch (error) {
        console.error('[AdminHtmlEditor] Preview JavaScript execution error:', error);
        return true; // Don't retry on execution errors
      }
    };

    // Try multiple times with increasing delays
    let attempts = 0;
    const maxAttempts = 5;
    const delays = [100, 200, 400, 800, 1600];

    const tryExecution = async () => {
      if (attempts >= maxAttempts) {
        console.warn('[AdminHtmlEditor] Max preview execution attempts reached');
        return;
      }

      const success = await executeWhenReady();
      if (!success) {
        attempts++;
        const delay = delays[attempts - 1] || 1600;
        setTimeout(tryExecution, delay);
      }
    };

    const initialTimer = setTimeout(tryExecution, delays[0]);

    return () => {
      clearTimeout(initialTimer);
    };
  }, [editorTab, content, hasJavaScript, previewKey]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file`);
        continue;
      }

      const reader = new FileReader();
      reader.onload = async (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        const uint8Array = new Uint8Array(arrayBuffer);
        
        const preview = URL.createObjectURL(file);
        const uploadedImage: UploadedImage = {
          blob: ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
            setImages(prev => prev.map(img => 
              img.preview === preview ? { ...img, progress: percentage } : img
            ));
          }),
          preview,
          uploading: true,
          progress: 0
        };

        setImages(prev => [...prev, uploadedImage]);

        try {
          await uploadedImage.blob.getBytes();
          setImages(prev => prev.map(img => 
            img.preview === preview ? { ...img, uploading: false, progress: 100 } : img
          ));
          toast.success(`${file.name} uploaded successfully`);
        } catch (error) {
          toast.error(`Failed to upload ${file.name}`);
          setImages(prev => prev.filter(img => img.preview !== preview));
        }
      };
      reader.readAsArrayBuffer(file);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (preview: string) => {
    setImages(prev => prev.filter(img => img.preview !== preview));
    URL.revokeObjectURL(preview);
  };

  const insertImagePlaceholder = (preview: string) => {
    const imageIndex = images.findIndex(img => img.preview === preview);
    if (imageIndex === -1) return;
    
    const placeholder = editorMode === 'markdown'
      ? `![Image ${imageIndex + 1}]({{IMAGE_${imageIndex}}})`
      : `<img src="{{IMAGE_${imageIndex}}}" alt="Image ${imageIndex + 1}" class="w-full rounded-md my-4" />`;
    
    setContent(prev => prev + '\n' + placeholder);
    toast.success('Image placeholder inserted');
  };

  const insertJavaScriptTemplate = () => {
    const template = `
<script>
  // Your JavaScript code here
  // Example: Interactive calculator
  console.log('Script loaded successfully');
  
  // Access DOM elements within this page
  const button = document.querySelector('#myButton');
  if (button) {
    button.addEventListener('click', function() {
      console.log('Button clicked!');
      alert('Hello from the sandbox!');
    });
  }
</script>

<div id="calculator-container" class="p-4 border rounded-lg">
  <h3 class="text-lg font-semibold mb-4">Interactive Example</h3>
  <button id="myButton" class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
    Click Me
  </button>
</div>
`;
    setContent(prev => prev + '\n' + template);
    toast.success('JavaScript template inserted');
  };

  const insertExternalScriptTemplate = () => {
    const template = `
<!-- External JavaScript example (HTTPS only) -->
<script src="https://cdn.example.com/library.js"></script>

<div id="external-script-container" class="p-4 border rounded-lg">
  <h3 class="text-lg font-semibold mb-4">External Script Example</h3>
  <p class="text-sm text-muted-foreground">
    External scripts are loaded and executed securely. Only HTTPS URLs are allowed.
  </p>
</div>
`;
    setContent(prev => prev + '\n' + template);
    toast.success('External script template inserted');
  };

  const openCreateDialog = () => {
    // Clean up any existing timers
    if (executionResultsRef.current.length > 0) {
      cleanupScriptTimers(executionResultsRef.current);
      executionResultsRef.current = [];
    }

    setEditingTitle(null);
    setTitle('');
    setContent('');
    setCategory(ContentCategory.html);
    setPageType('html');
    setEditorMode('html');
    setImages([]);
    setEditorTab('code');
    setPreviewKey(0);
    setDialogOpen(true);
  };

  const openEditDialog = (page: any) => {
    // Clean up any existing timers
    if (executionResultsRef.current.length > 0) {
      cleanupScriptTimers(executionResultsRef.current);
      executionResultsRef.current = [];
    }

    setEditingTitle(page.title);
    setTitle(page.title);
    setContent(page.content);
    setCategory(page.category);
    
    if (page.category === ContentCategory.html) {
      setPageType('html');
      setEditorMode('html');
    } else if (page.category === ContentCategory.faq) {
      setPageType('faq');
      setEditorMode(page.isHtmlContent ? 'html' : 'markdown');
    } else if (page.category === ContentCategory.guide) {
      setPageType('guide');
      setEditorMode(page.isHtmlContent ? 'html' : 'markdown');
    } else {
      setPageType('custom');
      setEditorMode('html');
    }
    
    const loadedImages: UploadedImage[] = page.images.map((blob: ExternalBlob) => ({
      blob,
      preview: blob.getDirectURL(),
      uploading: false,
      progress: 100
    }));
    setImages(loadedImages);
    setEditorTab('code');
    setPreviewKey(0);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Please fill in title and content');
      return;
    }

    const isHtmlContent = editorMode === 'html';

    try {
      if (editingTitle) {
        await updatePage.mutateAsync({
          title: editingTitle,
          content: content.trim(),
          language: 'en',
          category,
          images: images.map(img => img.blob),
          isHtmlContent
        });
        toast.success('Page updated successfully');
      } else {
        await createPage.mutateAsync({
          title: title.trim(),
          content: content.trim(),
          language: 'en',
          category,
          images: images.map(img => img.blob),
          isHtmlContent
        });
        toast.success('Page created successfully');
      }
      
      // Clean up timers before closing
      if (executionResultsRef.current.length > 0) {
        cleanupScriptTimers(executionResultsRef.current);
        executionResultsRef.current = [];
      }

      images.forEach(img => URL.revokeObjectURL(img.preview));
      setDialogOpen(false);
      setTitle('');
      setContent('');
      setCategory(ContentCategory.html);
      setPageType('html');
      setEditorMode('html');
      setImages([]);
      setEditingTitle(null);
      setPreviewKey(0);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save page');
      console.error(error);
    }
  };

  const handleDelete = async (pageTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${pageTitle}"?`)) {
      return;
    }

    try {
      await deletePage.mutateAsync(pageTitle);
      toast.success('Page deleted');
    } catch (error) {
      toast.error('Failed to delete page');
      console.error(error);
    }
  };

  const getCategoryBadge = (cat: ContentCategory) => {
    switch (cat) {
      case ContentCategory.html:
        return <Badge variant="default">HTML</Badge>;
      case ContentCategory.faq:
        return <Badge variant="secondary">FAQ</Badge>;
      case ContentCategory.guide:
        return <Badge>Guide</Badge>;
      default:
        return <Badge variant="outline">Other</Badge>;
    }
  };

  const getPageTypeBadge = (page: any) => {
    const badges: React.ReactElement[] = [];
    if (page.isHtmlContent) {
      badges.push(<Badge key="html" variant="outline" className="ml-2">HTML</Badge>);
    } else {
      badges.push(<Badge key="md" variant="outline" className="ml-2">Markdown</Badge>);
    }
    if (containsJavaScript(page.content)) {
      const scripts = extractScripts(page.content);
      const hasExternal = scripts.some(s => s.type === 'external');
      badges.push(
        <Badge key="js" variant="outline" className="ml-2 bg-yellow-100 dark:bg-yellow-900">
          <Zap className="h-3 w-3 mr-1 inline" />
          JS{hasExternal && <ExternalLink className="h-3 w-3 ml-1 inline" />}
        </Badge>
      );
    }
    return badges;
  };

  const renderPreview = () => {
    if (!content) {
      return (
        <div className="text-center text-muted-foreground py-8">
          <TranslatedText text="No content to preview. Switch to editor to add content." showIndicator={false} />
        </div>
      );
    }

    let processedContent = content.replace(/\{\{IMAGE_(\d+)\}\}/g, (match, index) => {
      const idx = parseInt(index);
      if (idx >= 0 && idx < images.length) {
        return images[idx].preview;
      }
      return match;
    });

    if (editorMode === 'markdown') {
      try {
        const htmlContent = parseMarkdown(processedContent);
        return (
          <div 
            ref={previewContainerRef}
            className="prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        );
      } catch (error) {
        return <div className="text-destructive">Failed to render markdown</div>;
      }
    }

    return (
      <div 
        ref={previewContainerRef}
        className="prose prose-sm dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: processedContent }}
      />
    );
  };

  return (
    <>
      <div className="space-y-4">
        {showSyncWarning && (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle><TranslatedText text="JavaScript-Enabled Content Editor" showIndicator={false} /></AlertTitle>
            <AlertDescription className="space-y-2">
              <p>
                <TranslatedText text="Create interactive pages and calculators with embedded JavaScript. Supports both inline scripts and external HTTPS scripts. All content is stored in English and automatically translated. JavaScript code runs in a secure sandbox to prevent interference with the application." showIndicator={false} />
              </p>
              <p className="text-xs text-muted-foreground">
                <TranslatedText text="Note: JavaScript execution is restricted to trusted Super User content only. Scripts have limited access to DOM elements within their page container and cannot access global application state. External scripts must use HTTPS." showIndicator={false} />
              </p>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowSyncWarning(false)}
                className="mt-2"
              >
                <TranslatedText text="Dismiss" showIndicator={false} />
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  <TranslatedText text="Universal Content Editor" showIndicator={false} />
                  <Badge variant="outline" className="ml-2">
                    <Zap className="h-3 w-3 mr-1" />
                    JS Enabled
                  </Badge>
                </CardTitle>
                <CardDescription>
                  <TranslatedText text="Edit all page types with HTML, Markdown, and JavaScript support. Create interactive calculators and dynamic content with embedded inline or external scripts." showIndicator={false} />
                </CardDescription>
              </div>
              <Button onClick={openCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                <TranslatedText text="New Page" showIndicator={false} />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                <TranslatedText text="Loading..." showIndicator={false} />
              </div>
            ) : allEditablePages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <TranslatedText text="No pages yet. Create your first page!" showIndicator={false} />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead><TranslatedText text="Title" showIndicator={false} /></TableHead>
                      <TableHead><TranslatedText text="Category" showIndicator={false} /></TableHead>
                      <TableHead><TranslatedText text="Type" showIndicator={false} /></TableHead>
                      <TableHead><TranslatedText text="Images" showIndicator={false} /></TableHead>
                      <TableHead><TranslatedText text="Actions" showIndicator={false} /></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allEditablePages.map((page, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{page.title}</TableCell>
                        <TableCell>{getCategoryBadge(page.category)}</TableCell>
                        <TableCell>{getPageTypeBadge(page)}</TableCell>
                        <TableCell>{page.images.length}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditDialog(page)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(page.title)}
                              disabled={deletePage.isPending}
                            >
                              <Trash2 className="h-3 w-3" />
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

      <Dialog open={dialogOpen} onOpenChange={(open) => {
        if (!open && executionResultsRef.current.length > 0) {
          cleanupScriptTimers(executionResultsRef.current);
          executionResultsRef.current = [];
        }
        setDialogOpen(open);
      }}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto !bg-card !border-2 !border-border !opacity-100">
          <DialogHeader>
            <DialogTitle>
              <TranslatedText text={editingTitle ? 'Edit Page' : 'Create New Page'} showIndicator={false} />
            </DialogTitle>
            <DialogDescription>
              <TranslatedText text={editingTitle ? 'Update page content with HTML, Markdown, or JavaScript. Content is stored in English and automatically translated.' : 'Create a new interactive page with HTML, Markdown, or JavaScript support (inline and external).'} showIndicator={false} />
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {hasJavaScript && (
              <Alert variant="default" className="bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
                <Zap className="h-4 w-4" />
                <AlertTitle><TranslatedText text="JavaScript Detected" showIndicator={false} /></AlertTitle>
                <AlertDescription className="text-xs space-y-2">
                  <p>
                    <TranslatedText text="This page contains JavaScript code that will run in a secure sandbox. Scripts have limited access and cannot interfere with the main application. Preview tab will execute scripts automatically." showIndicator={false} />
                  </p>
                  {scriptInfo.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <p className="font-semibold">Detected scripts:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {scriptInfo.map((script, idx) => (
                          <li key={idx}>
                            {script.type === 'inline' ? (
                              <span>Inline script ({script.content?.substring(0, 50)}...)</span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <ExternalLink className="h-3 w-3 inline" />
                                External: {script.src}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}

            <Alert variant="default" className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle><TranslatedText text="Automatic Translation" showIndicator={false} /></AlertTitle>
              <AlertDescription className="text-xs">
                <TranslatedText text="All content is created in English and automatically translated when users select a different language. No manual translation needed." showIndicator={false} />
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title"><TranslatedText text="Title" showIndicator={false} /></Label>
                <Input
                  id="title"
                  placeholder="Page title (in English)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="!bg-background !border-2 !border-border !opacity-100"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pageType"><TranslatedText text="Page Type" showIndicator={false} /></Label>
                <Select value={pageType} onValueChange={(val) => setPageType(val as PageType)}>
                  <SelectTrigger id="pageType" className="!bg-background !border-2 !border-border !opacity-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="!bg-popover !border-2 !border-border !opacity-100">
                    <SelectItem value="html">HTML Page</SelectItem>
                    <SelectItem value="calculator">Calculator Page</SelectItem>
                    <SelectItem value="guide">Guide Page</SelectItem>
                    <SelectItem value="faq">FAQ Page</SelectItem>
                    <SelectItem value="custom">Custom Page</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category"><TranslatedText text="Category" showIndicator={false} /></Label>
                <Select value={category} onValueChange={(val) => setCategory(val as ContentCategory)}>
                  <SelectTrigger id="category" className="!bg-background !border-2 !border-border !opacity-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="!bg-popover !border-2 !border-border !opacity-100">
                    <SelectItem value={ContentCategory.html}>HTML</SelectItem>
                    <SelectItem value={ContentCategory.faq}>FAQ</SelectItem>
                    <SelectItem value={ContentCategory.guide}>Guide</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="editorMode"><TranslatedText text="Editor Mode" showIndicator={false} /></Label>
                <Select value={editorMode} onValueChange={(val) => setEditorMode(val as EditorMode)}>
                  <SelectTrigger id="editorMode" className="!bg-background !border-2 !border-border !opacity-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="!bg-popover !border-2 !border-border !opacity-100">
                    <SelectItem value="html">
                      <div className="flex items-center gap-2">
                        <Code className="h-4 w-4" />
                        HTML
                      </div>
                    </SelectItem>
                    <SelectItem value="markdown">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Markdown
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label><TranslatedText text="Images" showIndicator={false} /></Label>
              <div className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  <TranslatedText text="Upload Images" showIndicator={false} />
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
                
                {images.length > 0 && (
                  <div className="grid grid-cols-4 gap-3">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={img.preview}
                          alt={`Upload ${idx + 1}`}
                          className="w-full h-24 object-cover rounded-md border cursor-pointer"
                          onClick={() => insertImagePlaceholder(img.preview)}
                          title="Click to insert placeholder"
                        />
                        {img.uploading && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-md">
                            <div className="text-white text-sm">{img.progress}%</div>
                          </div>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeImage(img.preview)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                          {`{{IMAGE_${idx}}}`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {images.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    <TranslatedText 
                      text={editorMode === 'markdown' 
                        ? 'Click on an image to insert its placeholder. Use ![alt]({{IMAGE_0}}), ![alt]({{IMAGE_1}}), etc.' 
                        : 'Click on an image to insert its placeholder into the content. Use {{IMAGE_0}}, {{IMAGE_1}}, etc.'
                      } 
                      showIndicator={false} 
                    />
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label><TranslatedText text="Content (English)" showIndicator={false} /></Label>
                {editorMode === 'html' && (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={insertJavaScriptTemplate}
                    >
                      <Zap className="h-3 w-3 mr-2" />
                      <TranslatedText text="Inline JS" showIndicator={false} />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={insertExternalScriptTemplate}
                    >
                      <ExternalLink className="h-3 w-3 mr-2" />
                      <TranslatedText text="External JS" showIndicator={false} />
                    </Button>
                  </div>
                )}
              </div>
              <Tabs value={editorTab} onValueChange={(val) => {
                setEditorTab(val as 'code' | 'preview');
                if (val === 'preview') {
                  setPreviewKey(prev => prev + 1);
                }
              }}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="code">
                    <Code className="h-4 w-4 mr-2" />
                    <TranslatedText text={editorMode === 'markdown' ? 'Markdown Editor' : 'HTML Editor'} showIndicator={false} />
                  </TabsTrigger>
                  <TabsTrigger value="preview">
                    <Eye className="h-4 w-4 mr-2" />
                    <TranslatedText text="Live Preview" showIndicator={false} />
                    {hasJavaScript && <Zap className="h-3 w-3 ml-1" />}
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="code" className="mt-2">
                  <Textarea
                    placeholder={editorMode === 'markdown' ? 'Enter your Markdown content here in English...' : 'Enter your HTML content here in English... You can include <script> tags for inline JavaScript or <script src="..."> for external scripts (HTTPS only).'}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="font-mono text-sm min-h-[400px] !bg-background !border-2 !border-border !opacity-100"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    <TranslatedText 
                      text={editorMode === 'markdown'
                        ? 'You can use standard Markdown syntax. Images uploaded above can be referenced using ![alt]({{IMAGE_0}}), ![alt]({{IMAGE_1}}), etc. Content will be automatically translated for users.'
                        : 'You can use standard HTML tags and embed JavaScript with <script> tags (inline) or <script src="..."> (external, HTTPS only). Images can be referenced using {{IMAGE_0}}, {{IMAGE_1}}, etc. JavaScript runs in a secure sandbox.'
                      }
                      showIndicator={false}
                    />
                  </p>
                </TabsContent>
                
                <TabsContent value="preview" className="mt-2">
                  <div key={previewKey} className="border rounded-md p-4 min-h-[400px] !bg-background overflow-auto">
                    {renderPreview()}
                  </div>
                  {hasJavaScript && (
                    <p className="text-xs text-muted-foreground mt-2">
                      <TranslatedText text="JavaScript code (inline and external) is executed in the preview. Check browser console for script output. Scripts run automatically when switching to preview tab." showIndicator={false} />
                    </p>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              <TranslatedText text="Cancel" showIndicator={false} />
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={createPage.isPending || updatePage.isPending || images.some(img => img.uploading)}
            >
              {createPage.isPending || updatePage.isPending ? (
                <TranslatedText text="Saving..." showIndicator={false} />
              ) : editingTitle ? (
                <TranslatedText text="Update" showIndicator={false} />
              ) : (
                <TranslatedText text="Create" showIndicator={false} />
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
