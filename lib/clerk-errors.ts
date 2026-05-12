import { isClerkAPIResponseError, isClerkRuntimeError } from "@clerk/nextjs/errors";

/**
 * Pulls the first user-facing message off the kinds of error objects the
 * Clerk Future/Signal hooks return (`{ error: ClerkError | null }`), thrown
 * `ClerkAPIResponseError`s, or generic `Error`s.
 */
export function getClerkErrorMessage(error: unknown): string | null {
  if (!error) return null;
  if (isClerkAPIResponseError(error)) {
    return error.errors[0]?.longMessage ?? error.errors[0]?.message ?? null;
  }
  if (isClerkRuntimeError(error)) {
    return error.message ?? null;
  }
  if (typeof error === "object" && error !== null) {
    const maybe = error as { longMessage?: string; message?: string };
    if (maybe.longMessage) return maybe.longMessage;
    if (maybe.message) return maybe.message;
  }
  if (typeof error === "string") return error;
  return null;
}
