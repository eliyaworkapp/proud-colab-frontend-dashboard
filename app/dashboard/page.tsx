import { ProudColabLogo } from "@/components/proud-colab-logo";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl flex-col items-center justify-center">
        <ProudColabLogo className="mb-8" />

        <section className="w-full max-w-xl rounded-[26px] bg-white px-8 py-12 text-center shadow-[0_20px_70px_rgba(33,60,80,0.14)] sm:px-10 sm:py-14">
          <div className="mx-auto mb-6 size-3 rounded-full bg-[#213C50]" />
          <h1 className="text-[2.25rem] font-semibold tracking-[-0.04em] text-[#2F3743]">
            Dashboard coming soon
          </h1>
          <p className="mx-auto mt-4 max-w-[30ch] text-[16px] leading-8 text-[#7A8591]">
            Your main workspace is on the way. This page is ready to hold the
            upcoming dashboard experience.
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-full border border-[#B7BFCA] bg-white px-6 text-sm font-semibold text-[#2F3743] transition-colors hover:bg-[#F8FAFC]"
            >
              Sign out
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
