import { useEffect } from "react";

import { getMe } from "../auth.api";
import { useAuthStore } from "../auth.store";

/** Resolves the initial `checking` status from the session cookies. Call it once, at the app root. */
export function useSessionCheck() {
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);

  useEffect(() => {
    getMe().then(setUser).catch(clearUser);
  }, [setUser, clearUser]);
}
