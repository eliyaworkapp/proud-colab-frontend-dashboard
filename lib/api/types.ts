/**
 * Type-safe shapes for the Proud Colab Django backend (`/api/v1/...`).
 * These mirror the DRF serializers in `proud-colab-backend/apps/*`.
 */

export type AccountType = "candidate" | "organization" | "";

export interface MeResponse {
  id: string;
  clerk_user_id: string;
  email: string;
  account_type: AccountType;
  is_active: boolean;
  is_email_verified: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export type MePatchPayload = {
  account_type: Exclude<AccountType, "">;
};

export interface CandidateProfile {
  id: string;
  onboarding_answers?: Record<string, unknown>;
  first_name: string;
  last_name: string;
  gender: string;
  experience_level: string;
  resume_url: string;
  career_journey: string;
  opportunity_types: string[];
  interested_industries: string[];
  workplace_priorities: string[];
  recruitment_challenges: string[];
  support_needs: string[];
  privacy_comfort_level: string;
  brought_to_proud: string;
  coaching_interest: string;
  identity_tags: string[];
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export type CandidateProfilePatch = Partial<
  Pick<
    CandidateProfile,
    | "first_name"
    | "last_name"
    | "gender"
    | "experience_level"
    | "resume_url"
    | "career_journey"
    | "opportunity_types"
    | "interested_industries"
    | "workplace_priorities"
    | "recruitment_challenges"
    | "support_needs"
    | "privacy_comfort_level"
    | "brought_to_proud"
    | "coaching_interest"
    | "identity_tags"
  >
>;

export type OrganizationValidationStatus = "pending" | "validated" | "rejected";

export interface Organization {
  id: string;
  clerk_organization_id: string | null;
  onboarding_answers?: Record<string, unknown>;
  company_name: string;
  industry: string;
  company_size: string;
  website: string;
  contact_email: string;
  contact_role: string;
  culture_gaps: string[];
  workplace_improvements: string[];
  brought_to_proud: string;
  respect_importance: string;
  referral_source: string;
  proud_support_interest: string;
  onboarding_completed_at: string | null;
  validation_status: OrganizationValidationStatus;
  lms_access_enabled: boolean;
  is_active: boolean;
  validated_at: string | null;
  created_at: string;
  updated_at: string;
}

export type OrganizationCreatePayload = Pick<Organization, "company_name"> &
  Partial<
    Pick<
      Organization,
      | "industry"
      | "company_size"
      | "website"
      | "contact_email"
      | "contact_role"
      | "culture_gaps"
      | "workplace_improvements"
      | "brought_to_proud"
      | "respect_importance"
      | "referral_source"
      | "proud_support_interest"
    >
  >;

export type OrganizationPatchPayload = Partial<
  Pick<
    Organization,
    | "company_name"
    | "industry"
    | "company_size"
    | "website"
    | "contact_email"
    | "contact_role"
    | "culture_gaps"
    | "workplace_improvements"
    | "brought_to_proud"
    | "respect_importance"
    | "referral_source"
    | "proud_support_interest"
  >
>;

export type OrganizationRole = "admin" | "member";

export type OrganizationInviteStatus =
  | "pending"
  | "accepted"
  | "expired"
  | "revoked"
  | "declined";

export interface OrganizationInvite {
  id: string;
  organization: string;
  clerk_invitation_id: string;
  email: string;
  role: OrganizationRole;
  status: OrganizationInviteStatus;
  expires_at: string | null;
  accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateOrganizationInvitePayload {
  email: string;
  role: OrganizationRole;
}

export type DashboardResponse =
  | {
      account_type?: AccountType;
      has_organization: false;
      onboarding_complete?: boolean;
      limited_access: boolean;
      message?: string | null;
    }
  | {
      account_type?: AccountType;
      has_organization: true;
      onboarding_complete?: boolean;
      organization_id: string;
      organization: string;
      validation_status: OrganizationValidationStatus;
      limited_access: boolean;
      lms_access_enabled: boolean;
      role: OrganizationRole;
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
