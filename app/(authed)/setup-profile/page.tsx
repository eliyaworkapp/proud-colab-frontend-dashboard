"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useUser } from "@clerk/nextjs";
import { ChevronDown, CircleHelp } from "lucide-react";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import { useMyProfile, usePatchMyProfile } from "@/lib/api/hooks";
import { getApiErrorMessage } from "@/lib/api/fetcher";
import type { CandidateProfile } from "@/lib/api/types";
import { ProfileUploadDropzone } from "./profile-upload-dropzone";

export default function SetupProfilePage() {
  const { data: profile, isLoading: profileLoading } = useMyProfile();

  if (profileLoading) {
    return <SetupProfileShell loading />;
  }

  return <SetupProfileForm key={profile?.id ?? "new"} initialProfile={profile ?? null} />;
}

function SetupProfileForm({
  initialProfile,
}: {
  initialProfile: CandidateProfile | null;
}) {
  const router = useRouter();
  const patchProfile = usePatchMyProfile();
  const { user } = useUser();

  const [firstName, setFirstName] = useState(initialProfile?.first_name ?? "");
  const [lastName, setLastName] = useState(initialProfile?.last_name ?? "");
  const [experienceLevel, setExperienceLevel] = useState(
    initialProfile?.experience_level ?? "",
  );
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    try {
      await patchProfile.mutateAsync({
        first_name: trimmedFirstName,
        last_name: trimmedLastName,
        experience_level: experienceLevel,
      });

      // Clerk seeds new accounts with an auto-generated handle (and our
      // backend stamps a `@placeholder.local` email when the JWT lacks
      // one). Mirror the canonical name onto the Clerk user so any UI
      // that reads from Clerk no longer surfaces those placeholders.
      // Failure here shouldn't block the flow — the backend profile is
      // the source of truth.
      if (user) {
        try {
          await user.update({
            firstName: trimmedFirstName,
            lastName: trimmedLastName,
          });
        } catch (clerkError) {
          console.warn(
            "Failed to mirror profile name to Clerk user",
            clerkError,
          );
        }
      }

      router.push("/profile-complete");
    } catch (error) {
      setFormError(
        getApiErrorMessage(
          error,
          "We couldn't save your profile. Please try again in a moment.",
        ),
      );
    }
  };

  const submitting = patchProfile.isPending;
  const canContinue =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    experienceLevel.length > 0;

  return (
    <SetupProfileShell>
      <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="firstName"
              className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
            >
              First name
            </label>
            <input
              id="firstName"
              type="text"
              required
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder="Enter first name"
              className="h-12 w-full rounded-full border border-[#E5E9EF] px-4 text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB] focus:border-[#C8D0DA]"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="lastName"
              className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
            >
              Last name
            </label>
            <input
              id="lastName"
              type="text"
              required
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              placeholder="Enter last name"
              className="h-12 w-full rounded-full border border-[#E5E9EF] px-4 text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB] focus:border-[#C8D0DA]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="experienceLevel"
            className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
          >
            Experience level
          </label>
          <div className="relative max-w-56">
            <select
              id="experienceLevel"
              required
              value={experienceLevel}
              onChange={(event) => setExperienceLevel(event.target.value)}
              className="h-12 w-full appearance-none rounded-full border border-[#E5E9EF] bg-white px-4 pr-10 text-sm text-[#56606B] outline-none focus:border-[#C8D0DA]"
            >
              <option value="" disabled>
                Select level
              </option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#8A95A1]" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]">
            Resume upload
          </label>
          <ProfileUploadDropzone />
          <p className="text-[12px] text-[#8A95A1]">
            Resume uploads are coming soon — your file selection isn&apos;t saved
            yet.
          </p>
        </div>

        {formError ? (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-2xl border border-[#F4C7BF] bg-[#FFF1ED] px-4 py-3 text-sm text-[#B23A2B]"
          >
            <p className="font-semibold">We couldn&apos;t save your profile</p>
            <p className="mt-1 text-[#8C3023]">{formError}</p>
          </div>
        ) : null}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            className="text-base font-medium text-[#C7CDD6]"
            disabled
          >
            Back
          </button>

          <button
            type="submit"
            disabled={!canContinue || submitting}
            className="inline-flex h-12 items-center justify-center rounded-full bg-[#213C50] px-8 text-sm font-semibold text-white shadow-[0_12px_25px_rgba(33,60,80,0.2)] transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
          >
            {submitting ? "Saving…" : "Continue"}
          </button>
        </div>
      </form>
    </SetupProfileShell>
  );
}

function SetupProfileShell({
  children,
  loading,
}: {
  children?: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-6 text-[#213C50] sm:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col">
        <header className="flex items-center justify-between">
          <ProudColabLogo variant="header" />

          <Link
            href="#"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#6D6252] hover:text-[#213C50]"
          >
            Need help?
            <CircleHelp className="size-4" />
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center py-8">
          <section className="w-full max-w-2xl rounded-[26px] bg-white px-8 py-8 shadow-[0_20px_70px_rgba(33,60,80,0.14)] sm:px-9 sm:py-9">
            <h1 className="text-[2.125rem] font-semibold tracking-[-0.04em] text-[#2F3743]">
              Set up your profile
            </h1>
            <p className="mt-1 text-[16px] text-[#7A8591]">
              Tell us a bit about yourself so we can personalize your dashboard.
            </p>

            {loading ? (
              <p className="mt-8 text-sm text-[#7A8591]">Loading your profile…</p>
            ) : (
              children
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
