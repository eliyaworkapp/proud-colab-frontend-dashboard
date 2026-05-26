import Link from "next/link";
import { CircleHelp } from "lucide-react";

import { ProudColabLogo } from "@/components/proud-colab-logo";

export function OnboardingShell({
  title,
  subtitle,
  children,
  loading,
  wide,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  loading?: boolean;
  wide?: boolean;
}) {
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
          <section
            className={`w-full rounded-[26px] bg-white px-8 py-8 shadow-[0_20px_70px_rgba(33,60,80,0.14)] sm:px-9 sm:py-9 ${
              wide ? "max-w-4xl" : "max-w-2xl"
            }`}
          >
            <h1 className="text-[2.125rem] font-semibold tracking-[-0.04em] text-[#2F3743]">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1 text-[16px] text-[#7A8591]">{subtitle}</p>
            ) : null}

            {loading ? (
              <p className="mt-8 text-sm text-[#7A8591]">Loading…</p>
            ) : (
              children
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export function OnboardingProgress({
  currentStep,
  totalSteps,
}: {
  currentStep: number;
  totalSteps: number;
}) {
  const progress = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="mt-6 space-y-2">
      <div className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-[0.18em] text-[#8A95A1]">
        <span>
          Question {currentStep} of {totalSteps}
        </span>
        <span>{progress}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#ECEFF3]">
        <div
          className="h-full rounded-full bg-[#213C50] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export function OnboardingNav({
  onBack,
  onContinue,
  canContinue,
  submitting,
  continueLabel = "Continue",
  backDisabled,
  continueType = "button",
}: {
  onBack?: () => void;
  onContinue: () => void;
  canContinue: boolean;
  submitting?: boolean;
  continueLabel?: string;
  backDisabled?: boolean;
  continueType?: "button" | "submit";
}) {
  return (
    <div className="flex items-center justify-between pt-6">
      <button
        type="button"
        onClick={onBack}
        disabled={!onBack || backDisabled}
        className="text-base font-medium text-[#56606B] transition-colors hover:text-[#213C50] disabled:cursor-not-allowed disabled:text-[#C7CDD6]"
      >
        Back
      </button>

      <button
        type={continueType}
        onClick={continueType === "button" ? onContinue : undefined}
        disabled={!canContinue || submitting}
        className="inline-flex h-12 items-center justify-center rounded-full bg-[#213C50] px-8 text-sm font-semibold text-white shadow-[0_12px_25px_rgba(33,60,80,0.2)] transition-colors hover:bg-[#1A3244] disabled:cursor-not-allowed disabled:bg-[#3C5A75]"
      >
        {submitting ? "Saving…" : continueLabel}
      </button>
    </div>
  );
}

export function OptionButton({
  selected,
  label,
  onClick,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
        selected
          ? "border-[#213C50] bg-[#F2F5F8] text-[#213C50]"
          : "border-[#E5E9EF] bg-white text-[#56606B] hover:border-[#C8D0DA] hover:bg-[#FAFBFC]"
      }`}
    >
      {label}
    </button>
  );
}

export function OptionCard({
  selected,
  title,
  description,
  icon: Icon,
  onClick,
}: {
  selected: boolean;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-full flex-col rounded-[22px] border p-5 text-left transition-colors sm:p-6 ${
        selected
          ? "border-[#213C50] bg-[#F2F5F8] shadow-[0_0_0_1px_#213C50]"
          : "border-[#E5E9EF] bg-white hover:border-[#C8D0DA] hover:bg-[#FAFBFC]"
      }`}
    >
      <span
        className={`inline-flex size-10 items-center justify-center rounded-full ${
          selected
            ? "bg-[#213C50] text-white"
            : "bg-[#ECEFF3] text-[#6B7683]"
        }`}
      >
        <Icon className="size-5" />
      </span>
      <span
        className={`mt-4 text-[17px] font-semibold leading-snug sm:text-lg ${
          selected ? "text-[#213C50]" : "text-[#2F3743]"
        }`}
      >
        {title}
      </span>
      <span className="mt-2 text-xs leading-5 text-[#8A95A1]">{description}</span>
    </button>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      aria-live="polite"
      className="rounded-2xl border border-[#F4C7BF] bg-[#FFF1ED] px-4 py-3 text-sm text-[#B23A2B]"
    >
      <p className="font-semibold">Something needs your attention</p>
      <p className="mt-1 text-[#8C3023]">{message}</p>
    </div>
  );
}
