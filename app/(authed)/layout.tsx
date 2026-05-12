"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";

import { useUser } from "@clerk/nextjs";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import { useDashboard, useMyProfile } from "@/lib/api/hooks";
import { getOrgSetupSkipped } from "@/lib/onboarding-prefs";
import type { CandidateProfile } from "@/lib/api/types";

const ROUTES = {
  setupProfile: "/setup-profile",
  profileComplete: "/profile-complete",
  setupOrganization: "/setup-organization",
  validateOrganization: "/validate-organization",
  dashboard: "/dashboard",
} as const;

type Route = (typeof ROUTES)[keyof typeof ROUTES];

function isProfileIncomplete(profile: CandidateProfile | undefined): boolean {
  if (!profile) return true;
  return (
    !profile.first_name?.trim() ||
    !profile.last_name?.trim() ||
    !profile.experience_level?.trim()
  );
}

interface RedirectResolution {
  destination: Route;
  allowed: ReadonlyArray<Route>;
}

function resolveRedirect(args: {
  profileIncomplete: boolean;
  hasOrganization: boolean;
  orgSkipSaved: boolean;
}): RedirectResolution | null {
  const { profileIncomplete, hasOrganization, orgSkipSaved } = args;

  if (profileIncomplete) {
    return {
      destination: ROUTES.setupProfile,
      allowed: [ROUTES.setupProfile],
    };
  }

  if (!hasOrganization && !orgSkipSaved) {
    return {
      destination: ROUTES.setupOrganization,
      allowed: [
        ROUTES.setupOrganization,
        ROUTES.profileComplete,
        ROUTES.dashboard,
      ],
    };
  }

  return null;
}

export default function AuthedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoaded: userLoaded } = useUser();

  const profileQuery = useMyProfile();
  const dashboardQuery = useDashboard();

  // Treat "settled" as either loaded successfully or failed — TanStack flips
  // `isLoading` to false in both cases. We just need to know we have an answer.
  const profileSettled = !profileQuery.isLoading;
  const dashboardSettled = !dashboardQuery.isLoading;
  const ready = userLoaded && profileSettled && dashboardSettled;

  const resolution = useMemo<RedirectResolution | null>(() => {
    if (!ready || !user) return null;
    return resolveRedirect({
      profileIncomplete: isProfileIncomplete(profileQuery.data),
      hasOrganization: dashboardQuery.data?.has_organization === true,
      orgSkipSaved: getOrgSetupSkipped(user.id),
    });
  }, [ready, user, profileQuery.data, dashboardQuery.data]);

  const shouldRedirect =
    resolution !== null &&
    pathname !== resolution.destination &&
    !resolution.allowed.includes(pathname as Route);

  useEffect(() => {
    if (!resolution || !shouldRedirect) return;
    router.replace(resolution.destination);
  }, [resolution, shouldRedirect, router]);

  if (!ready || shouldRedirect) {
    return <OnboardingLoadingShell />;
  }

  return <>{children}</>;
}

function OnboardingLoadingShell() {
  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center text-center">
        <ProudColabLogo className="mb-7" />
        <section className="w-full rounded-[26px] bg-white px-6 py-8 shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-9">
          <div className="mx-auto size-3 animate-pulse rounded-full bg-[#213C50]" />
          <p className="mt-5 text-sm text-[#7A8591]">
            Just a moment while we line things up…
          </p>
        </section>
      </div>
    </main>
  );
}
