"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/format";
import { extractFilesFromDrop, extractFilesFromInput } from "../lib/file-traversal";
import type { ClientInspectionResult, ScannedFile } from "../types";

interface UploadDropzoneProps {
  title: string;
  subtitle?: string;
  disabled: boolean;
  inspection: ClientInspectionResult | null;
  onFilesSelected: (files: ScannedFile[], defaultFolderName: string) => void;
}

export function UploadDropzone({
  title,
  subtitle,
  disabled,
  inspection,
  onFilesSelected,
}: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFolderSelect(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || e.target.files.length === 0) return;
    const files = extractFilesFromInput(e.target);
    const folderName = files[0]?.rawRelativePath.split("/")[0] || "my-website";
    onFilesSelected(files, folderName);
  }

  function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || e.target.files.length === 0) return;
    const files = extractFilesFromInput(e.target);
    onFilesSelected(files, "my-website");
  }

  async function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer) {
      const scanned = await extractFilesFromDrop(e.dataTransfer);
      const folderName = scanned[0]?.rawRelativePath.split("/")[0] || "my-website";
      onFilesSelected(scanned, folderName);
    }
  }

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        className={`relative rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : inspection?.ok
              ? "border-border bg-surface"
              : "border-border/80 hover:border-border"
        }`}
      >
        <input
          ref={folderInputRef}
          type="file"
          // @ts-expect-error webkitdirectory is standard in browsers but missing in React types
          webkitdirectory=""
          directory=""
          multiple
          className="hidden"
          onChange={handleFolderSelect}
          disabled={disabled}
        />
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          disabled={disabled}
        />

        <div className="space-y-3">
          <p className="text-sm font-medium">{title}</p>
          {subtitle ? (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          ) : null}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button
              type="button"
              variant="secondary"
              disabled={disabled}
              onClick={() => folderInputRef.current?.click()}
            >
              Choose folder
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
            >
              Choose files
            </Button>
          </div>
        </div>
      </div>

      {inspection ? (
        <div className="space-y-3 rounded-lg border border-border bg-surface-secondary/50 p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">
              {inspection.fileCount} {inspection.fileCount === 1 ? "file" : "files"} selected
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {formatBytes(inspection.totalBytes)}
            </span>
          </div>

          {inspection.rootPrefix ? (
            <p className="text-xs text-muted-foreground">
              Detected website root:{" "}
              <code className="rounded bg-surface-secondary px-1.5 py-0.5 font-mono text-foreground">
                {inspection.rootPrefix}/
              </code>{" "}
              (Files will be served from inside this folder)
            </p>
          ) : null}

          {inspection.warning ? (
            <Alert tone="warning">{inspection.warning}</Alert>
          ) : null}

          {!inspection.ok && inspection.error ? (
            <Alert tone="error">{inspection.error}</Alert>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
