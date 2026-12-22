import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "../../../lib/api-client";
import { createEvent } from "../events.api";
import { myEventsKey } from "./useMyEvents";

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 400) {
    return "Certains champs sont invalides.";
  }
  return "Une erreur est survenue, réessayez plus tard.";
}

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
    errorMessage: mutation.error ? toErrorMessage(mutation.error) : null,
  };
}
