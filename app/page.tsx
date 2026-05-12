"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useSignIn } from "@clerk/nextjs";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";

import { ComingSoonPopover } from "@/components/coming-soon-popover";
import { ProudColabLogo } from "@/components/proud-colab-logo";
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

export default function HomePage() {
  const router = useRouter();
  const { signIn, fetchStatus } = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submitting = fetchStatus === "fetching";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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

    const { error: finalizeError } = await signIn.finalize({
      navigate: ({ session }) => {
        router.push(session ? "/dashboard" : "/");
      },
    });
    if (finalizeError) {
      setFormError(getClerkErrorMessage(finalizeError) ?? "Could not complete sign-in.");
    }
  };

  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-5xl flex-col">
        <div className="flex flex-1 flex-col items-center justify-center">
          <ProudColabLogo className="mb-7" />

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
              <Link href="/create-account" className="font-semibold text-[#4E63D2]">
                Sign Up
              </Link>
            </p>
          </section>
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
