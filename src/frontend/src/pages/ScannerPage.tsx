import { useState, useEffect } from 'react';
import { useQRScanner } from '../qr-code/useQRScanner';
import { useGetAlumni } from '../hooks/useGetAlumni';
import { useCheckIn } from '../hooks/useCheckIn';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Camera, CameraOff, SwitchCamera, UserCheck, User, Phone, Users, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function ScannerPage() {
  const {
    qrResults,
    isScanning,
    isActive,
    error,
    isLoading,
    canStartScanning,
    startScanning,
    stopScanning,
    switchCamera,
    videoRef,
    canvasRef,
  } = useQRScanner({
    facingMode: 'environment',
    scanInterval: 100,
    maxResults: 1,
  });

  const [scannedAlumniId, setScannedAlumniId] = useState<string | null>(null);
  const { data: alumni, isLoading: alumniLoading } = useGetAlumni(scannedAlumniId || '');
  const checkIn = useCheckIn();

  const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  useEffect(() => {
    if (qrResults.length > 0) {
      const latestResult = qrResults[0];
      setScannedAlumniId(latestResult.data);
    }
  }, [qrResults]);

  const handleCheckIn = async () => {
    if (!scannedAlumniId) return;

    try {
      await checkIn.mutateAsync(scannedAlumniId);
      toast.success('Check-in successful!');
      setScannedAlumniId(null);
    } catch (error: any) {
      if (error.message.includes('Already checked in')) {
        toast.error('This alumni has already been checked in');
      } else {
        toast.error(error.message || 'Check-in failed');
      }
    }
  };

  const handleStartScanning = async () => {
    setScannedAlumniId(null);
    await startScanning();
  };

  return (
    <div className="container max-w-4xl py-8 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">QR Scanner</h1>
        <p className="text-muted-foreground">Scan alumni QR codes to check them in</p>
      </div>

      {/* Camera Preview */}
      <Card className="mb-6 overflow-hidden">
        <CardContent className="p-0">
          <div className="relative bg-black" style={{ aspectRatio: '4/3' }}>
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              muted
              style={{ display: isActive ? 'block' : 'none' }}
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {!isActive && (
              <div className="absolute inset-0 flex items-center justify-center bg-muted">
                <div className="text-center">
                  <Camera className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Camera not active</p>
                </div>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 flex items-center justify-center bg-destructive/10">
                <div className="text-center p-4">
                  <p className="text-destructive font-semibold mb-2">Camera Error</p>
                  <p className="text-sm text-destructive/80">{error.message}</p>
                </div>
              </div>
            )}

            {isScanning && (
              <div className="absolute top-4 right-4">
                <Badge variant="default" className="bg-chart-1">
                  Scanning...
                </Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Camera Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {!isActive ? (
          <Button onClick={handleStartScanning} disabled={!canStartScanning || isLoading} className="flex-1" size="lg">
            <Camera className="h-5 w-5 mr-2" />
            {isLoading ? 'Initializing...' : 'Start Scanner'}
          </Button>
        ) : (
          <Button onClick={stopScanning} disabled={isLoading} variant="outline" className="flex-1" size="lg">
            <CameraOff className="h-5 w-5 mr-2" />
            Stop Scanner
          </Button>
        )}

        {isMobile && isActive && (
          <Button onClick={switchCamera} disabled={isLoading} variant="outline" size="lg">
            <SwitchCamera className="h-5 w-5 mr-2" />
            Switch Camera
          </Button>
        )}
      </div>

      {/* Alumni Profile */}
      {scannedAlumniId && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Alumni Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            {alumniLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-chart-1 mx-auto mb-2"></div>
                <p className="text-sm text-muted-foreground">Loading profile...</p>
              </div>
            ) : alumni ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Alumni ID</p>
                    <p className="text-xl font-bold text-chart-1">{alumni.alumniId}</p>
                  </div>
                  {alumni.checkInTimestamp && (
                    <Badge variant="outline" className="bg-chart-2/10 text-chart-2 border-chart-2">
                      Already Checked In
                    </Badge>
                  )}
                </div>

                <div className="space-y-3 border-t pt-4">
                  <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Name</p>
                      <p className="font-semibold">{alumni.registration.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Batch</p>
                      <p className="font-semibold">{alumni.registration.batch}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-semibold">{alumni.registration.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Members Attending</p>
                      <p className="font-semibold">{Number(alumni.registration.membersCount)}</p>
                    </div>
                  </div>

                  {alumni.registration.notes && (
                    <div className="border-t pt-3">
                      <p className="text-sm text-muted-foreground mb-1">Notes</p>
                      <p className="text-sm">{alumni.registration.notes}</p>
                    </div>
                  )}
                </div>

                {!alumni.checkInTimestamp && (
                  <Button onClick={handleCheckIn} disabled={checkIn.isPending} className="w-full" size="lg">
                    <UserCheck className="h-5 w-5 mr-2" />
                    {checkIn.isPending ? 'Checking In...' : 'Check In'}
                  </Button>
                )}

                {alumni.checkInTimestamp && (
                  <div className="bg-muted/50 p-4 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">Checked in at</p>
                    <p className="font-semibold">
                      {new Date(Number(alumni.checkInTimestamp) / 1000000).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-destructive">Alumni not found</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
