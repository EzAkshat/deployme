import { Suspense } from "react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { buildPublicMetadata, getSiteUrl, serializeJsonLd } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { LinkButton } from "@/components/ui/link-button";
import { SiteFooter } from "@/components/layout/site-footer";
import { InteractivePlayground } from "@/components/interactive/interactive-playground";
import {
  ShieldIcon,
  ActivityIcon,
  TerminalIcon,
  GlobeIcon,
  KeyIcon,
  LayersIcon,
  ArrowRightIcon,
} from "@/components/icons";

export const metadata = buildPublicMetadata({
  absoluteTitle: "DeployMe — Modern Static Deployment Platform",
  description:
    "Deploy static sites from GitHub or folder uploads with isolated Docker container builds, live streaming logs, and *.deployme.in subdomains.",
  path: "/",
});

function HeroActionsFallback() {
  return (
    <div className="mt-9 flex flex-wrap justify-center gap-3">
      <LinkButton href="/register" className="h-11 rounded-full px-6 text-sm font-semibold">
        Start Deploying <ArrowRightIcon className="size-4" />
      </LinkButton>
      <LinkButton href="/login" variant="secondary" className="h-11 rounded-full px-6 text-sm font-semibold">
        Sign In
      </LinkButton>
      <LinkButton href="/docs" variant="secondary" className="h-11 rounded-full px-6 text-sm font-semibold">
        Read Docs
      </LinkButton>
    </div>
  );
}

async function HeroActions() {
  await connection();
  const user = await getCurrentUser().catch(() => null);

  if (!user) {
    return <HeroActionsFallback />;
  }

  return (
    <div className="mt-9 flex flex-wrap justify-center gap-3">
      <LinkButton href="/dashboard" className="h-11 rounded-full px-6 text-sm font-semibold">
        Open Dashboard <ArrowRightIcon className="size-4" />
      </LinkButton>
      <LinkButton href="/docs" variant="secondary" className="h-11 rounded-full px-6 text-sm font-semibold">
        Read Docs
      </LinkButton>
    </div>
  );
}

function FooterCtaFallback() {
  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <LinkButton href="/register" className="h-10 rounded-full px-5 text-sm font-semibold">
        Create Free Account
      </LinkButton>
      <LinkButton href="/docs" variant="secondary" className="h-10 rounded-full px-5 text-sm font-semibold">
        Documentation
      </LinkButton>
    </div>
  );
}

async function FooterCta() {
  await connection();
  const user = await getCurrentUser().catch(() => null);

  if (!user) {
    return <FooterCtaFallback />;
  }

  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <LinkButton href="/dashboard" className="h-10 rounded-full px-5 text-sm font-semibold">
        Open Dashboard
      </LinkButton>
      <LinkButton href="/docs" variant="secondary" className="h-10 rounded-full px-5 text-sm font-semibold">
        Documentation
      </LinkButton>
    </div>
  );
}

const FEATURES = [
  {
    title: "Isolated Container Sandboxes",
    description:
      "Every build executes in an ephemeral, unprivileged Docker container with drop-all Linux capabilities, strict cgroup memory/CPU limits, and zero network access.",
    icon: <ShieldIcon className="size-6 text-indigo-500" />,
  },
  {
    title: "Instant Git Webhooks",
    description:
      "Push to your GitHub repository and your build starts in seconds. Authenticated with HMAC-SHA256 signatures for tamper-proof continuous deployment.",
    icon: <ActivityIcon className="size-6 text-amber-500" />,
  },
  {
    title: "Live Streaming Logs",
    description:
      "Inspect every phase of your build as it happens. High-throughput Server-Sent Events (SSE) stream terminal logs directly to your browser in real time.",
    icon: <TerminalIcon className="size-6 text-emerald-500" />,
  },
  {
    title: "Multi-Tenant Subdomains",
    description:
      "Every project receives an instant *.deployme.in subdomain with automatic route matching, clean URLs, and SPA fallback support.",
    icon: <GlobeIcon className="size-6 text-sky-500" />,
  },
  {
    title: "Encrypted Build Variables",
    description:
      "Store API endpoints and secrets safely. Variables are encrypted with AES-256-GCM at rest and injected only during container execution.",
    icon: <KeyIcon className="size-6 text-rose-500" />,
  },
  {
    title: "Team Collaboration & RBAC",
    description:
      "Collaborate across teams using Owner, Manager, and Member roles, per-project sharing permissions, and secure tokenized invitations.",
    icon: <LayersIcon className="size-5 text-foreground" />,
  },
];

const STEPS = [
  {
    step: "01",
    title: "Connect Git or Upload Static Build",
    desc: "Import a GitHub repository with automatic webhook triggers, or drag and drop a built dist/ folder directly.",
  },
  {
    step: "02",
    title: "Isolated Sandbox Execution",
    desc: "DeployMe prepares dependencies offline and runs builds inside a rootless, network-isolated Docker container.",
  },
  {
    step: "03",
    title: "Instant Subdomain & Rollback",
    desc: "Artifacts publish atomically to object storage on *.deployme.in with one-click instant rollback to any prior build.",
  },
];

const FRAMEWORKS = [
  "Next.js",
  "Vite & React",
  "Astro",
  "SvelteKit",
  "Vue / Nuxt",
  "Hugo & HTML",
];

export default function LandingPage() {
  const siteUrl = getSiteUrl();
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "DeployMe",
        url: `${siteUrl}/`,
        logo: `${siteUrl}/icon.png`,
      },
      {
        "@type": "WebSite",
        name: "DeployMe",
        url: `${siteUrl}/`,
      },
      {
        "@type": "SoftwareApplication",
        name: "DeployMe",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web",
        description:
          "Static site deployment platform with isolated Docker container builds, GitHub webhooks, folder uploads, live streaming logs, and multi-tenant subdomains.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
    ],
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <main className="flex-1">
        {/* Vercel-inspired Architectural Hero */}
        <section className="relative overflow-hidden border-b border-border bg-background px-5 py-20 sm:px-8 sm:py-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-vercel-grid opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-32 mx-auto h-72 max-w-3xl rounded-full bg-primary/15 blur-3xl"
          />

          <div className="relative mx-auto max-w-5xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur-sm">
              <span className="flex size-2 rounded-full bg-success animate-pulse" />
              <span>Isolated Docker Builds · Subdomain Routing · Live SSE Logs</span>
            </div>

            <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-[-0.04em] text-foreground sm:text-6xl sm:leading-[1.06]">
              Develop. Preview. Ship static sites in{" "}
              <span className="bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">
                isolated containers.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              DeployMe connects to GitHub or accepts direct static folder uploads, builds inside locked-down Docker sandboxes, streams live SSE logs, and serves globally on multi-tenant subdomains.
            </p>

            <Suspense fallback={<HeroActionsFallback />}>
              <HeroActions />
            </Suspense>

            {/* Interactive Live Terminal Playground */}
            <div className="mt-14">
              <InteractivePlayground />
            </div>
          </div>
        </section>

        {/* How It Works - Hairline Bento Grid */}
        <PageContainer size="wide">
          <div className="py-16 sm:py-24">
            <div className="text-center">
              <p className="font-mono text-xs font-medium tracking-widest text-muted-foreground uppercase">
                Deployment Pipeline
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                From commit to live in three steps
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
                Deterministic builds, real-time streaming telemetry, and zero host exposure.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3 text-left">
              {STEPS.map((step) => (
                <div
                  key={step.step}
                  className="bg-surface p-8 transition-colors hover:bg-surface-secondary/50"
                >
                  <span className="font-mono text-xs font-semibold tracking-wider text-muted-foreground">
                    STEP {step.step}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Features Bento Grid */}
          <div className="border-t border-border py-16 sm:py-24">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <p className="font-mono text-xs font-medium tracking-widest text-muted-foreground uppercase">
                Platform Architecture
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                Engineered for security and speed
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Transactional outbox dispatching, BullMQ workers, encrypted secrets, and zero-trust build containers.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feat) => (
                <div
                  key={feat.title}
                  className="bg-surface p-7 transition-colors hover:bg-surface-secondary/50"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface-secondary">
                    {feat.icon}
                  </div>
                  <h3 className="mt-4 text-base font-semibold tracking-tight text-foreground">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {feat.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Framework Compatibility */}
          <div className="border-t border-border py-16 sm:py-20 text-center">
            <p className="mb-2 font-mono text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Framework Support
            </p>
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Built for modern web toolchains
            </h2>
            <div className="mt-7 flex flex-wrap justify-center gap-2.5">
              {FRAMEWORKS.map((fw) => (
                <span
                  key={fw}
                  className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong"
                >
                  {fw}
                </span>
              ))}
            </div>
          </div>

          {/* Final Call to Action */}
          <section className="relative my-10 overflow-hidden rounded-2xl border border-border bg-surface p-8 text-center sm:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-vercel-grid opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
            />
            <div className="relative">
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
                Ready to deploy your static site?
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
                Start in seconds with GitHub OAuth, Google, or passwordless email verification.
              </p>
              <Suspense fallback={<FooterCtaFallback />}>
                <FooterCta />
              </Suspense>
            </div>
          </section>
        </PageContainer>
      </main>

      <SiteFooter />
    </div>
  );
}
