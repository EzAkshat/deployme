"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface ProjectSubNavProps {
  projectId: string;
  canManage?: boolean;
  canManageSharing?: boolean;
}

export function ProjectSubNav({
  projectId,
  canManage = true,
  canManageSharing = false,
}: ProjectSubNavProps) {
  const pathname = usePathname();
  const base = `/projects/${encodeURIComponent(projectId)}`;

  const tabs = [
    { href: base, label: "Activity & Logs", active: pathname === base },
    ...(canManage
      ? [
          {
            href: `${base}/settings`,
            label: "Settings & Secrets",
            active: pathname === `${base}/settings`,
          },
        ]
      : []),
    ...(canManageSharing
      ? [
          {
            href: `${base}/access`,
            label: "Access & Sharing",
            active: pathname === `${base}/access`,
          },
        ]
      : []),
  ];

  return (
    <nav
      aria-label="Project navigation"
      className="mb-6 flex items-center gap-1 border-b border-border overflow-x-auto"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          prefetch={false}
          aria-current={tab.active ? "page" : undefined}
          className={`shrink-0 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors ${
            tab.active
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
