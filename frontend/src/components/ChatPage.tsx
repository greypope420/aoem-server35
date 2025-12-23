import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Send, Trash2, Loader2, Image as ImageIcon, X } from 'lucide-react';
import { useGetAllChatMessages, useCreateChatMessage, useDeleteChatMessage, useGetAllUsers, useGetCallerCustomRole } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { UserRole, ExternalBlob } from '../backend';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import TranslatedText from './TranslatedText';

export default function ChatPage() {
  const [message, setMessage] = useState('');
  const [deleteMessageId, setDeleteMessageId] = useState<bigint | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { identity } = useInternetIdentity();
  const { data: messages = [], isLoading: messagesLoading } = useGetAllChatMessages();
  const { data: allUsers = [] } = useGetAllUsers();
  const { data: customRole } = useGetCallerCustomRole();
  const createMessage = useCreateChatMessage();
  const deleteMessage = useDeleteChatMessage();

  const isAdminOrSuperUser = customRole === UserRole.admin || customRole === UserRole.superUser;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    // Cleanup preview URLs on unmount
    return () => {
      previewUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const getUserName = (principalString: string): string => {
    const user = allUsers.find(u => u.principal.toString() === principalString);
    return user?.name || principalString.slice(0, 8) + '...';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isGif = file.type === 'image/gif';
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

    if (validFiles.length + selectedFiles.length > 3) {
      toast.error('Maximum 3 images per message');
      return;
    }

    // Create preview URLs
    const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));
    setPreviewUrls([...previewUrls, ...newPreviewUrls]);
    setSelectedFiles([...selectedFiles, ...validFiles]);
  };

  const removeFile = (index: number) => {
    URL.revokeObjectURL(previewUrls[index]);
    setPreviewUrls(previewUrls.filter((_, i) => i !== index));
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleSendMessage = async () => {
    if (!message.trim() && selectedFiles.length === 0) {
      toast.error('Please enter a message or select an image');
      return;
    }

    if (message.length > 500) {
      toast.error('Message is too long (max 500 characters)');
      return;
    }

    try {
      setUploadProgress(0);
      
      // Convert files to ExternalBlob
      const imageBlobs: ExternalBlob[] = [];
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(Math.round((i / selectedFiles.length + percentage / 100 / selectedFiles.length) * 100));
        });
        imageBlobs.push(blob);
      }

      await createMessage.mutateAsync({ content: message.trim(), images: imageBlobs });
      
      // Cleanup
      previewUrls.forEach(url => URL.revokeObjectURL(url));
      setMessage('');
      setSelectedFiles([]);
      setPreviewUrls([]);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      toast.success('Message sent');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
      setUploadProgress(0);
    }
  };

  const handleDeleteMessage = async () => {
    if (!deleteMessageId) return;

    try {
      await deleteMessage.mutateAsync(deleteMessageId);
      toast.success('Message deleted');
      setDeleteMessageId(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete message');
    }
  };

  const formatTimestamp = (timestamp: bigint): string => {
    const date = new Date(Number(timestamp) / 1000000);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const canDeleteMessage = (msg: typeof messages[0]): boolean => {
    if (!identity) return false;
    const isOwner = msg.sender.toString() === identity.getPrincipal().toString();
    return isOwner || isAdminOrSuperUser;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-6 w-6" />
            <TranslatedText text="Alliance Chat" showIndicator={false} />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScrollArea className="h-[500px] pr-4" ref={scrollRef}>
            {messagesLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <MessageCircle className="h-12 w-12 mb-2 opacity-50" />
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => {
                  const isOwnMessage = identity && msg.sender.toString() === identity.getPrincipal().toString();
                  return (
                    <div
                      key={msg.id.toString()}
                      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] ${isOwnMessage ? 'bg-primary text-primary-foreground' : 'bg-muted'} rounded-lg p-3 space-y-2`}>
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={isOwnMessage ? 'secondary' : 'outline'} className="text-xs">
                            {getUserName(msg.sender.toString())}
                          </Badge>
                          <span className="text-xs opacity-70">
                            {formatTimestamp(msg.timestamp)}
                          </span>
                        </div>
                        {msg.content && (
                          <p className="text-sm break-words">
                            <TranslatedText text={msg.content} />
                          </p>
                        )}
                        {msg.images && msg.images.length > 0 && (
                          <div className="space-y-2">
                            {msg.images.map((image, idx) => (
                              <img
                                key={idx}
                                src={image.getDirectURL()}
                                alt={`Attachment ${idx + 1}`}
                                className="rounded max-w-full h-auto max-h-64 object-contain"
                                loading="lazy"
                              />
                            ))}
                          </div>
                        )}
                        {canDeleteMessage(msg) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteMessageId(msg.id)}
                            className="h-6 px-2 text-xs mt-1"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            <TranslatedText text="Delete" showIndicator={false} />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>

          {/* Image Previews */}
          {previewUrls.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {previewUrls.map((url, idx) => (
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
                    onClick={() => removeFile(idx)}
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

          <div className="space-y-2">
            <div className="flex gap-2">
              <Textarea
                placeholder="Type your message... (max 500 characters)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                className="min-h-[60px] resize-none !bg-background !border-2 !border-border !opacity-100"
                maxLength={500}
              />
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={createMessage.isPending || selectedFiles.length >= 3}
                  title="Add image or GIF"
                >
                  <ImageIcon className="h-4 w-4" />
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={createMessage.isPending || (!message.trim() && selectedFiles.length === 0)}
                  size="icon"
                >
                  {createMessage.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.gif"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{message.length}/500 characters</span>
              <span>{selectedFiles.length}/3 images</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={deleteMessageId !== null} onOpenChange={(open) => !open && setDeleteMessageId(null)}>
        <AlertDialogContent className="!bg-card !border-2 !border-border !opacity-100">
          <AlertDialogHeader>
            <AlertDialogTitle><TranslatedText text="Delete Message" showIndicator={false} /></AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this message? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel><TranslatedText text="Cancel" showIndicator={false} /></AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteMessage} disabled={deleteMessage.isPending}>
              {deleteMessage.isPending ? 'Deleting...' : <TranslatedText text="Delete" showIndicator={false} />}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

