import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "../../../lib/api-client";
import { login } from "../auth.api";
import { currentUserKey } from "./useCurrentUser";

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return "Email ou mot de passe incorrect.";
  }
  return "Une erreur est survenue, réessayez plus tard.";
}

export function useLogin() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      queryClient.setQueryData(currentUserKey, user);
    },
  });

  return {
    submit: mutation.mutate,
    isPending: mutation.isPending,
    errorMessage: mutation.error ? toErrorMessage(mutation.error) : null,
  };
}
