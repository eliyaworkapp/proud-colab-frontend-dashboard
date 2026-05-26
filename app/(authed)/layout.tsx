"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import { useDashboard, useMe, useMyProfile } from "@/lib/api/hooks";
import type { AccountType } from "@/lib/api/types";

const ROUTES = {
  chooseAccountType: "/choose-account-type",
  setupProfile: "/setup-profile",
  setupOrganization: "/setup-organization",
  validateOrganization: "/validate-organization",
  dashboard: "/dashboard",
} as const;

type Route = (typeof ROUTES)[keyof typeof ROUTES];

interface RedirectResolution {
  destination: Route;
  allowed: ReadonlyArray<Route>;
}

function resolveRedirect(args: {
  accountType: AccountType | undefined;
  candidateOnboardingComplete: boolean;
  hasOrganization: boolean;
  orgOnboardingComplete: boolean;
  validationStatus?: string;
}): RedirectResolution | null {
  const {
    accountType,
    candidateOnboardingComplete,
    hasOrganization,
    orgOnboardingComplete,
    validationStatus,
  } = args;

  if (!accountType) {
    return {
      destination: ROUTES.chooseAccountType,
      allowed: [ROUTES.chooseAccountType],
    };
  }

  if (accountType === "candidate") {
    if (!candidateOnboardingComplete) {
      return {
        destination: ROUTES.setupProfile,
        allowed: [ROUTES.setupProfile],
      };
    }
    return null;
  }

  if (accountType === "organization") {
    if (!hasOrganization || !orgOnboardingComplete) {
      return {
        destination: ROUTES.setupOrganization,
        allowed: [ROUTES.setupOrganization],
      };
    }

    if (hasOrganization && validationStatus === "pending") {
      return {
        destination: ROUTES.validateOrganization,
        allowed: [ROUTES.validateOrganization, ROUTES.dashboard],
      };
    }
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

  const meQuery = useMe();
  const profileQuery = useMyProfile();
  const dashboardQuery = useDashboard();

  const meSettled = !meQuery.isLoading;
  const profileSettled = !profileQuery.isLoading;
  const dashboardSettled = !dashboardQuery.isLoading;
  const ready = meSettled && profileSettled && dashboardSettled;

  const resolution = useMemo<RedirectResolution | null>(() => {
    if (!ready) return null;

    const accountType = meQuery.data?.account_type;
    const dashboard = dashboardQuery.data;

    return resolveRedirect({
      accountType,
      candidateOnboardingComplete: Boolean(
        profileQuery.data?.onboarding_completed_at,
      ),
      hasOrganization: dashboard?.has_organization === true,
      orgOnboardingComplete:
        dashboard?.has_organization === true
          ? Boolean(dashboard.onboarding_complete)
          : false,
      validationStatus:
        dashboard?.has_organization === true
          ? dashboard.validation_status
          : undefined,
    });
  }, [ready, meQuery.data, profileQuery.data, dashboardQuery.data]);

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
