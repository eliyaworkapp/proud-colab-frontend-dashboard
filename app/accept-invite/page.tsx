import { ProudColabLogo } from "@/components/proud-colab-logo";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

function OrgBadge() {
  return (
    <div className="flex size-10 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#8DF3FF,transparent_30%),conic-gradient(from_120deg,#4A25A8,#2A82FF,#11B3B2,#F0D84A,#E94B89,#4A25A8)] text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-sm">
      Corp
    </div>
  );
}

function InviteMailBadge() {
  return (
    <div className="flex size-10 items-center justify-center rounded-full bg-[#E8E4FF] text-[#5A6EDB] shadow-sm">
      <Mail className="size-4" />
    </div>
  );
}

function UserPillAvatar() {
  return (
    <div className="flex size-5 items-center justify-center rounded-full bg-[linear-gradient(180deg,#FFBF7D,#F08A3C)] text-[11px] font-semibold text-[#213C50]">
      A
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <main className="min-h-screen bg-[#FFCC66] px-4 py-10 text-[#213C50] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center">
        <ProudColabLogo className="mb-8" />

        <section className="w-full rounded-[26px] bg-white px-7 py-8 text-center shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-8 sm:py-9">
          <div className="flex items-center justify-center">
            <div className="flex items-center rounded-full bg-white px-1 py-1 shadow-[0_6px_24px_rgba(33,60,80,0.08)]">
              <OrgBadge />
              <div className="-ml-1">
                <InviteMailBadge />
              </div>
            </div>
          </div>

          <h1 className="mx-auto mt-7 max-w-[15ch] text-[2.125rem] font-semibold leading-[1.15] tracking-[-0.04em] text-[#2F3743]">
            Acme Corp has invited you to join their team on Proud.
          </h1>

          <p className="mx-auto mt-5 max-w-[28ch] text-[16px] leading-8 text-[#7A8591]">
            By joining, you&apos;ll get access to Acme Corp&apos;s LMS resources
            and collaborative workspace.
          </p>

          <button
            type="button"
            className="mt-8 h-12 w-full rounded-full bg-[#213C50] text-sm font-semibold text-white transition-colors hover:bg-[#1A3244]"
          >
            Join Organization
          </button>

          <div className="mt-8 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F2F5F8] px-4 py-2 text-sm font-medium text-[#56606B]">
              <UserPillAvatar />
              <span>aqlex.fisher@example.com</span>
            </div>
          </div>

          <Link
            href="#"
            className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#4E63D2] hover:underline"
          >
            Sign in with a different account
            <ArrowRight className="size-4" />
          </Link>
        </section>

        <footer className="mt-8 flex items-center justify-center gap-8 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8A7548]">
          <Link href="#" className="hover:text-[#6F5E3A]">
            Support
          </Link>
          <Link href="#" className="hover:text-[#6F5E3A]">
            Privacy
          </Link>
          <Link href="#" className="hover:text-[#6F5E3A]">
            Terms
          </Link>
        </footer>
      </div>
    </main>
  );
}
