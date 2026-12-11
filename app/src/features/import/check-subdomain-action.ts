"use server";

import { callBackend } from "@/lib/server/call-backend";

export type SubdomainCheckResult = {
  available: boolean;
  subdomain: string;
  suggestion?: string;
  message?: string;
};

export async function checkSubdomainAction(subdomain: string): Promise<{
  ok: boolean;
  available?: boolean;
  suggestion?: string;
  message?: string;
}> {
  const normalized = subdomain
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 63);

  if (!normalized) {
    return { ok: false, message: "Please enter a subdomain." };
  }

  const result = await callBackend<SubdomainCheckResult>(
    `/projects/check-subdomain?subdomain=${encodeURIComponent(normalized)}`,
  );

  if (!result.ok) {
    return { ok: false, message: result.message };
  }

  return {
    ok: true,
    available: result.data.available,
    suggestion: result.data.suggestion,
    message: result.data.message,
  };
}
