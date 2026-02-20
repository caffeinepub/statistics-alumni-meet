import { useGetDashboardStats } from '../hooks/useGetDashboardStats';
import { useExportToExcel } from '../hooks/useExportToExcel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, UserCheck, Download, QrCode, Megaphone, TrendingUp } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['oklch(0.646 0.222 41.116)', 'oklch(0.6 0.118 184.704)', 'oklch(0.398 0.07 227.392)'];

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useGetDashboardStats();
  const exportToExcel = useExportToExcel();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chart-1 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="container py-8 px-4">
        <Card className="p-8 text-center">
          <p className="text-destructive">Failed to load dashboard data</p>
        </Card>
      </div>
    );
  }

  const batchChartData = stats.batchWiseCount.map(([batch, count]) => ({
    batch,
    count: Number(count),
  }));

  const genderChartData = stats.genderWiseCount.map(([gender, count]) => ({
    name: gender,
    value: Number(count),
  }));

  return (
    <div className="container py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Statistics Alumni Meet 2026 - Event Management</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-1">{Number(stats.totalRegistrations)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Attendees</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-2">{Number(stats.totalAttendees)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-3">
              {stats.totalRegistrations > 0
                ? Math.round((Number(stats.totalAttendees) / Number(stats.totalRegistrations)) * 100)
                : 0}
              %
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Batches</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.batchWiseCount.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Batch-wise Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={batchChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="batch" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="oklch(0.646 0.222 41.116)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gender Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={genderChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {genderChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Button onClick={() => navigate({ to: '/scanner' })} className="w-full" size="lg">
          <QrCode className="h-5 w-5 mr-2" />
          QR Scanner
        </Button>

        <Button onClick={() => navigate({ to: '/live-attendance' })} variant="outline" className="w-full" size="lg">
          <TrendingUp className="h-5 w-5 mr-2" />
          Live Attendance
        </Button>

        <Button onClick={() => navigate({ to: '/admin/announcements' })} variant="outline" className="w-full" size="lg">
          <Megaphone className="h-5 w-5 mr-2" />
          Announcements
        </Button>

        <Button
          onClick={() => exportToExcel.mutate()}
          disabled={exportToExcel.isPending}
          variant="outline"
          className="w-full"
          size="lg"
        >
          <Download className="h-5 w-5 mr-2" />
          {exportToExcel.isPending ? 'Exporting...' : 'Export CSV'}
        </Button>
      </div>
    </div>
  );
}
