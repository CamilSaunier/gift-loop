import { useMutation, useQueryClient } from "@tanstack/react-query";

import { logout } from "../auth.api";
import { currentUserKey } from "./useCurrentUser";

interface LogoutOptions {
  onSettled?: () => void;
}

export function useLogout() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: logout,
    // onSettled runs on success AND failure: the user asked to leave, so the local session is cleared anyway
    onSettled: () => {
      queryClient.setQueryData(currentUserKey, null);
    },
  });

  return {
    submit: (options?: LogoutOptions) => mutation.mutate(undefined, options),
    isPending: mutation.isPending,
  };
}
