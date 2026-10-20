"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

import { useAuth, useClerk, useOrganizationList } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Mail } from "lucide-react";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import { useApiFetch } from "@/lib/api/client";
import { getApiErrorMessage } from "@/lib/api/fetcher";
import {
  useAcceptOrganizationInvite,
  useDashboard,
  useDeclineOrganizationInvite,
  useMe,
  usePatchMe,
  useSyncOrganizationMembership,
} from "@/lib/api/hooks";
import { queryKeys } from "@/lib/api/keys";
import type { DashboardResponse } from "@/lib/api/types";
import {
  ACCEPT_INVITE_PATH,
  clearPendingInvite,
  hasPendingInvite,
  isInviteQuestionnaireComplete,
  markPendingInvite,
} from "@/lib/auth/invite-return";
import { getClerkErrorMessage } from "@/lib/clerk-errors";

function OrgBadge() {
  return (
    <div className="flex size-10 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#8DF3FF,transparent_30%),conic-gradient(from_120deg,#4A25A8,#2A82FF,#11B3B2,#F0D84A,#E94B89,#4A25A8)] text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-sm">
      Org
    </div>
  );
}

function InviteMailBadge() {
  return (
    <div className="flex size-10 items-center justify-center rounded-full bg-[#E8E4FF] text-[#5A6EDB] shadow-sm">
      <Mail className="size-4" />
    </div>
  );
}

function roleLabel(role: string) {
  if (role.endsWith("admin")) return "Admin";
  if (role.endsWith("member")) return "Member";
  return role;
}

function InviteFrame({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center">
        <ProudColabLogo className="mb-8" />

        <section className="w-full rounded-[26px] bg-white px-7 py-8 text-center shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-8 sm:py-9">
          <div className="flex items-center justify-center">
            <div className="flex items-center rounded-full bg-white px-1 py-1 shadow-[0_6px_24px_rgba(33,60,80,0.08)]">
              <OrgBadge />
              <div className="-ml-1">
                <InviteMailBadge />
              </div>
            </div>
          </div>

          <h1 className="mx-auto mt-7 max-w-[20ch] text-[2.125rem] font-semibold leading-[1.15] tracking-[-0.04em] text-[#2F3743]">
            You&apos;ve been invited to join a team on Proud.
          </h1>
          {children}
        </section>

        <footer className="mt-8 flex items-center justify-center gap-8 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8A7548]">
          <Link href="#" className="hover:text-[#6F5E3A]">
            Support
          </Link>
          <Link href="#" className="hover:text-[#6F5E3A]">
            Privacy
          </Link>
          <Link href="#" className="hover:text-[#6F5E3A]">
            Terms
          </Link>
        </footer>
      </div>
    </main>
  );
}

function SignedInDecision() {
  const router = useRouter();
  const { sessionId } = useAuth();
  const clerk = useClerk();
  const { isLoaded: invitationsLoaded, userInvitations } = useOrganizationList({
    userInvitations: { status: "pending" },
  });

  const meQuery = useMe();
  const dashboardQuery = useDashboard();
  const patchMe = usePatchMe();
  const acceptInvite = useAcceptOrganizationInvite();
  const syncMembership = useSyncOrganizationMembership();
  const declineInvite = useDeclineOrganizationInvite();
  const syncedOnce = useRef(false);
  const apiFetch = useApiFetch();
  const queryClient = useQueryClient();

  const [formError, setFormError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [joinedId, setJoinedId] = useState<string | null>(null);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [declinedNames, setDeclinedNames] = useState<string[]>([]);

  useEffect(() => {
    if (syncedOnce.current) return;
    if (!meQuery.isSuccess || !dashboardQuery.isSuccess || !invitationsLoaded) return;
    if (dashboardQuery.data.has_organization) return;
    if (meQuery.data.account_type === "candidate") return;
    if ((userInvitations.data ?? []).length > 0) return;
    syncedOnce.current = true;
    void (async () => {
      try {
        await syncMembership.mutateAsync();
        await queryClient.invalidateQueries({
          queryKey: queryKeys.dashboard.summary.queryKey,
        });
        const dashboard = await queryClient.fetchQuery({
          ...queryKeys.dashboard.summary,
          queryFn: () => apiFetch<DashboardResponse>("/dashboard/"),
          staleTime: 0,
        });
        if (dashboard.has_organization) {
          if (!meQuery.data.account_type) {
            await patchMe.mutateAsync({ account_type: "organization" });
          }
          clearPendingInvite();
          router.push("/dashboard");
        }
      } catch {
        syncedOnce.current = false;
      }
    })();
  }, [
    apiFetch,
    dashboardQuery.data,
    dashboardQuery.isSuccess,
    invitationsLoaded,
    meQuery.data,
    meQuery.isSuccess,
    patchMe,
    queryClient,
    router,
    syncMembership,
    userInvitations.data,
  ]);

  useEffect(() => {
    if (meQuery.isPending || dashboardQuery.isPending) return;
    if (!meQuery.isSuccess || !dashboardQuery.isSuccess) return;
    if (!hasPendingInvite() || isInviteQuestionnaireComplete()) return;
    if (meQuery.data.account_type === "candidate") return;
    if (dashboardQuery.data.has_organization) return;
    router.replace(
      `/setup-organization?next=${encodeURIComponent(ACCEPT_INVITE_PATH)}`,
    );
  }, [dashboardQuery, meQuery, router]);

  const invitations = (userInvitations.data ?? []).filter(
    (invitation) => !dismissedIds.includes(invitation.id),
  );
  const invitationsLoading = !invitationsLoaded || userInvitations.isLoading;

  const isCandidate = meQuery.data?.account_type === "candidate";
  const alreadyInOrg = dashboardQuery.data?.has_organization === true;
  const accountReady = meQuery.isSuccess && dashboardQuery.isSuccess;
  const canAccept = accountReady && !isCandidate && !alreadyInOrg;

  const finishJoin = async (invitationId: string) => {
    await acceptInvite.mutateAsync(invitationId);
    await queryClient.invalidateQueries({
      queryKey: queryKeys.dashboard.summary.queryKey,
    });
    const dashboard = await queryClient.fetchQuery({
      ...queryKeys.dashboard.summary,
      queryFn: () => apiFetch<DashboardResponse>("/dashboard/"),
      staleTime: 0,
    });
    if (!dashboard.has_organization) {
      setFormError(
        "We accepted the invitation, but your membership hasn't appeared yet. Check again in a moment.",
      );
      return;
    }
    if (!meQuery.data?.account_type) {
      await patchMe.mutateAsync({ account_type: "organization" });
    }
    clearPendingInvite();
    router.push("/dashboard");
  };

  const handleAccept = async (invitationId: string) => {
    const invitation = invitations.find((item) => item.id === invitationId);
    if (!invitation || !canAccept) return;
    setFormError(null);
    setActingId(invitationId);
    try {
      if (joinedId !== invitationId) {
        await invitation.accept();
        setJoinedId(invitationId);
      }
      await finishJoin(invitationId);
    } catch (error) {
      setFormError(
        getClerkErrorMessage(error) ??
          getApiErrorMessage(error, "We could not accept this invitation."),
      );
    } finally {
      setActingId(null);
    }
  };

  const handleDecline = async (invitationId: string) => {
    const invitation = invitations.find((item) => item.id === invitationId);
    if (!invitation) return;
    setFormError(null);
    setActingId(invitationId);
    try {
      await declineInvite.mutateAsync(invitation.id);
      clearPendingInvite();
      setDismissedIds((current) => [...current, invitation.id]);
      setDeclinedNames((current) => [
        ...current,
        invitation.publicOrganizationData.name,
      ]);
    } catch (error) {
      setFormError(
        getApiErrorMessage(error, "We could not decline this invitation."),
      );
    } finally {
      setActingId(null);
    }
  };

  const handleSwitchAccount = async () => {
    setFormError(null);
    if (sessionId) {
      await clerk.signOut({ sessionId });
    }
    router.push("/");
  };

  return (
    <InviteFrame>
      {invitationsLoading || meQuery.isPending || dashboardQuery.isPending ? (
        <p className="mx-auto mt-5 max-w-[28ch] text-[16px] leading-8 text-[#7A8591]">
          Looking up your invitation…
        </p>
      ) : (
        <div className="mt-5 space-y-4 text-left">
          {isCandidate ? (
            <p className="rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
              This is a candidate account, so it can&apos;t join an
              organization. Sign in with a different account to accept.
            </p>
          ) : null}
          {alreadyInOrg && dashboardQuery.data?.has_organization ? (
            <p className="rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
              You&apos;re already a member of {dashboardQuery.data.organization}.
              This account can&apos;t join another organization.
            </p>
          ) : null}
          {meQuery.isError ? (
            <p role="alert" className="rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
              {getApiErrorMessage(meQuery.error, "We couldn't load your account.")}
            </p>
          ) : null}
          {dashboardQuery.isError ? (
            <p role="alert" className="rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
              {getApiErrorMessage(
                dashboardQuery.error,
                "We couldn't check your organization membership.",
              )}
            </p>
          ) : null}
          {invitationsLoaded && userInvitations.isError ? (
            <p role="alert" className="rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
              {getClerkErrorMessage(userInvitations.error) ??
                "We couldn't load your invitations."}
            </p>
          ) : null}

          {invitations.length === 0 ? (
            <p className="text-center text-[16px] leading-8 text-[#7A8591]">
              {declinedNames.length > 0
                ? `You declined the invitation${declinedNames.length > 1 ? "s" : ""} to ${declinedNames.join(", ")}.`
                : "We couldn't find a pending invitation for this account."}
            </p>
          ) : (
            invitations.map((invitation) => {
              const busy = actingId === invitation.id;
              const checkAgain = joinedId === invitation.id;
              return (
                <div
                  key={invitation.id}
                  className="rounded-2xl bg-[#F2F5F8] px-4 py-4 text-center"
                >
                  <p className="text-base font-semibold text-[#2F3743]">
                    {invitation.publicOrganizationData.name}
                  </p>
                  <p className="mt-1 text-sm text-[#7A8591]">
                    {roleLabel(invitation.role)}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAccept(invitation.id)}
                    disabled={!canAccept || actingId !== null}
                    className="mt-4 h-12 w-full rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
                  >
                    {busy
                      ? checkAgain
                        ? "Checking…"
                        : "Accepting…"
                      : checkAgain
                        ? "Check again"
                        : "Accept"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecline(invitation.id)}
                    disabled={actingId !== null || checkAgain}
                    className="mt-3 h-12 w-full rounded-full border border-[#E5E9EF] text-sm font-semibold text-[#213C50] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busy && !checkAgain ? "Declining…" : "Decline"}
                  </button>
                </div>
              );
            })
          )}

          {declinedNames.length > 0 && invitations.length === 0 ? (
            <Link
              href="/dashboard"
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244]"
            >
              Continue
            </Link>
          ) : null}
        </div>
      )}

      {formError ? (
        <p role="alert" className="mt-6 rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
          {formError}
        </p>
      ) : null}

      {!invitationsLoading ? (
        <button
          type="button"
          onClick={handleSwitchAccount}
          className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#4E63D2] hover:underline"
        >
          Sign in with a different account
          <ArrowRight className="size-4" />
        </button>
      ) : null}
    </InviteFrame>
  );
}

function AcceptInviteInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const status = searchParams.get("__clerk_status");
  const ticket = searchParams.get("__clerk_ticket");
  const { isLoaded: authLoaded, isSignedIn } = useAuth();

  if ((ticket || status) && typeof window !== "undefined") {
    markPendingInvite();
  }

  useEffect(() => {
    if (!authLoaded || isSignedIn) return;
    const destination =
      status === "sign_up"
        ? `/create-account?next=${encodeURIComponent(ACCEPT_INVITE_PATH)}`
        : `/?next=${encodeURIComponent(ACCEPT_INVITE_PATH)}`;
    router.replace(destination);
  }, [authLoaded, isSignedIn, status, router]);

  if (authLoaded && isSignedIn) {
    return <SignedInDecision />;
  }

  return (
    <InviteFrame>
      <p className="mx-auto mt-5 max-w-[28ch] text-[16px] leading-8 text-[#7A8591]">
        {status === "sign_up"
          ? "Create an account to continue. You'll accept or decline after that."
          : "Sign in to continue. You'll accept or decline after that."}
      </p>
    </InviteFrame>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={null}>
      <AcceptInviteInner />
    </Suspense>
  );
}
