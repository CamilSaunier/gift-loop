import { useState } from "react";

import { logout } from "../auth.api";
import { useAuthStore } from "../auth.store";

/** The local session is cleared even if the API call fails: the user asked to leave. */
export function useLogout() {
  const clearUser = useAuthStore((state) => state.clearUser);
  const [isLoading, setIsLoading] = useState(false);

  async function submit() {
    setIsLoading(true);

    try {
      await logout();
    } catch {
      // Nothing to show: the local session is cleared anyway
    } finally {
      clearUser();
      setIsLoading(false);
    }
  }

  return { submit, isLoading };
}
