const PLACEHOLDER_EMAIL_SUFFIX = "@placeholder.local";

export function isPlaceholderEmail(email: string | null | undefined): boolean {
  if (!email) return true;
  return email.endsWith(PLACEHOLDER_EMAIL_SUFFIX);
}

export function resolveAccountEmail(args: {
  meEmail?: string | null;
  clerkPrimaryEmail?: string | null;
  clerkEmailAddresses?: ReadonlyArray<{ emailAddress: string }> | null;
}): string | null {
  const candidates = [
    args.meEmail,
    args.clerkPrimaryEmail,
    ...(args.clerkEmailAddresses?.map((entry) => entry.emailAddress) ?? []),
  ];

  for (const email of candidates) {
    if (email && !isPlaceholderEmail(email)) {
      return email;
    }
  }

  return null;
}
