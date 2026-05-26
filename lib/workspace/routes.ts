import type {
  AccountType,
  OrganizationValidationStatus,
} from "@/lib/api/types";

export const ROUTES = {
  chooseAccountType: "/choose-account-type",
  setupProfile: "/setup-profile",
  setupOrganization: "/setup-organization",
  profileComplete: "/profile-complete",
  dashboard: "/dashboard",
  validateOrganization: "/validate-organization",
  validationRejected: "/validation-rejected",
  coursesOverview: "/courses/overview",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

export const ONBOARDING_ROUTES: readonly AppRoute[] = [
  ROUTES.chooseAccountType,
  ROUTES.setupProfile,
  ROUTES.setupOrganization,
  ROUTES.profileComplete,
];

const CANDIDATE_WORKSPACE_ROUTES: readonly AppRoute[] = [
  ROUTES.dashboard,
  ROUTES.coursesOverview,
];

const ORG_WORKSPACE_ROUTES: Record<
  OrganizationValidationStatus,
  readonly AppRoute[]
> = {
  pending: [ROUTES.validateOrganization],
  validated: [ROUTES.dashboard],
  rejected: [ROUTES.validationRejected],
};

export function isWorkspaceRoute(pathname: string): boolean {
  return (
    pathname === ROUTES.dashboard ||
    pathname === ROUTES.validateOrganization ||
    pathname === ROUTES.validationRejected ||
    pathname.startsWith("/courses/")
  );
}

export function resolveOrgValidationStatus(
  dashboard: {
    has_organization?: boolean;
    validation_status?: OrganizationValidationStatus;
  } | null | undefined,
): OrganizationValidationStatus | undefined {
  if (dashboard?.has_organization !== true) return undefined;
  return dashboard.validation_status;
}

export function resolveHomeRoute(args: {
  accountType: AccountType | undefined;
  candidateOnboardingComplete: boolean;
  validationStatus?: OrganizationValidationStatus;
}): AppRoute | null {
  const { accountType, candidateOnboardingComplete, validationStatus } = args;

  if (!accountType) return ROUTES.chooseAccountType;

  if (accountType === "candidate") {
    if (!candidateOnboardingComplete) return ROUTES.setupProfile;
    return ROUTES.coursesOverview;
  }

  if (accountType === "organization") {
    switch (validationStatus) {
      case "validated":
        return ROUTES.dashboard;
      case "rejected":
        return ROUTES.validationRejected;
      case "pending":
      default:
        return ROUTES.validateOrganization;
    }
  }

  return null;
}

export function getAllowedWorkspaceRoutes(args: {
  accountType: AccountType | undefined;
  validationStatus?: OrganizationValidationStatus;
}): readonly AppRoute[] {
  const { accountType, validationStatus } = args;

  if (accountType === "candidate") {
    return CANDIDATE_WORKSPACE_ROUTES;
  }

  if (accountType === "organization" && validationStatus) {
    return ORG_WORKSPACE_ROUTES[validationStatus];
  }

  return [];
}

export function canAccessWorkspaceRoute(args: {
  pathname: string;
  accountType: AccountType | undefined;
  validationStatus?: OrganizationValidationStatus;
}): boolean {
  const { pathname, accountType, validationStatus } = args;

  if (accountType === "candidate") {
    return CANDIDATE_WORKSPACE_ROUTES.includes(pathname as AppRoute);
  }

  if (accountType === "organization" && validationStatus) {
    return ORG_WORKSPACE_ROUTES[validationStatus].includes(pathname as AppRoute);
  }

  return false;
}

export function isOnboardingRoute(pathname: string): boolean {
  return ONBOARDING_ROUTES.includes(pathname as AppRoute);
}
