export const ACCEPT_INVITE_PATH = "/accept-invite";

const PENDING_INVITE_KEY = "proudcolab:pending-invite";
const INVITE_QUESTIONNAIRE_KEY = "proudcolab:invite-questionnaire-complete";

/** Only the invite decision page is allowed as a post-auth return path. */
export function acceptInviteReturnPath(
  next: string | null | undefined,
): typeof ACCEPT_INVITE_PATH | null {
  return next === ACCEPT_INVITE_PATH ? ACCEPT_INVITE_PATH : null;
}

function inviteStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function markPendingInvite() {
  inviteStorage()?.setItem(PENDING_INVITE_KEY, "1");
}

export function hasPendingInvite() {
  return inviteStorage()?.getItem(PENDING_INVITE_KEY) === "1";
}

export function markInviteQuestionnaireComplete() {
  inviteStorage()?.setItem(INVITE_QUESTIONNAIRE_KEY, "1");
}

export function isInviteQuestionnaireComplete() {
  return inviteStorage()?.getItem(INVITE_QUESTIONNAIRE_KEY) === "1";
}

export function clearPendingInvite() {
  const storage = inviteStorage();
  storage?.removeItem(PENDING_INVITE_KEY);
  storage?.removeItem(INVITE_QUESTIONNAIRE_KEY);
}
