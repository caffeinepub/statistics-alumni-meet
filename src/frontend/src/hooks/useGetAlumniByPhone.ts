import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useGetAlumniByPhone(phone: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['alumniByPhone', phone],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAlumniByPhone(phone);
    },
    enabled: false, // Manual trigger only
  });
}
