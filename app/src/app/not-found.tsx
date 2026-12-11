import Link from "next/link";
import { LinkButton } from "@/components/ui/link-button";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { SiteFooter } from "@/components/layout/site-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="narrow">
      <div className="py-16 text-center">
        <span className="font-mono text-sm font-bold tracking-widest text-primary uppercase">
          Error 404
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Page Not Found
        </h1>
        <p className="mt-4 text-base text-muted-foreground max-w-md mx-auto">
          The page you requested could not be located. It might have been moved, renamed, or you may need to sign in to access it.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <LinkButton href="/">Return Home</LinkButton>
          <LinkButton href="/docs" variant="secondary">
            View Documentation
          </LinkButton>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3 text-left">
          <Card className="p-4">
            <h2 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              Features
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Discover isolated container static builds.
            </p>
            <Link
              href="/features"
              className="mt-2 block text-xs font-medium text-primary hover:underline"
            >
              Explore Features →
            </Link>
          </Card>
          <Card className="p-4">
            <h2 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              FAQ
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Find answers to common platform questions.
            </p>
            <Link
              href="/faq"
              className="mt-2 block text-xs font-medium text-primary hover:underline"
            >
              Browse FAQ →
            </Link>
          </Card>
          <Card className="p-4">
            <h2 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              Support
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Get help from our engineering team.
            </p>
            <Link
              href="/contact"
              className="mt-2 block text-xs font-medium text-primary hover:underline"
            >
              Contact Us →
            </Link>
          </Card>
        </div>
      </div>
        </PageContainer>
      </div>
      <SiteFooter />
    </div>
  );
}
