import { projectUrl } from "@/lib/domain";
import type { UploadProgress } from "../types";

export interface ExecuteUploadOptions {
  files: Array<{
    file: File;
    relativePath: string;
    size: number;
  }>;
  projectId?: string;
  name?: string;
  subdomain?: string;
  teamId?: string;
  spaFallback?: boolean;
  onProgress: (progress: UploadProgress) => void;
  signal?: AbortSignal;
}

export interface ExecuteUploadResult {
  ok: boolean;
  projectId?: string;
  deploymentId?: string;
  siteUrl?: string;
  error?: string;
}

async function computeFileSha256(file: File): Promise<string | undefined> {
  if (!globalThis.crypto?.subtle) {
    return undefined;
  }

  const buffer = await file.arrayBuffer();
  const digest = await globalThis.crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function executeUpload(
  options: ExecuteUploadOptions,
): Promise<ExecuteUploadResult> {
  const {
    files,
    projectId: existingProjectId,
    name,
    subdomain,
    teamId,
    spaFallback,
    onProgress,
    signal,
  } = options;

  const totalFiles = files.length;
  const totalBytes = files.reduce((acc, f) => acc + f.size, 0);

  let uploadedBytes = 0;
  let uploadedFiles = 0;
  let uploadId: string | null = null;

  try {
    // 1. Initialize
    onProgress({
      status: "initializing",
      percentage: 0,
      uploadedBytes: 0,
      totalBytes,
      uploadedFiles: 0,
      totalFiles,
      message: "Preparing upload session…",
    });

    if (signal?.aborted) throw new Error("Upload cancelled");

    const manifest = await Promise.all(
      files.map(async (f) => ({
        path: f.relativePath,
        size: f.size,
        sha256: await computeFileSha256(f.file),
        mimeType: f.file.type || undefined,
      })),
    );

    if (signal?.aborted) throw new Error("Upload cancelled");

    const initRes = await fetch("/api/uploads/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: existingProjectId,
        name,
        slug: subdomain,
        subdomain,
        teamId,
        spaFallback: Boolean(spaFallback),
        manifest,
      }),
      signal,
    });

    const initData = await initRes.json().catch(() => null);

    if (!initRes.ok || !initData?.uploadId) {
      const message =
        initData?.error?.message ||
        initData?.message ||
        `Upload initialization failed (status ${initRes.status})`;
      throw new Error(message);
    }

    uploadId = initData.uploadId;
    const finalProjectId = initData.projectId;
    const finalDeploymentId = initData.deploymentId;

    // 2. Transfer files in parallel with concurrency = 2
    onProgress({
      status: "uploading",
      percentage: 0,
      uploadedBytes: 0,
      totalBytes,
      uploadedFiles: 0,
      totalFiles,
      message: `Uploading 0 of ${totalFiles} files…`,
    });

    const CONCURRENCY = 2;
    let nextIndex = 0;

    async function uploadWorker(): Promise<void> {
      while (nextIndex < files.length) {
        if (signal?.aborted) throw new Error("Upload cancelled");

        const currentIndex = nextIndex++;
        const item = files[currentIndex];

        onProgress({
          status: "uploading",
          percentage:
            totalBytes > 0
              ? Math.min(99, Math.round((uploadedBytes / totalBytes) * 100))
              : 50,
          uploadedBytes,
          totalBytes,
          uploadedFiles,
          totalFiles,
          currentFile: item.relativePath,
          message: `Uploading ${item.relativePath} (${uploadedFiles + 1} of ${totalFiles})…`,
        });

        const fileRes = await fetch(
          `/api/uploads/${encodeURIComponent(uploadId!)}/file`,
          {
            method: "POST",
            headers: {
              "x-upload-path": item.relativePath,
              "content-type": item.file.type || "application/octet-stream",
            },
            body: item.file,
            signal,
          },
        );

        const fileData = await fileRes.json().catch(() => null);

        if (!fileRes.ok || !fileData?.file) {
          const errMsg =
            fileData?.error?.message ||
            fileData?.message ||
            `Failed to upload file "${item.relativePath}" (status ${fileRes.status})`;
          throw new Error(errMsg);
        }

        uploadedBytes += item.size;
        uploadedFiles += 1;

        onProgress({
          status: "uploading",
          percentage:
            totalBytes > 0
              ? Math.min(99, Math.round((uploadedBytes / totalBytes) * 100))
              : 95,
          uploadedBytes,
          totalBytes,
          uploadedFiles,
          totalFiles,
          currentFile: item.relativePath,
          message: `Uploaded ${uploadedFiles} of ${totalFiles} files…`,
        });
      }
    }

    const workers = Array.from(
      { length: Math.min(CONCURRENCY, files.length) },
      () => uploadWorker(),
    );
    await Promise.all(workers);

    if (signal?.aborted) throw new Error("Upload cancelled");

    // 3. Finalize
    onProgress({
      status: "finalizing",
      percentage: 99,
      uploadedBytes: totalBytes,
      totalBytes,
      uploadedFiles: totalFiles,
      totalFiles,
      message: "Validating uploaded artifacts and publishing website…",
    });

    const finRes = await fetch(
      `/api/uploads/${encodeURIComponent(uploadId!)}/finalize`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal,
      },
    );

    const finData = await finRes.json().catch(() => null);

    if (!finRes.ok || !finData?.deploymentId) {
      const finMsg =
        finData?.error?.message ||
        finData?.message ||
        `Finalization failed (status ${finRes.status})`;
      throw new Error(finMsg);
    }

    const siteSubdomain = finData?.subdomain || subdomain;
    const siteUrl = siteSubdomain ? projectUrl(siteSubdomain) : undefined;

    onProgress({
      status: "success",
      percentage: 100,
      uploadedBytes: totalBytes,
      totalBytes,
      uploadedFiles: totalFiles,
      totalFiles,
      siteUrl,
      projectId: finalProjectId,
      deploymentId: finalDeploymentId,
      message: "Website published successfully!",
    });

    return {
      ok: true,
      projectId: finalProjectId,
      deploymentId: finalDeploymentId,
      siteUrl,
    };
  } catch (err: unknown) {
    // If uploadId was created, attempt background cancellation
    if (uploadId) {
      fetch(`/api/uploads/${encodeURIComponent(uploadId)}/cancel`, {
        method: "POST",
      }).catch(() => {});
    }

    const message =
      err instanceof Error ? err.message : "An unexpected error occurred.";
    onProgress({
      status: "error",
      percentage: 0,
      uploadedBytes,
      totalBytes,
      uploadedFiles,
      totalFiles,
      message,
    });

    return {
      ok: false,
      error: message,
    };
  }
}
