import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { RegistrationData } from '../backend';

export function useRegister() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: RegistrationData) => {
      if (!actor) throw new Error('Actor not available');
      return actor.register(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });
}
