# Proud Colab Dashboard

The signed-in workspace for candidates and organization members after onboarding.

## Language

**Candidate**:
A job seeker or program participant with `account_type: "candidate"`. They access course information and future opportunity features from the dashboard.
_Avoid_: Talent, user (when distinguishing from org members)

**Organization**:
A company account with `account_type: "organization"`. Members belong to one organization via membership.
_Avoid_: Company (in user-facing copy unless needed), employer

**Dashboard**:
The `/dashboard` route — home for validated organization members (welcome message). Candidates hitting this route are redirected to course overview.
_Avoid_: Home, workspace (when referring specifically to this route)

**Home route**:
The landing route resolved per account type and validation status after sign-in: course overview (candidate), dashboard (validated org), validate-organization (pending org), validation-rejected (rejected org).
_Avoid_: Default route, entry point

**Course overview**:
An in-app page describing Proud Leadership Training (curriculum, format, assessment). Available to candidates via sidebar navigation under Courses. Not accessible to organization accounts.
_Avoid_: LMS, course page (when meaning the external portal)

**Account-type route protection**:
Candidate and organization workspace routes are mutually exclusive. Accessing a route reserved for another account type returns a not-found response inside the workspace shell, with a context-aware link to the user's correct home route.
_Avoid_: Role-based access control (when meaning generic RBAC), redirect

**LMS**:
External learning portal links served to validated organizations. Not shown in the workspace dashboard (removed from this surface).
_Avoid_: Courses (when meaning the external system)

**Workspace**:
The post-onboarding signed-in shell with collapsible sidebar. Neutral white content area; sidebar carries brand colors. Onboarding and auth pages keep the full yellow experience.
_Avoid_: Dashboard (when meaning the route specifically), app shell

**Organization sidebar navigation**:
Empty until org-specific features ship. Shell only (header, collapse, account footer).
_Avoid_: Main nav, menu

**Organization dashboard content**:
Welcome message for validated organizations on `/dashboard` only. External LMS links are not shown in the workspace.
_Avoid_: LMS section, portal links

**Validation pending**:
An organization that completed onboarding but awaits manual approval. Accesses only `/validate-organization` inside the workspace shell until validated.
_Avoid_: Limited access, unverified

**Validation rejected**:
An organization that was not approved after review. Shown on `/validation-rejected` inside the workspace shell, with a contact-support action (mailto link from configured support email).
_Avoid_: Denied, failed validation

**Validation-gated routes**:
Organization routes are protected by validation status. Pending orgs can only reach `/validate-organization`. Validated orgs reach `/dashboard`. Rejected orgs reach `/validation-rejected`. Cross-status access shows not-found inside the workspace shell.
_Avoid_: Limited access flag

**Sidebar account footer**:
Avatar, display name, email, and sign out via dropdown. Powered by Clerk user data.
_Avoid_: User menu, profile settings

**Sidebar collapse**:
Expanded by default on desktop. User preference persisted in browser storage.
_Avoid_: Drawer, mobile menu

**Contact support**:
A mailto action on the validation-rejected page. Address from `NEXT_PUBLIC_SUPPORT_EMAIL`, falling back to `support@proudcolab.com` if unset.
_Avoid_: Help desk, support link

## Example dialogue

**Dev:** Where does a candidate land after onboarding?
**Expert:** Sign-in resolves to `/courses/overview` (via smart home routing). `/dashboard` redirects there too.

**Dev:** What does a validated org admin see?
**Expert:** Workspace shell with empty nav and a welcome on `/dashboard`, plus an invite card listing the org's invitations and a form to send an admin or member invite. An existing account signs in, then accepts or declines. A first-time invitee creates an account, answers the company questions, and is not asked to create an organization; they then accept or decline. Accepting joins that organization. Declining leaves them out of it. Non-admin members see only the welcome. No LMS links in-app.

**Dev:** What about a pending org?
**Expert:** Same workspace shell, but only `/validate-organization` is reachable until approval.

**Dev:** And rejected?
**Expert:** `/validation-rejected` with a contact support button — mailto to `NEXT_PUBLIC_SUPPORT_EMAIL`, or `support@proudcolab.com` as fallback.
