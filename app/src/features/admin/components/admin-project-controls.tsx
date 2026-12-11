"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { TextField } from "@/components/ui/text-field";
import {
  adminArchiveProjectAction,
  adminRestoreProjectAction,
} from "../project-actions";

interface AdminProjectControlsProps {
  projectId: string;
  projectName: string;
  isArchived: boolean;
}

export function AdminProjectControls({
  projectId,
  projectName,
  isArchived,
}: AdminProjectControlsProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleArchive() {
    if (!reason.trim()) {
      setError("Please provide an administrative reason.");
      return;
    }

    setError("");
    setSuccess("");

    startTransition(async () => {
      const result = await adminArchiveProjectAction(projectId, reason);
      if (result.ok) {
        setSuccess("Project has been archived and disabled.");
        setShowForm(false);
        setReason("");
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  function handleRestore() {
    if (!reason.trim()) {
      setError("Please provide an administrative reason for restoring this project.");
      return;
    }

    setError("");
    setSuccess("");

    startTransition(async () => {
      const result = await adminRestoreProjectAction(projectId, reason);
      if (result.ok) {
        setSuccess("Project has been restored.");
        setShowForm(false);
        setReason("");
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Administrative Actions</h2>
          <p className="text-sm text-muted-foreground">
            {isArchived
              ? "This project is currently archived. You can restore it to active status."
              : "Suspend or archive this project to disable public delivery and builds."}
          </p>
        </div>

        {!showForm ? (
          <Button
            type="button"
            variant={isArchived ? "secondary" : "destructive"}
            onClick={() => {
              setShowForm(true);
              setError("");
              setSuccess("");
            }}
          >
            {isArchived ? "Restore project" : "Archive project"}
          </Button>
        ) : null}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="success">{success}</Alert> : null}

      {showForm ? (
        <div className="space-y-4 rounded-lg border border-border-strong bg-background p-4">
          <p className="text-sm font-medium">
            {isArchived
              ? `Confirm restoration of "${projectName}"`
              : `Confirm archiving "${projectName}"`}
          </p>

          <TextField
            label="Administrative reason"
            name="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Requested by user, TOS violation review, cleanup"
            required
            disabled={isPending}
          />

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant={isArchived ? "primary" : "destructive"}
              disabled={isPending}
              onClick={isArchived ? handleRestore : handleArchive}
            >
              {isPending
                ? "Processing…"
                : isArchived
                  ? "Confirm Restore"
                  : "Confirm Archive"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={() => {
                setShowForm(false);
                setReason("");
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
