import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useGetAnnouncements() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAnnouncements();
    },
    enabled: !!actor && !actorFetching,
  });
}
