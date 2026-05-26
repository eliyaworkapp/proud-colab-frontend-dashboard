"use client";

import { Clock } from "lucide-react";

import { useDashboard } from "@/lib/api/hooks";

export default function ValidateOrganizationPage() {
  const { data: dashboard } = useDashboard();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-16">
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <Clock className="size-6" />
        </div>
        <h1 className="mt-6 text-2xl font-medium text-neutral-900">
          Validation pending
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-7 text-neutral-600">
          We&apos;re reviewing{" "}
          {dashboard?.has_organization ? dashboard.organization : "your organization"}
          . We&apos;ll unlock full access as soon as validation is approved.
        </p>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-neutral-500">
          This usually takes 2–3 business days.
        </p>
      </div>
    </div>
  );
}
