"use server";
import { getRequestSite } from "@/lib/server/request-site";
import { callBackend } from "@/lib/server/call-backend";
import {
  clearSessionCookie,
  saveSessionCookie,
} from "@/lib/server/session-cookie";
import type { ActionResult } from "@/lib/result";
import type { User, OAuthProvider } from "./types";

type OtpRequestData = { challengeId: string; message: string };
type UserData = { user: User; message: string };

const UNCERTAIN_MESSAGE =
  "Unable to complete the request. Please try again. If you just verified a code, reload to check your session before requesting another.";

function invalid(message: string): ActionResult<never> {
  return { ok: false, status: 400, message };
}

export async function requestOtpAction(
  email: string,
): Promise<ActionResult<OtpRequestData>> {
  if (typeof email !== "string" || email.length === 0 || email.length > 254) {
    return invalid("Enter a valid email address.");
  }

  return callBackend<OtpRequestData>("/auth/request-otp", {
    method: "POST",
    body: { email },
    unavailableMessage: UNCERTAIN_MESSAGE,
  });
}

export async function verifyOtpAction(
  email: string,
  challengeId: string,
  code: string,
): Promise<ActionResult<UserData>> {
  if (
    typeof email !== "string" ||
    typeof challengeId !== "string" ||
    typeof code !== "string" ||
    !/^\d{6}$/.test(code)
  ) {
    return invalid("Enter the six-digit code.");
  }
  const site = await getRequestSite();

  const endpoint = site.isAdmin ? "/auth/admin/verify-otp" : "/auth/verify-otp";
  return callBackend<UserData>(endpoint, {
    method: "POST",
    body: { email, challengeId, code },
    onSuccess: saveSessionCookie,
    unavailableMessage: UNCERTAIN_MESSAGE,
  });
}

export async function completeOnboardingAction(
  name: string,
): Promise<ActionResult<UserData>> {
  if (
    typeof name !== "string" ||
    name.trim().length === 0 ||
    name.length > 100
  ) {
    return invalid("Enter your name.");
  }

  return callBackend<UserData>("/auth/onboarding", {
    method: "PATCH",
    body: { name },
    unavailableMessage: UNCERTAIN_MESSAGE,
  });
}

export async function logoutAction(): Promise<
  ActionResult<{ message: string }>
> {
  return callBackend<{ message: string }>("/auth/logout", {
    method: "POST",
    onSuccess: clearSessionCookie,
    unavailableMessage: UNCERTAIN_MESSAGE,
  });
}

export async function startOAuthLoginAction(
  provider: OAuthProvider,
): Promise<ActionResult<{ authorizationUrl: string; state: string }>> {
  const site = await getRequestSite();

  return callBackend<{ authorizationUrl: string; state: string }>(
    "/auth/oauth/start",
    {
      method: "POST",
      body: {
        provider,
        host: site.isAdmin ? "admin" : "app",
      },
      unavailableMessage: UNCERTAIN_MESSAGE,
    },
  );
}

export async function completeOAuthLoginAction(
  provider: OAuthProvider,
  code: string,
  state: string,
): Promise<ActionResult<{ user: User; message: string; targetHost: string }>> {
  return callBackend<{ user: User; message: string; targetHost: string }>(
    "/auth/oauth/callback",
    {
      method: "POST",
      body: { provider, code, state },
      onSuccess: saveSessionCookie,
      unavailableMessage: UNCERTAIN_MESSAGE,
    },
  );
}

export async function updateUserProfileAction({
  name,
  username,
}: {
  name?: string;
  username?: string;
}): Promise<ActionResult<{ user: User; message: string }>> {
  if (name !== undefined && (name.trim().length === 0 || name.length > 100)) {
    return invalid("Please provide a name between 1 and 100 characters.");
  }
  if (
    username !== undefined &&
    (username.trim().length < 2 ||
      username.length > 39 ||
      !/^[a-zA-Z0-9_-]+$/.test(username))
  ) {
    return invalid(
      "Username must be between 2 and 39 alphanumeric characters (hyphens and underscores allowed).",
    );
  }

  return callBackend<{ user: User; message: string }>("/auth/profile", {
    method: "PATCH",
    body: { name, username },
    unavailableMessage: UNCERTAIN_MESSAGE,
  });
}
