"use client";

import { useUser } from "@clerk/nextjs";

import { useMe, useMyProfile } from "@/lib/api/hooks";
import { resolveAccountEmail } from "@/lib/workspace/account-display";

export function useWelcomeName(): string | null {
  const { user } = useUser();
  const { data: me } = useMe();
  const { data: profile } = useMyProfile();

  const name = [profile?.first_name, profile?.last_name]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");

  if (name) return name;

  const email = resolveAccountEmail({
    meEmail: me?.email,
    clerkPrimaryEmail: user?.primaryEmailAddress?.emailAddress,
    clerkEmailAddresses: user?.emailAddresses,
  });

  return email;
}
