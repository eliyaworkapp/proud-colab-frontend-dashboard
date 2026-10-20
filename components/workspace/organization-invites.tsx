"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api/fetcher";
import {
  useCreateOrganizationInvite,
  useOrganizationInvites,
} from "@/lib/api/hooks";
import type {
  OrganizationInviteStatus,
  OrganizationRole,
} from "@/lib/api/types";
import { cn } from "@/lib/utils";

const ROLE_LABELS: Record<OrganizationRole, string> = {
  member: "Member",
  admin: "Admin",
};

const STATUS_LABELS: Record<OrganizationInviteStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  expired: "Expired",
  revoked: "Revoked",
  declined: "Declined",
};

const STATUS_CLASSES: Record<OrganizationInviteStatus, string> = {
  pending: "bg-proud-yellow/25 text-proud-navy",
  accepted: "bg-proud-navy/10 text-proud-navy",
  expired: "bg-muted text-muted-foreground",
  revoked: "bg-destructive/10 text-destructive",
  declined: "bg-muted text-muted-foreground",
};

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

interface OrganizationInvitesProps {
  organizationId: string;
}

export function OrganizationInvites({ organizationId }: OrganizationInvitesProps) {
  const invitesQuery = useOrganizationInvites(organizationId);
  const createInvite = useCreateOrganizationInvite(organizationId);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<OrganizationRole>("member");
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setFormError(null);
    setSentTo(null);
    createInvite.mutate(
      { email: trimmed, role },
      {
        onSuccess: (invite) => {
          setEmail("");
          setSentTo(invite.email);
        },
        onError: (error) => {
          setFormError(
            getApiErrorMessage(error, "We couldn't send this invite. Please try again."),
          );
        },
      },
    );
  };

  const invites = invitesQuery.data ?? [];

  return (
    <section className="mt-6 rounded-xl border border-border bg-white p-6 text-left">
      <h2 className="text-lg font-medium text-proud-navy">Invite teammates</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Invitees get an email with a link to join your organization.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        noValidate
      >
        <Input
          type="email"
          required
          autoComplete="off"
          placeholder="name@company.com"
          aria-label="Email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={createInvite.isPending}
          className="sm:flex-1"
        />
        <select
          aria-label="Role"
          value={role}
          onChange={(event) => setRole(event.target.value as OrganizationRole)}
          disabled={createInvite.isPending}
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
        >
          {(Object.keys(ROLE_LABELS) as OrganizationRole[]).map((value) => (
            <option key={value} value={value}>
              {ROLE_LABELS[value]}
            </option>
          ))}
        </select>
        <Button
          type="submit"
          disabled={createInvite.isPending || !email.trim()}
        >
          <Mail />
          {createInvite.isPending ? "Sending..." : "Send invite"}
        </Button>
      </form>

      {formError ? (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {formError}
        </p>
      ) : null}
      {sentTo ? (
        <p aria-live="polite" className="mt-3 text-sm text-neutral-600">
          Invite sent to {sentTo}.
        </p>
      ) : null}

      <div className="mt-6">
        <h3 className="text-sm font-medium text-neutral-900">Invitations</h3>
        {invitesQuery.isPending ? (
          <div className="mt-3 space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : invitesQuery.isError ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {getApiErrorMessage(
              invitesQuery.error,
              "We couldn't load invitations.",
            )}
          </p>
        ) : invites.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-600">
            No invitations yet.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
            {invites.map((invite) => (
              <li
                key={invite.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm"
              >
                <span className="min-w-0 flex-1 truncate text-neutral-900">
                  {invite.email}
                </span>
                <span className="text-neutral-600">
                  {ROLE_LABELS[invite.role] ?? invite.role}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-medium",
                    STATUS_CLASSES[invite.status],
                  )}
                >
                  {STATUS_LABELS[invite.status] ?? invite.status}
                </span>
                <span className="text-xs text-neutral-600">
                  {dateFormatter.format(new Date(invite.created_at))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
