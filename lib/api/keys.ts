import { createQueryKeys, mergeQueryKeys } from "@lukemorales/query-key-factory";

export const users = createQueryKeys("users", {
  me: null,
});

export const profiles = createQueryKeys("profiles", {
  me: null,
});

export const organizations = createQueryKeys("organizations", {
  list: null,
  detail: (id: string) => [id],
  members: (id: string) => ["members", id],
  invites: (id: string) => ["invites", id],
});

export const dashboard = createQueryKeys("dashboard", {
  summary: null,
});

export const lms = createQueryKeys("lms", {
  links: null,
});

export const queryKeys = mergeQueryKeys(
  users,
  profiles,
  organizations,
  dashboard,
  lms,
);
