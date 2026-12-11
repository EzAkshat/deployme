"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  rollbackDeploymentAction,
  redeployDeploymentAction,
} from "../deployment-actions";

export function DeploymentControlButtons({
  projectId,
  deploymentId,
  isReady,
  canRedeploy = true,
  compact = false,
}: {
  projectId: string;
  deploymentId: string;
  isReady: boolean;
  canRedeploy?: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  function executeRollback() {
    setFeedback(null);
    startTransition(async () => {
      const res = await rollbackDeploymentAction(projectId, deploymentId);
      setConfirmOpen(false);
      setFeedback(res);
      if (res.ok) {
        router.refresh();
      }
    });
  }

  function handleRedeploy() {
    setFeedback(null);
    startTransition(async () => {
      const res = await redeployDeploymentAction(projectId, deploymentId);
      setFeedback(res);
      if (res.ok) {
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {isReady && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isPending}
            onClick={() => setConfirmOpen(true)}
            title="Promote this build's artifacts to live delivery immediately"
          >
            {isPending ? "Promoting…" : compact ? "Rollback" : "Rollback to this build"}
          </Button>
        )}
        {canRedeploy && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isPending}
            onClick={handleRedeploy}
            title="Trigger a new deployment from this build"
          >
            {isPending ? "Queuing…" : "Redeploy"}
          </Button>
        )}
      </div>

      {feedback && (
        <Alert tone={feedback.ok ? "success" : "error"}>
          {feedback.message}
        </Alert>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Roll back live deployment"
        description="Promote this deployment's verified static artifacts to active delivery immediately? Your current live site will be replaced without a rebuild."
        confirmLabel="Promote to live"
        variant="primary"
        busy={isPending}
        onConfirm={executeRollback}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
