"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/features/auth/types";
import { logoutAction } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import {
  AlertCircleIcon,
  LogOutIcon,
  ShieldIcon,
  SunIcon,
  UserIcon,
} from "@/components/icons";
import { AppearanceSettings } from "./appearance-settings";
import { ProfileSettingsForm } from "./profile-settings-form";
import { SecuritySessionsPanel } from "./security-sessions-panel";

interface SettingsDashboardProps {
  user: User;
}

type TabType = "profile" | "appearance" | "security";

export function SettingsDashboard({ user }: SettingsDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [signingOut, startSignOutTransition] = useTransition();
  const [signOutError, setSignOutError] = useState("");

  function handleSignOut() {
    setSignOutError("");
    startSignOutTransition(async () => {
      const result = await logoutAction();
      if (!result.ok) {
        setSignOutError(result.message);
        return;
      }
      router.replace("/login");
      router.refresh();
    });
  }

  const initials = user.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.username.slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-xl font-bold text-primary ring-2 ring-primary/20">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {user.name}
                </h1>
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {user.platformRole === "SUPER_ADMIN"
                    ? "Super Admin"
                    : user.platformRole === "SITE_ADMIN"
                      ? "Admin"
                      : "Developer"}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                @{user.username} • {user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="danger"
              size="sm"
              disabled={signingOut}
              onClick={handleSignOut}
              className="gap-1.5"
            >
              <LogOutIcon className="size-4" />
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </div>

        {signOutError ? (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-destructive-bg p-3 text-sm text-destructive">
            <AlertCircleIcon className="size-4 shrink-0" />
            <span>{signOutError}</span>
          </div>
        ) : null}
      </div>

      <div className="mb-8 border-b border-border">
        <nav className="flex space-x-2 overflow-x-auto pb-px" aria-label="Settings Tabs">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === "profile"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
            }`}
          >
            <UserIcon className="size-4" />
            Profile
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("appearance")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === "appearance"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
            }`}
          >
            <SunIcon className="size-4" />
            Appearance & Themes
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === "security"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
            }`}
          >
            <ShieldIcon className="size-4" />
            Security & Sessions
          </button>
        </nav>
      </div>

      {activeTab === "profile" && <ProfileSettingsForm user={user} />}
      {activeTab === "appearance" && <AppearanceSettings />}
      {activeTab === "security" && (
        <SecuritySessionsPanel
          user={user}
          signingOut={signingOut}
          onSignOut={handleSignOut}
          onError={setSignOutError}
        />
      )}
    </div>
  );
}
