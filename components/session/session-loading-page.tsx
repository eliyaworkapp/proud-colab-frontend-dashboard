import { ProudColabLogo } from "@/components/proud-colab-logo";

export function SessionLoadingPage({
  message = "Just a moment while we line things up…",
}: {
  message?: string;
}) {
  return (
    <main className="min-h-screen bg-proud-yellow px-4 py-10 text-proud-navy sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center text-center">
        <ProudColabLogo className="mb-7" />
        <section className="w-full rounded-[26px] bg-white px-6 py-8 shadow-[0_18px_60px_rgba(33,60,80,0.12)] sm:px-7 sm:py-9">
          <div className="mx-auto size-3 animate-pulse rounded-full bg-proud-navy" />
          <p className="mt-5 text-sm text-neutral-500">{message}</p>
        </section>
      </div>
    </main>
  );
}

export function WorkspaceLoadingPage({
  message = "Loading your workspace…",
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="text-center">
        <div className="mx-auto size-3 animate-pulse rounded-full bg-proud-navy" />
        <p className="mt-4 text-sm text-neutral-600">{message}</p>
      </div>
    </div>
  );
}
