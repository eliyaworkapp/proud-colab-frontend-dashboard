import { ProudColabLogo } from "@/components/proud-colab-logo";
import Link from "next/link";
import { ArrowRight, Building2, CircleCheckBig, CircleHelp } from "lucide-react";

export default function ProfileCompletePage() {
  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-6 text-[#213C50] sm:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col">
        <header className="flex items-center justify-between">
          <ProudColabLogo variant="header" />

          <Link
            href="#"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#6D6252] hover:text-[#213C50]"
          >
            Need help?
            <CircleHelp className="size-4" />
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center py-8">
          <section className="w-full max-w-lg rounded-[26px] bg-white px-8 py-10 text-center shadow-[0_20px_70px_rgba(33,60,80,0.14)] sm:px-9 sm:py-11">
            <div className="mx-auto flex size-[70px] items-center justify-center rounded-full bg-[#2F59DA] text-white shadow-[0_14px_28px_rgba(47,89,218,0.25)]">
              <CircleCheckBig className="size-9" />
            </div>

            <h1 className="mt-7 text-[2.2rem] font-semibold tracking-[-0.04em] text-[#2F3743]">
              You&apos;re all set!
            </h1>

            <p className="mx-auto mt-4 max-w-[24ch] text-[16px] leading-8 text-[#7A8591]">
              Your profile is ready. What would you like to do next?
            </p>

            <div className="mt-9 space-y-4">
              <Link
                href="/dashboard"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#213C50] px-6 text-sm font-semibold text-white shadow-[0_12px_25px_rgba(33,60,80,0.2)] transition-colors hover:bg-[#1A3244]"
              >
                Go to Dashboard
                <ArrowRight className="size-4" />
              </Link>

              <Link
                href="/setup-organization"
                className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#B7BFCA] bg-white px-6 text-sm font-semibold text-[#2F3743] transition-colors hover:bg-[#F8FAFC]"
              >
                <Building2 className="size-4" />
                Create Organization
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
