import Link from "next/link";
import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = buildPublicMetadata({
  title: "Documentation",
  description:
    "Developer documentation for DeployMe. Learn how to import GitHub repositories, upload static folders, configure builds, and manage subdomains.",
  path: "/docs",
});

const DOC_SECTIONS = [
  {
    id: "getting-started",
    title: "1. Quickstart Guide",
    content: (
      <>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Getting your first project deployed to DeployMe takes less than two minutes:
        </p>
        <ol className="mt-4 list-decimal list-inside space-y-2.5 text-sm text-muted-foreground">
          <li>
            <strong className="text-foreground">Connect your GitHub account:</strong> Navigate to your{" "}
            <Link href="/dashboard" className="text-primary hover:underline">
              Dashboard
            </Link>{" "}
            and connect your GitHub organization or personal profile.
          </li>
          <li>
            <strong className="text-foreground">Choose GitHub or Upload Files:</strong> In{" "}
            <Link href="/new" className="text-primary hover:underline">
              New Project
            </Link>
            , import a GitHub repository for automated container builds or switch to Upload files to publish a local static build folder containing root <code className="rounded bg-surface-subtle px-1 py-0.5 font-mono text-xs">index.html</code>.
          </li>
          <li>
            <strong className="text-foreground">Configure Build Settings:</strong> Choose your framework preset (e.g., Next.js, Vite, Astro) or customize your install and build scripts.
          </li>
          <li>
            <strong className="text-foreground">Deploy:</strong> Click &ldquo;Deploy Project&rdquo;. Our worker picks up the job, builds inside a container sandbox, and publishes your site.
          </li>
        </ol>
      </>
    ),
  },
  {
    id: "build-settings",
    title: "2. Build Settings & Configuration",
    content: (
      <>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Every project configuration defines how DeployMe installs dependencies and executes your build pipeline:
        </p>
        <div className="mt-4 overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle text-foreground uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-4 py-3">Setting</th>
                <th className="px-4 py-3">Default Value</th>
                <th className="px-4 py-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-muted-foreground">
              <tr>
                <td className="px-4 py-3 font-mono font-medium text-foreground">Root Directory</td>
                <td className="px-4 py-3 font-mono">. (Root)</td>
                <td className="px-4 py-3">Subdirectory where your app code lives (useful for monorepos).</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono font-medium text-foreground">Install Command</td>
                <td className="px-4 py-3 font-mono">npm install / pnpm install</td>
                <td className="px-4 py-3">Command executed inside the container to fetch packages.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono font-medium text-foreground">Build Command</td>
                <td className="px-4 py-3 font-mono">npm run build</td>
                <td className="px-4 py-3">Command that produces static production files.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono font-medium text-foreground">Output Directory</td>
                <td className="px-4 py-3 font-mono">dist / out / build</td>
                <td className="px-4 py-3">The folder containing your generated index.html and assets.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono font-medium text-foreground">SPA Routing Fallback</td>
                <td className="px-4 py-3 font-mono">Enabled (optional)</td>
                <td className="px-4 py-3">Serves index.html for unmatched 404 client-side routes.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "environment-variables",
    title: "3. Environment Variables",
    content: (
      <>
        <p className="text-sm text-muted-foreground leading-relaxed">
          DeployMe allows you to supply environment variables that are injected during the container build stage.
        </p>
        <div className="mt-4 space-y-3 text-sm text-muted-foreground">
          <div className="rounded-lg border border-border bg-background p-4">
            <h3 className="font-semibold text-foreground text-xs uppercase tracking-wide">
              Public Build Variables
            </h3>
            <p className="mt-1 text-xs">
              Variables with prefixes such as <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-primary">NEXT_PUBLIC_</code> or <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-primary">VITE_</code> are embedded into the client-side JavaScript bundle during the build step.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background p-4">
            <h3 className="font-semibold text-foreground text-xs uppercase tracking-wide">
              Encryption At Rest
            </h3>
            <p className="mt-1 text-xs">
              All environment values stored in DeployMe are encrypted using AES-256-GCM before writing to the database. They are only decrypted inside the temporary worker runner.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "domains-and-routing",
    title: "4. Subdomains & Edge Delivery",
    content: (
      <>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Once your build or upload completes, your site is published immediately:
        </p>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="font-bold text-primary">•</span>
            <span>
              <strong className="text-foreground">DeployMe Subdomains:</strong> Every project gets a subdomain like <code className="font-mono text-xs bg-surface-subtle px-1.5 py-0.5 rounded">your-project.deployme.in</code> routed dynamically by our host-aware edge delivery layer.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold text-primary">•</span>
            <span className="flex-1">
              <strong className="text-foreground">SPA Fallback Routing:</strong> Enable client-side SPA fallback in project settings to serve <code className="font-mono text-xs bg-surface-subtle px-1.5 py-0.5 rounded">index.html</code> cleanly for unmatched navigation paths.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold text-primary">•</span>
            <span>
              <strong className="text-foreground">Cloudflare R2 Storage:</strong> Verified static artifacts are stored on Cloudflare R2 and streamed with path-traversal protection and cache-control headers.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "docker-isolation",
    title: "5. Build Container Architecture & Resource Limits",
    content: (
      <>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Security is built into our core execution engine:
        </p>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="font-bold text-primary">•</span>
            <span>
              <strong className="text-foreground">Ephemeral Containers:</strong> Each build runs in a fresh, isolated Docker container that is destroyed immediately upon completion or failure.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold text-primary">•</span>
            <span>
              <strong className="text-foreground">Resource Ceilings:</strong> Containers are capped at 2 vCPU and 2GB RAM to prevent noisy-neighbor attacks or rogue scripts.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold text-primary">•</span>
            <span>
              <strong className="text-foreground">10-Minute Timeout:</strong> Any build taking longer than 600 seconds is safely killed and flagged with a clear diagnostic log.
            </span>
          </li>
        </ul>
      </>
    ),
  },
];

export default function DocsPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="wide">
      <Breadcrumbs items={[{ name: "Documentation", href: "/docs" }]} />
      <PageHeader
        eyebrow="Developer Documentation"
        title="DeployMe Platform Documentation"
        description="Comprehensive guides, API specifications, and architectural references for deploying modern web applications on DeployMe."
        actions={
          <div className="flex gap-3">
            <LinkButton href="/faq" variant="secondary">
              FAQ
            </LinkButton>
            <LinkButton href="/register">Create free account</LinkButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Sidebar Nav */}
        <div className="hidden lg:block lg:col-span-1">
          <div className="sticky top-20 rounded-xl border border-border bg-surface p-4">
            <h2 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              On This Page
            </h2>
            <nav aria-label="Documentation sections" className="mt-3 flex flex-col space-y-2 text-xs">
              {DOC_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {sec.title}
                </a>
              ))}
            </nav>

            <div className="mt-6 border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">
                Need more help?{" "}
                <Link href="/help" className="text-primary hover:underline">
                  Visit Help Center
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="space-y-8 lg:col-span-3">
          {DOC_SECTIONS.map((sec) => (
            <Card key={sec.id} id={sec.id} className="p-6 sm:p-8 scroll-mt-20">
              <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                {sec.title}
              </h2>
              <div className="mt-4">{sec.content}</div>
            </Card>
          ))}

          {/* Docs Footer */}
          <div className="rounded-xl border border-border bg-surface-subtle p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-foreground text-sm">Have a question not covered here?</h2>
              <p className="text-xs text-muted-foreground mt-1">Our engineering support team is happy to assist.</p>
            </div>
            <LinkButton href="/contact" variant="secondary">
              Contact support
            </LinkButton>
          </div>
        </div>
      </div>
        </PageContainer>
      </div>
      <SiteFooter />
    </div>
  );
}
