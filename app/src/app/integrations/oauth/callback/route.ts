import { NextResponse } from "next/server";
import { backendRequest } from "@/lib/server/backend";
import { saveSessionCookie } from "@/lib/server/session-cookie";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = url.searchParams;

  const provider = params.get("provider");
  const state = params.get("state");
  const code = params.get("code");
  const errorParam = params.get("error");
  const errorDescription = params.get("error_description");

  const appOrigin = process.env.APP_ORIGIN || "http://localhost:3001";
  const adminOrigin = process.env.ADMIN_ORIGIN || "http://admin.localhost:3001";

  if (errorParam || errorDescription) {
    const message = errorDescription || errorParam || "Sign-in was cancelled or denied.";
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(message)}`, appOrigin),
      303,
    );
  }

  if (!provider || !["github", "google"].includes(provider) || !state || !code) {
    return NextResponse.redirect(
      new URL("/login?error=Invalid+sign-in+callback+parameters", appOrigin),
      303,
    );
  }

  try {
    const backendRes = await backendRequest("/auth/oauth/callback", {
      method: "POST",
      body: { provider, code, state },
      timeoutMs: 30_000,
    });

    if (!backendRes.ok) {
      const errorData = (await backendRes.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      const message =
        errorData?.error?.message || "Sign-in failed. Please try again.";

      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(message)}`, appOrigin),
        303,
      );
    }

    const data = (await backendRes.json()) as {
      user: {
        id: number;
        name: string;
        email: string;
        onboardingCompletedAt: string | null;
        platformRole?: string;
      };
      targetHost?: string;
    };

    await saveSessionCookie(backendRes);

    const isAdminLogin = data.targetHost === "admin";
    const targetOrigin = isAdminLogin ? adminOrigin : appOrigin;

    if (isAdminLogin) {
      return NextResponse.redirect(new URL("/dashboard", targetOrigin), 303);
    }

    const destination = data.user.onboardingCompletedAt ? "/dashboard" : "/onboarding";
    return NextResponse.redirect(new URL(destination, targetOrigin), 303);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unable to complete sign-in.";
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(message)}`, appOrigin),
      303,
    );
  }
}
