import { useState } from "react";

import { ApiError } from "../../../lib/api-client";
import { login, register } from "../auth.api";
import { useAuthStore } from "../auth.store";
import type { RegisterData } from "../auth.types";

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
export function useRegister() {
  const setUser = useAuthStore((state) => state.setUser);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(data: RegisterData) {
    setIsLoading(true);
    setError(null);

    try {
      await register(data);
      const user = await login({ email: data.email, password: data.password });
      setUser(user);
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  return { submit, isLoading, error };
}
