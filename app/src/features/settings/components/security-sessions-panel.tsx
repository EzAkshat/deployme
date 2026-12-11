"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/features/auth/types";
import { revokeOtherSessionsAction } from "@/features/auth/session-actions";
import { logoutAction } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { CheckIcon, GithubIcon, GoogleIcon, LogOutIcon, MonitorIcon } from "@/components/icons";
import { ActiveSessionsManager } from "./active-sessions-manager";

interface SecuritySessionsPanelProps {
  user: User;
  signingOut: boolean;
  onSignOut: () => void;
  onError: (message: string) => void;
}

export function SecuritySessionsPanel({
  user,
  signingOut,
  onSignOut,
  onError,
}: SecuritySessionsPanelProps) {
  const router = useRouter();
  const [revokingAll, startRevokeAll] = useTransition();

  function handleSignOutEverywhere() {
    onError("");
    startRevokeAll(async () => {
      const revoked = await revokeOtherSessionsAction();
      if (!revoked.ok) {
        onError(revoked.message);
        return;
      }

      const signedOut = await logoutAction();
      if (!signedOut.ok) {
        onError(signedOut.message);
        return;
      }

      router.replace("/login");
      router.refresh();
    });
  }

  return (
    <section aria-labelledby="security-heading" className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <h2 id="security-heading" className="text-lg font-bold text-foreground">
          Current Session
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Information about your active browser session and credential security.
        </p>

        <div className="mt-5 rounded-xl border border-border bg-surface-secondary p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <MonitorIcon className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    Current Web Browser
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-bg px-2 py-0.5 text-xs font-medium text-success">
                    <span className="size-1.5 animate-pulse rounded-full bg-success" />
                    Active Now
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Session protected by HttpOnly cryptographic cookie with CSRF mitigation.
                </p>
              </div>
            </div>

            <Button
              variant="danger"
              size="sm"
              disabled={signingOut || revokingAll}
              onClick={onSignOut}
            >
              <LogOutIcon className="size-4" />
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </div>
      </div>

      <ActiveSessionsManager />

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <h2 className="text-lg font-bold text-foreground">Connected Accounts</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Identity providers linked to your DeployMe account for one-click authentication.
        </p>

        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-border bg-surface-secondary p-4">
            <div className="flex items-center gap-3">
              <GithubIcon className="size-5 text-foreground" />
              <div>
                <span className="text-sm font-semibold text-foreground">GitHub</span>
                <p className="text-xs text-muted-foreground">
                  {user.githubConnected && user.githubUsername
                    ? `Connected as @${user.githubUsername}`
                    : user.githubConnected
                      ? "Connected"
                      : "Used for repository import and OAuth sign-in"}
                </p>
              </div>
            </div>
            {user.githubConnected ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-success-bg px-2.5 py-1 text-xs font-semibold text-success">
                <CheckIcon className="size-3" />
                Connected
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">Not linked</span>
            )}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-surface-secondary p-4">
            <div className="flex items-center gap-3">
              <GoogleIcon className="size-5" />
              <div>
                <span className="text-sm font-semibold text-foreground">Google</span>
                <p className="text-xs text-muted-foreground">
                  {user.googleConnected && user.googleEmail
                    ? `Connected as ${user.googleEmail}`
                    : user.googleConnected
                      ? "Connected"
                      : "Used for verified Google OAuth sign-in"}
                </p>
              </div>
            </div>
            {user.googleConnected ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-success-bg px-2.5 py-1 text-xs font-semibold text-success">
                <CheckIcon className="size-3" />
                Connected
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">Not linked</span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-destructive/30 bg-destructive-bg/30 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-destructive">Danger Zone</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Invalidate all active sessions across desktop and mobile devices immediately.
        </p>

        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-destructive/20 bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-sm font-semibold text-foreground">
              Sign Out from All Devices
            </span>
            <p className="text-xs text-muted-foreground">
              Revokes all other active sessions first, then ends this browser session.
            </p>
          </div>
          <Button
            variant="destructive"
            size="sm"
            disabled={signingOut || revokingAll}
            onClick={handleSignOutEverywhere}
          >
            {revokingAll ? "Revoking sessions…" : "Sign out everywhere"}
          </Button>
        </div>
      </div>
    </section>
  );
}
