"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";

import { OnboardingQuestionFlow } from "@/components/onboarding/onboarding-question-flow";
import { OnboardingShell } from "@/components/onboarding/onboarding-shell";
import {
  useCompleteCandidateOnboarding,
  useMe,
  useMyProfile,
} from "@/lib/api/hooks";
import { getApiErrorMessage } from "@/lib/api/fetcher";
import type { CandidateProfile } from "@/lib/api/types";
import {
  CANDIDATE_QUESTIONS,
  type CandidateAnswers,
} from "@/lib/onboarding/constants";

function profileToAnswers(
  profile: CandidateProfile | null | undefined,
  clerkFirstName?: string | null,
  clerkLastName?: string | null,
): CandidateAnswers {
  return {
    first_name: profile?.first_name || clerkFirstName || "",
    last_name: profile?.last_name || clerkLastName || "",
    career_journey: profile?.career_journey ?? "",
    opportunity_types: profile?.opportunity_types ?? [],
    interested_industries: profile?.interested_industries ?? [],
    workplace_priorities: profile?.workplace_priorities ?? [],
    recruitment_challenges: profile?.recruitment_challenges ?? [],
    support_needs: profile?.support_needs ?? [],
    privacy_comfort_level: profile?.privacy_comfort_level ?? "",
    brought_to_proud: profile?.brought_to_proud ?? "",
    coaching_interest: profile?.coaching_interest ?? "",
    identity_tags: profile?.identity_tags ?? [],
  };
}

function CandidateOnboardingForm({
  initialProfile,
  clerkFirstName,
  clerkLastName,
}: {
  initialProfile: CandidateProfile | null;
  clerkFirstName?: string | null;
  clerkLastName?: string | null;
}) {
  const router = useRouter();
  const completeOnboarding = useCompleteCandidateOnboarding();
  const { user } = useUser();
  const [answers, setAnswers] = useState<CandidateAnswers>(() =>
    profileToAnswers(initialProfile, clerkFirstName, clerkLastName),
  );
  const [formError, setFormError] = useState<string | null>(null);

  const handleComplete = async (payload: Record<string, string | string[]>) => {
    setFormError(null);
    try {
      await completeOnboarding.mutateAsync({
        first_name: String(payload.first_name ?? "").trim(),
        last_name: String(payload.last_name ?? "").trim(),
        career_journey: String(payload.career_journey ?? ""),
        opportunity_types: (payload.opportunity_types as string[]) ?? [],
        interested_industries: (payload.interested_industries as string[]) ?? [],
        workplace_priorities: (payload.workplace_priorities as string[]) ?? [],
        recruitment_challenges:
          (payload.recruitment_challenges as string[]) ?? [],
        support_needs: (payload.support_needs as string[]) ?? [],
        privacy_comfort_level: String(payload.privacy_comfort_level ?? ""),
        brought_to_proud: String(payload.brought_to_proud ?? ""),
        coaching_interest: String(payload.coaching_interest ?? ""),
        identity_tags: (payload.identity_tags as string[]) ?? [],
      });

      if (user) {
        try {
          await user.update({
            firstName: String(payload.first_name ?? "").trim(),
            lastName: String(payload.last_name ?? "").trim(),
          });
        } catch (clerkError) {
          console.warn("Failed to mirror profile name to Clerk user", clerkError);
        }
      }

      router.push("/dashboard");
    } catch (error) {
      setFormError(
        getApiErrorMessage(
          error,
          "We couldn't save your onboarding answers. Please try again.",
        ),
      );
    }
  };

  return (
    <OnboardingQuestionFlow
      questions={CANDIDATE_QUESTIONS}
      answers={answers}
      onChange={(next) => setAnswers(next as CandidateAnswers)}
      onComplete={handleComplete}
      submitting={completeOnboarding.isPending}
      formError={formError}
    />
  );
}

export default function SetupProfilePage() {
  const router = useRouter();
  const { data: me, isLoading: meLoading } = useMe();
  const { data: profile, isLoading: profileLoading } = useMyProfile();
  const { user } = useUser();

  const isWrongAccountType = !meLoading && me?.account_type === "organization";
  const isAlreadyComplete =
    !profileLoading && Boolean(profile?.onboarding_completed_at);
  const isRedirecting = isWrongAccountType || isAlreadyComplete;

  useEffect(() => {
    if (isWrongAccountType) {
      router.replace("/setup-organization");
    }
    if (isAlreadyComplete) {
      router.replace("/dashboard");
    }
  }, [isWrongAccountType, isAlreadyComplete, router]);

  if (meLoading || profileLoading || isRedirecting) {
    return (
      <OnboardingShell
        title="Candidate onboarding"
        subtitle="Let's help you find opportunities where you can truly be yourself."
        loading
      />
    );
  }

  return (
    <OnboardingShell
      title="Candidate onboarding"
      subtitle="Let's help you find opportunities where you can truly be yourself."
    >
      <CandidateOnboardingForm
        key={profile?.id ?? "new"}
        initialProfile={profile ?? null}
        clerkFirstName={user?.firstName}
        clerkLastName={user?.lastName}
      />
    </OnboardingShell>
  );
}
