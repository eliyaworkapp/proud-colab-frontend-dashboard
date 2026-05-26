"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";

import { SessionLoadingPage } from "@/components/session/session-loading-page";
import { useDashboard, useMe, useMyProfile } from "@/lib/api/hooks";
import type { AccountType } from "@/lib/api/types";
import {
  ROUTES,
  type AppRoute,
  isOnboardingRoute,
  resolveHomeRoute,
  resolveOrgValidationStatus,
} from "@/lib/workspace/routes";

interface RedirectResolution {
  destination: AppRoute;
  allowed: ReadonlyArray<AppRoute>;
}

function resolveRedirect(args: {
  pathname: string;
  accountType: AccountType | undefined;
  candidateOnboardingComplete: boolean;
  hasOrganization: boolean;
  orgOnboardingComplete: boolean;
  validationStatus?: ReturnType<typeof resolveOrgValidationStatus>;
}): RedirectResolution | null {
  const {
    pathname,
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

    const home = resolveHomeRoute({
      accountType,
      candidateOnboardingComplete,
    });

    if (home && isOnboardingRoute(pathname)) {
      return {
        destination: home,
        allowed: [home, ROUTES.dashboard, ROUTES.coursesOverview],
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

    const home =
      resolveHomeRoute({
        accountType,
        candidateOnboardingComplete,
        validationStatus,
      }) ?? ROUTES.validateOrganization;

    if (isOnboardingRoute(pathname)) {
      return {
        destination: home,
        allowed: [home],
      };
    }

    if (pathname === ROUTES.dashboard && home !== ROUTES.dashboard) {
      return {
        destination: home,
        allowed: [home],
      };
    }

    return null;
  }

  return null;
}

function useSessionBootstrapReady() {
  const meQuery = useMe();
  const profileQuery = useMyProfile();
  const dashboardQuery = useDashboard();

  const accountType = meQuery.data?.account_type;

  const meReady = meQuery.isSuccess;
  const profileReady =
    accountType === "candidate" ? profileQuery.isSuccess : true;
  const dashboardReady =
    accountType === "organization" ? dashboardQuery.isSuccess : true;

  const ready = meReady && profileReady && dashboardReady;

  const hasError =
    meQuery.isError ||
    (accountType === "candidate" && profileQuery.isError) ||
    (accountType === "organization" && dashboardQuery.isError);

  return {
    ready: ready || hasError,
    meQuery,
    profileQuery,
    dashboardQuery,
  };
}

export default function AuthedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const { ready, meQuery, profileQuery, dashboardQuery } =
    useSessionBootstrapReady();

  const resolution = useMemo<RedirectResolution | null>(() => {
    if (!ready) return null;

    if (
      meQuery.isError ||
      (meQuery.data?.account_type === "candidate" && profileQuery.isError) ||
      (meQuery.data?.account_type === "organization" && dashboardQuery.isError)
    ) {
      return null;
    }

    const accountType = meQuery.data?.account_type;
    const dashboard = dashboardQuery.data;

    return resolveRedirect({
      pathname,
      accountType,
      candidateOnboardingComplete: Boolean(
        profileQuery.data?.onboarding_completed_at,
      ),
      hasOrganization: dashboard?.has_organization === true,
      orgOnboardingComplete:
        dashboard?.has_organization === true
          ? Boolean(dashboard.onboarding_complete)
          : false,
      validationStatus: resolveOrgValidationStatus(dashboard),
    });
  }, [ready, pathname, meQuery, profileQuery, dashboardQuery]);

  const shouldRedirect =
    resolution !== null &&
    pathname !== resolution.destination &&
    !resolution.allowed.includes(pathname as AppRoute);

  useEffect(() => {
    if (!resolution || !shouldRedirect) return;
    router.replace(resolution.destination);
  }, [resolution, shouldRedirect, router]);

  if (!ready || shouldRedirect) {
    return (
      <SessionLoadingPage
        message={
          shouldRedirect
            ? "Taking you to the right place…"
            : "Just a moment while we line things up…"
        }
      />
    );
  }

  return <>{children}</>;
}
