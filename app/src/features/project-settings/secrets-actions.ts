"use server";

import { revalidatePath } from "next/cache";
import { callBackend } from "@/lib/server/call-backend";
import { readBackend } from "@/lib/server/read-backend";

export type ProjectSecretView = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export async function getProjectSecrets(
  projectId: string,
): Promise<{ ok: boolean; secrets: ProjectSecretView[]; message?: string }> {
  const result = await readBackend<{ secrets: ProjectSecretView[] }>(
    `/projects/${encodeURIComponent(projectId)}/secrets`,
  );

  if (!result.ok) {
    return { ok: false, secrets: [], message: result.message };
  }

  return { ok: true, secrets: result.data.secrets };
}

export async function saveProjectSecretAction(
  projectId: string,
  name: string,
  value: string,
): Promise<{ ok: boolean; message: string; secret?: ProjectSecretView }> {
  const cleanName = name.trim().toUpperCase();
  if (!cleanName || !/^[A-Z0-9_]+$/.test(cleanName)) {
    return {
      ok: false,
      message: "Secret names may only contain letters, numbers, and underscores.",
    };
  }

  if (!value) {
    return { ok: false, message: "Please provide a secret value." };
  }

  const result = await callBackend<{
    message: string;
    secret: ProjectSecretView;
  }>(`/projects/${encodeURIComponent(projectId)}/secrets`, {
    method: "POST",
    body: { name: cleanName, value },
  });

  if (!result.ok) {
    return { ok: false, message: result.message };
  }

  revalidatePath(`/projects/${projectId}/settings`);

  return {
    ok: true,
    message: result.data.message || `Secret ${cleanName} saved successfully.`,
    secret: result.data.secret,
  };
}

export async function deleteProjectSecretAction(
  projectId: string,
  secretId: string,
): Promise<{ ok: boolean; message: string }> {
  const result = await callBackend<{ message: string }>(
    `/projects/${encodeURIComponent(projectId)}/secrets/${encodeURIComponent(secretId)}`,
    { method: "DELETE" },
  );

  if (!result.ok) {
    return { ok: false, message: result.message };
  }

  revalidatePath(`/projects/${projectId}/settings`);

  return {
    ok: true,
    message: result.data.message || "Secret deleted successfully.",
  };
}

export async function updateProjectSecretAction(
  projectId: string,
  secretId: string,
  updates: { name?: string; value?: string },
): Promise<{ ok: boolean; message: string; secret?: ProjectSecretView }> {
  const payload: { name?: string; value?: string } = {};

  if (updates.name !== undefined) {
    const cleanName = updates.name.trim().toUpperCase();
    if (!cleanName || !/^[A-Z0-9_]+$/.test(cleanName)) {
      return {
        ok: false,
        message: "Secret names may only contain letters, numbers, and underscores.",
      };
    }
    payload.name = cleanName;
  }

  if (updates.value !== undefined && updates.value.length > 0) {
    payload.value = updates.value;
  }

  if (!payload.name && !payload.value) {
    return {
      ok: false,
      message: "Provide a new variable name or value to update.",
    };
  }

  const result = await callBackend<{
    message: string;
    secret: ProjectSecretView;
  }>(`/projects/${encodeURIComponent(projectId)}/secrets/${encodeURIComponent(secretId)}`, {
    method: "PATCH",
    body: payload,
  });

  if (!result.ok) {
    return { ok: false, message: result.message };
  }

  revalidatePath(`/projects/${projectId}/settings`);

  return {
    ok: true,
    message: result.data.message || "Secret updated successfully.",
    secret: result.data.secret,
  };
}
