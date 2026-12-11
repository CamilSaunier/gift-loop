import { useState } from "react";

import { ApiError } from "../../../lib/api-client";
import { login } from "../auth.api";
import { useAuthStore } from "../auth.store";
import type { LoginData } from "../auth.types";

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return "Email ou mot de passe incorrect.";
  }
  return "Une erreur est survenue, réessayez plus tard.";
}

export function useLogin() {
  const setUser = useAuthStore((state) => state.setUser);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(data: LoginData) {
    setIsLoading(true);
    setError(null);

    try {
      const user = await login(data);
      setUser(user);
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  return { submit, isLoading, error };
}
