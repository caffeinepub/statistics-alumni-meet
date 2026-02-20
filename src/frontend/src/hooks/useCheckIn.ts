import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useCheckIn() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (alumniId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.checkIn(alumniId);
    },
    onSuccess: (_, alumniId) => {
      queryClient.invalidateQueries({ queryKey: ['alumni', alumniId] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      queryClient.invalidateQueries({ queryKey: ['recentCheckIns'] });
    },
  });
}
