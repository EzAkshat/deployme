import type { ReactNode } from "react";
import { connection } from "next/server";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { getCurrentUser } from "@/lib/server/session";
import { Brand } from "./brand";
import { HeaderNav, DashboardCtaLink } from "./header-nav";
import { ThemeToggle } from "./theme-toggle";
import { isAdministrator, isSuperAdmin } from "@/features/auth/roles";
import Link from "next/link";
import { getRequestSite } from "@/lib/server/request-site";
import { SettingsIcon } from "@/components/icons";

interface HeaderFrameProps {
  brandHref?: string;
  nav?: ReactNode;
  children?: ReactNode;
}

function HeaderFrame({ brandHref = "/", nav, children }: HeaderFrameProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-2.5 sm:px-8">
        <Brand href={brandHref} />

        {/* Own row on narrow screens, inline from sm up. */}
        <div className="order-last w-full sm:order-none sm:w-auto overflow-x-auto">{nav}</div>

        <div className="ml-auto flex flex-wrap items-center gap-2 sm:gap-2.5">
          {children}
        </div>
      </div>
    </header>
  );
}

export function AppHeaderFallback() {
  return (
    <HeaderFrame
      nav={
        <div
          aria-hidden="true"
          className="flex items-center gap-1 py-0.5"
        >
          <span className="inline-block h-8 sm:h-9 w-18 rounded-md bg-surface-secondary/50" />
          <span className="inline-block h-8 sm:h-9 w-14 rounded-md bg-surface-secondary/50" />
          <span className="inline-block h-8 sm:h-9 w-14 rounded-md bg-surface-secondary/50" />
        </div>
      }
    >
      <div aria-hidden="true" className="flex items-center gap-2">
        <span className="inline-block size-8 rounded-md bg-surface-secondary/50" />
        <span className="inline-block h-8 w-16 rounded-md bg-surface-secondary/50" />
        <span className="inline-block h-8 w-18 rounded-md bg-surface-secondary/50" />
      </div>
    </HeaderFrame>
  );
}

// Display only: every page still checks the session itself.
export async function AppHeader() {
  await connection();
  const site = await getRequestSite();
  const user = await getCurrentUser().catch(() => null);
  if (site.isAdmin) {
    const administrator = user && isAdministrator(user);

    return (
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-5 py-3 sm:px-8">
          <Link href="/dashboard" className="font-semibold tracking-tight text-foreground">
            DeployMe Admin
          </Link>

          {administrator ? (
            <nav
              aria-label="Administration"
              className="flex flex-wrap gap-4 text-sm text-muted-foreground"
            >
              <Link href="/dashboard" prefetch={false} className="hover:text-foreground transition-colors">
                Dashboard
              </Link>
              <Link href="/projects" prefetch={false} className="hover:text-foreground transition-colors">
                Projects
              </Link>
              <Link href="/teams" prefetch={false} className="hover:text-foreground transition-colors">
                Teams
              </Link>
              <Link href="/users" prefetch={false} className="hover:text-foreground transition-colors">
                Users
              </Link>
              <Link href="/health" prefetch={false} className="hover:text-foreground transition-colors">
                Service status
              </Link>
              <Link href="/logs" prefetch={false} className="hover:text-foreground transition-colors">
                Logs
              </Link>
              {isSuperAdmin(user) ? (
                <Link href="/audit" prefetch={false} className="hover:text-foreground transition-colors">
                  Audit history
                </Link>
              ) : null}
            </nav>
          ) : null}

          <div className="ml-auto flex items-center gap-3">
            {user ? (
              <Link
                href="/settings"
                prefetch={false}
                className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {user.name}
              </Link>
            ) : null}
            <ThemeToggle />
            {user ? <SignOutButton /> : null}
          </div>
        </div>
      </header>
    );
  }
  return (
    <HeaderFrame
      brandHref={user ? "/dashboard" : "/"}
      nav={
        <HeaderNav
          isLoggedIn={Boolean(user)}
          showAdmin={user ? isAdministrator(user) : false}
        />
      }
    >
      {user ? (
        <div className="flex items-center gap-2">
          <DashboardCtaLink />
          <Link
            href="/settings"
            prefetch={false}
            title="Account Settings"
            className="inline-flex h-8 items-center gap-2 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover hover:border-border-strong"
          >
            <div className="flex size-5 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background">
              {user.name ? user.name[0].toUpperCase() : "U"}
            </div>
            <span className="max-w-28 truncate hidden sm:inline-block">
              {user.name}
            </span>
            <SettingsIcon className="size-3.5 text-muted-foreground" />
          </Link>
          <ThemeToggle />
          <SignOutButton />
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            prefetch={false}
            className="inline-flex h-8 items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover hover:border-border-strong"
          >
            Log In
          </Link>
          <Link
            href="/register"
            prefetch={false}
            className="inline-flex h-8 items-center justify-center rounded-md bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            Sign Up
          </Link>
        </div>
      )}
    </HeaderFrame>
  );
}