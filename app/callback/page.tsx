"use client";

import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";

import { ProudColabLogo } from "@/components/proud-colab-logo";

export default function CallbackPage() {
  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center text-center">
        <ProudColabLogo className="mb-7" />

        <section className="w-full rounded-[26px] bg-white px-6 py-8 shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-9">
          <div className="mx-auto size-3 animate-pulse rounded-full bg-[#213C50]" />
          <h1 className="mt-6 text-[1.75rem] font-semibold tracking-[-0.03em] text-[#2F3743]">
            Completing sign-in…
          </h1>
          <p className="mt-3 text-sm text-[#7A8591]">
            We&apos;re finishing up your authentication. This only takes a
            moment.
          </p>
        </section>
      </div>

      <AuthenticateWithRedirectCallback
        signInForceRedirectUrl="/dashboard"
        signUpForceRedirectUrl="/choose-account-type"
      />
    </main>
  );
}
