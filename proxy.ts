import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { acceptInviteReturnPath } from "@/lib/auth/invite-return";

const isPublicRoute = createRouteMatcher([
  "/",
  "/create-account",
  "/forgot-password",
  "/email-confirmation",
  "/reset-password",
  "/accept-invite(.*)",
  "/callback(.*)",
]);

// Public routes that already-signed-in users should never see. They get
// bounced to /dashboard, where the (authed) layout guard then routes them to
// the right onboarding step. `/callback/*` (Clerk SSO handshake) and
// `/accept-invite/*` (signed-in invite redemption) are intentionally NOT
// included here — both expect an active session.
const isBounceablePublicRoute = createRouteMatcher([
  "/",
  "/create-account",
  "/forgot-password",
  "/email-confirmation",
  "/reset-password",
]);

export default clerkMiddleware(async (auth, request) => {
  if (isBounceablePublicRoute(request)) {
    const { userId } = await auth();
    if (userId) {
      const inviteReturn = acceptInviteReturnPath(
        request.nextUrl.searchParams.get("next"),
      );
      return NextResponse.redirect(
        new URL(inviteReturn ?? "/dashboard", request.url),
      );
    }
  } else if (!isPublicRoute(request)) {
    await auth.protect();
  }

  // Forward the resolved pathname so server components can derive the current
  // route if they ever need to (the (authed) onboarding guard now reads this
  // client-side via `usePathname`, but other RSC code may still rely on it).
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
});

export const config = {
  matcher: [
    // Run on every route except Next internals and static asset extensions.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
