import { useState, useEffect } from 'react';
import { 
  useGetNavigationItems, 
  useSaveNavigationItem, 
  useDeleteNavigationItem,
  useUpdateNavigationOrder,
  useGetAllContentPages
} from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Plus, Trash2, Edit, ArrowUp, ArrowDown, Eye, EyeOff, Save } from 'lucide-react';
import { toast } from 'sonner';
import { NavigationItem } from '../backend';

export default function AdminNavEditor() {
  const { data: navItems, isLoading } = useGetNavigationItems();
  const { data: contentPages } = useGetAllContentPages();
  const saveNavItem = useSaveNavigationItem();
  const deleteNavItem = useDeleteNavigationItem();
  const updateOrder = useUpdateNavigationOrder();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NavigationItem | null>(null);
  const [navLabel, setNavLabel] = useState('');
  const [url, setUrl] = useState('');
  const [visible, setVisible] = useState(true);
  const [localItems, setLocalItems] = useState<NavigationItem[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  const htmlPages = contentPages?.filter(p => p.isHtmlContent) || [];

  useEffect(() => {
    if (navItems) {
      setLocalItems([...navItems].sort((a, b) => Number(a.position - b.position)));
      setHasChanges(false);
    }
  }, [navItems]);

  const openCreateDialog = () => {
    setEditingItem(null);
    setNavLabel('');
    setUrl('');
    setVisible(true);
    setDialogOpen(true);
  };

  const openEditDialog = (item: NavigationItem) => {
    setEditingItem(item);
    setNavLabel(item.navLabel);
    setUrl(item.url);
    setVisible(item.visible);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!navLabel.trim() || !url.trim()) {
      toast.error('Please fill in label and URL');
      return;
    }

    try {
      const item: NavigationItem = editingItem ? {
        ...editingItem,
        navLabel: navLabel.trim(),
        url: url.trim(),
        visible
      } : {
        id: `nav-${Date.now()}`,
        navLabel: navLabel.trim(),
        url: url.trim(),
        position: BigInt(localItems.length),
        visible,
        parentId: undefined
      };

      await saveNavItem.mutateAsync(item);
      toast.success(editingItem ? 'Navigation item updated' : 'Navigation item added');
      setDialogOpen(false);
      setNavLabel('');
      setUrl('');
      setVisible(true);
      setEditingItem(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save navigation item');
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this navigation item?')) {
      return;
    }

    try {
      await deleteNavItem.mutateAsync(id);
      toast.success('Navigation item deleted');
    } catch (error) {
      toast.error('Failed to delete navigation item');
      console.error(error);
    }
  };

  const handleToggleVisibility = async (item: NavigationItem) => {
    try {
      await saveNavItem.mutateAsync({ ...item, visible: !item.visible });
      toast.success('Visibility toggled');
    } catch (error) {
      toast.error('Failed to toggle visibility');
      console.error(error);
    }
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newItems = [...localItems];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= newItems.length) return;
    
    [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
    
    // Update positions
    newItems.forEach((item, idx) => {
      item.position = BigInt(idx);
    });
    
    setLocalItems(newItems);
    setHasChanges(true);
  };

  const handleSaveOrder = async () => {
    try {
      await updateOrder.mutateAsync(localItems);
      toast.success('Navigation order saved');
      setHasChanges(false);
    } catch (error) {
      toast.error('Failed to save navigation order');
      console.error(error);
    }
  };

  const handleAddPageToNav = (pageTitle: string) => {
    setNavLabel(pageTitle);
    setUrl(`/page/${encodeURIComponent(pageTitle)}`);
    setVisible(true);
    setEditingItem(null);
    setDialogOpen(true);
  };

  return (
    <>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <img src="/assets/generated/nav-editor-icon-transparent.dim_64x64.png" alt="" className="h-6 w-6" />
                  Navigation Editor (Super User Only)
                </CardTitle>
                <CardDescription>
                  Manage navigation menu items, reorder links, and control visibility
                </CardDescription>
              </div>
              <div className="flex gap-2">
                {hasChanges && (
                  <Button onClick={handleSaveOrder} disabled={updateOrder.isPending}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Order
                  </Button>
                )}
                <Button onClick={openCreateDialog}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Link
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : localItems.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No navigation items yet. Add your first link!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Order</TableHead>
                      <TableHead>Label</TableHead>
                      <TableHead>URL</TableHead>
                      <TableHead>Visibility</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {localItems.map((item, idx) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => moveItem(idx, 'up')}
                              disabled={idx === 0}
                              className="h-7 w-7 p-0"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => moveItem(idx, 'down')}
                              disabled={idx === localItems.length - 1}
                              className="h-7 w-7 p-0"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{item.navLabel}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{item.url}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggleVisibility(item)}
                            disabled={saveNavItem.isPending}
                            className="gap-2"
                          >
                            {item.visible ? (
                              <>
                                <Eye className="h-4 w-4" />
                                <Badge variant="default">Visible</Badge>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-4 w-4" />
                                <Badge variant="secondary">Hidden</Badge>
                              </>
                            )}
                          </Button>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditDialog(item)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(item.id)}
                              disabled={deleteNavItem.isPending}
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

        {htmlPages.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Add HTML Pages to Navigation</CardTitle>
              <CardDescription>
                Quickly add any HTML page created in the HTML Editor to your navigation menu
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {htmlPages.map((page, idx) => (
                  <Card key={idx} className="hover:border-primary transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{page.title}</h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            {page.language.toUpperCase()} • {page.category}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAddPageToNav(page.title)}
                          className="shrink-0"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Navigation Item' : 'Add Navigation Item'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update the navigation link details' : 'Create a new navigation link'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="navLabel">Label</Label>
              <Input
                id="navLabel"
                placeholder="e.g., Home, About, Guides"
                value={navLabel}
                onChange={(e) => setNavLabel(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                placeholder="e.g., /, /about, /guides"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Use relative paths (e.g., /page/title) or full URLs
              </p>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="visible">Visible in Navigation</Label>
              <Switch
                id="visible"
                checked={visible}
                onCheckedChange={setVisible}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saveNavItem.isPending}
            >
              {saveNavItem.isPending ? 'Saving...' : editingItem ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
