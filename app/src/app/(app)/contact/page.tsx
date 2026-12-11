import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { SiteFooter } from "@/components/layout/site-footer";
import { CopyButton } from "@/components/ui/copy-button";

export const metadata = buildPublicMetadata({
  title: "Contact Us",
  description:
    "Get in touch with the DeployMe engineering, support, and security teams for deployment help, security disclosures, and platform feedback.",
  path: "/contact",
});

const CHANNELS = [
  {
    title: "Customer Support",
    email: "support@deployme.in",
    description: "Assistance with deployment issues, build failures, configuration, or account access.",
    responseTime: "Within 24 hours (Mon-Fri)",
    actionText: "Email Support",
    href: "mailto:support@deployme.in",
  },
  {
    title: "Security & Vulnerability Disclosure",
    email: "security@deployme.in",
    description: "Report security vulnerabilities, suspicious activity, or privacy inquiries.",
    responseTime: "Within 4 hours (24/7 priority)",
    actionText: "Report Security Issue",
    href: "mailto:security@deployme.in",
  },
  {
    title: "Enterprise & Sales",
    email: "enterprise@deployme.in",
    description: "Custom SLAs, dedicated container clusters, custom billing, and high-concurrency builds.",
    responseTime: "Within 12 hours",
    actionText: "Contact Sales",
    href: "mailto:enterprise@deployme.in",
  },
];

export default function ContactPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="wide">
      <Breadcrumbs items={[{ name: "Contact", href: "/contact" }]} />
      <PageHeader
        eyebrow="Get in Touch"
        title="We're here to help you ship"
        description="Have a question about DeployMe, encountered an unexpected build error, or need custom deployment limits? Reach out to our dedicated team."
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {CHANNELS.map((ch) => (
          <Card key={ch.title} className="flex flex-col justify-between p-6">
            <div>
              <h2 className="text-lg font-semibold text-foreground">{ch.title}</h2>
              <div className="mt-1 flex items-center justify-between">
                <p className="font-mono text-xs text-primary">{ch.email}</p>
                <CopyButton text={ch.email} label="Copy" />
              </div>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                {ch.description}
              </p>
            </div>

            <div className="mt-6 border-t border-border pt-4">
              <span className="block text-xs text-subtle-foreground mb-4">
                Typical response: {ch.responseTime}
              </span>
              <a
                href={ch.href}
                className="inline-flex w-full items-center justify-center rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-subtle"
              >
                {ch.actionText} →
              </a>
            </div>
          </Card>
        ))}
      </div>

      {/* Community Resources & Quick Answers */}
      <section className="mt-12 rounded-xl border border-border bg-surface p-8 sm:p-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 items-center">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              Looking for quick answers?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Most configuration questions, custom domain setups, and build script adjustments are answered in detail within our documentation and frequently asked questions.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href="/docs" variant="secondary">
                Read Documentation
              </LinkButton>
              <LinkButton href="/faq" variant="secondary">
                Browse FAQ
              </LinkButton>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-background p-5 text-sm text-muted-foreground">
            <h3 className="font-semibold text-foreground text-xs uppercase tracking-wider mb-2">
              Community & Open Source
            </h3>
            <p className="text-xs leading-relaxed">
              Encountered a bug or have a feature proposal? File an issue directly on our GitHub project repository or participate in public technical discussions.
            </p>
            <div className="mt-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-primary hover:underline"
              >
                Open GitHub Issues →
              </a>
            </div>
          </div>
        </div>
      </section>
        </PageContainer>
      </div>
      <SiteFooter />
    </div>
  );
}
