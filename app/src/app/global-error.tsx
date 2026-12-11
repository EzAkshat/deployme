"use client";

import Link from "next/link";
import { AlertCircleIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-background text-foreground p-5 font-sans">
        <main className="max-w-md w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-xl">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full border border-destructive/30 bg-destructive-bg text-destructive">
            <AlertCircleIcon className="size-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            An unexpected application error occurred. Our engineering team has been notified.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={() => reset()} variant="primary">
              Try again
            </Button>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface-secondary px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-hover transition-colors"
            >
              Return Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
