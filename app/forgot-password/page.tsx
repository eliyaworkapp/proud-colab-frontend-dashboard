import { ProudColabLogo } from "@/components/proud-colab-logo";
import Link from "next/link";
import { Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center">
        <ProudColabLogo className="mb-7" />

        <section className="w-full rounded-[26px] bg-white px-6 py-7 shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-8">
          <h1 className="text-center text-[2.05rem] font-semibold tracking-[-0.03em] text-[#2F3743]">
            Forgot password?
          </h1>
          <p className="mt-3 text-center text-[16px] leading-7 text-[#7A8591]">
            Enter your email address and we&apos;ll send you a reset link.
          </p>

          <form className="mt-8 space-y-5">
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

            <Link
              href="/email-confirmation"
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244]"
            >
              Send reset link
            </Link>
          </form>

          <p className="mt-7 text-center text-sm text-[#8A95A1]">
            Remembered your password?{" "}
            <Link href="/" className="font-semibold text-[#4E63D2]">
              Back to sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
