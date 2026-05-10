import Image from "next/image";
import Link from "next/link";

import { ProudColabLogo } from "@/components/proud-colab-logo";
import { Eye, Lock, Mail } from "lucide-react";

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
              <Link
                href="/setup-profile"
                className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#F2F5F8] px-4 text-sm font-medium text-[#3C4B5A] transition-colors hover:bg-[#E9EEF3]"
              >
                <GoogleMark />
                <span>Sign in with Google</span>
              </Link>

              <Link
                href="/setup-profile"
                className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#F2F5F8] px-4 text-sm font-medium text-[#3C4B5A] transition-colors hover:bg-[#E9EEF3]"
              >
                <MicrosoftMark />
                <span>Sign in with Microsoft</span>
              </Link>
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
                    type="password"
                    placeholder="........"
                    className="w-full bg-transparent text-sm tracking-[0.35em] text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                  />
                  <Eye className="size-4 text-[#9AA7B5]" />
                </div>
              </div>

              <Link
                href="/setup-profile"
                className="mt-1 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244]"
              >
                Sign In to Account
              </Link>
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
