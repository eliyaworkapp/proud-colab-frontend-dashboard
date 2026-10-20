"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { useSignUp } from "@clerk/nextjs";
import { MailCheck } from "lucide-react";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import {
  acceptInviteReturnPath,
  markPendingInvite,
} from "@/lib/auth/invite-return";
import { getClerkErrorMessage } from "@/lib/clerk-errors";

const OTP_LENGTH = 6;

export default function EmailConfirmationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteReturnPath = acceptInviteReturnPath(searchParams.get("next"));
  const { signUp, fetchStatus } = useSignUp();

  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length: OTP_LENGTH }, () => ""),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [resendNotice, setResendNotice] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const submitting = verifying || fetchStatus === "fetching";

  const code = useMemo(() => digits.join(""), [digits]);
  const isComplete = code.length === OTP_LENGTH && digits.every(Boolean);

  const email = signUp?.emailAddress ?? null;

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const updateDigit = (index: number, value: string) => {
    setDigits((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  };

  const handleChange = (
    index: number,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const raw = event.target.value.replace(/\D/g, "");
    if (!raw) {
      updateDigit(index, "");
      return;
    }
    if (raw.length === 1) {
      updateDigit(index, raw);
      if (index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
      return;
    }
    // Pasted multiple chars into one input — distribute.
    const chars = raw.slice(0, OTP_LENGTH - index).split("");
    setDigits((current) => {
      const next = [...current];
      chars.forEach((char, offset) => {
        next[index + offset] = char;
      });
      return next;
    });
    const nextFocus = Math.min(index + chars.length, OTP_LENGTH - 1);
    inputRefs.current[nextFocus]?.focus();
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      updateDigit(index - 1, "");
      event.preventDefault();
    }
    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();
    setDigits((current) => {
      const next = [...current];
      const chars = pasted.slice(0, OTP_LENGTH).split("");
      chars.forEach((char, offset) => {
        next[offset] = char;
      });
      return next;
    });
    const nextFocus = Math.min(pasted.length, OTP_LENGTH) - 1;
    inputRefs.current[Math.max(nextFocus, 0)]?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signUp || !isComplete) return;
    setFormError(null);
    setResendNotice(null);
    setVerifying(true);

    const { error: verifyError } =
      await signUp.verifications.verifyEmailCode({ code });
    if (verifyError) {
      setFormError(
        getClerkErrorMessage(verifyError) ?? "Could not verify the code.",
      );
      setVerifying(false);
      return;
    }

    const { error: finalizeError } = await signUp.finalize({
      navigate: ({ session }) => {
        if (session) {
          if (inviteReturnPath) {
            markPendingInvite();
            router.push(
              `/setup-organization?next=${encodeURIComponent(inviteReturnPath)}`,
            );
            return;
          }
          router.push("/choose-account-type");
          return;
        }
        router.push(
          inviteReturnPath
            ? `/create-account?next=${encodeURIComponent(inviteReturnPath)}`
            : "/create-account",
        );
      },
    });
    if (finalizeError) {
      setFormError(
        getClerkErrorMessage(finalizeError) ?? "Could not complete sign-up.",
      );
    }
    setVerifying(false);
  };

  const handleResend = async () => {
    if (!signUp) return;
    setFormError(null);
    setResendNotice(null);
    const { error } = await signUp.verifications.sendEmailCode();
    if (error) {
      setFormError(
        getClerkErrorMessage(error) ?? "Could not resend the code.",
      );
      return;
    }
    setResendNotice("A new code is on its way to your inbox.");
  };

  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center">
        <ProudColabLogo className="mb-7" />

        <section className="w-full rounded-[26px] bg-white px-6 py-8 text-center shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-9">
          <div className="mx-auto flex size-[56px] items-center justify-center rounded-full bg-[#E8E4FF]">
            <MailCheck className="size-7 text-[#5A6EDB]" />
          </div>

          <h1 className="mt-6 text-[2.125rem] font-semibold tracking-[-0.04em] text-[#2F3743]">
            Check your inbox
          </h1>

          <div className="mt-4 space-y-3 text-[16px] leading-7 text-[#7A8591]">
            <p>We&apos;ve sent a 6-digit code to your email</p>
            <p className="font-semibold text-[#56606B]">
              {email ?? "your address"}
            </p>
            <p>Enter the code below to verify your account.</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div
              className="flex items-center justify-center gap-2 sm:gap-3"
              onPaste={handlePaste}
            >
              {digits.map((digit, index) => (
                <input
                  key={`otp-${index}`}
                  ref={(element) => {
                    inputRefs.current[index] = element;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  value={digit}
                  onChange={(event) => handleChange(index, event)}
                  onKeyDown={(event) => handleKeyDown(index, event)}
                  className="h-14 w-12 rounded-2xl border border-[#E5E9EF] bg-white text-center text-2xl font-semibold text-[#213C50] outline-none transition-colors focus:border-[#4E63D2] focus:ring-2 focus:ring-[#4E63D2]/20"
                />
              ))}
            </div>

            {formError ? (
              <p className="rounded-2xl bg-[#FFE9E5] px-4 py-3 text-sm font-medium text-[#B23A2B]">
                {formError}
              </p>
            ) : null}

            {resendNotice ? (
              <p className="rounded-2xl bg-[#E8F7EE] px-4 py-3 text-sm font-medium text-[#2F7A48]">
                {resendNotice}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={!signUp || !isComplete || submitting}
              className="h-12 w-full rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
            >
              {submitting ? "Verifying…" : "Verify and continue"}
            </button>
          </form>

          <p className="mt-5 text-sm text-[#8A95A1]">
            Didn&apos;t receive the email?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={!signUp || submitting}
              className="font-semibold text-[#4E63D2] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
            >
              Resend code
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}
