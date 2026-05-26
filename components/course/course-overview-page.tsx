import type { ReactNode } from "react";
import {
  Check,
  MessageCircle,
  Notebook,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";

import { courseOverviewContent as content } from "@/content/course-overview";
import { cn } from "@/lib/utils";

const featureIcons: Record<string, LucideIcon> = {
  Video,
  Users,
  MessageCircle,
  Notebook,
};

const featureIconStyles: Record<string, string> = {
  Video: "bg-sky-100 text-sky-700",
  Users: "bg-emerald-100 text-emerald-700",
  MessageCircle: "bg-violet-100 text-violet-700",
  Notebook: "bg-proud-yellow/30 text-proud-navy",
};

const assessmentBadgeStyles = [
  "bg-proud-navy text-white",
  "bg-emerald-600 text-white",
  "bg-proud-yellow-active text-white",
] as const;

function Section({
  heading,
  children,
  className,
}: {
  heading: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("space-y-4", className)}>
      <h2 className="text-xl font-medium text-proud-navy">{heading}</h2>
      {children}
    </section>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-proud-navy/10 bg-white p-4">
      <p className="text-xs text-proud-muted">{label}</p>
      <p className="mt-1 text-base font-medium text-proud-navy">{value}</p>
    </div>
  );
}

export function CourseOverviewPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8 lg:px-10">
      <div className="space-y-7">
        <header className="space-y-3 border-b border-proud-navy/10 pb-7">
          <p className="text-xs font-medium tracking-[0.2em] text-proud-yellow-active uppercase">
            {content.metadata.eyebrow}
          </p>
          <h1 className="text-3xl font-medium tracking-tight text-proud-navy">
            {content.metadata.heading}
          </h1>
          <p className="max-w-3xl text-base leading-7 text-proud-muted">
            {content.metadata.intro}
          </p>
        </header>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
          {content.keyStats.map((stat) => (
            <MetricCard key={stat.label} {...stat} />
          ))}
        </div>

        <Section heading={content.philosophy.heading}>
          <p className="text-base leading-7 text-proud-muted">
            {content.philosophy.body}
          </p>
        </Section>

        <Section heading={content.learningOutcomes.heading}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {content.learningOutcomes.items.map((item) => (
              <li
                key={item}
                className="flex gap-3 rounded-xl border border-proud-navy/10 bg-white p-4 text-sm leading-6 text-proud-navy"
              >
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-100"
                >
                  <Check className="size-3.5 text-emerald-700" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section heading={content.weeklyCurriculum.heading}>
          <ol className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3">
            {content.weeklyCurriculum.modules.map((module) => (
              <li
                key={module.week}
                className="list-none rounded-xl border border-proud-navy/10 bg-white p-4"
              >
                <span className="inline-flex rounded-lg bg-proud-yellow/25 px-2.5 py-1 text-xs font-medium text-proud-navy">
                  {module.week}
                </span>
                <h3 className="mt-3 text-base font-medium text-proud-navy">
                  {module.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-proud-muted">
                  {module.subtitle}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        <Section heading={content.howItWorks.heading}>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
            {content.howItWorks.features.map((feature) => {
              const Icon = featureIcons[feature.icon];
              const iconStyle =
                featureIconStyles[feature.icon] ??
                "bg-proud-yellow/20 text-proud-navy";

              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-proud-navy/10 bg-white p-4"
                >
                  {Icon ? (
                    <span
                      className={cn(
                        "inline-flex size-10 items-center justify-center rounded-xl",
                        iconStyle,
                      )}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                  ) : null}
                  <h3 className="mt-3 text-base font-medium text-proud-navy">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-proud-muted">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Section>

        <Section heading={content.timeCommitment.heading}>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
            {content.timeCommitment.items.map((item) => (
              <MetricCard key={item.label} {...item} />
            ))}
          </div>
        </Section>

        <Section heading={content.assessment.heading}>
          <div className="overflow-hidden rounded-xl border border-proud-navy/10 bg-white">
            {content.assessment.steps.map((step, index) => (
              <div key={step.number}>
                {index > 0 ? (
                  <div className="border-t border-proud-navy/10" />
                ) : null}
                <div className="flex gap-4 p-5">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-medium",
                      assessmentBadgeStyles[
                        index % assessmentBadgeStyles.length
                      ],
                    )}
                  >
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-base font-medium text-proud-navy">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-proud-muted">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
