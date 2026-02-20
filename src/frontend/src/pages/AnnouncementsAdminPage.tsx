import { useState } from 'react';
import { useGetAnnouncements } from '../hooks/useGetAnnouncements';
import { useCreateAnnouncement } from '../hooks/useCreateAnnouncement';
import { useDeleteAnnouncement } from '../hooks/useDeleteAnnouncement';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Megaphone, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function AnnouncementsAdminPage() {
  const { data: announcements, isLoading } = useGetAnnouncements();
  const createAnnouncement = useCreateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await createAnnouncement.mutateAsync({ title: title.trim(), content: content.trim() });
      toast.success('Announcement created successfully');
      setTitle('');
      setContent('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create announcement');
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteAnnouncement.mutateAsync(id);
      toast.success('Announcement deleted');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete announcement');
    }
  };

  return (
    <div className="container max-w-4xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Megaphone className="h-8 w-8 text-chart-1" />
          Manage Announcements
        </h1>
        <p className="text-muted-foreground">Create and manage public announcements for the event</p>
      </div>

      {/* Create Announcement Form */}
      <Card className="mb-8 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create New Announcement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Announcement title"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Announcement content"
                rows={4}
                required
              />
            </div>

            <Button type="submit" disabled={createAnnouncement.isPending}>
              {createAnnouncement.isPending ? 'Creating...' : 'Create Announcement'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Announcements List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">All Announcements</h2>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-chart-1 mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Loading announcements...</p>
          </div>
        ) : announcements && announcements.length > 0 ? (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <Card key={Number(announcement.id)}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-2">{announcement.title}</h3>
                      <p className="text-muted-foreground mb-3">{announcement.content}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(Number(announcement.timestamp) / 1000000).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      onClick={() => handleDelete(announcement.id)}
                      disabled={deleteAnnouncement.isPending}
                      variant="destructive"
                      size="sm"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <Megaphone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No announcements yet</p>
          </Card>
        )}
      </div>
    </div>
  );
}
