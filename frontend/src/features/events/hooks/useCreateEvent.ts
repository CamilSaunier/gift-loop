import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createEvent } from "../events.api";
import { toEventFormError } from "./event-form-error";
import { myEventsKey } from "./useMyEvents";

export function useCreateEvent() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createEvent,
    // The list is now out of date: mark it stale so it is fetched again
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myEventsKey }),
  });

  return {
    submit: mutation.mutate,
    isPending: mutation.isPending,
    errorMessage: mutation.error ? toEventFormError(mutation.error) : null,
  };
}
