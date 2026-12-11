"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/text-field";
import {
  deleteProjectSecretAction,
  saveProjectSecretAction,
  updateProjectSecretAction,
  type ProjectSecretView,
} from "../secrets-actions";

interface SecretsManagerProps {
  projectId: string;
  initialSecrets?: ProjectSecretView[];
}

export function SecretsManager({
  projectId,
  initialSecrets = [],
}: SecretsManagerProps) {
  const [secrets, setSecrets] = useState<ProjectSecretView[]>(initialSecrets);
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [showValue, setShowValue] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editValue, setEditValue] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function handleAddSecret(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setFeedback(null);

    const result = await saveProjectSecretAction(projectId, name, value);
    setBusy(false);

    if (result.ok) {
      setFeedback({ tone: "success", message: result.message });
      setName("");
      setValue("");
      if (result.secret) {
        const saved = result.secret;
        setSecrets((prev) => {
          const index = prev.findIndex((s) => s.name === saved.name);
          if (index >= 0) {
            const next = [...prev];
            next[index] = saved;
            return next;
          }
          return [...prev, saved].sort((a, b) => a.name.localeCompare(b.name));
        });
      }
    } else {
      setFeedback({ tone: "error", message: result.message });
    }
  }

  function startEdit(secret: ProjectSecretView) {
    setEditingId(secret.id);
    setEditName(secret.name);
    setEditValue("");
    setFeedback(null);
  }

  function handleSaveEdit(secret: ProjectSecretView) {
    setBusy(true);
    setFeedback(null);

    startTransition(async () => {
      const updates: { name?: string; value?: string } = {};
      if (editName.trim().toUpperCase() !== secret.name) {
        updates.name = editName.trim().toUpperCase();
      }
      if (editValue.trim()) {
        updates.value = editValue;
      }

      const res = await updateProjectSecretAction(projectId, secret.id, updates);
      setBusy(false);

      if (res.ok && res.secret) {
        const updated = res.secret;
        setSecrets((prev) =>
          prev
            .map((s) => (s.id === updated.id ? updated : s))
            .sort((a, b) => a.name.localeCompare(b.name)),
        );
        setEditingId(null);
        setEditValue("");
        setFeedback({ tone: "success", message: res.message });
      } else {
        setFeedback({ tone: "error", message: res.message });
      }
    });
  }

  function executeDelete() {
    if (!confirmDelete) return;
    const { id } = confirmDelete;
    setDeletingId(id);
    setFeedback(null);

    startTransition(async () => {
      const res = await deleteProjectSecretAction(projectId, id);
      setDeletingId(null);
      setConfirmDelete(null);

      if (res.ok) {
        setFeedback({ tone: "success", message: res.message });
        setSecrets((prev) => prev.filter((s) => s.id !== id));
      } else {
        setFeedback({ tone: "error", message: res.message });
      }
    });
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold">Environment Variables</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Variables are encrypted at rest with AES-256-GCM and injected only during isolated builds.
          </p>
        </div>

        {feedback ? (
          <Alert tone={feedback.tone}>{feedback.message}</Alert>
        ) : null}

        <form onSubmit={handleAddSecret} className="space-y-4 rounded-xl border border-border bg-surface-secondary/40 p-4">
          <h3 className="text-sm font-semibold text-foreground">Add Environment Variable</h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label="Key Name"
              placeholder="e.g. NEXT_PUBLIC_API_URL or DB_PASSWORD"
              value={name}
              onChange={(e) =>
                setName(
                  e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9_]/g, "")
                    .slice(0, 100),
                )
              }
              required
              disabled={busy}
            />

            <div>
              <label htmlFor="new-secret-value" className="mb-1.5 block text-sm font-medium">
                Value
              </label>
              <div className="relative flex items-center">
                <input
                  id="new-secret-value"
                  type={showValue ? "text" : "password"}
                  placeholder="Secret value"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  required
                  disabled={busy}
                  className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 pr-14 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowValue(!showValue)}
                  className="absolute right-2 px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showValue ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={busy || !name.trim() || !value.trim()}>
              {busy ? "Saving variable…" : "Save Variable"}
            </Button>
          </div>
        </form>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Configured Variables ({secrets.length})
          </h3>

          {secrets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No private environment variables configured for this project yet.
            </div>
          ) : (
            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
              {secrets.map((secret) => {
                const isEditing = editingId === secret.id;
                return (
                  <div
                    key={secret.id}
                    className="p-3.5 sm:px-4"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <TextField
                            label="Variable Name"
                            value={editName}
                            onChange={(e) =>
                              setEditName(
                                e.target.value
                                  .toUpperCase()
                                  .replace(/[^A-Z0-9_]/g, "")
                                  .slice(0, 100),
                              )
                            }
                            disabled={busy}
                          />
                          <TextField
                            label="New Value (leave blank to keep current)"
                            type="password"
                            placeholder="Enter new secret value"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            disabled={busy}
                          />
                        </div>
                        <div className="flex flex-wrap justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={busy}
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            disabled={busy || (!editValue.trim() && editName.trim().toUpperCase() === secret.name)}
                            onClick={() => handleSaveEdit(secret)}
                          >
                            {busy ? "Updating…" : "Update Variable"}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-semibold text-foreground break-all">
                              {secret.name}
                            </span>
                            <span className="rounded border border-border bg-surface-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-muted-foreground">
                              Encrypted
                            </span>
                          </div>
                          <p className="font-mono text-xs text-subtle-foreground">
                            ••••••••••••••••
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => startEdit(secret)}
                            disabled={deletingId === secret.id || busy}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setConfirmDelete({ id: secret.id, name: secret.name })}
                            disabled={deletingId === secret.id || busy}
                          >
                            {deletingId === secret.id ? "Deleting…" : "Delete"}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete environment variable"
        description={
          confirmDelete
            ? `Permanently delete ${confirmDelete.name}? Future builds will no longer receive this variable.`
            : ""
        }
        confirmLabel="Delete variable"
        busy={deletingId !== null}
        onConfirm={executeDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
