import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateEvent } from "../events.api";
import type { UpdateEventData } from "../events.types";
import { toEventFormError } from "./event-form-error";
import { eventKey } from "./useEvent";
import { myEventsKey } from "./useMyEvents";

export function useUpdateEvent(id: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: UpdateEventData) => updateEvent(id, data),
    onSuccess: (updatedEvent) => {
      // The API sent back the new version: store it, no need to fetch it again
      queryClient.setQueryData(eventKey(id), updatedEvent);
      return queryClient.invalidateQueries({ queryKey: myEventsKey });
    },
  });

  return {
    submit: mutation.mutate,
    isPending: mutation.isPending,
    errorMessage: mutation.error ? toEventFormError(mutation.error) : null,
  };
}
