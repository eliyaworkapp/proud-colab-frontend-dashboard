import { ProudColabLogo } from "@/components/proud-colab-logo";
import Link from "next/link";
import { MailCheck } from "lucide-react";

export default function EmailConfirmationPage() {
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
            <p>We&apos;ve sent a confirmation link to your email</p>
            <p className="font-semibold text-[#56606B]">aqlex.fisher@example.com</p>
            <p>
              Please click the link in the email to
              <br />
              verify your account and get started.
            </p>
          </div>

          <button
            type="button"
            className="mt-8 h-12 w-full rounded-full border border-[#213C50] bg-white text-sm font-semibold text-[#213C50] transition-colors hover:bg-[#F8FAFC]"
          >
            Close this Page
          </button>

          <p className="mt-5 text-sm text-[#8A95A1]">
            Didn&apos;t receive the email?{" "}
            <Link href="#" className="font-semibold text-[#4E63D2]">
              Resend link
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
