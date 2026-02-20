import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useGetAlumni(alumniId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['alumni', alumniId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAlumni(alumniId);
    },
    enabled: !!actor && !actorFetching && !!alumniId,
  });
}
