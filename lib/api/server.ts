import "server-only";

import { auth } from "@clerk/nextjs/server";
import { apiFetch, type ApiRequestOptions } from "./fetcher";

/**
 * Server-side `apiFetch` wrapper for Server Components, Route Handlers, and
 * Server Actions. Reads the Clerk session token via `auth().getToken()`.
 */
export async function serverApiFetch<T>(
  path: string,
  options?: ApiRequestOptions,
): Promise<T> {
  const { getToken } = await auth();
  return apiFetch<T>(path, () => getToken(), options);
}
