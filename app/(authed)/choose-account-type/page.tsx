"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";
import { Building2, UserRound } from "lucide-react";

import {
  FormError,
  OnboardingNav,
  OnboardingShell,
  OptionCard,
} from "@/components/onboarding/onboarding-shell";
import { useMe, usePatchMe } from "@/lib/api/hooks";
import { getApiErrorMessage } from "@/lib/api/fetcher";
import type { AccountType } from "@/lib/api/types";

export default function ChooseAccountTypePage() {
  const router = useRouter();
  const { data: me, isLoading } = useMe();
  const patchMe = usePatchMe();
  const { user } = useUser();

  const [selected, setSelected] = useState<AccountType | "">(
    me?.account_type ?? "",
  );
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && me?.account_type) {
      router.replace(
        me.account_type === "candidate"
          ? "/setup-profile"
          : "/setup-organization",
      );
    }
  }, [isLoading, me?.account_type, router]);

  const handleContinue = async () => {
    if (!selected) {
      setFormError(
        "Please choose whether you're joining as a candidate or organization.",
      );
      return;
    }

    setFormError(null);
    try {
      await patchMe.mutateAsync({ account_type: selected });
      router.push(
        selected === "candidate" ? "/setup-profile" : "/setup-organization",
      );
    } catch (error) {
      setFormError(
        getApiErrorMessage(
          error,
          "We couldn't save your account type. Please try again.",
        ),
      );
    }
  };

  if (isLoading || me?.account_type) {
    return (
      <OnboardingShell
        title="Welcome to Proud"
        subtitle="Let's get you set up."
        loading
      />
    );
  }

  return (
    <OnboardingShell
      wide
      title="Welcome to Proud"
      subtitle={
        user?.firstName
          ? `Hi ${user.firstName}, tell us how you'll be using Proud.`
          : "Tell us how you'll be using Proud."
      }
    >
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <OptionCard
          icon={UserRound}
          title="I'm a candidate looking for opportunities"
          description="Complete a short profile and go straight to the dashboard."
          selected={selected === "candidate"}
          onClick={() => setSelected("candidate")}
        />
        <OptionCard
          icon={Building2}
          title="I'm representing a company or organization"
          description="Answer a few questions, create your profile, and go through manual review."
          selected={selected === "organization"}
          onClick={() => setSelected("organization")}
        />
      </div>

      {formError ? (
        <div className="mt-4">
          <FormError message={formError} />
        </div>
      ) : null}

      <OnboardingNav
        onContinue={handleContinue}
        canContinue={Boolean(selected)}
        submitting={patchMe.isPending}
        continueLabel="Continue"
      />
    </OnboardingShell>
  );
}
