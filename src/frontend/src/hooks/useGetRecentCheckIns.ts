import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useGetRecentCheckIns(limit: number) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['recentCheckIns', limit],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getRecentCheckIns(BigInt(limit));
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 5000,
  });
}
