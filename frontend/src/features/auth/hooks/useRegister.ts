import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "../../../lib/api-client";
import { login, register } from "../auth.api";
import type { RegisterData } from "../auth.types";
import { currentUserKey } from "./useCurrentUser";

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 409) {
    return "Un compte existe déjà avec cet email.";
  }
  if (error instanceof ApiError && error.status === 400) {
    return "Certains champs sont invalides.";
  }
  return "Une erreur est survenue, réessayez plus tard.";
}

/** Registration does not open a session on the backend, so the user is logged in right after. */
async function registerAndLogin(data: RegisterData) {
  await register(data);
  return login({ email: data.email, password: data.password });
}

export function useRegister() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: registerAndLogin,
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
