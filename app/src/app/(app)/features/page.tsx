import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { SiteFooter } from "@/components/layout/site-footer";
import { SandboxInspector } from "@/components/interactive/sandbox-inspector";
import {
  ShieldIcon,
  ActivityIcon,
  TerminalIcon,
  GlobeIcon,
  LayersIcon,
  KeyIcon,
  CheckIcon,
} from "@/components/icons";

export const metadata = buildPublicMetadata({
  title: "Features",
  description:
    "Explore DeployMe's isolated Docker container builds, Git webhooks, static folder uploads, live SSE logs, team RBAC, and *.deployme.in subdomains.",
  path: "/features",
});

const FEATURES = [
  {
    category: "Build Infrastructure",
    title: "Isolated Container Sandboxes",
    description:
      "Every project build executes inside a dedicated, unprivileged Docker container with strict CPU, memory, and filesystem boundaries. Build artifacts are isolated from host and other tenants.",
    icon: <ShieldIcon className="size-6 text-indigo-500" />,
    highlights: [
      "Kernel-level cgroup isolation",
      "10-minute automated timeout enforcement",
      "Hermetic clean environments",
    ],
  },
  {
    category: "Continuous Delivery",
    title: "Instant Git Webhook Ingestion",
    description:
      "Push code to GitHub and your build starts in seconds. Authenticated HMAC-SHA256 webhooks verify every payload and trigger zero-latency deployment pipelines.",
    icon: <ActivityIcon className="size-6 text-amber-500" />,
    highlights: [
      "Push & pull-request triggers",
      "SHA commit tracking",
      "Monorepo root directory support",
    ],
  },
  {
    category: "Observability",
    title: "Real-Time Streaming Logs",
    description:
      "Inspect every step of your build as it happens. High-throughput Server-Sent Events (SSE) stream stdout and stderr directly to an interactive terminal viewer.",
    icon: <TerminalIcon className="size-6 text-emerald-500" />,
    highlights: [
      "Real-time terminal output",
      "ANSI color support",
      "Historical deployment log retention",
    ],
  },
  {
    category: "Routing & Uploads",
    title: "Wildcard Subdomains & Folder Uploads",
    description:
      "Every deployment receives an instant URL under *.deployme.in via multi-tenant host routing, or upload a pre-built static folder (dist/, out/) directly without connecting Git.",
    icon: <GlobeIcon className="size-6 text-sky-500" />,
    highlights: [
      "Instant *.deployme.in subdomains",
      "Direct static file & folder upload",
      "Clean URLs & SPA fallback routing",
    ],
  },
  {
    category: "Team & Security",
    title: "Role-Based Access Control (RBAC)",
    description:
      "Collaborate across engineering teams. Assign permissions using Owner, Manager, and Member roles and share projects via tokenized invitations.",
    icon: <LayersIcon className="size-6 text-purple-500" />,
    highlights: [
      "Team workspaces & per-project access",
      "Tokenized invitation links",
      "Platform audit trails",
    ],
  },
  {
    category: "Configuration",
    title: "Public & Encrypted Build Variables",
    description:
      "Store API endpoints and build flags safely. AES-256 encrypted variables inject into your build runtime without ever exposing secrets in git commits.",
    icon: <KeyIcon className="size-6 text-rose-500" />,
    highlights: [
      "AES-256 at-rest encryption",
      "Frontend public variable injection",
      "Per-environment settings",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between bg-background text-foreground">
      <div className="flex-1">
        <PageContainer size="wide">
          <Breadcrumbs items={[{ name: "Features", href: "/features" }]} />
          <PageHeader
            eyebrow="Platform Capabilities"
            title="Engineered for speed, built for complete isolation"
            description="Explore the architecture, tooling, and developer workflows powering modern static site deployments on DeployMe."
            actions={
              <LinkButton href="/register" className="shadow-xs">
                Get Started Free
              </LinkButton>
            }
          />

          {/* Interactive Docker Sandbox Inspector */}
          <div className="my-10">
            <SandboxInspector />
          </div>

          {/* Features Grid */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => (
              <Card
                key={feat.title}
                className="flex flex-col justify-between p-7 transition-all hover:border-border-strong hover:shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">
                      {feat.category}
                    </span>
                    <div className="flex size-10 items-center justify-center rounded-xl bg-surface-secondary border border-border shadow-2xs">
                      {feat.icon}
                    </div>
                  </div>

                  <h3 className="mt-4 text-lg font-bold tracking-tight text-foreground">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-border pt-4">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-subtle-foreground mb-2">
                    Key Highlights
                  </h4>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    {feat.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <CheckIcon className="size-3.5 text-success shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            ))}
          </div>

          {/* Architecture Callout */}
          <section className="my-14 rounded-2xl border border-border bg-surface p-8 sm:p-12 shadow-xs">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                Systems Architecture
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                How DeployMe executes container builds
              </h2>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                When a GitHub push event arrives, DeployMe validates the HMAC-SHA256 signature, enqueues an asynchronous build task via our reliable BullMQ worker queue, spins up an isolated Docker container with zero Linux capabilities, clones the repository, executes the build, publishes the resulting static assets, and tears down the container within milliseconds of completion.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton href="/docs" variant="secondary">
                  Read Architecture Docs
                </LinkButton>
                <LinkButton href="/status" variant="secondary">
                  View Real-Time Status
                </LinkButton>
              </div>
            </div>
          </section>
        </PageContainer>
      </div>

      <SiteFooter />
    </div>
  );
}
