import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { deleteEvent } from "../events.api";
import type { GiftEvent } from "../events.types";
import { eventKey } from "./useEvent";
import { myEventsKey } from "./useMyEvents";

/**
 * Deletes the event, then goes back to the list.
 * Navigation happens here because the cache must be cleaned only once the detail page is gone.
 */
export function useDeleteEvent(id: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: () => deleteEvent(id),
    onSuccess: async () => {
      // Hide the card right away instead of waiting for the list to be fetched again
      queryClient.setQueryData<GiftEvent[]>(myEventsKey, (events) =>
        events?.filter((event) => event.id !== id),
      );

      // replace: the back button must not lead to a deleted event
      await navigate({ to: "/", replace: true });

      queryClient.removeQueries({ queryKey: eventKey(id) });
      return queryClient.invalidateQueries({ queryKey: myEventsKey });
    },
  });

  return {
    submit: () => mutation.mutate(),
    isPending: mutation.isPending,
    isError: mutation.isError,
  };
}
