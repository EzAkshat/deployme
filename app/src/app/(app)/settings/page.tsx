import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/session";
import { SettingsDashboard } from "@/features/settings/components/settings-dashboard";

export const metadata: Metadata = {
  title: "Account Settings",
  description:
    "Manage your profile details, theme appearance, default deployment preferences, and security sessions.",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  const user = await getCurrentUser().catch(() => null);

  if (!user) {
    redirect("/login?returnTo=/settings");
  }

  return <SettingsDashboard user={user} />;
}
