import { useQuery } from "@tanstack/react-query";

import { getMyEvents } from "../events.api";

export const myEventsKey = ["events", "mine"] as const;

/** Events organized by the current user. `data` is `undefined` while loading. */
export function useMyEvents() {
  return useQuery({
    queryKey: myEventsKey,
    queryFn: getMyEvents,
  });
}
