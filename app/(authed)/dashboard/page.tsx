"use client";

import Link from "next/link";

import { useClerk } from "@clerk/nextjs";
import { ArrowRight, Clock, GraduationCap, ShieldAlert, Sparkles } from "lucide-react";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import {
  useDashboard,
  useLmsLinks,
  useMe,
  useMyProfile,
} from "@/lib/api/hooks";

function SignOutButton() {
  const clerk = useClerk();
  return (
    <button
      type="button"
      onClick={() => clerk.signOut({ redirectUrl: "/" })}
      className="inline-flex h-11 items-center justify-center rounded-full border border-[#B7BFCA] bg-white px-6 text-sm font-semibold text-[#2F3743] transition-colors hover:bg-[#F8FAFC]"
    >
      Sign out
    </button>
  );
}

function DashboardCard({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description?: string;
  icon: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="w-full max-w-xl rounded-[26px] bg-white px-8 py-10 text-center shadow-[0_20px_70px_rgba(33,60,80,0.14)] sm:px-10 sm:py-12">
      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#F2EEFF] text-[#5A6EDB]">
        {icon}
      </div>
      <h1 className="mt-6 text-[2.25rem] font-semibold tracking-[-0.04em] text-[#2F3743]">
        {title}
      </h1>
      {description ? (
        <p className="mx-auto mt-4 max-w-[34ch] text-[16px] leading-8 text-[#7A8591]">
          {description}
        </p>
      ) : null}
      {children ? <div className="mt-8">{children}</div> : null}
    </section>
  );
}

export default function DashboardPage() {
  const { data: me } = useMe();
  const { data: profile } = useMyProfile();
  const {
    data: dashboard,
    isLoading,
    isError,
    error,
    refetch,
  } = useDashboard();

  const lmsEnabled =
    dashboard?.has_organization === true && dashboard.lms_access_enabled;
  const lmsLinks = useLmsLinks();

  const welcomeName = (() => {
    const name = [profile?.first_name, profile?.last_name]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join(" ");
    if (name) return name;
    if (me?.email && !me.email.endsWith("@placeholder.local")) {
      return me.email;
    }
    return null;
  })();

  const isCandidate =
    me?.account_type === "candidate" ||
    dashboard?.account_type === "candidate";

  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl flex-col items-center justify-center gap-8">
        <ProudColabLogo className="mb-2" />

        {isLoading ? (
          <DashboardCard
            title="Loading your workspace…"
            description="Hang tight while we pull together your account details."
            icon={<Clock className="size-6" />}
          />
        ) : isError ? (
          <DashboardCard
            title="Something went wrong"
            description={
              error instanceof Error
                ? error.message
                : "We couldn't load your dashboard. Please try again."
            }
            icon={<ShieldAlert className="size-6" />}
          >
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#213C50] px-6 text-sm font-semibold text-white hover:bg-[#1A3244]"
            >
              Retry
            </button>
          </DashboardCard>
        ) : !dashboard ? null : isCandidate ? (
          <DashboardCard
            title={`Welcome${welcomeName ? `, ${welcomeName}` : ""}`}
            description="Your candidate profile is ready. We'll use your onboarding answers to surface inclusive opportunities and support."
            icon={<Sparkles className="size-6" />}
          >
            <p className="text-sm text-[#7A8591]">
              Organization features aren&apos;t available on candidate accounts.
            </p>
          </DashboardCard>
        ) : !dashboard.has_organization ? (
          <DashboardCard
            title="Finish setting up your organization"
            description={
              dashboard.message ??
              "Complete company onboarding and create your organization to continue."
            }
            icon={<ArrowRight className="size-6" />}
          >
            <Link
              href="/setup-organization"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#213C50] px-6 text-sm font-semibold text-white hover:bg-[#1A3244]"
            >
              Continue onboarding
              <ArrowRight className="size-4" />
            </Link>
          </DashboardCard>
        ) : dashboard.limited_access &&
          dashboard.validation_status === "pending" ? (
          <DashboardCard
            title="Validation pending"
            description={`We're reviewing ${dashboard.organization}. We'll unlock full access as soon as the validation is approved.`}
            icon={<Clock className="size-6" />}
          />
        ) : dashboard.validation_status === "rejected" ? (
          <DashboardCard
            title="Validation rejected"
            description={`${dashboard.organization} was not approved. Reach out to support for more details.`}
            icon={<ShieldAlert className="size-6" />}
          />
        ) : (
          <DashboardCard
            title={`Welcome${welcomeName ? `, ${welcomeName}` : ""}`}
            description={`You're signed in to ${dashboard.organization} as ${dashboard.role}.`}
            icon={<GraduationCap className="size-6" />}
          >
            {lmsEnabled ? (
              <div className="space-y-3 text-left">
                <h2 className="text-center text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8A95A1]">
                  LMS access
                </h2>
                {lmsLinks.isLoading ? (
                  <p className="text-center text-sm text-[#7A8591]">
                    Loading LMS links…
                  </p>
                ) : lmsLinks.data?.links?.length ? (
                  <ul className="space-y-2">
                    {lmsLinks.data.links.map((link) => (
                      <li key={link.url}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-2xl bg-[#F2F5F8] px-4 py-3 text-sm font-medium text-[#213C50] hover:bg-[#E9EEF3]"
                        >
                          <span>{link.title}</span>
                          <ArrowRight className="size-4 text-[#8A95A1]" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-center text-sm text-[#7A8591]">
                    No LMS links have been published yet.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-center text-sm text-[#7A8591]">
                LMS access isn&apos;t enabled for your organization.
              </p>
            )}
          </DashboardCard>
        )}

        <SignOutButton />
      </div>
    </main>
  );
}
