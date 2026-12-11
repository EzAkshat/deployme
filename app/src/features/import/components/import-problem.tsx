"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { connectGitHubAction } from "@/features/github/actions";
import { GithubIcon } from "@/components/icons";

export function ImportProblem({ message }: { message: string }) {
  const normalized = message.toLowerCase();
  const isGitHubNotConnected =
    normalized.includes("github") &&
    (normalized.includes("connect") || normalized.includes("link"));
  const [state, formAction, pending] = useActionState<{
    message: string;
  } | null>(connectGitHubAction, null);

  return (
    <div className="space-y-4">
      <Alert tone={isGitHubNotConnected ? "info" : "error"}>{message}</Alert>

      {isGitHubNotConnected ? (
        <div className="space-y-3 rounded-xl border border-border bg-surface-secondary p-5">
          <p className="text-sm text-muted-foreground">
            Connect your GitHub account to authorize DeployMe to read and build your repositories.
          </p>
          <form action={formAction}>
            <Button type="submit" disabled={pending} className="flex items-center gap-2">
              <GithubIcon className="size-4" />
              <span>{pending ? "Opening GitHub…" : "Connect GitHub"}</span>
            </Button>
          </form>
          {state ? <Alert tone="error">{state.message}</Alert> : null}
        </div>
      ) : null}

      <div>
        <Link href="/dashboard" className="inline-block text-sm text-muted-foreground underline hover:text-foreground">
          ← Back to dashboard
        </Link>
      </div>
    </div>
  );
}
