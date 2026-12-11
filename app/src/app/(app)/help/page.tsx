import Link from "next/link";
import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = buildPublicMetadata({
  title: "Help & Support Center",
  description:
    "Get support, troubleshoot build or static upload errors, inspect platform readiness, and find helpful guides for DeployMe.",
  path: "/help",
});

const HUBS = [
  {
    title: "Developer Documentation",
    desc: "Step-by-step guides for connecting repositories, configuring frameworks, and managing environments.",
    linkText: "Browse Docs",
    href: "/docs",
    icon: "📖",
  },
  {
    title: "Frequently Asked Questions",
    desc: "Quick answers to common questions about build times, timeouts, container limits, and team collaboration.",
    linkText: "Read FAQ",
    href: "/faq",
    icon: "❓",
  },
  {
    title: "Platform Status & Readiness",
    desc: "Live operational readiness probes for the API, PostgreSQL, Redis, deployment workers, and outbox dispatcher.",
    linkText: "Check Status",
    href: "/status",
    icon: "🟢",
  },
  {
    title: "Security & Compliance",
    desc: "Learn about container isolation, token encryption, and our vulnerability disclosure policies.",
    linkText: "View Security",
    href: "/security",
    icon: "🛡️",
  },
];

const TROUBLESHOOTING = [
  {
    title: "Build failed: Output directory not found",
    issue: "Your build command finished successfully, but DeployMe could not find the specified output folder.",
    resolution:
      "Check your project Settings. For Next.js static exports, set output to 'out'. For Vite, use 'dist'. For Create React App, use 'build'. Ensure your build script matches the configured directory.",
  },
  {
    title: "Static folder upload rejected: Missing root index.html",
    issue: "Uploading files or a folder fails validation before publishing.",
    resolution:
      "Run your build locally (for example, npm run build to generate dist/ or out/) and upload the compiled static directory containing a root index.html, HTML, CSS, JS, fonts, and approved media assets.",
  },
  {
    title: "GitHub commits are not triggering automated builds",
    issue: "Pushing code to your branch does not start a new deployment in your project dashboard.",
    resolution:
      "Go to your GitHub repository Settings > Webhooks and verify that the DeployMe webhook shows a green 200 delivery status. If missing, disconnect and reconnect your repository from the DeployMe project settings.",
  },
  {
    title: "Missing environment variables during build",
    issue: "Your frontend app cannot access API keys or configuration values.",
    resolution:
      "Frontend bundlers (such as Vite and Next.js) only embed variables starting with specific prefixes (e.g. NEXT_PUBLIC_ or VITE_) into client bundles. Ensure your variable names follow your framework conventions.",
  },
];

export default function HelpPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="wide">
      <Breadcrumbs items={[{ name: "Help Center", href: "/help" }]} />
      <PageHeader
        eyebrow="Help Center"
        title="How can we assist you?"
        description="Find troubleshooting guides, step-by-step resolution steps, or contact our dedicated support engineers."
        actions={
          <div className="flex gap-3">
            <LinkButton href="/contact">Contact Support</LinkButton>
            <LinkButton href="/docs" variant="secondary">
              Docs
            </LinkButton>
          </div>
        }
      />

      {/* Main Hub Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HUBS.map((hub) => (
          <Card key={hub.title} className="flex flex-col justify-between p-6">
            <div>
              <span className="text-3xl" aria-hidden="true">
                {hub.icon}
              </span>
              <h2 className="mt-4 font-semibold text-foreground text-base">
                {hub.title}
              </h2>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                {hub.desc}
              </p>
            </div>
            <div className="mt-6 border-t border-border pt-4">
              <Link
                href={hub.href}
                className="text-xs font-semibold text-primary hover:underline"
              >
                {hub.linkText} →
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Common Troubleshooting Guides */}
      <section className="mt-16">
        <div className="max-w-2xl mb-8">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">
            Troubleshooting
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            Common Deployment Issues & Resolutions
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Encountering an issue? Here are quick remedies for the most frequent deployment questions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {TROUBLESHOOTING.map((item) => (
            <Card key={item.title} className="p-6">
              <h3 className="text-base font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-xs text-muted-foreground font-medium">
                <span className="text-foreground font-semibold">Problem: </span>
                {item.issue}
              </p>
              <div className="mt-3 rounded-lg border border-border bg-surface-subtle p-3 text-xs text-muted-foreground leading-relaxed">
                <span className="text-foreground font-semibold">Resolution: </span>
                {item.resolution}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Direct Escalation */}
      <section className="mt-16 rounded-2xl border border-border bg-surface p-8 sm:p-12 text-center">
        <h2 className="text-xl font-bold sm:text-2xl text-foreground">
          Need personalized technical assistance?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
          Our engineering team is directly accessible. Include your project name, deployment ID, and error logs for the fastest diagnosis.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <LinkButton href="/contact">Open Support Request</LinkButton>
          <LinkButton href="/dashboard" variant="secondary">
            Go to Dashboard
          </LinkButton>
        </div>
      </section>
        </PageContainer>
      </div>
      <SiteFooter />
    </div>
  );
}
