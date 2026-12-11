import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = buildPublicMetadata({
  title: "Security & Trust",
  description:
    "Learn about DeployMe's defense-in-depth architecture, isolated Docker container execution, AES-256-GCM encryption, and vulnerability disclosure.",
  path: "/security",
});

const PILLARS = [
  {
    title: "Container-Level Sandboxing",
    description:
      "Build scripts run inside ephemeral, single-use Docker containers stripped of Linux root privileges. CPU, memory, and disk I/O are strictly throttled with Linux cgroups, preventing noisy-neighbor contention and host breakout.",
    icon: "📦",
    features: ["Ephemeral filesystem destruction", "Non-root user execution", "Hard execution timeout (600s)"],
  },
  {
    title: "AES-256-GCM Secret Encryption",
    description:
      "All sensitive tokens—including GitHub OAuth access tokens, webhook secrets, and user project environment variables—are encrypted at rest using AES-256-GCM with unique initialization vectors.",
    icon: "🔐",
    features: ["Authenticated symmetric encryption", "Zero plaintext token storage", "Runtime-only decryption in worker memory"],
  },
  {
    title: "Passwordless & Tokenized Auth",
    description:
      "We avoid password storage entirely. User authentication relies on secure time-limited email one-time passcodes (OTP) and verified OAuth flows. Sessions are sealed inside HttpOnly, Secure, SameSite cookies.",
    icon: "🛡️",
    features: ["Brute-force resistant OTP limits", "SameSite CSRF protection", "Strict session invalidation on logout"],
  },
  {
    title: "Network Perimeter & Headers",
    description:
      "DeployMe applies defense-in-depth HTTP security headers including Content Security Policy (CSP), Strict-Transport-Security (HSTS), X-Content-Type-Options: nosniff, and strict origin verification.",
    icon: "🌐",
    features: ["Strict CORS origin whitelisting", "Clickjacking defense (DENY frame-ancestors)", "No-sniff MIME type enforcement"],
  },
];

export default function SecurityPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="wide">
      <Breadcrumbs items={[{ name: "Security", href: "/security" }]} />
      <PageHeader
        eyebrow="Security & Trust"
        title="Engineered for security from the ground up"
        description="We treat your source code, environment variables, and build infrastructure with the highest standard of defense-in-depth security."
        actions={
          <div className="flex gap-3">
            <LinkButton href="mailto:security@deployme.in">Report a Vulnerability</LinkButton>
            <LinkButton href="/docs" variant="secondary">
              Architecture Docs
            </LinkButton>
          </div>
        }
      />

      {/* Security Pillars */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {PILLARS.map((pillar) => (
          <Card key={pillar.title} className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-3xl" aria-hidden="true">
                  {pillar.icon}
                </span>
                <h2 className="text-lg font-bold text-foreground">
                  {pillar.title}
                </h2>
              </div>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                {pillar.description}
              </p>
            </div>

            <ul className="mt-6 space-y-2 border-t border-border pt-4">
              {pillar.features.map((item) => (
                <li key={item} className="flex items-center text-xs text-muted-foreground">
                  <span className="mr-2 text-primary font-bold">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      {/* Vulnerability Disclosure Section */}
      <section className="mt-16 rounded-2xl border border-border bg-surface p-8 sm:p-12">
        <div className="max-w-3xl">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">
            Responsible Disclosure
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl text-foreground">
            Coordinated Vulnerability Disclosure Policy
          </h2>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            We value the security research community. If you believe you have discovered a security vulnerability in DeployMe, our worker runners, or our edge routing proxy, we appreciate your help in disclosing it to us responsibly.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-background p-5">
            <h3 className="font-semibold text-foreground text-xs uppercase tracking-wide">
              Step 1: Contact Us
            </h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Send your detailed findings and reproduction steps to{" "}
              <a href="mailto:security@deployme.in" className="text-primary hover:underline">
                security@deployme.in
              </a>
              . Please do not publish details before we remediate.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-background p-5">
            <h3 className="font-semibold text-foreground text-xs uppercase tracking-wide">
              Step 2: Safe Harbor
            </h3>
            <p className="mt-2 text-xs text-muted-foreground">
              We will not pursue legal action against researchers conducting good-faith security testing within the bounds of this policy.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-background p-5">
            <h3 className="font-semibold text-foreground text-xs uppercase tracking-wide">
              Step 3: Rapid Response
            </h3>
            <p className="mt-2 text-xs text-muted-foreground">
              We acknowledge receipt within 4 hours, provide remediation progress within 24 hours, and publicly acknowledge your contribution.
            </p>
          </div>
        </div>
      </section>

      {/* Compliance / Questions */}
      <div className="mt-16 text-center border-t border-border pt-12 pb-6">
        <h2 className="text-xl font-bold sm:text-2xl text-foreground">
          Questions about our security controls?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
          Our security and engineering infrastructure teams are available to discuss enterprise security questionnaires and audit documentation.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <LinkButton href="/contact">Contact Security Team</LinkButton>
          <LinkButton href="/terms" variant="secondary">
            Terms of Service
          </LinkButton>
        </div>
      </div>
        </PageContainer>
      </div>
      <SiteFooter />
    </div>
  );
}
