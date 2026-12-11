"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { LinkButton } from "@/components/ui/link-button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { checkSubdomainAction } from "@/features/import/check-subdomain-action";
import { suggestedSubdomain } from "@/features/import/subdomain";
import { projectUrl } from "@/lib/domain";
import { inspectClientFiles } from "../lib/client-inspection";
import { executeUpload } from "../lib/upload-manager";
import type { ClientInspectionResult, ScannedFile, UploadProgress, UploadTeamOption } from "../types";
import { UploadDropzone } from "./upload-dropzone";
import { UploadProgressPanel } from "./upload-progress-panel";

interface UploadProjectFormProps {
  teams: UploadTeamOption[];
  initialTeamId?: string;
}

export function UploadProjectForm({
  teams,
  initialTeamId = "",
}: UploadProjectFormProps) {
  const [selectedTeamId, setSelectedTeamId] = useState(initialTeamId);
  const [projectName, setProjectName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [spaFallback, setSpaFallback] = useState(false);

  const [inspection, setInspection] = useState<ClientInspectionResult | null>(null);

  // Subdomain availability check
  const [checkingSubdomain, setCheckingSubdomain] = useState(false);
  const [subdomainStatus, setSubdomainStatus] = useState<{
    available?: boolean;
    suggestion?: string;
    message?: string;
  } | null>(null);

  // Progress state
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Subdomain debounce check
  useEffect(() => {
    const normalized = subdomain
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, 63);

    if (!normalized) {
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setCheckingSubdomain(true);
      try {
        const res = await checkSubdomainAction(normalized);
        if (!active) return;
        if (res.ok) {
          setSubdomainStatus({
            available: res.available,
            suggestion: res.suggestion,
            message: res.message,
          });
        } else {
          setSubdomainStatus({ message: res.message });
        }
      } catch {
        if (active) setSubdomainStatus(null);
      } finally {
        if (active) setCheckingSubdomain(false);
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [subdomain]);

  const effectiveSubdomainStatus = subdomain.trim() ? subdomainStatus : null;

  function handleFilesScanned(rawFiles: ScannedFile[], sourceName?: string) {
    const result = inspectClientFiles(rawFiles);
    setInspection(result);

    // If project name is empty, auto-populate from folder or file
    if (!projectName && sourceName) {
      const cleanName = sourceName.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 64);
      setProjectName(cleanName);
      if (!subdomain) {
        setSubdomain(suggestedSubdomain(cleanName));
      }
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!inspection || !inspection.ok || inspection.files.length === 0) return;

    const normalizedSubdomain = subdomain
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, 63);

    if (!normalizedSubdomain) {
      setSubdomainStatus({ message: "Please provide a valid subdomain." });
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    await executeUpload({
      files: inspection.files,
      name: projectName.trim(),
      subdomain: normalizedSubdomain,
      teamId: selectedTeamId || undefined,
      spaFallback,
      onProgress: setProgress,
      signal: controller.signal,
    });
  }

  const isUploading =
    progress?.status === "initializing" ||
    progress?.status === "uploading" ||
    progress?.status === "finalizing";

  const isSuccess = progress?.status === "success";

  const canSubmit =
    Boolean(inspection?.ok) &&
    Boolean(projectName.trim()) &&
    Boolean(subdomain.trim()) &&
    subdomainStatus?.available !== false &&
    !checkingSubdomain &&
    !isUploading &&
    !isSuccess;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Ownership Selection */}
      {teams.length > 0 ? (
        <SelectField
          label="Owner"
          value={selectedTeamId}
          disabled={isUploading || isSuccess}
          onChange={(e) => setSelectedTeamId(e.target.value)}
          hint="Select whether this project belongs to your personal account or a team."
        >
          <option value="">Personal workspace</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              Team — {team.name}
            </option>
          ))}
        </SelectField>
      ) : null}

      {/* Drag & Drop Zone */}
      <UploadDropzone
        title="Drag & drop your website folder or files here"
        subtitle="Raw static assets only (HTML, CSS, JS, images, fonts). Root index.html is required."
        disabled={isUploading || isSuccess}
        inspection={inspection}
        onFilesSelected={(files, defaultFolderName) =>
          handleFilesScanned(files, defaultFolderName)
        }
      />

      {/* Project Name & Subdomain */}
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Project name"
          value={projectName}
          disabled={isUploading || isSuccess}
          onChange={(e) => {
            const nextName = e.target.value;
            setProjectName(nextName);
            if (!subdomain || subdomain === suggestedSubdomain(projectName)) {
              setSubdomain(suggestedSubdomain(nextName));
            }
          }}
          placeholder="my-static-site"
          required
        />

        <div>
          <TextField
            label="Subdomain"
            value={subdomain}
            disabled={isUploading || isSuccess}
            onChange={(e) =>
              setSubdomain(
                e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 63),
              )
            }
            placeholder="my-static-site"
            required
            hint={
              checkingSubdomain ? (
                "Checking availability…"
              ) : effectiveSubdomainStatus?.available === true ? (
                <span className="text-success">✓ Available</span>
              ) : effectiveSubdomainStatus?.available === false ? (
                <span className="text-destructive">
                  {effectiveSubdomainStatus.message || "Subdomain is unavailable."}{" "}
                  {effectiveSubdomainStatus.suggestion ? (
                    <button
                      type="button"
                      className="underline"
                      onClick={() => setSubdomain(effectiveSubdomainStatus.suggestion!)}
                    >
                      Use &quot;{effectiveSubdomainStatus.suggestion}&quot;
                    </button>
                  ) : null}
                </span>
              ) : (
                `Live at ${projectUrl(subdomain || "{subdomain}")}`
              )
            }
          />
        </div>
      </div>

      {/* SPA Fallback */}
      <div className="rounded-lg border border-border p-4">
        <CheckboxField
          label="Enable Single Page Application (SPA) fallback"
          checked={spaFallback}
          disabled={isUploading || isSuccess}
          onChange={(e) => setSpaFallback(e.target.checked)}
        />
        <p className="mt-1 pl-7 text-xs text-muted-foreground">
          Automatically rewrite unhandled URL routes to /index.html (essential for client-side routing like React Router or Vue Router).
        </p>
      </div>

      {/* Upload Progress Display */}
      <UploadProgressPanel
        progress={progress}
        successContent={
          progress?.status === "success" ? (
            <div className="mt-4 space-y-4 rounded-lg border border-success/30 bg-success/10 p-4">
              <div>
                <p className="text-sm font-semibold text-success">
                  Website published successfully!
                </p>
                {progress.siteUrl ? (
                  <a
                    href={progress.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-sm font-medium underline [overflow-wrap:anywhere]"
                  >
                    {progress.siteUrl} ↗
                  </a>
                ) : null}
              </div>

              {progress.projectId ? (
                <div>
                  <LinkButton
                    href={`/projects/${encodeURIComponent(progress.projectId)}`}
                    variant="primary"
                  >
                    View project activity →
                  </LinkButton>
                </div>
              ) : null}
            </div>
          ) : null
        }
      />

      {/* Submit Button */}
      {!isSuccess ? (
        <div className="flex items-center gap-4">
          <Button type="submit" disabled={!canSubmit}>
            {isUploading ? "Uploading…" : "Upload and deploy"}
          </Button>

          {isUploading ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                abortControllerRef.current?.abort();
              }}
            >
              Cancel upload
            </Button>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
