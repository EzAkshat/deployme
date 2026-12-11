import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { SiteFooter } from "@/components/layout/site-footer";
import { InteractiveFAQ } from "@/components/interactive/interactive-faq";
import { buildPublicMetadata, serializeJsonLd } from "@/lib/seo";

export const metadata = buildPublicMetadata({
  title: "Frequently Asked Questions",
  description:
    "Find answers to common questions about DeployMe static builds, folder uploads, *.deployme.in subdomains, container security, and teams.",
  path: "/faq",
});

const FAQS = [
  {
    category: "Deployment & Builds",
    questions: [
      {
        q: "How does DeployMe execute static builds?",
        a: "Every deployment triggers an isolated, ephemeral Docker container running on our backend worker pool. The container checks out your specified Git commit, installs dependencies with npm/pnpm, runs your build script, and uploads the generated distribution folder to edge object storage before terminating.",
      },
      {
        q: "What frameworks are supported?",
        a: "DeployMe supports any framework or tool that compiles to static HTML, CSS, and client-side JavaScript. This includes Next.js (via output: 'export'), Vite, React, Astro, SvelteKit, Vue/Nuxt static, Gatsby, Hugo, Eleventy, and raw HTML.",
      },
      {
        q: "Can I deploy Single Page Applications (SPAs) with client-side routing?",
        a: "Yes! DeployMe provides an optional 'SPA Fallback Routing' toggle in project settings. When enabled, any route that does not match a physical asset file automatically serves index.html, allowing React Router, Vue Router, or client-side routers to handle page transitions without 404 errors.",
      },
      {
        q: "What is the maximum build execution timeout?",
        a: "Standard builds have a hard ceiling of 10 minutes (600 seconds). If a build exceeds this limit (e.g. due to an infinite loop or stalled dependency install), the worker cleanly aborts the container and reports a descriptive timeout error in your deployment logs.",
      },
    ],
  },
  {
    category: "Domains & Uploads",
    questions: [
      {
        q: "What URL does my project receive when deployed?",
        a: "Every project automatically gets a free subdomain under *.deployme.in (for example: https://my-portfolio.deployme.in), mapped by DeployMe's multi-tenant host router.",
      },
      {
        q: "Can I deploy without connecting GitHub?",
        a: "Yes! Using Upload files in the New Project flow, you can upload pre-built static files or a compiled dist/ or out/ folder containing a root index.html without connecting GitHub.",
      },
      {
        q: "Do you support wildcards and subdomains?",
        a: "Yes, our multi-tenant router inspects the incoming Host header on every request to instantly match your registered subdomain and serve the corresponding production build artifacts.",
      },
    ],
  },
  {
    category: "Security & Isolation",
    questions: [
      {
        q: "How does DeployMe isolate tenant builds?",
        a: "Unlike shared runner pools that execute arbitrary user scripts in a common operating system environment, DeployMe runs every build inside an unprivileged container with drop-all Linux capabilities, memory ceilings, and read-only host mounts.",
      },
      {
        q: "How are environment variables and Git tokens stored?",
        a: "All sensitive credentials, including GitHub OAuth tokens and project build environment variables, are encrypted at rest using AES-256-GCM. Decryption keys are stored strictly in secure server runtime environments.",
      },
    ],
  },
  {
    category: "Accounts & Collaboration",
    questions: [
      {
        q: "Is DeployMe free to use?",
        a: "Yes! DeployMe is an open-source, student-engineered project. It is 100% free for developers to deploy personal projects, experimentation apps, and documentation sites.",
      },
      {
        q: "Can I collaborate with team members?",
        a: "Yes. DeployMe features Team workspaces where you can invite teammates as Owners, Managers, or Members to collaborate on shared projects.",
      },
    ],
  },
];

const FLAT_FAQS = FAQS.flatMap((category) =>
  category.questions.map((q) => ({
    category: category.category,
    q: q.q,
    a: q.a,
  }))
);

export default function FAQPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FLAT_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <div className="flex-1">
        <PageContainer size="wide">
          <Breadcrumbs items={[{ name: "FAQ", href: "/faq" }]} />
          <PageHeader
            eyebrow="Help & Resources"
            title="Frequently Asked Questions"
            description="Find answers to common questions about DeployMe static builds, container security, custom domains, and collaboration."
            actions={
              <div className="flex gap-3">
                <LinkButton href="/docs" variant="secondary">
                  Read Docs
                </LinkButton>
                <LinkButton href="/register">Get Started Free</LinkButton>
              </div>
            }
          />

          <InteractiveFAQ items={FLAT_FAQS} />

          {/* Still have questions */}
          <Card className="mt-16 p-8 text-center bg-surface-subtle">
            <h2 className="text-xl font-bold text-foreground">
              Still have questions?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
              Can&apos;t find what you&apos;re looking for? Reach out to our developer support team or check our interactive help center.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <LinkButton href="/contact">Contact Support</LinkButton>
              <LinkButton href="/help" variant="secondary">
                Help Center
              </LinkButton>
            </div>
          </Card>
        </PageContainer>
      </div>
      <SiteFooter />
    </div>
  );
}
