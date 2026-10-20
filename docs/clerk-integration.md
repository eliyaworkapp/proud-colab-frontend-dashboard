# Clerk integration runbook

This dashboard uses Clerk's **headless** APIs (`@clerk/nextjs`'s Future hooks)
to power every auth screen. The Django backend
(`../proud-colab-backend`) consumes Clerk JWTs via
`apps.integrations.clerk.authentication.ClerkAuthentication` and mirrors Clerk
identity events through `POST /api/v1/integrations/clerk/webhook/`.

## Dashboard environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable                                              | Notes                                                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL`                            | Django backend root, e.g. `http://localhost:8000`. The TanStack hooks call `${base}/api/v1`. |
| `NEXT_PUBLIC_APP_URL`                                 | Public origin for callbacks, e.g. `http://localhost:3000`.                                  |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | Leave blank in dev to use Clerk keyless mode; populate after claiming the instance.         |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `…_SIGN_UP_URL`     | Set to `/` and `/create-account` so Clerk redirect helpers stay aligned with our routes.    |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL`     | `/dashboard` — where finalized sign-ins land.                                               |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL`     | `/setup-profile` — where finalized sign-ups land.                                           |

## Backend prerequisites (`proud-colab-backend`)

These must be done in the backend repo before local dev works end-to-end. They
are deliberately out of scope for this dashboard PR.

1. Set `CLERK_WEBHOOK_SIGNING_SECRET` in `proud-colab-backend/.env`. Without
   it, `POST /api/v1/integrations/clerk/webhook/` 500s and Clerk's
   `organization.*`, `user.*`, and `organizationInvitation.*` events never
   reach the local mirror, breaking org creation, member sync, and invites.
2. Set `CLERK_AUTHORIZED_PARTIES=http://localhost:3000` in the same `.env`.
   `ClerkAuthentication` rejects JWTs from clients not in this list.
3. Install and configure CORS. The dashboard calls the backend directly from
   the browser with an `Authorization` header, so the backend needs
   `django-cors-headers` with `http://localhost:3000` whitelisted and
   `Authorization` allowed.
4. Stand up a Clerk webhook tunnel for local development (`ngrok`,
   `cloudflared`, etc.) pointing at
   `<tunnel>/api/v1/integrations/clerk/webhook/` and configure that URL inside
   the Clerk dashboard's webhook section. Without this, the dashboard's
   "Create Organization" flow falls back to a direct backend POST (the
   dashboard does this automatically with a visible warning).

## How the screens talk to Clerk

| Route                       | Clerk surface used                                                                                                                  |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `/` (sign in)               | `useSignIn().signIn.sso(...)`, `signIn.create({ identifier })` + `signIn.password({ password })` + `signIn.finalize({ navigate })`. |
| `/create-account`           | `useSignUp().signUp.sso(...)`, `signUp.password({ emailAddress, password })` + `signUp.verifications.sendEmailCode()`.              |
| `/email-confirmation`       | `signUp.verifications.verifyEmailCode({ code })` + `signUp.finalize({ navigate })`.                                                 |
| `/forgot-password`          | `signIn.create({ identifier })` + `signIn.resetPasswordEmailCode.sendCode()`.                                                       |
| `/reset-password`           | `signIn.resetPasswordEmailCode.verifyCode({ code })` + `submitPassword({ password })` + `signIn.finalize`.                          |
| `/accept-invite`            | Signed-out visitors go to `/` (`__clerk_status=sign_in`) or `/create-account` (`sign_up`), then return here. Accept calls `userInvitations.accept()`. Decline calls `POST /organizations/invites/decline/`. |
| `/callback`                 | `<AuthenticateWithRedirectCallback />` to finish OAuth round-trips from `/` and `/create-account`.                                  |
| `/setup-organization`       | `useOrganizationList().createOrganization({ name })`, then poll `GET /api/v1/organizations/` for the mirrored row.                  |
| `/dashboard`                | `useDashboard()` derives the empty/pending/validated state, `useClerk().signOut()` powers the sign-out button.                      |

## Bot sign-up protection (CAPTCHA)

Clerk's Smart CAPTCHA (Cloudflare Turnstile) is enabled by default on new
instances. `app/create-account/page.tsx` renders the required
`<div id="clerk-captcha" data-cl-theme="light" data-cl-size="flexible" />`
placeholder just above the submit button so the widget can mount **before**
`signUp.password()` runs. Without that element, clerk-js logs
`Cannot initialize Smart CAPTCHA widget …; falling back to Invisible CAPTCHA
widget` and silently downgrades to the (deprecated) invisible variant.

The widget type (`smart` vs `invisible`) is server-side config on
`clerk.environment.displayConfig.captchaWidgetType` — there is no
ClerkProvider prop or client-side override. To change behavior, claim the
instance and go to **Clerk Dashboard → Attack Protection → Bot sign-up
protection**:

- Toggle off → no CAPTCHA at all on `signUp.create()` / `signUp.password()`.
- Set widget type to **Invisible** (older instances only — Clerk has
  deprecated this for new apps) → no DOM placeholder needed, no UI ever.

`app/accept-invite/page.tsx` does not create the account itself. New
invitees use `/create-account`, which owns the CAPTCHA placeholder.
After email verification they answer the company questions without
creating an organization, then return to `/accept-invite`.

## Onboarding guard

`app/(authed)/layout.tsx` is the single server-side gate for every
authenticated page. It reads the current pathname from the `x-pathname`
header set by `proxy.ts`, fetches `/profiles/me/` + `/dashboard/`, and
`redirect()`s to the correct step:

1. Profile missing first name / last name / experience level → `/setup-profile`.
2. No organization (`!dashboard.has_organization`) → `/profile-complete`
   (only `/profile-complete` and `/setup-organization` are reachable).
3. Organization pending validation → `/validate-organization` (allowing
   `/dashboard`, which shows the pending state).
4. Otherwise the user reaches `/dashboard`.

A first-time invitee answers the company questions on
`/setup-organization` and is not asked to create an organization. That
page then sends them to `/accept-invite`. Accepting sets `account_type`
to `organization` only after their membership is visible, then sends
them to `/dashboard`. They skip choosing an account type. The guard
above then sends them to the inviting organization's home.

## Known follow-ups (out of scope)

- Resume upload: `CandidateProfile.resume_url` is a `URLField`; no upload
  endpoint yet. The dropzone is UI-only and surfaces an inline notice.
- Multi-org switching: backend dashboard view only inspects the first
  active membership. Single-org assumed throughout.
- Slug / invite-code validation relies on Clerk's frontend SDK.
- Until `CLERK_WEBHOOK_SIGNING_SECRET` and the tunnel are configured, the
  org-create flow falls back to a direct backend POST and surfaces an
  inline message about webhook configuration.
