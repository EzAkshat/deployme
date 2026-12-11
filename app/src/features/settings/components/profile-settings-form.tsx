"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/features/auth/types";
import { updateUserProfileAction } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { AlertCircleIcon, CheckCircleIcon, CheckIcon } from "@/components/icons";

export function ProfileSettingsForm({ user }: { user: User }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [saving, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    startTransition(async () => {
      const result = await updateUserProfileAction({
        name: name.trim(),
        username: username.trim(),
      });

      if (!result.ok) {
        setMessage({ type: "error", text: result.message });
        return;
      }

      setMessage({
        type: "success",
        text: "Your profile details have been saved successfully.",
      });
      router.refresh();
    });
  }

  return (
    <section aria-labelledby="profile-heading" className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <h2 id="profile-heading" className="text-lg font-bold text-foreground">
          Personal Information
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your display name and public username across DeployMe projects.
        </p>

        {message ? (
          <div
            role="alert"
            className={`mt-4 flex items-center gap-2 rounded-xl p-3.5 text-sm ${
              message.type === "success"
                ? "border border-success/30 bg-success-bg text-success"
                : "border border-destructive/30 bg-destructive-bg text-destructive"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircleIcon className="size-4 shrink-0" />
            ) : (
              <AlertCircleIcon className="size-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        ) : null}

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <TextField
            id="name"
            name="name"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
            hint="Your real name or public display moniker."
          />

          <TextField
            id="username"
            name="username"
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            minLength={2}
            maxLength={39}
            hint="Your unique handle. Can contain letters, numbers, hyphens, and underscores."
          />

          <div>
            <label
              htmlFor="email-display"
              className="block text-sm font-medium text-foreground"
            >
              Primary Email
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="email-display"
                type="email"
                value={user.email}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-border bg-surface-secondary px-3.5 py-2.5 text-sm text-muted-foreground opacity-80"
              />
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-success-bg px-2.5 py-1 text-xs font-semibold text-success">
                <CheckIcon className="size-3" />
                Verified
              </span>
            </div>
            <p className="mt-1.5 text-xs text-subtle-foreground">
              Email address is linked to your authentication provider and verified for security.
            </p>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              disabled={saving}
              className="min-w-32"
            >
              {saving ? "Saving changes…" : "Save changes"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
