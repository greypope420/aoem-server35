import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { MessageSquare, Plus, Lock, Trash2, Send, Loader2, Image as ImageIcon, X } from 'lucide-react';
import { useGetAllThreads, useCreateThread, useCloseThread, useDeleteThread, useGetRepliesForThread, useCreateReply, useDeleteReply, useGetAllUsers, useGetCallerCustomRole } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { UserRole, ExternalBlob } from '../backend';
import { toast } from 'sonner';

export default function ThreadsPage() {
  const [newThreadOpen, setNewThreadOpen] = useState(false);
  const [selectedThreadId, setSelectedThreadId] = useState<bigint | null>(null);
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadContent, setNewThreadContent] = useState('');
  const [replyContent, setReplyContent] = useState('');
  const [deleteThreadId, setDeleteThreadId] = useState<bigint | null>(null);
  const [deleteReplyId, setDeleteReplyId] = useState<bigint | null>(null);
  
  // Thread creation images
  const [threadFiles, setThreadFiles] = useState<File[]>([]);
  const [threadPreviewUrls, setThreadPreviewUrls] = useState<string[]>([]);
  const threadFileInputRef = useRef<HTMLInputElement>(null);
  
  // Reply images
  const [replyFiles, setReplyFiles] = useState<File[]>([]);
  const [replyPreviewUrls, setReplyPreviewUrls] = useState<string[]>([]);
  const replyFileInputRef = useRef<HTMLInputElement>(null);
  
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const { identity } = useInternetIdentity();
  const { data: threads = [], isLoading: threadsLoading } = useGetAllThreads();
  const { data: allUsers = [] } = useGetAllUsers();
  const { data: customRole } = useGetCallerCustomRole();
  const { data: replies = [] } = useGetRepliesForThread(selectedThreadId);
  
  const createThread = useCreateThread();
  const closeThread = useCloseThread();
  const deleteThread = useDeleteThread();
  const createReply = useCreateReply();
  const deleteReply = useDeleteReply();

  const isAdminOrSuperUser = customRole === UserRole.admin || customRole === UserRole.superUser;

  const selectedThread = threads.find(t => t.id === selectedThreadId);

  useEffect(() => {
    // Cleanup preview URLs on unmount
    return () => {
      threadPreviewUrls.forEach(url => URL.revokeObjectURL(url));
      replyPreviewUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [threadPreviewUrls, replyPreviewUrls]);

  const getUserName = (principalString: string): string => {
    const user = allUsers.find(u => u.principal.toString() === principalString);
    return user?.name || principalString.slice(0, 8) + '...';
  };

  const formatTimestamp = (timestamp: bigint): string => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString();
  };

  const handleThreadFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB limit
      
      if (!isImage) {
        toast.error(`${file.name} is not an image file`);
        return false;
      }
      if (!isValidSize) {
        toast.error(`${file.name} is too large (max 5MB)`);
        return false;
      }
      return true;
    });

    if (validFiles.length + threadFiles.length > 3) {
      toast.error('Maximum 3 images per thread');
      return;
    }

    const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));
    setThreadPreviewUrls([...threadPreviewUrls, ...newPreviewUrls]);
    setThreadFiles([...threadFiles, ...validFiles]);
  };

  const removeThreadFile = (index: number) => {
    URL.revokeObjectURL(threadPreviewUrls[index]);
    setThreadPreviewUrls(threadPreviewUrls.filter((_, i) => i !== index));
    setThreadFiles(threadFiles.filter((_, i) => i !== index));
  };

  const handleReplyFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB limit
      
      if (!isImage) {
        toast.error(`${file.name} is not an image file`);
        return false;
      }
      if (!isValidSize) {
        toast.error(`${file.name} is too large (max 5MB)`);
        return false;
      }
      return true;
    });

    if (validFiles.length + replyFiles.length > 3) {
      toast.error('Maximum 3 images per reply');
      return;
    }

    const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));
    setReplyPreviewUrls([...replyPreviewUrls, ...newPreviewUrls]);
    setReplyFiles([...replyFiles, ...validFiles]);
  };

  const removeReplyFile = (index: number) => {
    URL.revokeObjectURL(replyPreviewUrls[index]);
    setReplyPreviewUrls(replyPreviewUrls.filter((_, i) => i !== index));
    setReplyFiles(replyFiles.filter((_, i) => i !== index));
  };

  const handleCreateThread = async () => {
    if (!newThreadTitle.trim() || !newThreadContent.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setUploadProgress(0);
      
      // Convert files to ExternalBlob
      const imageBlobs: ExternalBlob[] = [];
      for (let i = 0; i < threadFiles.length; i++) {
        const file = threadFiles[i];
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(Math.round((i / threadFiles.length + percentage / 100 / threadFiles.length) * 100));
        });
        imageBlobs.push(blob);
      }

      await createThread.mutateAsync({ 
        title: newThreadTitle.trim(), 
        content: newThreadContent.trim(),
        images: imageBlobs
      });
      
      // Cleanup
      threadPreviewUrls.forEach(url => URL.revokeObjectURL(url));
      setNewThreadTitle('');
      setNewThreadContent('');
      setThreadFiles([]);
      setThreadPreviewUrls([]);
      setUploadProgress(0);
      if (threadFileInputRef.current) {
        threadFileInputRef.current.value = '';
      }
      setNewThreadOpen(false);
      toast.success('Thread created');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create thread');
      setUploadProgress(0);
    }
  };

  const handleCloseThread = async (threadId: bigint) => {
    try {
      await closeThread.mutateAsync(threadId);
      toast.success('Thread closed');
    } catch (error: any) {
      toast.error(error.message || 'Failed to close thread');
    }
  };

  const handleDeleteThread = async () => {
    if (!deleteThreadId) return;

    try {
      await deleteThread.mutateAsync(deleteThreadId);
      if (selectedThreadId === deleteThreadId) {
        setSelectedThreadId(null);
      }
      setDeleteThreadId(null);
      toast.success('Thread deleted');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete thread');
    }
  };

  const handleCreateReply = async () => {
    if (!selectedThreadId || (!replyContent.trim() && replyFiles.length === 0)) {
      toast.error('Please enter a reply or select an image');
      return;
    }

    try {
      setUploadProgress(0);
      
      // Convert files to ExternalBlob
      const imageBlobs: ExternalBlob[] = [];
      for (let i = 0; i < replyFiles.length; i++) {
        const file = replyFiles[i];
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(Math.round((i / replyFiles.length + percentage / 100 / replyFiles.length) * 100));
        });
        imageBlobs.push(blob);
      }

      await createReply.mutateAsync({ 
        threadId: selectedThreadId, 
        content: replyContent.trim(),
        images: imageBlobs
      });
      
      // Cleanup
      replyPreviewUrls.forEach(url => URL.revokeObjectURL(url));
      setReplyContent('');
      setReplyFiles([]);
      setReplyPreviewUrls([]);
      setUploadProgress(0);
      if (replyFileInputRef.current) {
        replyFileInputRef.current.value = '';
      }
      toast.success('Reply posted');
    } catch (error: any) {
      toast.error(error.message || 'Failed to post reply');
      setUploadProgress(0);
    }
  };

  const handleDeleteReply = async () => {
    if (!deleteReplyId) return;

    try {
      await deleteReply.mutateAsync(deleteReplyId);
      setDeleteReplyId(null);
      toast.success('Reply deleted');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete reply');
    }
  };

  const canDeleteReply = (reply: typeof replies[0]): boolean => {
    if (!identity) return false;
    const isOwner = reply.sender.toString() === identity.getPrincipal().toString();
    return isOwner || isAdminOrSuperUser;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Threads List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Discussions
              </CardTitle>
              <Dialog open={newThreadOpen} onOpenChange={setNewThreadOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    New
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl !bg-card !border-2 !border-border !opacity-100" data-thread-dialog>
                  <DialogHeader>
                    <DialogTitle>Create New Thread</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Title</label>
                      <Input
                        placeholder="Thread title..."
                        value={newThreadTitle}
                        onChange={(e) => setNewThreadTitle(e.target.value)}
                        maxLength={100}
                        className="!bg-background !border-2 !border-border !opacity-100"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Content</label>
                      <Textarea
                        placeholder="What would you like to discuss?"
                        value={newThreadContent}
                        onChange={(e) => setNewThreadContent(e.target.value)}
                        className="min-h-[120px] !bg-background !border-2 !border-border !opacity-100"
                        maxLength={1000}
                      />
                    </div>
                    
                    {/* Image Previews */}
                    {threadPreviewUrls.length > 0 && (
                      <div className="flex gap-2 flex-wrap">
                        {threadPreviewUrls.map((url, idx) => (
                          <div key={idx} className="relative">
                            <img
                              src={url}
                              alt={`Preview ${idx + 1}`}
                              className="h-20 w-20 object-cover rounded border"
                            />
                            <Button
                              variant="destructive"
                              size="sm"
                              className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                              onClick={() => removeThreadFile(idx)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Upload Progress */}
                    {uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => threadFileInputRef.current?.click()}
                        disabled={threadFiles.length >= 3}
                      >
                        <ImageIcon className="h-4 w-4 mr-2" />
                        Add Images ({threadFiles.length}/3)
                      </Button>
                      <input
                        ref={threadFileInputRef}
                        type="file"
                        accept="image/*,.gif"
                        multiple
                        onChange={handleThreadFileSelect}
                        className="hidden"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setNewThreadOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateThread} disabled={createThread.isPending}>
                      {createThread.isPending ? 'Creating...' : 'Create Thread'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              {threadsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : threads.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No threads yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {threads.map((thread) => (
                    <Card
                      key={thread.id.toString()}
                      className={`cursor-pointer transition-colors hover:bg-accent ${selectedThreadId === thread.id ? 'border-primary' : ''}`}
                      onClick={() => setSelectedThreadId(thread.id)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm truncate">{thread.title}</h4>
                            <p className="text-xs text-muted-foreground mt-1">
                              by {getUserName(thread.creator.toString())}
                            </p>
                          </div>
                          {thread.isClosed && (
                            <Badge variant="secondary" className="text-xs">
                              <Lock className="h-3 w-3 mr-1" />
                              Closed
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Thread Details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {selectedThread ? selectedThread.title : 'Select a thread'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedThread ? (
              <div className="flex flex-col items-center justify-center h-[600px] text-muted-foreground">
                <MessageSquare className="h-16 w-16 mb-4 opacity-50" />
                <p>Select a thread to view the discussion</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Thread Content */}
                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline">
                      {getUserName(selectedThread.creator.toString())}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatTimestamp(selectedThread.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap mb-2">{selectedThread.content}</p>
                  {selectedThread.images && selectedThread.images.length > 0 && (
                    <div className="space-y-2 mt-3">
                      {selectedThread.images.map((image, idx) => (
                        <img
                          key={idx}
                          src={image.getDirectURL()}
                          alt={`Thread attachment ${idx + 1}`}
                          className="rounded max-w-full h-auto max-h-64 object-contain"
                          loading="lazy"
                        />
                      ))}
                    </div>
                  )}
                  {isAdminOrSuperUser && (
                    <div className="flex gap-2 mt-3">
                      {!selectedThread.isClosed && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCloseThread(selectedThread.id)}
                          disabled={closeThread.isPending}
                        >
                          <Lock className="h-3 w-3 mr-1" />
                          Close Thread
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setDeleteThreadId(selectedThread.id)}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete Thread
                      </Button>
                    </div>
                  )}
                </div>

                {/* Replies */}
                <div>
                  <h4 className="font-medium mb-3">Replies ({replies.length})</h4>
                  <ScrollArea className="h-[300px] mb-4">
                    <div className="space-y-3">
                      {replies.map((reply) => (
                        <div key={reply.id.toString()} className="bg-card border rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant="secondary" className="text-xs">
                              {getUserName(reply.sender.toString())}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatTimestamp(reply.timestamp)}
                            </span>
                          </div>
                          {reply.content && (
                            <p className="text-sm whitespace-pre-wrap mb-2">{reply.content}</p>
                          )}
                          {reply.images && reply.images.length > 0 && (
                            <div className="space-y-2 mt-2">
                              {reply.images.map((image, idx) => (
                                <img
                                  key={idx}
                                  src={image.getDirectURL()}
                                  alt={`Reply attachment ${idx + 1}`}
                                  className="rounded max-w-full h-auto max-h-48 object-contain"
                                  loading="lazy"
                                />
                              ))}
                            </div>
                          )}
                          {canDeleteReply(reply) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteReplyId(reply.id)}
                              className="h-6 px-2 text-xs mt-2"
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Delete
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>

                {/* Reply Form */}
                {!selectedThread.isClosed && (
                  <div className="space-y-2">
                    {/* Image Previews */}
                    {replyPreviewUrls.length > 0 && (
                      <div className="flex gap-2 flex-wrap">
                        {replyPreviewUrls.map((url, idx) => (
                          <div key={idx} className="relative">
                            <img
                              src={url}
                              alt={`Preview ${idx + 1}`}
                              className="h-20 w-20 object-cover rounded border"
                            />
                            <Button
                              variant="destructive"
                              size="sm"
                              className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                              onClick={() => removeReplyFile(idx)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Upload Progress */}
                    {uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Textarea
                        placeholder="Write a reply..."
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="min-h-[80px] resize-none !bg-background !border-2 !border-border !opacity-100"
                        maxLength={1000}
                      />
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => replyFileInputRef.current?.click()}
                          disabled={replyFiles.length >= 3}
                          title="Add image or GIF"
                        >
                          <ImageIcon className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={handleCreateReply}
                          disabled={createReply.isPending || (!replyContent.trim() && replyFiles.length === 0)}
                          size="icon"
                        >
                          {createReply.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <input
                      ref={replyFileInputRef}
                      type="file"
                      accept="image/*,.gif"
                      multiple
                      onChange={handleReplyFileSelect}
                      className="hidden"
                    />
                    <div className="text-xs text-muted-foreground text-right">
                      {replyFiles.length}/3 images
                    </div>
                  </div>
                )}
                {selectedThread.isClosed && (
                  <div className="text-center py-4 text-muted-foreground">
                    <Lock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>This thread is closed. No new replies can be added.</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Thread Dialog */}
      <AlertDialog open={deleteThreadId !== null} onOpenChange={(open) => !open && setDeleteThreadId(null)}>
        <AlertDialogContent className="!bg-card !border-2 !border-border !opacity-100">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Thread</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this thread? This will also delete all replies. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteThread} disabled={deleteThread.isPending}>
              {deleteThread.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Reply Dialog */}
      <AlertDialog open={deleteReplyId !== null} onOpenChange={(open) => !open && setDeleteReplyId(null)}>
        <AlertDialogContent className="!bg-card !border-2 !border-border !opacity-100">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Reply</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this reply? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteReply} disabled={deleteReply.isPending}>
              {deleteReply.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

