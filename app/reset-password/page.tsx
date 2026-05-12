"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { useSignIn } from "@clerk/nextjs";
import { Eye, EyeOff, Lock, MailCheck } from "lucide-react";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import { getClerkErrorMessage } from "@/lib/clerk-errors";

const OTP_LENGTH = 6;

function ResetPasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailFromQuery = searchParams.get("email");
  const { signIn, fetchStatus } = useSignIn();

  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length: OTP_LENGTH }, () => ""),
  );
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"verify" | "set-password">("verify");
  const [formError, setFormError] = useState<string | null>(null);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const submitting = fetchStatus === "fetching";

  const code = useMemo(() => digits.join(""), [digits]);
  const isComplete = code.length === OTP_LENGTH && digits.every(Boolean);

  useEffect(() => {
    if (step === "verify") inputRefs.current[0]?.focus();
  }, [step]);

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
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();
    setDigits((current) => {
      const next = [...current];
      pasted
        .slice(0, OTP_LENGTH)
        .split("")
        .forEach((char, offset) => {
          next[offset] = char;
        });
      return next;
    });
    const nextFocus = Math.min(pasted.length, OTP_LENGTH) - 1;
    inputRefs.current[Math.max(nextFocus, 0)]?.focus();
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signIn || !isComplete) return;
    setFormError(null);
    setResendNotice(null);
    const { error } = await signIn.resetPasswordEmailCode.verifyCode({ code });
    if (error) {
      setFormError(
        getClerkErrorMessage(error) ?? "That code didn't work. Try again.",
      );
      return;
    }
    setStep("set-password");
  };

  const handleSubmitPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signIn) return;
    setFormError(null);
    const { error: submitError } =
      await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
      });
    if (submitError) {
      setFormError(
        getClerkErrorMessage(submitError) ?? "Could not set the new password.",
      );
      return;
    }
    const { error: finalizeError } = await signIn.finalize({
      navigate: ({ session }) => {
        router.push(session ? "/dashboard" : "/");
      },
    });
    if (finalizeError) {
      setFormError(
        getClerkErrorMessage(finalizeError) ?? "Could not sign you in.",
      );
    }
  };

  const handleResend = async () => {
    if (!signIn) return;
    setFormError(null);
    setResendNotice(null);
    const { error } = await signIn.resetPasswordEmailCode.sendCode();
    if (error) {
      setFormError(
        getClerkErrorMessage(error) ?? "Could not resend the code.",
      );
      return;
    }
    setResendNotice("A new code is on its way.");
  };

  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center">
        <ProudColabLogo className="mb-7" />

        <section className="w-full rounded-[26px] bg-white px-6 py-8 text-center shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-9">
          <div className="mx-auto flex size-[56px] items-center justify-center rounded-full bg-[#E8E4FF]">
            {step === "verify" ? (
              <MailCheck className="size-7 text-[#5A6EDB]" />
            ) : (
              <Lock className="size-7 text-[#5A6EDB]" />
            )}
          </div>

          <h1 className="mt-6 text-[2.05rem] font-semibold tracking-[-0.04em] text-[#2F3743]">
            {step === "verify" ? "Reset your password" : "Set a new password"}
          </h1>

          <div className="mt-4 space-y-3 text-[16px] leading-7 text-[#7A8591]">
            {step === "verify" ? (
              <>
                <p>We&apos;ve sent a 6-digit reset code to</p>
                <p className="font-semibold text-[#56606B]">
                  {emailFromQuery ?? "your email"}
                </p>
              </>
            ) : (
              <p>Choose a strong password to finish resetting your account.</p>
            )}
          </div>

          {step === "verify" ? (
            <form onSubmit={handleVerify} className="mt-8 space-y-5">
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
                disabled={!signIn || !isComplete || submitting}
                className="h-12 w-full rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
              >
                {submitting ? "Verifying…" : "Verify code"}
              </button>

              <p className="text-sm text-[#8A95A1]">
                Didn&apos;t get the code?{" "}
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={!signIn || submitting}
                  className="font-semibold text-[#4E63D2] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Resend
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSubmitPassword} className="mt-8 space-y-5">
              <div className="space-y-2 text-left">
                <label
                  htmlFor="new-password"
                  className="block text-[12px] font-semibold uppercase tracking-[0.16em] text-[#6B7683]"
                >
                  New password
                </label>
                <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                  <Lock className="size-4 text-[#9AA7B5]" />
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full bg-transparent text-sm tracking-[0.35em] text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="text-[#9AA7B5] transition-colors hover:text-[#56606B]"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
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

              <button
                type="submit"
                disabled={!signIn || submitting}
                className="h-12 w-full rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
              >
                {submitting ? "Saving…" : "Save new password"}
              </button>
            </form>
          )}

          <p className="mt-7 text-sm text-[#8A95A1]">
            <Link href="/" className="font-semibold text-[#4E63D2]">
              Back to sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordInner />
    </Suspense>
  );
}
