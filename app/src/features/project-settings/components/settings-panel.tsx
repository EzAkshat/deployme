"use client";

import { useState, useActionState } from "react";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { archiveProjectAction, saveProjectSettings } from "../actions";
import type { BuildSettingsValues, SettingsState } from "../types";
import type { ProjectSecretView } from "../secrets-actions";
import { ArchiveProjectForm } from "./archive-project-form";
import { BuildSettingsForm } from "./build-settings-form";
import { SecretsManager } from "./secrets-manager";

const INITIAL_STATE: SettingsState = { ok: false, message: "" };

interface SettingsPanelProps {
  projectId: string;
  slug: string;
  initial: BuildSettingsValues;
  initialSecrets?: ProjectSecretView[];
}

export function SettingsPanel({
  projectId,
  slug,
  initial,
  initialSecrets = [],
}: SettingsPanelProps) {
  const [tab, setTab] = useState<"build" | "env">("build");

  const [saveState, saveAction, saving] = useActionState(
    saveProjectSettings.bind(null, projectId),
    INITIAL_STATE,
  );

  const [archiveState, archiveAction, archiving] = useActionState(
    archiveProjectAction.bind(null, projectId),
    INITIAL_STATE,
  );

  const archived = archiveState.archived === true;
  const disabled = saving || archiving || archived;

  if (archived) {
    return (
      <Card className="space-y-4">
        <p role="status">{archiveState.message}</p>
        <LinkButton href="/dashboard">Back to dashboard</LinkButton>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex border-b border-border">
        <button
          type="button"
          onClick={() => setTab("build")}
          className={`cursor-pointer border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            tab === "build"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Build & General
        </button>
        <button
          type="button"
          onClick={() => setTab("env")}
          className={`cursor-pointer border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            tab === "env"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Environment Variables
        </button>
      </div>

      {tab === "build" ? (
        <div className="space-y-8">
          <BuildSettingsForm
            initial={initial}
            action={saveAction}
            state={saveState}
            saving={saving}
            disabled={disabled}
          />

          <ArchiveProjectForm
            slug={slug}
            action={archiveAction}
            state={archiveState}
            archiving={archiving}
            disabled={disabled}
          />
        </div>
      ) : (
        <SecretsManager
          projectId={projectId}
          initialSecrets={initialSecrets}
        />
      )}
    </div>
  );
}