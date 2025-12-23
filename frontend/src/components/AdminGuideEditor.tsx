import { useState, useRef, useMemo } from 'react';
import { useGetAllContentPages, useCreateContentPage, useUpdateContentPage, useDeleteContentPage } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Edit, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { ContentCategory, ExternalBlob } from '../backend';

interface UploadedImage {
  blob: ExternalBlob;
  preview: string;
  uploading: boolean;
  progress: number;
}

export default function AdminGuideEditor() {
  const { data: pages, isLoading } = useGetAllContentPages();
  const createPage = useCreateContentPage();
  const updatePage = useUpdateContentPage();
  const deletePage = useDeleteContentPage();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [language, setLanguage] = useState('en');
  const [category, setCategory] = useState<ContentCategory>(ContentCategory.faq);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const quillModules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link'],
      ['clean']
    ],
  }), []);

  const quillFormats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'color', 'background',
    'link'
  ];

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

  const openCreateDialog = () => {
    setEditingTitle(null);
    setTitle('');
    setContent('');
    setLanguage('en');
    setCategory(ContentCategory.faq);
    setImages([]);
    setDialogOpen(true);
  };

  const openEditDialog = (page: any) => {
    setEditingTitle(page.title);
    setTitle(page.title);
    setContent(page.content);
    setLanguage(page.language);
    setCategory(page.category);
    
    const loadedImages: UploadedImage[] = page.images.map((blob: ExternalBlob) => ({
      blob,
      preview: blob.getDirectURL(),
      uploading: false,
      progress: 100
    }));
    setImages(loadedImages);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Please fill in title and content');
      return;
    }

    try {
      if (editingTitle) {
        await updatePage.mutateAsync({
          title: editingTitle,
          content: content.trim(),
          language,
          category,
          images: images.map(img => img.blob),
          isHtmlContent: false
        });
        toast.success('Guide updated successfully');
      } else {
        await createPage.mutateAsync({
          title: title.trim(),
          content: content.trim(),
          language,
          category,
          images: images.map(img => img.blob),
          isHtmlContent: false
        });
        toast.success('Guide created successfully');
      }
      
      images.forEach(img => URL.revokeObjectURL(img.preview));
      setDialogOpen(false);
      setTitle('');
      setContent('');
      setLanguage('en');
      setCategory(ContentCategory.faq);
      setImages([]);
      setEditingTitle(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save guide');
      console.error(error);
    }
  };

  const handleDelete = async (pageTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${pageTitle}"?`)) {
      return;
    }

    try {
      await deletePage.mutateAsync(pageTitle);
      toast.success('Guide deleted');
    } catch (error) {
      toast.error('Failed to delete guide');
      console.error(error);
    }
  };

  const getCategoryBadge = (cat: ContentCategory) => {
    return cat === ContentCategory.faq ? (
      <Badge variant="default">FAQ</Badge>
    ) : (
      <Badge variant="secondary">Guide</Badge>
    );
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>FAQ & Guide Management (Super User Only)</CardTitle>
              <CardDescription>
                Create and manage guides with rich text and images
              </CardDescription>
            </div>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              New Guide
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : !pages || pages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No guides yet. Create your first guide!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Images</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pages.map((page, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{page.title}</TableCell>
                      <TableCell>{getCategoryBadge(page.category)}</TableCell>
                      <TableCell>{page.language.toUpperCase()}</TableCell>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto !bg-card !border-2 !border-border !opacity-100">
          <DialogHeader>
            <DialogTitle>{editingTitle ? 'Edit Guide' : 'Create New Guide'}</DialogTitle>
            <DialogDescription>
              {editingTitle ? 'Update guide content and images' : 'Add a new FAQ or guide entry with rich formatting'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Guide title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="!bg-background !border-2 !border-border !opacity-100"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={(val) => setCategory(val as ContentCategory)}>
                  <SelectTrigger id="category" className="!bg-background !border-2 !border-border !opacity-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="!bg-popover !border-2 !border-border !opacity-100">
                    <SelectItem value={ContentCategory.faq}>FAQ</SelectItem>
                    <SelectItem value={ContentCategory.guide}>Guide</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id="language" className="!bg-background !border-2 !border-border !opacity-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="!bg-popover !border-2 !border-border !opacity-100">
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                  <SelectItem value="de">Deutsch</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Content</Label>
              <div className="border rounded-md overflow-hidden">
                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={setContent}
                  modules={quillModules}
                  formats={quillFormats}
                  className="!bg-background"
                  style={{ minHeight: '200px' }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Images</Label>
              <div className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Images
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
                  <div className="grid grid-cols-3 gap-3">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={img.preview}
                          alt={`Upload ${idx + 1}`}
                          className="w-full h-32 object-cover rounded-md border"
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
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={createPage.isPending || updatePage.isPending || images.some(img => img.uploading)}
            >
              {createPage.isPending || updatePage.isPending ? 'Saving...' : editingTitle ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

