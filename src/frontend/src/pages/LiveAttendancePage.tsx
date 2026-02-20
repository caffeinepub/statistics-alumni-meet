import { useGetRecentCheckIns } from '../hooks/useGetRecentCheckIns';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UserCheck, TrendingUp } from 'lucide-react';

export default function LiveAttendancePage() {
  const { data: recentCheckIns, isLoading } = useGetRecentCheckIns(50);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chart-1 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading attendance...</p>
        </div>
      </div>
    );
  }

  const totalAttendees = recentCheckIns?.length || 0;
  const recentFive = recentCheckIns?.slice(0, 5) || [];

  return (
    <div className="container py-8 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-chart-1 to-chart-2 bg-clip-text text-transparent">
          Live Attendance
        </h1>
        <div className="flex items-center justify-center gap-3 text-2xl md:text-3xl font-bold">
          <UserCheck className="h-8 w-8 text-chart-1" />
          <span>{totalAttendees}</span>
          <span className="text-muted-foreground text-xl">Attendees</span>
        </div>
      </div>

      {recentCheckIns && recentCheckIns.length > 0 ? (
        <div className="space-y-4 max-w-4xl mx-auto">
          {recentCheckIns.map((alumni, index) => {
            const isRecent = index < 5;
            return (
              <Card
                key={alumni.alumniId}
                className={`transition-all duration-300 ${
                  isRecent ? 'shadow-lg border-chart-1/30 bg-chart-1/5' : 'shadow-sm'
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">{alumni.registration.name}</h3>
                        {isRecent && (
                          <Badge variant="default" className="bg-chart-1">
                            <TrendingUp className="h-3 w-3 mr-1" />
                            Recent
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span>Batch: {alumni.registration.batch}</span>
                        <span>ID: {alumni.alumniId}</span>
                        <span>Members: {Number(alumni.registration.membersCount)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Checked in</p>
                      <p className="font-semibold">
                        {alumni.checkInTimestamp
                          ? new Date(Number(alumni.checkInTimestamp) / 1000000).toLocaleTimeString()
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="max-w-2xl mx-auto p-12 text-center">
          <UserCheck className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-xl text-muted-foreground">No check-ins yet</p>
          <p className="text-sm text-muted-foreground mt-2">Attendees will appear here as they check in</p>
        </Card>
      )}
    </div>
  );
}
