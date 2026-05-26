"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useOrganizationList, useUser } from "@clerk/nextjs";

import { OnboardingQuestionFlow } from "@/components/onboarding/onboarding-question-flow";
import { OnboardingShell } from "@/components/onboarding/onboarding-shell";
import { useApiFetch } from "@/lib/api/client";
import {
  useCreateOrganization,
  useDashboard,
  useMe,
  useOrganizations,
} from "@/lib/api/hooks";
import { getApiErrorMessage } from "@/lib/api/fetcher";
import { getClerkErrorMessage } from "@/lib/clerk-errors";
import {
  COMPANY_QUESTIONS,
  EMPTY_COMPANY_ANSWERS,
  type CompanyAnswers,
} from "@/lib/onboarding/constants";
import type { Organization } from "@/lib/api/types";
import { resolveOrgValidationStatus } from "@/lib/workspace/routes";

const POLL_ATTEMPTS = 8;
const POLL_INTERVAL_MS = 1500;

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function buildInitialAnswers(
  existingOrg: Organization | undefined,
  contactEmail: string,
): CompanyAnswers {
  if (!existingOrg) {
    return {
      ...EMPTY_COMPANY_ANSWERS,
      contact_email: contactEmail,
    };
  }

  return {
    contact_role: existingOrg.contact_role ?? "",
    company_size: existingOrg.company_size ?? "",
    industry: existingOrg.industry ?? "",
    culture_gaps: existingOrg.culture_gaps ?? [],
    workplace_improvements: existingOrg.workplace_improvements ?? [],
    brought_to_proud: existingOrg.brought_to_proud ?? "",
    respect_importance: existingOrg.respect_importance ?? "",
    referral_source: existingOrg.referral_source ?? "",
    proud_support_interest: existingOrg.proud_support_interest ?? "",
    company_name: existingOrg.company_name ?? "",
    website: existingOrg.website ?? "",
    contact_email: existingOrg.contact_email || contactEmail,
  };
}

function OrganizationOnboardingForm({
  existingOrg,
  contactEmail,
}: {
  existingOrg?: Organization;
  contactEmail: string;
}) {
  const router = useRouter();
  const apiFetch = useApiFetch();
  const { createOrganization, isLoaded } = useOrganizationList();
  const createOrganizationMutation = useCreateOrganization();
  const [answers, setAnswers] = useState<CompanyAnswers>(() =>
    buildInitialAnswers(existingOrg, contactEmail),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleComplete = async (payload: Record<string, string | string[]>) => {
    setFormError(null);
    setSubmitting(true);

    const orgPayload = {
      company_name: String(payload.company_name ?? "").trim(),
      industry: String(payload.industry ?? ""),
      company_size: String(payload.company_size ?? ""),
      website: String(payload.website ?? "").trim(),
      contact_email: String(payload.contact_email ?? "").trim(),
      contact_role: String(payload.contact_role ?? ""),
      culture_gaps: (payload.culture_gaps as string[]) ?? [],
      workplace_improvements: (payload.workplace_improvements as string[]) ?? [],
      brought_to_proud: String(payload.brought_to_proud ?? ""),
      respect_importance: String(payload.respect_importance ?? ""),
      referral_source: String(payload.referral_source ?? ""),
      proud_support_interest: String(payload.proud_support_interest ?? ""),
    };

    if (existingOrg) {
      try {
        await apiFetch<Organization>(`/organizations/${existingOrg.id}/`, {
          method: "PATCH",
          body: orgPayload,
        });
        await apiFetch<Organization>(
          `/organizations/${existingOrg.id}/complete-onboarding/`,
          {
            method: "POST",
            body: orgPayload,
          },
        );
        router.push("/validate-organization");
        return;
      } catch (error) {
        setFormError(
          getApiErrorMessage(
            error,
            "Could not finish updating your organization on the backend.",
          ),
        );
        setSubmitting(false);
        return;
      }
    }

    if (!isLoaded || !createOrganization) {
      setSubmitting(false);
      return;
    }

    let clerkOrgId: string | null = null;
    try {
      const created = await createOrganization({ name: orgPayload.company_name });
      clerkOrgId = created.id;
    } catch (error) {
      setFormError(
        getClerkErrorMessage(error) ??
          "We couldn't create your Clerk organization. Try a different name.",
      );
      setSubmitting(false);
      return;
    }

    let mirrored: Organization | null = null;

    for (let attempt = 0; attempt < POLL_ATTEMPTS; attempt += 1) {
      try {
        const orgs = await apiFetch<Organization[]>("/organizations/");
        mirrored =
          orgs.find((org) => org.clerk_organization_id === clerkOrgId) ?? null;
        if (mirrored) break;
      } catch {
        // Ignore transient errors and retry until POLL_ATTEMPTS exhausted.
      }
      await sleep(POLL_INTERVAL_MS);
    }

    try {
      if (!mirrored) {
        await createOrganizationMutation.mutateAsync(orgPayload);
      } else {
        await apiFetch<Organization>(`/organizations/${mirrored.id}/`, {
          method: "PATCH",
          body: orgPayload,
        });
        await apiFetch<Organization>(
          `/organizations/${mirrored.id}/complete-onboarding/`,
          {
            method: "POST",
            body: orgPayload,
          },
        );
      }
    } catch (error) {
      setFormError(
        getApiErrorMessage(
          error,
          "Could not finish creating the organization on the backend.",
        ),
      );
      setSubmitting(false);
      return;
    }

    router.push("/validate-organization");
  };

  return (
    <OnboardingQuestionFlow
      questions={COMPANY_QUESTIONS}
      answers={answers}
      onChange={(next) => setAnswers(next as CompanyAnswers)}
      onComplete={handleComplete}
      submitting={submitting}
      formError={formError}
    />
  );
}

export default function SetupOrganizationPage() {
  const router = useRouter();
  const { data: me, isLoading: meLoading } = useMe();
  const { data: dashboard, isLoading: dashboardLoading } = useDashboard();
  const { data: organizations, isLoading: organizationsLoading } =
    useOrganizations();
  const { user } = useUser();

  const contactEmail =
    user?.primaryEmailAddress?.emailAddress &&
    !user.primaryEmailAddress.emailAddress.endsWith("@placeholder.local")
      ? user.primaryEmailAddress.emailAddress
      : "";

  const isWrongAccountType = !meLoading && me?.account_type === "candidate";
  const isAlreadyComplete =
    !dashboardLoading &&
    dashboard?.has_organization === true &&
    Boolean(dashboard.onboarding_complete);
  const isRedirecting = isWrongAccountType || isAlreadyComplete;

  const validationStatus = resolveOrgValidationStatus(dashboard);

  useEffect(() => {
    if (isWrongAccountType) {
      router.replace("/setup-profile");
    }
    if (isAlreadyComplete && validationStatus === "pending") {
      router.replace("/validate-organization");
    }
    if (isAlreadyComplete && validationStatus === "rejected") {
      router.replace("/validation-rejected");
    }
    if (isAlreadyComplete && validationStatus === "validated") {
      router.replace("/dashboard");
    }
  }, [isWrongAccountType, isAlreadyComplete, validationStatus, router]);

  if (meLoading || dashboardLoading || organizationsLoading || isRedirecting) {
    return (
      <OnboardingShell
        title="Company onboarding"
        subtitle="To personalise your experience, we'd love to understand your company better."
        loading
      />
    );
  }

  const existingOrg = organizations?.[0];

  return (
    <OnboardingShell
      title="Company onboarding"
      subtitle="To personalise your experience, we'd love to understand your company better."
    >
      <OrganizationOnboardingForm
        key={existingOrg?.id ?? "new"}
        existingOrg={existingOrg}
        contactEmail={contactEmail}
      />
    </OnboardingShell>
  );
}
