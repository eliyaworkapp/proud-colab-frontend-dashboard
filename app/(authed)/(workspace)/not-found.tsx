"use client";

import { WorkspaceNotFound, useWorkspaceHomeRoute } from "@/components/workspace/workspace-route-guard";

export default function WorkspaceNotFoundPage() {
  const homeRoute = useWorkspaceHomeRoute();

  return <WorkspaceNotFound homeRoute={homeRoute} />;
}
