import Link from "next/link";
import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = buildPublicMetadata({
  title: "About Us",
  description:
    "Learn about DeployMe's mission, container-first architecture, and the engineering principles behind our static site deployment platform.",
  path: "/about",
});

const VALUES = [
  {
    title: "Security by Architecture",
    description:
      "We believe security cannot be an afterthought. By isolating every build in unprivileged containers with explicit memory and CPU constraints, we protect codebases and prevent cross-tenant contamination.",
  },
  {
    title: "Radical Transparency",
    description:
      "No mystery failures. We stream live stdout and stderr straight from the build container so you always know why your build passed or where an error occurred.",
  },
  {
    title: "Zero Ops Friction",
    description:
      "Developers should spend their time writing features, not babysitting infrastructure. Connect your Git repository, set your build command, and let DeployMe handle the rest.",
  },
];

const STATS = [
  { label: "Memory Limit per Build", value: "2 GB" },
  { label: "CPU Ceiling per Build", value: "2 vCPU" },
  { label: "Network Egress in Sandbox", value: "0 bytes" },
  { label: "Secret Encryption", value: "AES-256" },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="wide">
      <Breadcrumbs items={[{ name: "About Us", href: "/about" }]} />
      <PageHeader
        eyebrow="College Engineering Project"
        title="Building modern, transparent static web infrastructure"
        description="DeployMe was created as an advanced systems engineering project exploring container virtualization, transactional outbox architectures, and automated Git deployment pipelines."
        actions={
          <div className="flex gap-3">
            <LinkButton href="/features" variant="secondary">
              Platform Features
            </LinkButton>
            <LinkButton href="/register">Try DeployMe</LinkButton>
          </div>
        }
      />

      {/* Hero Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 my-8">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-surface p-6 text-center"
          >
            <div className="text-3xl font-extrabold text-foreground sm:text-4xl">
              {stat.value}
            </div>
            <div className="mt-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Main Narrative */}
      <div className="my-12 grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl text-foreground">
            Why we engineered DeployMe
          </h2>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Modern frontend development has embraced static site generation and client-rendered single page applications. However, existing hosting platforms often force developers into proprietary runtimes, opaque edge workers, and complex vendor lock-in.
          </p>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            As a student engineering team, we designed DeployMe to prove that a self-hostable, transparent architecture can rival commercial services: standard unprivileged Docker containers for builds, PostgreSQL with transactional outbox event dispatching, Redis worker pools, and automated subdomain edge routing.
          </p>
          <div className="mt-6 flex gap-4">
            <Link
              href="/security"
              className="text-sm font-medium text-primary hover:underline"
            >
              Explore our container security architecture →
            </Link>
          </div>
        </div>

        <Card className="p-6 bg-surface-subtle">
          <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">
            Architecture Blueprint
          </h3>
          <ul className="mt-4 space-y-3 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="font-mono text-primary font-bold">01.</span>
              <span>
                <strong className="text-foreground">Git Ingestion:</strong> Authenticated webhooks from GitHub invoke real-time event workers using transactional outbox queues.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-primary font-bold">02.</span>
              <span>
                <strong className="text-foreground">Container Execution:</strong> Ephemeral Docker containers clone repository commits and execute build scripts in sandbox jail.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-primary font-bold">03.</span>
              <span>
                <strong className="text-foreground">Artifact Sync:</strong> Validated distribution files are synchronized directly to Cloudflare R2 object storage.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-primary font-bold">04.</span>
              <span>
                <strong className="text-foreground">Subdomain Edge Proxy:</strong> Multi-tenant host routing streams verified static artifacts directly from Cloudflare R2 to <code className="font-mono text-xs">*.deployme.in</code>.
              </span>
            </li>
          </ul>
        </Card>
      </div>

      {/* Values */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold sm:text-3xl text-foreground text-center">
          Our Core Engineering Principles
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {VALUES.map((val) => (
            <Card key={val.title} className="p-6">
              <h3 className="text-lg font-semibold text-foreground">
                {val.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {val.description}
              </p>
            </Card>
          ))}
        </div>
      </div>

      {/* Governance & Trust */}
      <Card className="mt-12 p-6 sm:p-8 bg-surface-subtle">
        <h2 className="text-lg font-semibold text-foreground">
          Project Ownership, Transparency &amp; Policies
        </h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          DeployMe is built and maintained as an open engineering platform focused on verifiable container isolation and clear operational policies. Review how we protect user data, handle security disclosures, and enforce platform limits:
        </p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
          <Link href="/security" className="text-primary hover:underline">
            Security Architecture →
          </Link>
          <Link href="/privacy" className="text-primary hover:underline">
            Privacy Policy →
          </Link>
          <Link href="/terms" className="text-primary hover:underline">
            Terms of Service →
          </Link>
          <Link href="/status" className="text-primary hover:underline">
            Live Platform Status →
          </Link>
        </div>
      </Card>

      {/* Ready to start */}
      <section className="mt-16 text-center border-t border-border pt-12 pb-6">
        <h2 className="text-xl font-bold sm:text-2xl">
          Start deploying your static apps today
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Free to start. No credit card required.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <LinkButton href="/register">Create an account</LinkButton>
          <LinkButton href="/contact" variant="secondary">
            Get in touch
          </LinkButton>
        </div>
      </section>
        </PageContainer>
      </div>
      <SiteFooter />
    </div>
  );
}
