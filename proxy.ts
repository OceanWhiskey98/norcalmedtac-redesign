import {
  convexAuthNextjsMiddleware,
  createRouteMatcher,
  nextjsMiddlewareRedirect,
} from "@convex-dev/auth/nextjs/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isAdminSignInRoute = createRouteMatcher(["/admin/sign-in"]);

export const proxy = convexAuthNextjsMiddleware(async (request, { convexAuth }) => {
  if (!isAdminRoute(request)) {
    return;
  }

  const isAuthenticated = await convexAuth.isAuthenticated();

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
  matcher: ["/admin/:path*", "/api/admin/:path*", "/api/auth/:path*"],
};
