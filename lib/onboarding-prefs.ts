/**
 * Browser-local onboarding preferences, keyed by Clerk user id.
 *
 * Stored in `localStorage` only — the goal is "remember this choice on this
 * browser" without persisting it to the backend. Keying by user id means a
 * different account signing in on the same browser starts with a clean slate.
 */

const ORG_SKIP_KEY = (userId: string) =>
  `proudcolab:onboarding:org-skipped:${userId}`;

function safeLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getOrgSetupSkipped(userId: string | null | undefined): boolean {
  if (!userId) return false;
  const storage = safeLocalStorage();
  if (!storage) return false;
  try {
    return storage.getItem(ORG_SKIP_KEY(userId)) === "1";
  } catch {
    return false;
  }
}

export function setOrgSetupSkipped(userId: string, value: boolean): void {
  const storage = safeLocalStorage();
  if (!storage) return;
  try {
    if (value) {
      storage.setItem(ORG_SKIP_KEY(userId), "1");
    } else {
      storage.removeItem(ORG_SKIP_KEY(userId));
    }
  } catch {
    // localStorage may be unavailable (private mode, quota, etc.) — ignore.
  }
}
