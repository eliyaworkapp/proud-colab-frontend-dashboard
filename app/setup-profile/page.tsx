import { ProudColabLogo } from "@/components/proud-colab-logo";
import Link from "next/link";
import { ChevronDown, CircleHelp } from "lucide-react";
import { ProfileUploadDropzone } from "./profile-upload-dropzone";

export default function SetupProfilePage() {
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
              Set up your profile
            </h1>
            <p className="mt-1 text-[16px] text-[#7A8591]">
              Complete your profile to lorem ipsum
            </p>

            <form className="mt-8 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="firstName"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    First name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    placeholder="Enter first name"
                    className="h-12 w-full rounded-full border border-[#E5E9EF] px-4 text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB] focus:border-[#C8D0DA]"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="lastName"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                  >
                    Last name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    placeholder="Enter last name"
                    className="h-12 w-full rounded-full border border-[#E5E9EF] px-4 text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB] focus:border-[#C8D0DA]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="experienceLevel"
                  className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]"
                >
                  Experience level
                </label>
                <div className="relative max-w-56">
                  <select
                    id="experienceLevel"
                    defaultValue=""
                    className="h-12 w-full appearance-none rounded-full border border-[#E5E9EF] bg-white px-4 pr-10 text-sm text-[#56606B] outline-none focus:border-[#C8D0DA]"
                  >
                    <option value="" disabled>
                      Select level
                    </option>
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#8A95A1]" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7683]">
                  Resume upload
                </label>
                <ProfileUploadDropzone />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  className="text-base font-medium text-[#C7CDD6]"
                >
                  Back
                </button>

                <Link
                  href="/profile-complete"
                  className="inline-flex h-12 items-center justify-center rounded-full bg-[#213C50] px-8 text-sm font-semibold text-white shadow-[0_12px_25px_rgba(33,60,80,0.2)] transition-colors hover:bg-[#1A3244]"
                >
                  Continue
                </Link>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
