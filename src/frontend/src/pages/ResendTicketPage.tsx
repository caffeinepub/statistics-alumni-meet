import { useState } from 'react';
import { useGetAlumniByPhone } from '../hooks/useGetAlumniByPhone';
import { useGetAlumni } from '../hooks/useGetAlumni';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Ticket } from 'lucide-react';
import { toast } from 'sonner';

export default function ResendTicketPage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [alumniId, setAlumniId] = useState('');
  const [searchType, setSearchType] = useState<'phone' | 'id'>('phone');

  const { data: alumniByPhone, isLoading: phoneLoading, refetch: refetchByPhone } = useGetAlumniByPhone(phone);
  const { data: alumniById, isLoading: idLoading, refetch: refetchById } = useGetAlumni(alumniId);

  const handleSearchByPhone = async (e: React.FormEvent) => {
    e.preventDefault();

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      toast.error('Please enter a valid 10-digit phone number');
      return;
    }

    const result = await refetchByPhone();
    if (result.data) {
      navigate({ to: `/ticket/${result.data.alumniId}` });
    } else {
      toast.error('No registration found with this phone number');
    }
  };

  const handleSearchById = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!alumniId.trim()) {
      toast.error('Please enter an Alumni ID');
      return;
    }

    const result = await refetchById();
    if (result.data) {
      navigate({ to: `/ticket/${result.data.alumniId}` });
    } else {
      toast.error('No registration found with this Alumni ID');
    }
  };

  return (
    <div className="container max-w-2xl py-8 px-4">
      <div className="mb-8 text-center">
        <Ticket className="h-12 w-12 text-chart-1 mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-2">Resend Ticket</h1>
        <p className="text-muted-foreground">Retrieve your event ticket using your phone number or Alumni ID</p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Find Your Ticket</CardTitle>
          <CardDescription>Search by phone number or Alumni ID</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={searchType} onValueChange={(v) => setSearchType(v as 'phone' | 'id')}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="phone">Phone Number</TabsTrigger>
              <TabsTrigger value="id">Alumni ID</TabsTrigger>
            </TabsList>

            <TabsContent value="phone">
              <form onSubmit={handleSearchByPhone} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter 10-digit phone number"
                    pattern="[0-9]{10}"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={phoneLoading}>
                  <Search className="h-4 w-4 mr-2" />
                  {phoneLoading ? 'Searching...' : 'Find Ticket'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="id">
              <form onSubmit={handleSearchById} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="alumniId">Alumni ID</Label>
                  <Input
                    id="alumniId"
                    value={alumniId}
                    onChange={(e) => setAlumniId(e.target.value)}
                    placeholder="e.g., STAT-2020-001"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={idLoading}>
                  <Search className="h-4 w-4 mr-2" />
                  {idLoading ? 'Searching...' : 'Find Ticket'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
