"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronRight } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { useDashboard, useMe, useMyProfile } from "@/lib/api/hooks";
import {
  ROUTES,
  resolveHomeRoute,
  resolveOrgValidationStatus,
} from "@/lib/workspace/routes";

import { WorkspaceAccountMenu } from "./workspace-account-menu";

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { data: me } = useMe();
  const { data: profile } = useMyProfile();
  const { data: dashboard } = useDashboard();

  const isCandidate = me?.account_type === "candidate";
  const homeRoute =
    resolveHomeRoute({
      accountType: me?.account_type,
      candidateOnboardingComplete: Boolean(profile?.onboarding_completed_at),
      validationStatus: resolveOrgValidationStatus(dashboard),
    }) ?? ROUTES.dashboard;

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href={homeRoute} />}
              className="hover:bg-transparent active:bg-transparent"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-proud-navy text-white">
                <span className="text-xs font-semibold">PC</span>
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold text-proud-navy">
                  Proud Colab
                </span>
                <span className="truncate text-xs text-proud-muted">
                  Dashboard
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {isCandidate ? (
          <SidebarGroup>
            <SidebarGroupLabel className="text-proud-muted">Courses</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <Collapsible defaultOpen className="group/collapsible">
                  <SidebarMenuItem>
                    <CollapsibleTrigger
                      render={
                        <SidebarMenuButton
                          tooltip="Courses"
                          className="text-proud-navy hover:bg-proud-yellow/25 hover:text-proud-navy"
                        />
                      }
                    >
                      <BookOpen />
                      <span>Courses</span>
                      <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton
                            render={<Link href={ROUTES.coursesOverview} />}
                            isActive={pathname === ROUTES.coursesOverview}
                            className="text-proud-muted hover:bg-proud-yellow/25 hover:text-proud-navy data-active:bg-proud-yellow data-active:font-medium data-active:text-proud-navy"
                          >
                            Overview
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}
      </SidebarContent>

      <SidebarFooter>
        <SidebarSeparator />
        <WorkspaceAccountMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
