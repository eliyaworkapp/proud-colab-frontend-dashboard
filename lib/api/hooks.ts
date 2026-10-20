"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";
import { queryKeys } from "./keys";
import type {
  CandidateProfile,
  CandidateProfilePatch,
  CreateOrganizationInvitePayload,
  DashboardResponse,
  LmsLinksResponse,
  MePatchPayload,
  MeResponse,
  Organization,
  OrganizationCreatePayload,
  OrganizationInvite,
  OrganizationPatchPayload,
} from "./types";

function useReady() {
  const { isLoaded, isSignedIn } = useAuth();
  return isLoaded && isSignedIn;
}

export function useMe() {
  const apiFetch = useApiFetch();
  const enabled = useReady();
  return useQuery({
    ...queryKeys.users.me,
    queryFn: () => apiFetch<MeResponse>("/users/me/"),
    enabled,
  });
}

export function usePatchMe() {
  const apiFetch = useApiFetch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MePatchPayload) =>
      apiFetch<MeResponse>("/users/me/", {
        method: "PATCH",
        body: payload,
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.users.me.queryKey, data);
    },
  });
}

export function useMyProfile() {
  const apiFetch = useApiFetch();
  const enabled = useReady();
  return useQuery({
    ...queryKeys.profiles.me,
    queryFn: () => apiFetch<CandidateProfile>("/profiles/me/"),
    enabled,
  });
}

export function usePatchMyProfile() {
  const apiFetch = useApiFetch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CandidateProfilePatch) =>
      apiFetch<CandidateProfile>("/profiles/me/", {
        method: "PATCH",
        body: payload,
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.profiles.me.queryKey, data);
    },
  });
}

export function useCompleteCandidateOnboarding() {
  const apiFetch = useApiFetch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CandidateProfilePatch) =>
      apiFetch<CandidateProfile>("/profiles/me/complete-onboarding/", {
        method: "POST",
        body: payload,
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.profiles.me.queryKey, data);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard._def,
      });
    },
  });
}

export function useOrganizations() {
  const apiFetch = useApiFetch();
  const enabled = useReady();
  return useQuery({
    ...queryKeys.organizations.list,
    queryFn: () => apiFetch<Organization[]>("/organizations/"),
    enabled,
  });
}

export function useOrganization(id: string | null | undefined) {
  const apiFetch = useApiFetch();
  const enabled = useReady() && Boolean(id);
  return useQuery({
    ...queryKeys.organizations.detail(id ?? ""),
    queryFn: () => apiFetch<Organization>(`/organizations/${id}/`),
    enabled,
  });
}

export function useCreateOrganization() {
  const apiFetch = useApiFetch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: OrganizationCreatePayload) =>
      apiFetch<Organization>("/organizations/", {
        method: "POST",
        body: payload,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.organizations._def,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard._def,
      });
    },
  });
}

export function usePatchOrganization(id: string | null | undefined) {
  const apiFetch = useApiFetch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: OrganizationPatchPayload) => {
      if (!id) throw new Error("Organization id is required to patch.");
      return apiFetch<Organization>(`/organizations/${id}/`, {
        method: "PATCH",
        body: payload,
      });
    },
    onSuccess: (data) => {
      if (data?.id) {
        queryClient.setQueryData(
          queryKeys.organizations.detail(data.id).queryKey,
          data,
        );
      }
      void queryClient.invalidateQueries({
        queryKey: queryKeys.organizations._def,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard._def,
      });
    },
  });
}

export function useOrganizationInvites(id: string | null | undefined) {
  const apiFetch = useApiFetch();
  const enabled = useReady() && Boolean(id);
  return useQuery({
    ...queryKeys.organizations.invites(id ?? ""),
    queryFn: () =>
      apiFetch<OrganizationInvite[]>(`/organizations/${id}/invites/`),
    enabled,
  });
}

export function useCreateOrganizationInvite(id: string | null | undefined) {
  const apiFetch = useApiFetch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrganizationInvitePayload) => {
      if (!id) throw new Error("Organization id is required to invite.");
      return apiFetch<OrganizationInvite>(`/organizations/${id}/invites/`, {
        method: "POST",
        body: payload,
      });
    },
    onSuccess: () => {
      if (!id) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.organizations.invites(id).queryKey,
      });
    },
  });
}

export function useSyncOrganizationMembership() {
  const apiFetch = useApiFetch();
  return useMutation({
    mutationFn: () =>
      apiFetch<{ synced: boolean }>("/organizations/invites/sync/", {
        method: "POST",
      }),
  });
}

export function useAcceptOrganizationInvite() {
  const apiFetch = useApiFetch();
  return useMutation({
    mutationFn: (clerkInvitationId: string) =>
      apiFetch<OrganizationInvite>("/organizations/invites/accept/", {
        method: "POST",
        body: { clerk_invitation_id: clerkInvitationId },
      }),
  });
}

export function useDeclineOrganizationInvite() {
  const apiFetch = useApiFetch();
  return useMutation({
    mutationFn: (clerkInvitationId: string) =>
      apiFetch<OrganizationInvite>("/organizations/invites/decline/", {
        method: "POST",
        body: { clerk_invitation_id: clerkInvitationId },
      }),
  });
}

export function useDashboard() {
  const apiFetch = useApiFetch();
  const enabled = useReady();
  return useQuery({
    ...queryKeys.dashboard.summary,
    queryFn: () => apiFetch<DashboardResponse>("/dashboard/"),
    enabled,
  });
}

export function useLmsLinks() {
  const apiFetch = useApiFetch();
  const enabled = useReady();
  return useQuery({
    ...queryKeys.lms.links,
    queryFn: () => apiFetch<LmsLinksResponse>("/lms-links/"),
    enabled,
  });
}
