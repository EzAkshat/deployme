"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { adminCancelDeploymentAction } from "../project-actions";

export function AdminCancelDeploymentButton({
  deploymentId,
}: {
  deploymentId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState("");

  function executeCancel() {
    setError("");
    startTransition(async () => {
      const res = await adminCancelDeploymentAction(
        deploymentId,
        "Cancelled by administrator.",
      );
      setConfirmOpen(false);
      if (res.ok) {
        router.refresh();
      } else {
        setError(res.message);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={isPending}
        onClick={() => setConfirmOpen(true)}
        className="mt-1 block cursor-pointer text-xs font-medium text-destructive hover:underline disabled:opacity-50"
      >
        {isPending ? "Cancelling…" : "Cancel deployment"}
      </button>

      {error ? (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel active deployment"
        description="Stop this queued or in-progress deployment immediately? This action will be recorded in the administrative audit log."
        confirmLabel="Cancel deployment"
        busy={isPending}
        onConfirm={executeCancel}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
