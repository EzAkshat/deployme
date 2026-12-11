"use client";

import { useEffect, useState, useTransition } from "react";
import { MonitorIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatUtcDateTime } from "@/lib/format";
import {
  getActiveSessionsAction,
  revokeSessionAction,
  revokeOtherSessionsAction,
  type UserSessionView,
} from "@/features/auth/session-actions";

export function ActiveSessionsManager() {
  const [sessions, setSessions] = useState<UserSessionView[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<string | "all_others" | null>(null);

  async function loadSessions() {
    setLoading(true);
    const res = await getActiveSessionsAction();
    if (res.ok) {
      setSessions(res.sessions);
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    void getActiveSessionsAction().then((res) => {
      if (!active) return;
      if (res.ok) {
        setSessions(res.sessions);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  function executeConfirm() {
    if (!confirmTarget) return;
    setFeedback(null);
    startTransition(async () => {
      const res =
        confirmTarget === "all_others"
          ? await revokeOtherSessionsAction()
          : await revokeSessionAction(confirmTarget);
      setConfirmTarget(null);
      setFeedback(res);
      await loadSessions();
    });
  }

  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

  return (
    <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Active Device Sessions
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage browser sessions that currently have access to your account.
          </p>
        </div>

        {otherSessionsCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            disabled={isPending}
            onClick={() => setConfirmTarget("all_others")}
          >
            {isPending ? "Revoking…" : "Revoke all other sessions"}
          </Button>
        )}
      </div>

      {feedback && (
        <Alert tone={feedback.ok ? "success" : "error"}>
          {feedback.message}
        </Alert>
      )}

      {loading ? (
        <p role="status" className="text-sm text-muted-foreground">Loading active sessions…</p>
      ) : sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No active sessions found.</p>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-surface-secondary p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground">
                  <MonitorIcon className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {session.isCurrent ? "Current Active Session" : "Authorized Session"}
                    </span>
                    {session.isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success-bg px-2 py-0.5 text-xs font-medium text-success">
                        <span className="size-1.5 rounded-full bg-success animate-pulse" />
                        This Device
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                    Started on {formatUtcDateTime(session.createdAt)} (UTC) · ID: {session.id.slice(0, 10)}…
                  </p>
                </div>
              </div>

              {!session.isCurrent && (
                <Button
                  variant="danger"
                  size="sm"
                  disabled={isPending}
                  onClick={() => setConfirmTarget(session.id)}
                >
                  Revoke
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmTarget !== null}
        title={confirmTarget === "all_others" ? "Revoke all other sessions" : "Revoke session"}
        description={
          confirmTarget === "all_others"
            ? "Sign out all other browsers and devices immediately? Your current session will remain active."
            : "Sign out this session immediately? The browser or device will need to re-authenticate."
        }
        confirmLabel={confirmTarget === "all_others" ? "Revoke all others" : "Revoke session"}
        busy={isPending}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
