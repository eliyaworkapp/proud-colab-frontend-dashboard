"use client";

import { useState } from "react";
import { AtSign, Building2, Globe } from "lucide-react";

import {
  FormError,
  OnboardingNav,
  OnboardingProgress,
  OptionButton,
} from "@/components/onboarding/onboarding-shell";
import type { OnboardingQuestion } from "@/lib/onboarding/constants";

type Answers = Record<string, string | string[]>;

function getFieldValue(answers: Answers, field: string): string | string[] {
  return answers[field] ?? (field.endsWith("s") ? [] : "");
}

function setFieldValue(
  answers: Answers,
  field: string,
  value: string | string[],
): Answers {
  return { ...answers, [field]: value };
}

function toggleMultiValue(current: string[], value: string): string[] {
  return current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];
}

function validateQuestion(
  question: OnboardingQuestion,
  answers: Answers,
): string | null {
  if (question.kind === "profile") {
    const firstName = String(answers.first_name ?? "").trim();
    const lastName = String(answers.last_name ?? "").trim();
    if (!firstName || !lastName) {
      return "Please enter your first and last name.";
    }
    return null;
  }

  if (question.kind === "organization-details") {
    const companyName = String(answers.company_name ?? "").trim();
    const contactEmail = String(answers.contact_email ?? "").trim();
    if (!companyName) return "Please enter your company name.";
    if (!contactEmail) return "Please enter a contact email.";
    return null;
  }

  if (question.optional) return null;

  const value = getFieldValue(answers, question.field);
  if (Array.isArray(value)) {
    if (value.length === 0) return "Please select at least one option.";
    if (
      question.kind === "multi-max" &&
      question.maxSelections &&
      value.length > question.maxSelections
    ) {
      return `Please select up to ${question.maxSelections} options.`;
    }
    return null;
  }

  if (!String(value).trim()) return "Please select an option.";
  return null;
}

export function OnboardingQuestionFlow({
  questions,
  answers,
  onChange,
  onComplete,
  submitting,
  formError,
}: {
  questions: readonly OnboardingQuestion[];
  answers: Answers;
  onChange: (answers: Answers) => void;
  onComplete: (answers: Answers) => void | Promise<void>;
  submitting?: boolean;
  formError?: string | null;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [stepError, setStepError] = useState<string | null>(null);

  const question = questions[stepIndex];
  const totalSteps = questions.length;
  const isLastStep = stepIndex === totalSteps - 1;

  const handleContinue = async () => {
    const error = validateQuestion(question, answers);
    if (error) {
      setStepError(error);
      return;
    }
    setStepError(null);

    if (isLastStep) {
      await onComplete(answers);
      return;
    }
    setStepIndex(stepIndex + 1);
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleContinue();
  };

  const handleBack = () => {
    setStepError(null);
    setStepIndex(Math.max(0, stepIndex - 1));
  };

  return (
    <form
      autoComplete="on"
      onSubmit={handleFormSubmit}
      className="mt-6"
    >
      <OnboardingProgress currentStep={stepIndex + 1} totalSteps={totalSteps} />

      <div className="mt-8 space-y-4">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#2F3743]">
            {question.title}
          </h2>
          {question.subtitle ? (
            <p className="mt-1 text-sm text-[#7A8591]">{question.subtitle}</p>
          ) : null}
        </div>

        {question.kind === "profile" ? (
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
                name="firstName"
                autoComplete="given-name"
                type="text"
                value={String(answers.first_name ?? "")}
                onChange={(event) =>
                  onChange(setFieldValue(answers, "first_name", event.target.value))
                }
                onInput={(event) =>
                  onChange(
                    setFieldValue(
                      answers,
                      "first_name",
                      event.currentTarget.value,
                    ),
                  )
                }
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
                name="lastName"
                autoComplete="family-name"
                type="text"
                value={String(answers.last_name ?? "")}
                onChange={(event) =>
                  onChange(setFieldValue(answers, "last_name", event.target.value))
                }
                onInput={(event) =>
                  onChange(
                    setFieldValue(
                      answers,
                      "last_name",
                      event.currentTarget.value,
                    ),
                  )
                }
                placeholder="Enter last name"
                className="h-12 w-full rounded-full border border-[#E5E9EF] px-4 text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB] focus:border-[#C8D0DA]"
              />
            </div>
          </div>
        ) : null}

        {question.kind === "organization-details" ? (
          <div className="space-y-4">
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
                  name="organization"
                  autoComplete="organization"
                  type="text"
                  value={String(answers.company_name ?? "")}
                  onChange={(event) =>
                    onChange(
                      setFieldValue(answers, "company_name", event.target.value),
                    )
                  }
                  placeholder="e.g. Acme Corporation"
                  className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                />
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
                    name="url"
                    autoComplete="url"
                    type="url"
                    value={String(answers.website ?? "")}
                    onChange={(event) =>
                      onChange(setFieldValue(answers, "website", event.target.value))
                    }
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
                    name="email"
                    autoComplete="work email"
                    type="email"
                    value={String(answers.contact_email ?? "")}
                    onChange={(event) =>
                      onChange(
                        setFieldValue(answers, "contact_email", event.target.value),
                      )
                    }
                    placeholder="admin@company.com"
                    className="w-full bg-transparent text-sm text-[#213C50] outline-none placeholder:text-[#A4AFBB]"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {question.kind === "single" && question.options ? (
          <div className="space-y-2">
            {question.options.map((option) => (
              <OptionButton
                key={option}
                label={option}
                selected={getFieldValue(answers, question.field) === option}
                onClick={() =>
                  onChange(setFieldValue(answers, question.field, option))
                }
              />
            ))}
          </div>
        ) : null}

        {(question.kind === "multi" || question.kind === "multi-max") &&
        question.options ? (
          <div className="space-y-2">
            {question.options.map((option) => {
              const current = getFieldValue(answers, question.field);
              const selected =
                Array.isArray(current) && current.includes(option);
              return (
                <OptionButton
                  key={option}
                  label={option}
                  selected={selected}
                  onClick={() => {
                    const currentValues = Array.isArray(current) ? current : [];
                    const next = toggleMultiValue(currentValues, option);
                    if (
                      question.kind === "multi-max" &&
                      question.maxSelections &&
                      next.length > question.maxSelections
                    ) {
                      setStepError(
                        `You can select up to ${question.maxSelections} options.`,
                      );
                      return;
                    }
                    setStepError(null);
                    onChange(setFieldValue(answers, question.field, next));
                  }}
                />
              );
            })}
          </div>
        ) : null}

        {stepError ? <FormError message={stepError} /> : null}
        {formError ? <FormError message={formError} /> : null}
      </div>

      <OnboardingNav
        onBack={stepIndex > 0 ? handleBack : undefined}
        onContinue={handleContinue}
        canContinue={!submitting}
        submitting={submitting}
        continueLabel={isLastStep ? "Finish" : "Continue"}
        continueType="submit"
      />
    </form>
  );
}