"use server";

import { revalidatePath } from "next/cache";
import { backendRequest } from "@/lib/server/backend";

const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

export interface DeploymentActionResult {
  ok: boolean;
  message: string;
}

export async function rollbackDeploymentAction(
  projectId: string,
  deploymentId: string,
): Promise<DeploymentActionResult> {
  if (!ID_PATTERN.test(projectId) || !ID_PATTERN.test(deploymentId)) {
    return { ok: false, message: "Invalid project or deployment ID." };
  }

  try {
    const response = await backendRequest(
      `/projects/${encodeURIComponent(projectId)}/deployments/${encodeURIComponent(deploymentId)}/rollback`,
      { method: "POST" },
    );

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      return {
        ok: false,
        message: err?.error?.message || "Failed to roll back to this deployment.",
      };
    }

    revalidatePath(`/projects/${projectId}`);
    return {
      ok: true,
      message: "Deployment rolled back successfully! The website has been promoted to live.",
    };
  } catch {
    return {
      ok: false,
      message: "Network error occurred while requesting deployment rollback.",
    };
  }
}

export async function redeployDeploymentAction(
  projectId: string,
  deploymentId: string,
): Promise<DeploymentActionResult> {
  if (!ID_PATTERN.test(projectId) || !ID_PATTERN.test(deploymentId)) {
    return { ok: false, message: "Invalid project or deployment ID." };
  }

  try {
    const response = await backendRequest(
      `/projects/${encodeURIComponent(projectId)}/deployments/${encodeURIComponent(deploymentId)}/redeploy`,
      { method: "POST" },
    );

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      return {
        ok: false,
        message: err?.error?.message || "Failed to trigger redeployment.",
      };
    }

    revalidatePath(`/projects/${projectId}`);
    return {
      ok: true,
      message: "Redeployment started! A new build has been queued.",
    };
  } catch {
    return {
      ok: false,
      message: "Network error occurred while requesting redeployment.",
    };
  }
}
