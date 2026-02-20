import { useMutation } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';

export function useExportToExcel() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');

      const registrations = await actor.getAllRegistrations();

      // Create CSV content
      const headers = [
        'Alumni ID',
        'Name',
        'Batch',
        'Gender',
        'Phone',
        'Members Count',
        'Notes',
        'Check-in Status',
        'Check-in Timestamp',
      ];

      const rows = registrations.map((record) => [
        record.alumniId,
        record.registration.name,
        record.registration.batch,
        record.registration.gender,
        record.registration.phone,
        Number(record.registration.membersCount).toString(),
        record.registration.notes,
        record.checkInTimestamp ? 'Yes' : 'No',
        record.checkInTimestamp
          ? new Date(Number(record.checkInTimestamp) / 1000000).toLocaleString()
          : '',
      ]);

      // Escape CSV values
      const escapeCsvValue = (value: string) => {
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      };

      const csvContent = [
        headers.map(escapeCsvValue).join(','),
        ...rows.map((row) => row.map(escapeCsvValue).join(',')),
      ].join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      const date = new Date().toISOString().split('T')[0];
      link.setAttribute('href', url);
      link.setAttribute('download', `alumni-registrations-${date}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('CSV file downloaded successfully');
    },
  });
}
