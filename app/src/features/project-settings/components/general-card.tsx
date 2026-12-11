"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/text-field";
import { projectUrl } from "@/lib/domain";
import { updateProjectSubdomainAction } from "../actions";
import type { ProjectSettings, SettingsState } from "../types";

const INITIAL_SUBDOMAIN_STATE: SettingsState = { ok: false, message: "" };

export function GeneralCard({ project }: { project: ProjectSettings }) {
  const [subdomain, setSubdomain] = useState(project.subdomain ?? "");
  const [state, action, pending] = useActionState(
    updateProjectSubdomainAction.bind(null, project.id),
    INITIAL_SUBDOMAIN_STATE,
  );

  return (
    <Card className="space-y-5">
      <h2 className="text-xl font-semibold">General</h2>

      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Project name</dt>
          <dd className="mt-1 [overflow-wrap:anywhere]">{project.name}</dd>
        </div>

        <div>
          <dt className="text-muted-foreground">Project slug</dt>
          <dd className="mt-1 font-mono break-all">{project.slug}</dd>
        </div>
      </dl>

      <form action={action} className="space-y-4 border-t border-border pt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <TextField
              name="subdomain"
              label="Assigned subdomain"
              value={subdomain}
              onChange={(event) => setSubdomain(event.target.value)}
              maxLength={63}
              required
              disabled={pending}
              hint={`Live address format: ${projectUrl(subdomain.trim().toLowerCase() || "your-site")}`}
            />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Updating…" : "Update subdomain"}
          </Button>
        </div>

        {state.message ? (
          <Alert tone={state.ok ? "success" : "error"}>{state.message}</Alert>
        ) : null}
      </form>

      <p className="text-sm text-muted-foreground">
        Project name and slug are read-only. Updating the subdomain disables the
        previous address and routes your latest ready deployment to the new
        subdomain.
      </p>
    </Card>
  );
}