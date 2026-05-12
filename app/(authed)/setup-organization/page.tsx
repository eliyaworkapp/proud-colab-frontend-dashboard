"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useOrganizationList, useUser } from "@clerk/nextjs";
import {
  ArrowRight,
  AtSign,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  CircleHelp,
  Globe,
  Users,
} from "lucide-react";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import { useApiFetch } from "@/lib/api/client";
import { useCreateOrganization } from "@/lib/api/hooks";
import { getClerkErrorMessage } from "@/lib/clerk-errors";
import { setOrgSetupSkipped } from "@/lib/onboarding-prefs";
import type { Organization } from "@/lib/api/types";

const POLL_ATTEMPTS = 8;
const POLL_INTERVAL_MS = 1500;

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export default function SetupOrganizationPage() {
  const router = useRouter();
  const apiFetch = useApiFetch();
  const { createOrganization, isLoaded } = useOrganizationList();
  const createOrganizationMutation = useCreateOrganization();
  const { user } = useUser();

  const handleSkip = () => {
    if (user?.id) setOrgSetupSkipped(user.id, true);
    router.push("/dashboard");
  };

  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [website, setWebsite] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLoaded || !createOrganization) return;
    setFormError(null);
    setSubmitting(true);

    let clerkOrgId: string | null = null;
    try {
      const created = await createOrganization({ name: companyName });
      clerkOrgId = created.id;
    } catch (error) {
      setFormError(
        getClerkErrorMessage(error) ??
          "We couldn't create your Clerk organization. Try a different name.",
      );
      setSubmitting(false);
      return;
    }

    const extras = {
      industry,
      company_size: companySize,
      website,
      contact_email: contactEmail,
    };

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

    if (!mirrored) {
      try {
        mirrored = await createOrganizationMutation.mutateAsync({
          company_name: companyName,
          ...extras,
        });
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Could not finish creating the organization on the backend.";
        setFormError(
          `${message} Make sure CLERK_WEBHOOK_SIGNING_SECRET is configured and that webhooks are forwarded to your backend.`,
        );
        setSubmitting(false);
        return;
      }
    } else {
      try {
        await apiFetch<Organization>(`/organizations/${mirrored.id}/`, {
          method: "PATCH",
          body: extras,
        });
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Saved your Clerk organization, but the backend rejected the details.";
        setFormError(message);
        setSubmitting(false);
        return;
      }
    }

    router.push("/validate-organization");
  };

  const disabled = !isLoaded || submitting;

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
              Organization Profile
            </h1>
            <p className="mt-1 max-w-[36ch] text-[16px] text-[#7A8591]">
              This information will be visible to your organization members.
            </p>

            <div className="mt-6 h-px w-full bg-[#ECEFF3]" />

            <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label
                  htmlFor="companyName"
                  className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                >
                  Company name
                </label>
                <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                  <Building2 className="size-4 text-[#9AA7B5]" />
                  <input
                    id="companyName"
                    type="text"
                    required
                    value={companyName}
                    onChange={(event) => setCompanyName(event.target.value)}
                    placeholder="e.g. Acme Corporation"
                    className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="industry"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    Industry
                  </label>
                  <div className="relative">
                    <BriefcaseBusiness className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#9AA7B5]" />
                    <select
                      id="industry"
                      value={industry}
                      onChange={(event) => setIndustry(event.target.value)}
                      className="h-12 w-full appearance-none rounded-full bg-[#F2F5F8] px-10 pr-10 text-sm text-[#56606B] outline-none"
                    >
                      <option value="" disabled>
                        Select Industry
                      </option>
                      <option value="Technology">Technology</option>
                      <option value="Education">Education</option>
                      <option value="Healthcare">Healthcare</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#8A95A1]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="companySize"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    Company size
                  </label>
                  <div className="relative">
                    <Users className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#9AA7B5]" />
                    <select
                      id="companySize"
                      value={companySize}
                      onChange={(event) => setCompanySize(event.target.value)}
                      className="h-12 w-full appearance-none rounded-full bg-[#F2F5F8] px-10 pr-10 text-sm text-[#56606B] outline-none"
                    >
                      <option value="" disabled>
                        Select Size
                      </option>
                      <option value="1-10">1-10</option>
                      <option value="11-50">11-50</option>
                      <option value="51-200">51-200</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#8A95A1]" />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="website"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    Website URL
                  </label>
                  <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                    <Globe className="size-4 text-[#9AA7B5]" />
                    <input
                      id="website"
                      type="url"
                      value={website}
                      onChange={(event) => setWebsite(event.target.value)}
                      placeholder="https://company.com"
                      className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contactEmail"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    Contact email
                  </label>
                  <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                    <AtSign className="size-4 text-[#9AA7B5]" />
                    <input
                      id="contactEmail"
                      type="email"
                      value={contactEmail}
                      onChange={(event) => setContactEmail(event.target.value)}
                      placeholder="admin@company.com"
                      className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                    />
                  </div>
                </div>
              </div>

              {formError ? (
                <p className="rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
                  {formError}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 pt-5">
                <button
                  type="submit"
                  disabled={disabled}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#213C50] px-7 text-sm font-semibold text-white shadow-[0_12px_25px_rgba(33,60,80,0.2)] transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
                >
                  {submitting ? "Creating…" : "Create Organization"}
                  {!submitting ? <ArrowRight className="size-4" /> : null}
                </button>

                <button
                  type="button"
                  onClick={handleSkip}
                  className="inline-flex h-12 items-center justify-center rounded-full border border-[#B7BFCA] bg-white px-7 text-sm font-semibold text-[#2F3743] transition-colors hover:bg-[#F8FAFC]"
                >
                  Skip for Now
                </button>
              </div>
            </form>

            <p className="mt-5 text-[12px] leading-5 text-[#8A95A1]">
              By creating an organization, you agree to the Proud{" "}
              <Link href="#" className="font-semibold text-[#56606B]">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="#" className="font-semibold text-[#56606B]">
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
