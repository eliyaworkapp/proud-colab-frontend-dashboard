import { ProudColabLogo } from "@/components/proud-colab-logo";
import Link from "next/link";
import {
  Building2,
  ChevronDown,
  CircleHelp,
  Globe,
  AtSign,
  ArrowRight,
  BriefcaseBusiness,
  Users,
} from "lucide-react";

export default function SetupOrganizationPage() {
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
          <section className="w-full max-w-2xl rounded-[26px] bg-white px-8 py-8 shadow-[0_20px_70px_rgba(33,60,80,0.14)] sm:px-9 sm:py-9">
            <h1 className="text-[2.125rem] font-semibold tracking-[-0.04em] text-[#2F3743]">
              Organization Profile
            </h1>
            <p className="mt-1 max-w-[36ch] text-[16px] text-[#7A8591]">
              This information will be visible to your organization members.
            </p>

            <div className="mt-6 h-px w-full bg-[#ECEFF3]" />

            <form className="mt-6 space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="companyName"
                  className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                >
                  Company name
                </label>
                <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                  <Building2 className="size-4 text-[#9AA7B5]" />
                  <input
                    id="companyName"
                    type="text"
                    placeholder="e.g. Acme Corporation"
                    className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="industry"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    Industry
                  </label>
                  <div className="relative">
                    <BriefcaseBusiness className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#9AA7B5]" />
                    <select
                      id="industry"
                      defaultValue=""
                      className="h-12 w-full appearance-none rounded-full bg-[#F2F5F8] px-10 pr-10 text-sm text-[#56606B] outline-none"
                    >
                      <option value="" disabled>
                        Select Industry
                      </option>
                      <option>Technology</option>
                      <option>Education</option>
                      <option>Healthcare</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#8A95A1]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="companySize"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    Company size
                  </label>
                  <div className="relative">
                    <Users className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#9AA7B5]" />
                    <select
                      id="companySize"
                      defaultValue=""
                      className="h-12 w-full appearance-none rounded-full bg-[#F2F5F8] px-10 pr-10 text-sm text-[#56606B] outline-none"
                    >
                      <option value="" disabled>
                        Select Size
                      </option>
                      <option>1-10</option>
                      <option>11-50</option>
                      <option>51-200</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#8A95A1]" />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="website"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    Website URL
                  </label>
                  <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                    <Globe className="size-4 text-[#9AA7B5]" />
                    <input
                      id="website"
                      type="url"
                      placeholder="https://company.com"
                      className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contactEmail"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    Contact email
                  </label>
                  <div className="flex h-12 items-center gap-3 rounded-full bg-[#F2F5F8] px-4">
                    <AtSign className="size-4 text-[#9AA7B5]" />
                    <input
                      id="contactEmail"
                      type="email"
                      placeholder="admin@company.com"
                      className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-5">
                <Link
                  href="/validate-organization"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#213C50] px-7 text-sm font-semibold text-white shadow-[0_12px_25px_rgba(33,60,80,0.2)] transition-colors hover:bg-[#1A3244]"
                >
                  Create Organization
                  <ArrowRight className="size-4" />
                </Link>

                <Link
                  href="#"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-[#B7BFCA] bg-white px-7 text-sm font-semibold text-[#2F3743] transition-colors hover:bg-[#F8FAFC]"
                >
                  Skip for Now
                </Link>
              </div>
            </form>

            <p className="mt-5 text-[12px] leading-5 text-[#8A95A1]">
              By creating an organization, you agree to the Proud{" "}
              <Link href="#" className="font-semibold text-[#56606B]">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="#" className="font-semibold text-[#56606B]">
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
