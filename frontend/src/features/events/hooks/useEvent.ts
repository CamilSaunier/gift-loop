import { useQuery } from "@tanstack/react-query";

import { ApiError } from "../../../lib/api-client";
import { getEvent } from "../events.api";

export const eventKey = (id: string) => ["events", id] as const;

/** One event of the current user. A 404 is not retried: asking again won't make it exist. */
export function useEvent(id: string) {
  return useQuery({
    queryKey: eventKey(id),
    queryFn: () => getEvent(id),
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}
