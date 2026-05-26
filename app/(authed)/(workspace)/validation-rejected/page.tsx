"use client";

import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDashboard } from "@/lib/api/hooks";
import { getSupportMailtoHref } from "@/lib/workspace/support-email";

export default function ValidationRejectedPage() {
  const { data: dashboard } = useDashboard();
  const supportHref = getSupportMailtoHref("Organization validation support");

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-16">
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-red-50 text-red-700">
          <ShieldAlert className="size-6" />
        </div>
        <h1 className="mt-6 text-2xl font-medium text-neutral-900">
          Validation rejected
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-7 text-neutral-600">
          {dashboard?.has_organization ? dashboard.organization : "Your organization"}{" "}
          was not approved. Reach out to support for more details.
        </p>
        <Button
          render={<a href={supportHref} />}
          className="mt-8 bg-[#213C50] text-white hover:bg-[#1A3244]"
        >
          Contact support
        </Button>
      </div>
    </div>
  );
}
