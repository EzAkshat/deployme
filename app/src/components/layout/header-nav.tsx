"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayersIcon,
  UserIcon,
  SettingsIcon,
  ShieldIcon,
} from "@/components/icons";

const MARKETING_PATHS = new Set([
  "/",
  "/features",
  "/docs",
  "/about",
  "/faq",
  "/contact",
  "/help",
  "/privacy",
  "/terms",
  "/cookies",
  "/security",
]);

type NavItem = {
  href: string;
  label: string;
  icon?: ReactNode;
  isActive: (path: string) => boolean;
};

const PUBLIC_LINKS: NavItem[] = [
  {
    href: "/features",
    label: "Features",
    isActive: (path) => path === "/features",
  },
  {
    href: "/docs",
    label: "Docs",
    isActive: (path) => path === "/docs",
  },
  {
    href: "/about",
    label: "About",
    isActive: (path) => path === "/about",
  },
  {
    href: "/faq",
    label: "FAQ",
    isActive: (path) => path === "/faq",
  },
  {
    href: "/status",
    label: "Status",
    icon: (
      <span className="relative flex size-2 items-center justify-center">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
      </span>
    ),
    isActive: (path) => path.startsWith("/status"),
  },
];

const WORKSPACE_LINKS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: <LayersIcon className="size-3.5" />,
    isActive: (path) =>
      path === "/dashboard" || path.startsWith("/projects") || path === "/new",
  },
  {
    href: "/teams",
    label: "Teams",
    icon: <UserIcon className="size-3.5" />,
    isActive: (path) =>
      path.startsWith("/teams") || path.startsWith("/invitations"),
  },
  {
    href: "/status",
    label: "Status",
    icon: (
      <span className="relative flex size-2 items-center justify-center">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
      </span>
    ),
    isActive: (path) => path.startsWith("/status"),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: <SettingsIcon className="size-3.5" />,
    isActive: (path) => path.startsWith("/settings"),
  },
];

const ADMIN_LINK: NavItem = {
  href: "/admin",
  label: "Admin",
  icon: <ShieldIcon className="size-3.5" />,
  isActive: (path) => path.startsWith("/admin"),
};

export function HeaderNav({
  isLoggedIn,
  showAdmin = false,
}: {
  isLoggedIn: boolean;
  showAdmin?: boolean;
}) {
  const pathname = usePathname();
  const isMarketingPage = MARKETING_PATHS.has(pathname);

  const usePublicNav = !isLoggedIn || isMarketingPage;
  const links = usePublicNav
    ? PUBLIC_LINKS
    : showAdmin
      ? [...WORKSPACE_LINKS, ADMIN_LINK]
      : WORKSPACE_LINKS;

  return (
    <nav
      aria-label={usePublicNav ? "Public navigation" : "Workspace navigation"}
      className="flex items-center gap-1 overflow-x-auto py-0.5"
    >
      {links.map((link) => {
        const active = link.isActive(pathname);
        return (
          <Link
            key={link.href}
            href={link.href}
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-8 sm:min-h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 sm:px-3 text-xs sm:text-sm transition-colors ${
              active
                ? "bg-surface-secondary font-medium text-foreground"
                : "text-muted-foreground hover:bg-surface-hover/60 hover:text-foreground"
            }`}
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardCtaLink() {
  const pathname = usePathname();
  if (!MARKETING_PATHS.has(pathname)) return null;

  return (
    <Link
      href="/dashboard"
      prefetch={false}
      className="inline-flex h-8 items-center justify-center rounded-md bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
    >
      Dashboard
    </Link>
  );
}
