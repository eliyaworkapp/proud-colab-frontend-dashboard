"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo } from "react";

import { WorkspaceLoadingPage } from "@/components/session/session-loading-page";
import { Button } from "@/components/ui/button";
import { useDashboard, useMe, useMyProfile } from "@/lib/api/hooks";
import {
  ROUTES,
  canAccessWorkspaceRoute,
  resolveHomeRoute,
  resolveOrgValidationStatus,
} from "@/lib/workspace/routes";

interface WorkspaceRouteGuardProps {
  notFound: () => void;
  redirect: (href: string) => void;
  children: React.ReactNode;
}

function useWorkspaceBootstrapReady() {
  const meQuery = useMe();
  const profileQuery = useMyProfile();
  const dashboardQuery = useDashboard();

  const accountType = meQuery.data?.account_type;

  const meReady = meQuery.isSuccess;
  const profileReady =
    accountType === "candidate" ? profileQuery.isSuccess : true;
  const dashboardReady =
    accountType === "organization" ? dashboardQuery.isSuccess : true;

  return {
    ready: meReady && profileReady && dashboardReady,
    meQuery,
    profileQuery,
    dashboardQuery,
  };
}

export function WorkspaceRouteGuard({
  notFound,
  redirect,
  children,
}: WorkspaceRouteGuardProps) {
  const pathname = usePathname();
  const { ready, meQuery, profileQuery, dashboardQuery } =
    useWorkspaceBootstrapReady();

  const accessContext = useMemo(() => {
    const accountType = meQuery.data?.account_type;
    const validationStatus = resolveOrgValidationStatus(dashboardQuery.data);
    const homeRoute = resolveHomeRoute({
      accountType,
      candidateOnboardingComplete: Boolean(
        profileQuery.data?.onboarding_completed_at,
      ),
      validationStatus,
    });

    return {
      accountType,
      validationStatus,
      homeRoute,
      canAccess: canAccessWorkspaceRoute({
        pathname,
        accountType,
        validationStatus,
      }),
    };
  }, [meQuery.data, profileQuery.data, dashboardQuery.data, pathname]);

  const shouldRedirectToHome =
    ready &&
    pathname === ROUTES.dashboard &&
    accessContext.homeRoute !== null &&
    accessContext.homeRoute !== ROUTES.dashboard;

  const shouldNotFound = ready && !accessContext.canAccess;

  useEffect(() => {
    if (!ready || !accessContext.homeRoute) return;

    if (shouldRedirectToHome) {
      redirect(accessContext.homeRoute);
      return;
    }

    if (shouldNotFound) {
      notFound();
    }
  }, [
    ready,
    accessContext.homeRoute,
    shouldRedirectToHome,
    shouldNotFound,
    redirect,
    notFound,
  ]);

  if (!ready || shouldRedirectToHome || shouldNotFound) {
    return (
      <WorkspaceLoadingPage
        message={
          shouldRedirectToHome
            ? "Taking you to the right place…"
            : shouldNotFound
              ? "Checking access…"
              : "Loading your workspace…"
        }
      />
    );
  }

  return children;
}

export function WorkspaceNotFound({
  homeRoute,
}: {
  homeRoute: string | null;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-neutral-500 uppercase">
        404
      </p>
      <h1 className="mt-3 text-2xl font-medium text-neutral-900">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-neutral-600">
        This page doesn&apos;t exist or isn&apos;t available on your account.
      </p>
      {homeRoute ? (
        <Button
          render={<Link href={homeRoute} />}
          className="mt-8 bg-proud-navy text-white hover:bg-proud-navy-hover"
        >
          Go home
        </Button>
      ) : null}
    </div>
  );
}

export function useWorkspaceHomeRoute(): string | null {
  const meQuery = useMe();
  const profileQuery = useMyProfile();
  const dashboardQuery = useDashboard();

  return useMemo(() => {
    if (!meQuery.isSuccess) return null;

    if (meQuery.data.account_type === "candidate" && !profileQuery.isSuccess) {
      return null;
    }

    if (
      meQuery.data.account_type === "organization" &&
      !dashboardQuery.isSuccess
    ) {
      return null;
    }

    return resolveHomeRoute({
      accountType: meQuery.data?.account_type,
      candidateOnboardingComplete: Boolean(
        profileQuery.data?.onboarding_completed_at,
      ),
      validationStatus: resolveOrgValidationStatus(dashboardQuery.data),
    });
  }, [meQuery.data, meQuery.isSuccess, profileQuery.data, profileQuery.isSuccess, dashboardQuery.data, dashboardQuery.isSuccess]);
}
