/**
 * Error thrown when the API answers with a non-2xx status.
 * fetch only rejects on network failures, so HTTP errors must be detected manually.
 */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
}

// On these routes a 401 means bad credentials or a dead session, not an expired access token.
const ROUTES_WITHOUT_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];

let refreshInProgress: Promise<boolean> | null = null;

async function sendRequest(path: string, options: RequestOptions): Promise<Response> {
  const hasBody = options.body !== undefined;

  return fetch(`/api${path}`, {
    method: options.method ?? "GET",
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
  });
}

async function callRefreshEndpoint(): Promise<boolean> {
  const response = await fetch("/api/auth/refresh", { method: "POST" });
  return response.ok;
}

/**
 * Concurrent callers share the same refresh request: sending the same
 * refresh token twice would trigger the backend's reuse detection.
 */
function refreshSession(): Promise<boolean> {
  if (refreshInProgress === null) {
    refreshInProgress = callRefreshEndpoint().finally(() => {
      refreshInProgress = null;
    });
  }

  return refreshInProgress;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();

    if (Array.isArray(data.message)) {
      return data.message.join("\n");
    }
    if (typeof data.message === "string") {
      return data.message;
    }
  } catch {
    // Not a JSON body (e.g. a proxy error page)
  }

  return `Request failed with status ${response.status}`;
}

/**
 * Calls the API under `/api`. On a 401, refreshes the session once and retries.
 *
 * @example const user = await apiRequest<User>('/auth/me')
 * @throws {ApiError} when the final response is not OK
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await sendRequest(path, options);

  const canRefresh = !ROUTES_WITHOUT_REFRESH.includes(path);

  if (response.status === 401 && canRefresh) {
    const refreshed = await refreshSession();

    if (refreshed) {
      response = await sendRequest(path, options);
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
