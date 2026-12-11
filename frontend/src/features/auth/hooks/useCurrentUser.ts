import { queryOptions, useQuery } from "@tanstack/react-query";

import { ApiError } from "../../../lib/api-client";
import { getMe } from "../auth.api";
import type { User } from "../auth.types";

export const currentUserKey = ["auth", "me"] as const;

/** A 401 is an expected answer here ("nobody is logged in"), not an error. */
async function fetchCurrentUser(): Promise<User | null> {
  try {
    return await getMe();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

/**
 * Shared by the hook and the router guards, so both read the same cache entry.
 * The session only changes through our own mutations, which update this entry: it never goes stale.
 */
export const currentUserQueryOptions = queryOptions({
  queryKey: currentUserKey,
  queryFn: fetchCurrentUser,
  staleTime: Infinity,
  retry: false,
});

/** `data` is `undefined` while checking, `null` when logged out, the `User` otherwise. */
export function useCurrentUser() {
  return useQuery(currentUserQueryOptions);
}
