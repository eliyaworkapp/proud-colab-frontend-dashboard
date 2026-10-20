"use client";

import Image from "next/image";
import Link from "next/link";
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

import { useSignIn } from "@clerk/nextjs";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";

import { ComingSoonPopover } from "@/components/coming-soon-popover";
import { ProudColabLogo } from "@/components/proud-colab-logo";
import { acceptInviteReturnPath } from "@/lib/auth/invite-return";
import { getClerkErrorMessage } from "@/lib/clerk-errors";

const OTP_LENGTH = 6;

type Step = "credentials" | "mfa";
type MfaMethod = "email_code" | "phone_code" | "totp" | "backup_code";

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

// Picks the friendliest available second-factor strategy from whatever Clerk
// returns. We auto-send codes for email/phone; TOTP and backup codes are
// entered straight from the user's authenticator app.
function pickMfaMethod(
  supported: ReadonlyArray<{ strategy: string }>,
): MfaMethod | null {
  const strategies = new Set(supported.map((factor) => factor.strategy));
  if (strategies.has("totp")) return "totp";
  if (strategies.has("email_code")) return "email_code";
  if (strategies.has("phone_code")) return "phone_code";
  if (strategies.has("backup_code")) return "backup_code";
  return null;
}

export default function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteReturnPath = acceptInviteReturnPath(searchParams.get("next"));
  const { signIn, fetchStatus } = useSignIn();

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [mfaMethod, setMfaMethod] = useState<MfaMethod | null>(null);
  const [mfaIdentifier, setMfaIdentifier] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length: OTP_LENGTH }, () => ""),
  );
  const [backupCode, setBackupCode] = useState("");
  const [mfaSubmitting, setMfaSubmitting] = useState(false);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const otpCode = useMemo(() => digits.join(""), [digits]);
  const isOtpComplete = otpCode.length === OTP_LENGTH && digits.every(Boolean);

  const submitting = fetchStatus === "fetching" || mfaSubmitting;
  const isCodeStrategy =
    mfaMethod === "email_code" ||
    mfaMethod === "phone_code" ||
    mfaMethod === "totp";

  useEffect(() => {
    if (step === "mfa" && isCodeStrategy) inputRefs.current[0]?.focus();
  }, [step, isCodeStrategy]);

  const handleCredentialsSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (!signIn) return;
    setFormError(null);

    const { error: createError } = await signIn.create({ identifier: email });
    if (createError) {
      setFormError(getClerkErrorMessage(createError) ?? "Could not start sign-in.");
      return;
    }

    const { error: passwordError } = await signIn.password({
      password,
      identifier: email,
    });
    if (passwordError) {
      setFormError(getClerkErrorMessage(passwordError) ?? "Invalid email or password.");
      return;
    }

    if (signIn.status === "complete") {
      await finalizeSignIn();
      return;
    }

    if (signIn.status === "needs_second_factor") {
      const method = pickMfaMethod(signIn.supportedSecondFactors ?? []);
      if (!method) {
        setFormError(
          "Two-factor authentication is required, but no supported method was found for this account.",
        );
        return;
      }
      setMfaMethod(method);

      // For email/phone, Clerk needs us to actually send the code before the
      // user can enter it. TOTP and backup codes are generated client-side.
      if (method === "email_code") {
        const { error } = await signIn.mfa.sendEmailCode();
        if (error) {
          setFormError(
            getClerkErrorMessage(error) ?? "Could not send the verification code.",
          );
          return;
        }
        setMfaIdentifier(
          signIn.supportedSecondFactors?.find(
            (factor) => factor.strategy === "email_code",
          )?.safeIdentifier ?? null,
        );
      } else if (method === "phone_code") {
        const { error } = await signIn.mfa.sendPhoneCode();
        if (error) {
          setFormError(
            getClerkErrorMessage(error) ?? "Could not send the verification code.",
          );
          return;
        }
        setMfaIdentifier(
          signIn.supportedSecondFactors?.find(
            (factor) => factor.strategy === "phone_code",
          )?.safeIdentifier ?? null,
        );
      }

      setStep("mfa");
      return;
    }

    setFormError(
      `Sign-in needs an extra step (${signIn.status}) that isn't supported here yet.`,
    );
  };

  const finalizeSignIn = async () => {
    if (!signIn) return;
    const { error: finalizeError } = await signIn.finalize({
      navigate: ({ session }) => {
        if (session && inviteReturnPath) {
          router.push(inviteReturnPath);
          return;
        }
        router.push(session ? "/dashboard" : "/");
      },
    });
    if (finalizeError) {
      setFormError(
        getClerkErrorMessage(finalizeError) ?? "Could not complete sign-in.",
      );
    }
  };

  const verifyMfa = async () => {
    if (!signIn || !mfaMethod) return;
    setMfaSubmitting(true);
    setFormError(null);
    setResendNotice(null);
    try {
      let error: unknown = null;
      if (mfaMethod === "email_code") {
        ({ error } = await signIn.mfa.verifyEmailCode({ code: otpCode }));
      } else if (mfaMethod === "phone_code") {
        ({ error } = await signIn.mfa.verifyPhoneCode({ code: otpCode }));
      } else if (mfaMethod === "totp") {
        ({ error } = await signIn.mfa.verifyTOTP({ code: otpCode }));
      } else if (mfaMethod === "backup_code") {
        ({ error } = await signIn.mfa.verifyBackupCode({ code: backupCode }));
      }
      if (error) {
        setFormError(
          getClerkErrorMessage(error) ?? "That code didn't work. Try again.",
        );
        return;
      }
      await finalizeSignIn();
    } finally {
      setMfaSubmitting(false);
    }
  };

  const handleMfaSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void verifyMfa();
  };

  const handleResend = async () => {
    if (!signIn || !mfaMethod) return;
    setFormError(null);
    setResendNotice(null);
    let error: unknown = null;
    if (mfaMethod === "email_code") {
      ({ error } = await signIn.mfa.sendEmailCode());
    } else if (mfaMethod === "phone_code") {
      ({ error } = await signIn.mfa.sendPhoneCode());
    } else {
      return;
    }
    if (error) {
      setFormError(getClerkErrorMessage(error) ?? "Could not resend the code.");
      return;
    }
    setResendNotice("A new code is on its way.");
  };

  const updateDigit = (index: number, value: string) => {
    setDigits((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  };

  const handleOtpChange = (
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

  const handleOtpKeyDown = (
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

  const handleOtpPaste = (event: ClipboardEvent<HTMLInputElement>) => {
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

  const mfaTitle =
    mfaMethod === "totp"
      ? "Enter your authenticator code"
      : mfaMethod === "backup_code"
        ? "Enter a backup code"
        : "Enter your verification code";

  const mfaDescription = (() => {
    if (mfaMethod === "totp") {
      return "Open your authenticator app and enter the 6-digit code it shows.";
    }
    if (mfaMethod === "backup_code") {
      return "Use one of the backup codes you saved when setting up two-step verification.";
    }
    const target =
      mfaIdentifier ?? (mfaMethod === "email_code" ? "your email" : "your phone");
    return `We sent a 6-digit code to ${target}.`;
  })();

  const canSubmitMfa = mfaMethod === "backup_code"
    ? backupCode.trim().length > 0
    : isOtpComplete;

  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-5xl flex-col">
        <div className="flex flex-1 flex-col items-center justify-center">
          <ProudColabLogo className="mb-7" />

          {step === "credentials" ? (
            <section className="w-full max-w-md rounded-[26px] bg-white px-6 py-7 shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-8">
              <h1 className="text-center text-[2rem] font-semibold tracking-[-0.03em] text-[#2F3743]">
                Sign in to continue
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
                      <span>Sign in with Google</span>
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
                      <span>Sign in with Microsoft</span>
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

              <form className="space-y-5" onSubmit={handleCredentialsSubmit}>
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
                  <div className="flex items-center justify-between gap-4">
                    <label
                      htmlFor="password"
                      className="block text-[12px] font-semibold uppercase tracking-[0.16em] text-[#6B7683]"
                    >
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-[#4E63D2] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                    <Lock className="size-4 text-[#9AA7B5]" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="........"
                      className="w-full bg-transparent text-sm tracking-[0.35em] text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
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

                <button
                  type="submit"
                  disabled={!signIn || submitting}
                  className="mt-1 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
                >
                  {submitting ? "Signing in…" : "Sign In to Account"}
                </button>
              </form>

              <p className="mt-7 text-center text-sm text-[#8A95A1]">
                Don&apos;t have an account?{" "}
                <Link
                  href={
                    inviteReturnPath
                      ? `/create-account?next=${encodeURIComponent(inviteReturnPath)}`
                      : "/create-account"
                  }
                  className="font-semibold text-[#4E63D2]"
                >
                  Sign Up
                </Link>
              </p>
            </section>
          ) : (
            <section className="w-full max-w-md rounded-[26px] bg-white px-6 py-8 text-center shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-9">
              <div className="mx-auto flex size-[56px] items-center justify-center rounded-full bg-[#E8E4FF]">
                <ShieldCheck className="size-7 text-[#5A6EDB]" />
              </div>

              <h1 className="mt-6 text-[2rem] font-semibold tracking-[-0.04em] text-[#2F3743]">
                {mfaTitle}
              </h1>

              <p className="mt-4 text-[15px] leading-7 text-[#7A8591]">
                {mfaDescription}
              </p>

              <form onSubmit={handleMfaSubmit} className="mt-8 space-y-5">
                {mfaMethod === "backup_code" ? (
                  <input
                    type="text"
                    inputMode="text"
                    autoComplete="one-time-code"
                    autoFocus
                    required
                    value={backupCode}
                    onChange={(event) => setBackupCode(event.target.value)}
                    placeholder="xxxx-xxxx"
                    className="h-14 w-full rounded-2xl border border-[#E5E9EF] bg-white px-4 text-center text-lg font-semibold tracking-[0.2em] text-[#213C50] outline-none transition-colors focus:border-[#4E63D2] focus:ring-2 focus:ring-[#4E63D2]/20"
                  />
                ) : (
                  <div
                    className="flex items-center justify-center gap-2 sm:gap-3"
                    onPaste={handleOtpPaste}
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
                        onChange={(event) => handleOtpChange(index, event)}
                        onKeyDown={(event) => handleOtpKeyDown(index, event)}
                        className="h-14 w-12 rounded-2xl border border-[#E5E9EF] bg-white text-center text-2xl font-semibold text-[#213C50] outline-none transition-colors focus:border-[#4E63D2] focus:ring-2 focus:ring-[#4E63D2]/20"
                      />
                    ))}
                  </div>
                )}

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
                  disabled={!signIn || !canSubmitMfa || submitting}
                  className="h-12 w-full rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
                >
                  {submitting ? "Verifying…" : "Verify and continue"}
                </button>
              </form>

              {mfaMethod === "email_code" || mfaMethod === "phone_code" ? (
                <p className="mt-5 text-sm text-[#8A95A1]">
                  Didn&apos;t receive the code?{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={!signIn || submitting}
                    className="font-semibold text-[#4E63D2] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Resend code
                  </button>
                </p>
              ) : null}

              <p className="mt-7 text-sm text-[#8A95A1]">
                <button
                  type="button"
                  onClick={() => {
                    setStep("credentials");
                    setFormError(null);
                    setResendNotice(null);
                    setDigits(Array.from({ length: OTP_LENGTH }, () => ""));
                    setBackupCode("");
                  }}
                  className="font-semibold text-[#4E63D2] hover:underline"
                >
                  Back to sign in
                </button>
              </p>
            </section>
          )}
        </div>

        <footer className="flex flex-col gap-3 pb-2 pt-8 text-[14px] text-[#9A865D] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2024 Proud SaaS Platform. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="#" className="hover:text-[#7F6B45] hover:underline">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-[#7F6B45] hover:underline">
              Terms of Service
            </Link>
            <Link href="#" className="hover:text-[#7F6B45] hover:underline">
              Help Center
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
