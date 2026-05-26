import type { Metadata } from "next";

import { WorkspaceLayoutClient } from "@/components/workspace/workspace-layout-client";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <WorkspaceLayoutClient>{children}</WorkspaceLayoutClient>;
}
