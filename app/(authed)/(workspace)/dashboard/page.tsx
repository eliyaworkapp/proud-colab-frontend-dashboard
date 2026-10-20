"use client";

import { GraduationCap } from "lucide-react";

import { OrganizationInvites } from "@/components/workspace/organization-invites";
import { useDashboard } from "@/lib/api/hooks";
import { useWelcomeName } from "@/lib/workspace/use-welcome-name";

export default function DashboardPage() {
  const { data: dashboard } = useDashboard();
  const welcomeName = useWelcomeName();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-16">
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#FFF4D6] text-[#213C50]">
          <GraduationCap className="size-6" />
        </div>
        <h1 className="mt-6 text-2xl font-medium text-neutral-900">
          Welcome{welcomeName ? `, ${welcomeName}` : ""}
        </h1>
        {dashboard?.has_organization ? (
          <p className="mx-auto mt-3 max-w-md text-base leading-7 text-neutral-600">
            You&apos;re signed in to {dashboard.organization} as {dashboard.role}
            .
          </p>
        ) : (
          <p className="mx-auto mt-3 max-w-md text-base leading-7 text-neutral-600">
            Your organization workspace is ready.
          </p>
        )}
      </div>
      {dashboard?.has_organization && dashboard.role === "admin" ? (
        <OrganizationInvites organizationId={dashboard.organization_id} />
      ) : null}
    </div>
  );
}
