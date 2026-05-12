"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback } from "react";
import { apiFetch, type ApiRequestOptions } from "./fetcher";

/**
 * Returns a memoised `apiFetch` bound to the current Clerk session token.
 * Used by all client-side TanStack Query hooks in `lib/api/hooks.ts`.
 */
export function useApiFetch() {
  const { getToken } = useAuth();
  return useCallback(
    <T>(path: string, options?: ApiRequestOptions) =>
      apiFetch<T>(path, () => getToken(), options),
    [getToken],
  );
}
