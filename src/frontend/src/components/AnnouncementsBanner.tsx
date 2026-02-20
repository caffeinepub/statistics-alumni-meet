import { useGetAnnouncements } from '../hooks/useGetAnnouncements';
import { Card } from '@/components/ui/card';
import { Megaphone } from 'lucide-react';

export default function AnnouncementsBanner() {
  const { data: announcements, isLoading } = useGetAnnouncements();

  if (isLoading || !announcements || announcements.length === 0) {
    return null;
  }

  const latestAnnouncements = announcements.slice(0, 3);

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Megaphone className="h-5 w-5 text-chart-1" />
        <h3 className="text-lg font-semibold">Announcements</h3>
      </div>
      <div className="space-y-3">
        {latestAnnouncements.map((announcement) => (
          <Card key={Number(announcement.id)} className="p-4 bg-chart-1/5 border-chart-1/20">
            <h4 className="font-semibold text-sm mb-1">{announcement.title}</h4>
            <p className="text-sm text-muted-foreground">{announcement.content}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
