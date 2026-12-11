"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { inspectClientFiles } from "../lib/client-inspection";
import { executeUpload } from "../lib/upload-manager";
import type { ClientInspectionResult, ScannedFile, UploadProgress } from "../types";
import { UploadDropzone } from "./upload-dropzone";
import { UploadProgressPanel } from "./upload-progress-panel";

interface UploadRedeployCardProps {
  projectId: string;
}

export function UploadRedeployCard({ projectId }: UploadRedeployCardProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [inspection, setInspection] = useState<ClientInspectionResult | null>(null);
  const [progress, setProgress] = useState<UploadProgress | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  function handleFilesScanned(rawFiles: ScannedFile[]) {
    const result = inspectClientFiles(rawFiles);
    setInspection(result);
  }

  async function handleUploadNewVersion() {
    if (!inspection || !inspection.ok || inspection.files.length === 0) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const res = await executeUpload({
      files: inspection.files,
      projectId,
      onProgress: setProgress,
      signal: controller.signal,
    });

    if (res.ok) {
      // Refresh page data so the new deployment is visible in activity
      setTimeout(() => {
        router.refresh();
      }, 500);
    }
  }

  const isUploading =
    progress?.status === "initializing" ||
    progress?.status === "uploading" ||
    progress?.status === "finalizing";

  const isSuccess = progress?.status === "success";

  return (
    <section className="space-y-4 rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Upload new version</h2>
          <p className="text-sm text-muted-foreground">
            Publish an updated build of your static site. Previous deployments remain in history.
          </p>
        </div>

        {!isOpen && (
          <Button type="button" onClick={() => setIsOpen(true)}>
            Upload new release
          </Button>
        )}
      </div>

      {isOpen && (
        <div className="mt-4 space-y-4 border-t border-border pt-4">
          <UploadDropzone
            title="Select or drop your updated website folder / files"
            disabled={isUploading || isSuccess}
            inspection={inspection}
            onFilesSelected={(files) => handleFilesScanned(files)}
          />

          <UploadProgressPanel
            progress={progress}
            successContent={
              <Alert tone="success">
                New version is live! Page will refresh with updated activity.
              </Alert>
            }
          />

          {/* Actions */}
          {!isSuccess ? (
            <div className="flex items-center gap-3">
              <Button
                type="button"
                disabled={!inspection?.ok || isUploading}
                onClick={handleUploadNewVersion}
              >
                {isUploading ? "Uploading…" : "Upload and publish"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={isUploading}
                onClick={() => {
                  setIsOpen(false);
                  setInspection(null);
                  setProgress(null);
                }}
              >
                Cancel
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
