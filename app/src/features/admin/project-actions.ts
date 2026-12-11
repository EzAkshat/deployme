"use server";

import { revalidatePath } from "next/cache";
import { backendRequest } from "@/lib/server/backend";
import type { ActionResult } from "@/lib/result";

export async function adminArchiveProjectAction(
  projectId: string,
  reason: string,
): Promise<ActionResult<{ message: string }>> {
  const trimmed = reason.trim();
  if (trimmed.length < 5 || trimmed.length > 1000) {
    return {
      ok: false,
      status: 400,
      message: "Please provide a reason between 5 and 1000 characters.",
    };
  }

  try {
    const response = await backendRequest(
      `/admin/projects/${encodeURIComponent(projectId)}/archive`,
      {
        method: "POST",
        body: { reason: trimmed },
      },
    );

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      return {
        ok: false,
        status: response.status,
        message: data?.error?.message || "Failed to archive project.",
      };
    }

    revalidatePath(`/projects/${projectId}`);
    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/projects");
    return {
      ok: true,
      data: { message: "Project archived successfully." },
    };
  } catch (error) {
    return {
      ok: false,
      status: 500,
      message: error instanceof Error ? error.message : "Unable to archive project.",
    };
  }
}

export async function adminRestoreProjectAction(
  projectId: string,
  reason: string,
): Promise<ActionResult<{ message: string }>> {
  const trimmed = reason.trim();
  if (trimmed.length < 5 || trimmed.length > 1000) {
    return {
      ok: false,
      status: 400,
      message: "Please provide a reason between 5 and 1000 characters.",
    };
  }

  try {
    const response = await backendRequest(
      `/admin/projects/${encodeURIComponent(projectId)}/restore`,
      {
        method: "POST",
        body: { reason: trimmed },
      },
    );

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      return {
        ok: false,
        status: response.status,
        message: data?.error?.message || "Failed to restore project.",
      };
    }

    revalidatePath(`/projects/${projectId}`);
    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/projects");
    return {
      ok: true,
      data: { message: "Project restored successfully." },
    };
  } catch (error) {
    return {
      ok: false,
      status: 500,
      message: error instanceof Error ? error.message : "Unable to restore project.",
    };
  }
}

export async function adminCancelDeploymentAction(
  deploymentId: string,
  reason: string,
): Promise<ActionResult<{ message: string }>> {
  const trimmed = reason.trim();
  if (trimmed.length < 5 || trimmed.length > 1000) {
    return {
      ok: false,
      status: 400,
      message: "Please provide a reason between 5 and 1000 characters.",
    };
  }

  try {
    const response = await backendRequest(
      `/admin/deployments/${encodeURIComponent(deploymentId)}/cancel`,
      {
        method: "POST",
        body: { reason: trimmed },
      },
    );

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      return {
        ok: false,
        status: response.status,
        message: data?.error?.message || "Failed to cancel deployment.",
      };
    }

    return {
      ok: true,
      data: { message: "Deployment cancelled successfully." },
    };
  } catch (error) {
    return {
      ok: false,
      status: 500,
      message:
        error instanceof Error ? error.message : "Unable to cancel deployment.",
    };
  }
}
