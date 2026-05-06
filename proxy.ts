import {
  convexAuthNextjsMiddleware,
  createRouteMatcher,
  nextjsMiddlewareRedirect,
} from "@convex-dev/auth/nextjs/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isAdminSignInRoute = createRouteMatcher(["/admin/sign-in"]);
const isAccountRoute = createRouteMatcher(["/account(.*)"]);
const isAccountSignInRoute = createRouteMatcher(["/account/sign-in"]);

export const proxy = convexAuthNextjsMiddleware(async (request, { convexAuth }) => {
  if (!isAdminRoute(request) && !isAccountRoute(request)) {
    return;
  }

  const isAuthenticated = await convexAuth.isAuthenticated();

  if (isAccountSignInRoute(request) && isAuthenticated) {
    return nextjsMiddlewareRedirect(request, "/account");
  }

  if (
    isAccountRoute(request) &&
    !isAccountSignInRoute(request) &&
    !isAuthenticated
  ) {
    const next = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    return nextjsMiddlewareRedirect(
      request,
      `/account/sign-in?next=${encodeURIComponent(next)}`,
    );
  }

  if (isAdminSignInRoute(request) && isAuthenticated) {
    return nextjsMiddlewareRedirect(request, "/admin");
  }

  if (
    isAdminRoute(request) &&
    !isAdminSignInRoute(request) &&
    !isAuthenticated
  ) {
    const next = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    return nextjsMiddlewareRedirect(
      request,
      `/admin/sign-in?next=${encodeURIComponent(next)}`,
    );
  }
});

export const config = {
  matcher: [
    "/account/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/auth/:path*",
  ],
};
