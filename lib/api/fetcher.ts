/**
 * Token-aware fetch helper used by both client and server callers.
 * The concrete token getter is injected by `client.ts` (browser, Clerk
 * `useAuth().getToken`) or `server.ts` (RSC, Clerk `auth().getToken`).
 */

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  /** Override the global base URL for this request. */
  baseUrl?: string;
}

export class ApiError extends Error {
  status: number;
  payload: unknown;
  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

/**
 * Thrown when the browser can't reach the API at all (DNS failure, server
 * offline, CORS preflight rejection, etc.). These surface in the browser as
 * a generic `TypeError: Load failed` / `Failed to fetch`, which is useless
 * to show end users — we wrap them so the UI can render something helpful.
 */
export class ApiNetworkError extends Error {
  cause?: unknown;
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "ApiNetworkError";
    this.cause = cause;
  }
}

const getBaseUrl = () =>
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export async function apiFetch<T>(
  path: string,
  getToken: () => Promise<string | null>,
  options: ApiRequestOptions = {},
): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  const base = options.baseUrl ?? getBaseUrl();
  const url = `${base.replace(/\/$/, "")}/api/v1${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
      cache: "no-store",
    });
  } catch (error) {
    // Re-throw user-initiated aborts unchanged so callers can detect them.
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiNetworkError(
      "We couldn't reach the Proud Colab server. Check your internet connection and try again — if the problem persists, the service might be temporarily down.",
      error,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const payload: unknown = text ? safeJson(text) : undefined;

  if (!response.ok) {
    const message =
      extractErrorMessage(payload) || defaultStatusMessage(response.status);
    throw new ApiError(message, response.status, payload);
  }

  return payload as T;
}

/**
 * Pull a human-readable message out of a DRF error payload. DRF responses
 * come in a few shapes:
 *   - `{ "detail": "..." }`                              (most common)
 *   - `{ "field_name": ["error one", "error two"], ... }` (validation)
 *   - `{ "non_field_errors": ["..."] }`                  (validation)
 *   - A bare string (rare)
 */
function extractErrorMessage(payload: unknown): string | null {
  if (!payload) return null;
  if (typeof payload === "string") return humanizeBackendMessage(payload);
  if (typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;

  if (typeof record.detail === "string" && record.detail.trim()) {
    return humanizeBackendMessage(record.detail);
  }

  const fieldMessages: string[] = [];
  for (const [field, value] of Object.entries(record)) {
    if (field === "detail") continue;
    const messages = Array.isArray(value) ? value : [value];
    for (const raw of messages) {
      if (typeof raw !== "string" || !raw.trim()) continue;
      if (field === "non_field_errors") {
        fieldMessages.push(humanizeBackendMessage(raw));
      } else {
        fieldMessages.push(`${humanizeField(field)}: ${humanizeBackendMessage(raw)}`);
      }
    }
  }
  return fieldMessages.length > 0 ? fieldMessages.join(" ") : null;
}

/**
 * Smooth over a few backend messages that aren't user-friendly. Anything we
 * don't recognise is returned verbatim so we don't silently swallow real
 * server feedback.
 */
function humanizeBackendMessage(message: string): string {
  const trimmed = message.trim();
  if (/^Clerk authentication (failed|error)/i.test(trimmed)) {
    return "Your sign-in session is no longer valid. Please sign out and sign back in to continue.";
  }
  if (/Authentication credentials were not provided/i.test(trimmed)) {
    return "You need to be signed in to do that. Please sign in and try again.";
  }
  if (/CLERK_SECRET_KEY is not configured/i.test(trimmed)) {
    return "The server isn't fully configured yet. Please contact support.";
  }
  return trimmed;
}

function humanizeField(field: string): string {
  const spaced = field.replace(/[_-]+/g, " ").trim();
  if (!spaced) return field;
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function defaultStatusMessage(status: number): string {
  if (status === 400) {
    return "Some of the details look off. Please double-check the form and try again.";
  }
  if (status === 401) {
    return "Your session has expired. Please sign in again to continue.";
  }
  if (status === 403) {
    return "You don't have permission to do that. If this seems wrong, try signing out and back in.";
  }
  if (status === 404) {
    return "We couldn't find what you're looking for.";
  }
  if (status === 409) {
    return "That conflicts with something already saved. Refresh the page and try again.";
  }
  if (status === 413) {
    return "That file is too large to upload.";
  }
  if (status === 429) {
    return "You're doing that a bit too fast. Wait a moment and try again.";
  }
  if (status >= 500) {
    return "Something went wrong on our end. Please try again in a moment — we've been notified.";
  }
  return `The request failed (status ${status}). Please try again.`;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Translate any thrown error into a user-friendly sentence. Use this in UI
 * code (catch handlers, `useMutation` `onError`, etc.) so users see real
 * guidance instead of `Load failed` or raw stack traces.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof ApiNetworkError) return error.message;
  if (error instanceof DOMException && error.name === "AbortError") {
    return "The request was cancelled.";
  }
  if (error instanceof TypeError) {
    // Native fetch throws TypeError for network/CORS failures (e.g. Safari's
    // "Load failed"). Translate to something a human can act on.
    return "We couldn't reach the Proud Colab server. Check your internet connection and try again.";
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
}
