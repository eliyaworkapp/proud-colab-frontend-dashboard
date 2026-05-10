import Image from "next/image";
import Link from "next/link";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import { Eye, Lock, Mail, ShieldCheck } from "lucide-react";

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
  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center">
        <ProudColabLogo className="mb-7" />

        <section className="w-full rounded-[26px] bg-white px-6 py-7 shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-8">
          <h1 className="text-[2.05rem] font-semibold tracking-[-0.03em] text-[#2F3743]">
            Create an account to get started.
          </h1>

          <div className="mt-8 space-y-3">
            <button
              type="button"
              className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#F2F5F8] px-4 text-sm font-medium text-[#3C4B5A] transition-colors hover:bg-[#E9EEF3]"
            >
              <GoogleMark />
              <span>Sign up with Google</span>
            </button>

            <button
              type="button"
              className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#F2F5F8] px-4 text-sm font-medium text-[#3C4B5A] transition-colors hover:bg-[#E9EEF3]"
            >
              <MicrosoftMark />
              <span>Sign up with Microsoft</span>
            </button>
          </div>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#E7EBEF]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9AA7B5]">
              Or use email
            </span>
            <div className="h-px flex-1 bg-[#E7EBEF]" />
          </div>

          <form className="space-y-5">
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
                  type="password"
                  placeholder="........"
                  className="w-full bg-transparent text-sm tracking-[0.35em] text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                />
                <Eye className="size-4 text-[#9AA7B5]" />
              </div>
            </div>

            <Link
              href="/email-confirmation"
              className="mt-1 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244]"
            >
              Create Account
            </Link>
          </form>

          <p className="mt-7 text-center text-sm text-[#8A95A1]">
            Already have an account?{" "}
            <Link href="/" className="font-semibold text-[#213C50]">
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
