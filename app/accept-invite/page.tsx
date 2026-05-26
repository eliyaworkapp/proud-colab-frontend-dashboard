"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { useAuth, useClerk, useSignIn, useSignUp } from "@clerk/nextjs";
import { ArrowRight, Mail } from "lucide-react";

import { ProudColabLogo } from "@/components/proud-colab-logo";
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

function UserPillAvatar({ initial }: { initial: string }) {
  return (
    <div className="flex size-5 items-center justify-center rounded-full bg-[linear-gradient(180deg,#FFBF7D,#F08A3C)] text-[11px] font-semibold text-[#213C50]">
      {initial}
    </div>
  );
}

function AcceptInviteInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ticket = searchParams.get("__clerk_ticket");
  const status = searchParams.get("__clerk_status");

  const { isLoaded: authLoaded, isSignedIn, sessionId } = useAuth();
  const { signUp, fetchStatus: signUpFetch } = useSignUp();
  const { signIn, fetchStatus: signInFetch } = useSignIn();
  const clerk = useClerk();

  const [formError, setFormError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  const submitting =
    working || signUpFetch === "fetching" || signInFetch === "fetching";

  const inviteEmail = signUp?.emailAddress ?? signIn?.identifier ?? null;
  const ticketAvailable = Boolean(ticket);

  const handleAccept = async () => {
    if (!ticket) {
      setFormError("This invitation link is missing its token.");
      return;
    }
    if (!authLoaded || !signUp || !signIn) return;
    setFormError(null);
    setWorking(true);

    if (status === "sign_in" || isSignedIn) {
      const { error: ticketError } = await signIn.ticket({ ticket });
      if (ticketError) {
        setFormError(
          getClerkErrorMessage(ticketError) ??
            "We could not accept this invitation.",
        );
        setWorking(false);
        return;
      }
      const { error: finalizeError } = await signIn.finalize({
        navigate: () => router.push("/dashboard"),
      });
      if (finalizeError) {
        setFormError(
          getClerkErrorMessage(finalizeError) ??
            "Could not complete sign-in after accepting.",
        );
      }
      setWorking(false);
      return;
    }

    const { error: ticketError } = await signUp.ticket({ ticket });
    if (ticketError) {
      setFormError(
        getClerkErrorMessage(ticketError) ??
          "We could not accept this invitation.",
      );
      setWorking(false);
      return;
    }
    const { error: finalizeError } = await signUp.finalize({
      navigate: ({ session }) => {
        router.push(session ? "/choose-account-type" : "/");
      },
    });
    if (finalizeError) {
      setFormError(
        getClerkErrorMessage(finalizeError) ??
          "Could not finish creating your account.",
      );
    }
    setWorking(false);
  };

  const handleSwitchAccount = async () => {
    setFormError(null);
    if (sessionId) {
      await clerk.signOut({ sessionId });
    }
    router.push(
      ticket
        ? `/?__clerk_ticket=${encodeURIComponent(ticket)}`
        : "/",
    );
  };

  const buttonLabel = isSignedIn ? "Join Organization" : "Create account & join";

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

          <p className="mx-auto mt-5 max-w-[28ch] text-[16px] leading-8 text-[#7A8591]">
            By joining, you&apos;ll get access to your organization&apos;s LMS
            resources and collaborative workspace.
          </p>

          {!ticketAvailable ? (
            <p className="mt-6 rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
              This invite link is missing its ticket. Please open the link from
              your email directly.
            </p>
          ) : null}

          {formError ? (
            <p className="mt-6 rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
              {formError}
            </p>
          ) : null}

          <button
            type="button"
            onClick={handleAccept}
            disabled={!ticketAvailable || !authLoaded || submitting}
            className="mt-8 h-12 w-full rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
          >
            {submitting ? "Joining…" : buttonLabel}
          </button>

          {inviteEmail ? (
            <div className="mt-8 flex justify-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F2F5F8] px-4 py-2 text-sm font-medium text-[#56606B]">
                <UserPillAvatar
                  initial={inviteEmail.charAt(0).toUpperCase()}
                />
                <span>{inviteEmail}</span>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleSwitchAccount}
            className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#4E63D2] hover:underline"
          >
            Sign in with a different account
            <ArrowRight className="size-4" />
          </button>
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

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={null}>
      <AcceptInviteInner />
    </Suspense>
  );
}
