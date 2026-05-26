"use client";

import { notFound, useRouter } from "next/navigation";

import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { WorkspaceRouteGuard } from "@/components/workspace/workspace-route-guard";

export function WorkspaceLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <WorkspaceShell>
      <WorkspaceRouteGuard
        notFound={notFound}
        redirect={(href) => router.replace(href)}
      >
        {children}
      </WorkspaceRouteGuard>
    </WorkspaceShell>
  );
}
