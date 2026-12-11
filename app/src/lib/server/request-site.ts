import "server-only";

import { headers } from "next/headers";

export interface RequestSite {
  isAdmin: boolean;
  origin: string;
}

export async function getRequestSite(): Promise<RequestSite> {
  const appOrigin = process.env.APP_ORIGIN;
  const adminOrigin = process.env.ADMIN_ORIGIN;

  if (!appOrigin || !adminOrigin) {
    throw new Error("APP_ORIGIN and ADMIN_ORIGIN must be configured.");
  }

  const app = new URL(appOrigin);
  const admin = new URL(adminOrigin);

  if (
    !["http:", "https:"].includes(app.protocol) ||
    !["http:", "https:"].includes(admin.protocol)
  ) {
    throw new Error("Application origins must use HTTP or HTTPS.");
  }

  if (app.host.toLowerCase() === admin.host.toLowerCase()) {
    throw new Error("Application and admin hosts must be different.");
  }

  const requestHeaders = await headers();
  const rawHost =
    requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    requestHeaders.get("host") ||
    "";
  const host = rawHost.toLowerCase();

  const adminHost = admin.host.toLowerCase();
  const appHost = app.host.toLowerCase();

  if (host === adminHost) {
    return { isAdmin: true, origin: admin.origin };
  }

  if (host === appHost) {
    return { isAdmin: false, origin: app.origin };
  }

  // Normalized loopback host matching (e.g., 127.0.0.1:3001 vs localhost:3001)
  const isLoopbackMatch = (testHost: string, targetHost: string) => {
    const normalize = (h: string) => h.replace(/^127\.0\.0\.1/, "localhost");
    return normalize(testHost) === normalize(targetHost);
  };

  if (isLoopbackMatch(host, adminHost)) {
    return { isAdmin: true, origin: admin.origin };
  }

  if (isLoopbackMatch(host, appHost)) {
    return { isAdmin: false, origin: app.origin };
  }

  // Gracefully fallback to main app origin instead of throwing unhandled 500 error
  return { isAdmin: false, origin: app.origin };
}
