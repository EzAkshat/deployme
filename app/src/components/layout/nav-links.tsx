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

type NavLink = {
  href: string;
  label: string;
  icon: ReactNode;
  isActive: (path: string) => boolean;
};

const LINKS: NavLink[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: <LayersIcon className="size-4" />,
    isActive: (path) => path === "/dashboard" || path.startsWith("/projects"),
  },
  {
    href: "/teams",
    label: "Teams",
    icon: <UserIcon className="size-4" />,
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
    icon: <SettingsIcon className="size-4" />,
    isActive: (path) => path.startsWith("/settings"),
  },
];

const ADMIN_LINK: NavLink = {
  href: "/admin",
  label: "Administration",
  icon: <ShieldIcon className="size-4" />,
  isActive: (path) => path.startsWith("/admin"),
};

export function NavLinks({ showAdmin = false }: { showAdmin?: boolean }) {
  const pathname = usePathname();
  const links = showAdmin ? [...LINKS, ADMIN_LINK] : LINKS;

  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-1">
        {links.map((link) => {
          const active = link.isActive(pathname);

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                  active
                    ? "bg-primary-subtle text-primary font-semibold ring-1 ring-primary/20 shadow-xs"
                    : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
