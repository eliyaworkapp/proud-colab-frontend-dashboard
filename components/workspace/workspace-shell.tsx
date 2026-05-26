"use client";

import { AppSidebar } from "@/components/workspace/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider defaultOpen>
      <AppSidebar />
      <SidebarInset className="bg-white">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-gray-200 px-4">
          <SidebarTrigger className="-ml-1 text-proud-navy" />
          <Separator orientation="vertical" className="mr-2 h-4" />
        </header>
        <div className="flex flex-1 flex-col">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
