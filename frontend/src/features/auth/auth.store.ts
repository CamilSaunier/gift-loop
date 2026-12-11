import { create } from "zustand";

import type { User } from "./auth.types";

/** `checking` until the first session check answers: a reload empties the store but not the cookies. */
export type AuthStatus = "checking" | "authenticated" | "anonymous";

interface AuthState {
  user: User | null;
  status: AuthStatus;
  setUser: (user: User) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "checking",
  setUser: (user) => set({ user, status: "authenticated" }),
  clearUser: () => set({ user: null, status: "anonymous" }),
}));
