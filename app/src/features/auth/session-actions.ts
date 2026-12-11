"use server";

import { revalidatePath } from "next/cache";
import { backendRequest } from "@/lib/server/backend";

export interface UserSessionView {
  id: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export async function getActiveSessionsAction(): Promise<{
  ok: boolean;
  sessions: UserSessionView[];
  message?: string;
}> {
  try {
    const res = await backendRequest("/auth/sessions", { method: "GET" });
    if (!res.ok) {
      return { ok: false, sessions: [], message: "Failed to load active sessions." };
    }
    const data = await res.json();
    return { ok: true, sessions: data.sessions || [] };
  } catch {
    return { ok: false, sessions: [], message: "Network error loading sessions." };
  }
}

export async function revokeSessionAction(sessionId: string): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!sessionId || typeof sessionId !== "string") {
    return { ok: false, message: "Invalid session ID." };
  }

  try {
    const res = await backendRequest(`/auth/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return { ok: false, message: data?.error?.message || "Failed to revoke session." };
    }

    revalidatePath("/settings");
    return { ok: true, message: "Session revoked successfully." };
  } catch {
    return { ok: false, message: "Network error revoking session." };
  }
}

export async function revokeOtherSessionsAction(): Promise<{
  ok: boolean;
  message: string;
}> {
  try {
    const res = await backendRequest("/auth/sessions", { method: "DELETE" });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return { ok: false, message: data?.error?.message || "Failed to revoke other sessions." };
    }

    const data = await res.json();
    revalidatePath("/settings");
    return { ok: true, message: data.message || "All other sessions revoked successfully." };
  } catch {
    return { ok: false, message: "Network error revoking other sessions." };
  }
}
