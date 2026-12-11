import { apiRequest } from "../../lib/api-client";

import type { LoginData, RegisterData, User } from "./auth.types";

export function register(data: RegisterData): Promise<User> {
  return apiRequest<User>("/auth/register", { method: "POST", body: data });
}

/** Auth cookies are set by the browser from the response headers. */
export function login(data: LoginData): Promise<User> {
  return apiRequest<User>("/auth/login", { method: "POST", body: data });
}

/** @throws {ApiError} 401 when no valid session exists */
export function getMe(): Promise<User> {
  return apiRequest<User>("/auth/me");
}

export function logout(): Promise<void> {
  return apiRequest<void>("/auth/logout", { method: "POST" });
}
