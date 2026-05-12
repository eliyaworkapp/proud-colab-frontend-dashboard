/**
 * Type-safe shapes for the Proud Colab Django backend (`/api/v1/...`).
 * These mirror the DRF serializers in `proud-colab-backend/apps/*`.
 */

export interface MeResponse {
  id: string;
  clerk_user_id: string;
  email: string;
  is_active: boolean;
  is_email_verified: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CandidateProfile {
  id: string;
  first_name: string;
  last_name: string;
  gender: string;
  experience_level: string;
  resume_url: string;
  created_at: string;
  updated_at: string;
}

export type CandidateProfilePatch = Partial<
  Pick<
    CandidateProfile,
    "first_name" | "last_name" | "gender" | "experience_level" | "resume_url"
  >
>;

export type OrganizationValidationStatus = "pending" | "validated" | "rejected";

export interface Organization {
  id: string;
  clerk_organization_id: string | null;
  company_name: string;
  industry: string;
  company_size: string;
  website: string;
  contact_email: string;
  validation_status: OrganizationValidationStatus;
  lms_access_enabled: boolean;
  is_active: boolean;
  validated_at: string | null;
  created_at: string;
  updated_at: string;
}

export type OrganizationCreatePayload = Pick<Organization, "company_name"> &
  Partial<
    Pick<Organization, "industry" | "company_size" | "website" | "contact_email">
  >;

export type OrganizationPatchPayload = Partial<
  Pick<Organization, "company_name" | "industry" | "company_size" | "website" | "contact_email">
>;

export type DashboardResponse =
  | {
      has_organization: false;
      limited_access: true;
      message: string;
    }
  | {
      has_organization: true;
      organization_id: string;
      organization: string;
      validation_status: OrganizationValidationStatus;
      limited_access: boolean;
      lms_access_enabled: boolean;
      role: "admin" | "member";
    };

export interface LmsLink {
  title: string;
  url: string;
  description?: string;
}

export interface LmsLinksResponse {
  links: LmsLink[];
  reason?: string;
}
