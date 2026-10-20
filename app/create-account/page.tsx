"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useSignUp } from "@clerk/nextjs";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";

import { ComingSoonPopover } from "@/components/coming-soon-popover";
import { ProudColabLogo } from "@/components/proud-colab-logo";
import { acceptInviteReturnPath } from "@/lib/auth/invite-return";
import { getClerkErrorMessage } from "@/lib/clerk-errors";

function GoogleMark() {
  return (
    <Image
      src="/google-color.svg"
      alt=""
      aria-hidden="true"
      width={18}
      height={18}
      className="size-[18px] shrink-0"
    />
  );
}

function MicrosoftMark() {
  return (
    <Image
      src="/microsoft-color.svg"
      alt=""
      aria-hidden="true"
      width={16}
      height={16}
      className="size-4 shrink-0"
    />
  );
}

export default function CreateAccountPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteReturnPath = acceptInviteReturnPath(searchParams.get("next"));
  const { signUp, fetchStatus } = useSignUp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submitting = fetchStatus === "fetching";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signUp) return;
    setFormError(null);

    const { error: passwordError } = await signUp.password({
      emailAddress: email,
      password,
    });
    if (passwordError) {
      setFormError(getClerkErrorMessage(passwordError) ?? "Could not create account.");
      return;
    }

    const { error: verifyError } = await signUp.verifications.sendEmailCode();
    if (verifyError) {
      setFormError(
        getClerkErrorMessage(verifyError) ??
          "Could not send the verification email.",
      );
      return;
    }

    router.push(
      inviteReturnPath
        ? `/email-confirmation?next=${encodeURIComponent(inviteReturnPath)}`
        : "/email-confirmation",
    );
  };

  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center">
        <ProudColabLogo className="mb-7" />

        <section className="w-full rounded-[26px] bg-white px-6 py-7 shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-8">
          <h1 className="text-[2.05rem] font-semibold tracking-[-0.03em] text-[#2F3743]">
            Create an account to get started.
          </h1>

          <div className="mt-8 space-y-3">
            <ComingSoonPopover
              trigger={
                <button
                  type="button"
                  aria-disabled="true"
                  className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-3 rounded-full bg-[#F2F5F8] px-4 text-sm font-medium text-[#3C4B5A] opacity-60 transition-colors hover:bg-[#E9EEF3]"
                >
                  <GoogleMark />
                  <span>Sign up with Google</span>
                </button>
              }
            />

            <ComingSoonPopover
              trigger={
                <button
                  type="button"
                  aria-disabled="true"
                  className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-3 rounded-full bg-[#F2F5F8] px-4 text-sm font-medium text-[#3C4B5A] opacity-60 transition-colors hover:bg-[#E9EEF3]"
                >
                  <MicrosoftMark />
                  <span>Sign up with Microsoft</span>
                </button>
              }
            />
          </div>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#E7EBEF]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9AA7B5]">
              Or use email
            </span>
            <div className="h-px flex-1 bg-[#E7EBEF]" />
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-[12px] font-semibold uppercase tracking-[0.16em] text-[#6B7683]"
              >
                Email address
              </label>
              <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                <Mail className="size-4 text-[#9AA7B5]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-[12px] font-semibold uppercase tracking-[0.16em] text-[#6B7683]"
              >
                Password
              </label>
              <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                <Lock className="size-4 text-[#9AA7B5]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="text-[#9AA7B5] transition-colors hover:text-[#56606B]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {formError ? (
              <p className="rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
                {formError}
              </p>
            ) : null}

            {/* Clerk's Smart CAPTCHA mounts here. It's non-interactive in the */}
            {/* common case and only escalates to a visible challenge for */}
            {/* suspicious traffic. Without this element Clerk would fall back */}
            {/* to invisible-mode and log a console warning. */}
            <div
              id="clerk-captcha"
              data-cl-theme="light"
              data-cl-size="flexible"
              className="empty:hidden"
            />

            <button
              type="submit"
              disabled={!signUp || submitting}
              className="mt-1 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
            >
              {submitting ? "Creating account…" : "Create Account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#8A95A1]">
            Already have an account?{" "}
            <Link
              href={
                inviteReturnPath
                  ? `/?next=${encodeURIComponent(inviteReturnPath)}`
                  : "/"
              }
              className="font-semibold text-[#213C50]"
            >
              Sign in
            </Link>
          </p>
        </section>

        <div className="mt-5 space-y-3 text-center">
          <p className="text-[11px] leading-4 text-[#886B35]">
            By signing up, you agree to our Terms of Service and Privacy Policy.
          </p>
          <div className="flex items-center justify-center gap-5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C6E36]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" />
              Secure
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" />
              AES-256
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
