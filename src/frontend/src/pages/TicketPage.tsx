import { useParams } from '@tanstack/react-router';
import { useGetAlumni } from '../hooks/useGetAlumni';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Share2, Calendar, MapPin, Building2, User, Phone, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useRef, useEffect, useState } from 'react';

export default function TicketPage() {
  const { alumniId } = useParams({ from: '/ticket/$alumniId' });
  const { data: alumni, isLoading, error } = useGetAlumni(alumniId);
  const ticketRef = useRef<HTMLDivElement>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);
  const [qrLoaded, setQrLoaded] = useState(false);

  // Load QR code library from CDN
  useEffect(() => {
    if (typeof window !== 'undefined' && !(window as any).QRCode) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js';
      script.async = true;
      script.onload = () => setQrLoaded(true);
      document.head.appendChild(script);
    } else {
      setQrLoaded(true);
    }
  }, []);

  // Generate QR code when library is loaded
  useEffect(() => {
    if (qrLoaded && qrCanvasRef.current && alumniId) {
      const QRCode = (window as any).QRCode;
      if (QRCode) {
        QRCode.toCanvas(qrCanvasRef.current, alumniId, {
          width: 200,
          margin: 2,
          errorCorrectionLevel: 'H',
        });
      }
    }
  }, [qrLoaded, alumniId]);

  const handleDownload = async () => {
    if (!ticketRef.current || !qrCanvasRef.current) return;

    try {
      // Create a new canvas to combine all elements
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context not available');

      // Set canvas size
      canvas.width = 600;
      canvas.height = 800;

      // Fill background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw header background
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, canvas.width, 100);

      // Draw title
      ctx.fillStyle = '#0c4a6e';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Statistics Alumni Meet 2026', canvas.width / 2, 40);
      ctx.font = '16px Arial';
      ctx.fillText('Department of Statistics', canvas.width / 2, 70);

      // Draw QR code
      const qrImage = qrCanvasRef.current;
      const qrX = (canvas.width - 200) / 2;
      ctx.drawImage(qrImage, qrX, 120, 200, 200);

      // Draw Alumni ID
      ctx.font = 'bold 20px Arial';
      ctx.fillStyle = '#0c4a6e';
      ctx.fillText(alumniId, canvas.width / 2, 350);

      if (alumni) {
        let y = 400;
        ctx.textAlign = 'left';
        ctx.font = '16px Arial';
        ctx.fillStyle = '#374151';

        // Draw alumni details
        const details = [
          `Name: ${alumni.registration.name}`,
          `Batch: ${alumni.registration.batch}`,
          `Phone: ${alumni.registration.phone}`,
          `Members: ${Number(alumni.registration.membersCount)}`,
          '',
          'Event Details:',
          'Date: March 22, Sunday, 2026',
          'Venue: GVNC Self Finance College',
          'Seminar Hall',
        ];

        details.forEach((line) => {
          if (line.startsWith('Event Details:')) {
            ctx.font = 'bold 16px Arial';
          } else if (line === '') {
            y += 10;
            return;
          } else {
            ctx.font = '16px Arial';
          }
          ctx.fillText(line, 50, y);
          y += 30;
        });
      }

      // Convert to blob and download
      canvas.toBlob((blob) => {
        if (!blob) throw new Error('Failed to create image');
        const link = document.createElement('a');
        link.download = `alumni-ticket-${alumniId}.png`;
        link.href = URL.createObjectURL(blob);
        link.click();
        toast.success('Ticket downloaded successfully');
      });
    } catch (error) {
      toast.error('Failed to download ticket');
    }
  };

  const handleWhatsAppShare = () => {
    const ticketUrl = window.location.href;
    const message = `🎓 Statistics Alumni Meet 2026\n\nName: ${alumni?.registration.name}\nAlumni ID: ${alumniId}\n\nView ticket: ${ticketUrl}`;
    const encodedMessage = encodeURIComponent(message);

    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const whatsappUrl = isMobile
      ? `whatsapp://send?text=${encodedMessage}`
      : `https://web.whatsapp.com/send?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chart-1 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading ticket...</p>
        </div>
      </div>
    );
  }

  if (error || !alumni) {
    return (
      <div className="container max-w-2xl py-8 px-4">
        <Card className="p-8 text-center">
          <p className="text-destructive mb-4">Ticket not found</p>
          <Button onClick={() => window.history.back()}>Go Back</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-8 px-4">
      <div className="mb-6 text-center">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Your Event Ticket</h1>
        <p className="text-muted-foreground">Save this ticket for event check-in</p>
      </div>

      <Card ref={ticketRef} className="shadow-xl overflow-hidden">
        <div className="bg-gradient-to-br from-chart-1/20 to-chart-2/20 p-6 border-b">
          <h2 className="text-xl font-bold text-center mb-1">Statistics Alumni Meet 2026</h2>
          <p className="text-center text-sm text-muted-foreground">Department of Statistics</p>
        </div>

        <CardContent className="p-6 space-y-6">
          {/* QR Code */}
          <div className="flex justify-center py-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <canvas ref={qrCanvasRef} />
              {!qrLoaded && (
                <div className="w-[200px] h-[200px] flex items-center justify-center bg-muted">
                  <p className="text-sm text-muted-foreground">Loading QR...</p>
                </div>
              )}
            </div>
          </div>

          {/* Alumni ID */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Alumni ID</p>
            <p className="text-2xl font-bold text-chart-1">{alumniId}</p>
          </div>

          {/* Alumni Details */}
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
          </div>

          {/* Event Details */}
          <div className="space-y-3 border-t pt-4 bg-muted/30 -mx-6 px-6 py-4">
            <h3 className="font-semibold mb-3">Event Details</h3>
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Date & Time</p>
                <p className="font-medium">March 22, Sunday, 2026</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Venue</p>
                <p className="font-medium">GVNC Self Finance College Seminar Hall</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Department</p>
                <p className="font-medium">Statistics</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <Button onClick={handleDownload} className="flex-1" variant="outline" disabled={!qrLoaded}>
          <Download className="h-4 w-4 mr-2" />
          Download Ticket
        </Button>
        <Button onClick={handleWhatsAppShare} className="flex-1">
          <Share2 className="h-4 w-4 mr-2" />
          Share on WhatsApp
        </Button>
      </div>
    </div>
  );
}
