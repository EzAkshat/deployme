import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = buildPublicMetadata({
  title: "Cookie Policy",
  description:
    "Learn about how DeployMe uses cookies strictly for authentication, security, and interface preferences without third-party advertising tracking.",
  path: "/cookies",
});

const COOKIES = [
  {
    name: "deployme_session",
    purpose: "Stores an encrypted session token to maintain your authenticated state across page reloads and API requests.",
    category: "Strictly Necessary",
    duration: "14 days or until sign out",
  },
  {
    name: "deployme_theme",
    purpose: "Remembers your visual theme preference (dark mode, light mode, or system default).",
    category: "Preferences",
    duration: "1 year",
  },
  {
    name: "__Host-csrf_token",
    purpose: "Cryptographic token that protects your account against Cross-Site Request Forgery (CSRF) during state-changing operations.",
    category: "Security",
    duration: "Session",
  },
];

export default function CookiesPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="narrow">
      <Breadcrumbs items={[{ name: "Cookie Policy", href: "/cookies" }]} />
      <PageHeader
        eyebrow="Cookie Policy"
        title="Cookies and Local Storage"
        description="Last updated: November 20, 2026. DeployMe uses minimal, strictly necessary cookies to ensure secure and reliable operation."
      />

      <Card className="space-y-8 p-6 sm:p-10 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-base font-semibold text-foreground">
            1. What Are Cookies?
          </h2>
          <p className="mt-2">
            Cookies are small text files placed on your device by websites you visit. They are widely used to make web applications function efficiently, enhance security, and remember user preferences.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            2. Our Privacy-First Commitment
          </h2>
          <div className="mt-2 rounded-lg border border-border bg-surface-subtle p-4 text-foreground font-medium text-xs">
            DeployMe does NOT use third-party advertising cookies, cross-site trackers, or behavioral profiling scripts. We believe developer tools should respect your privacy.
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            3. Cookies Deployed by DeployMe
          </h2>
          <p className="mt-2">
            The table below describes all cookies set by DeployMe:
          </p>
          <div className="mt-4 overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-subtle text-foreground uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-4 py-3">Cookie Name</th>
                  <th className="px-4 py-3">Purpose</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-muted-foreground">
                {COOKIES.map((cookie) => (
                  <tr key={cookie.name}>
                    <td className="px-4 py-3 font-mono font-medium text-foreground">
                      {cookie.name}
                    </td>
                    <td className="px-4 py-3">{cookie.purpose}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-surface-subtle px-2 py-0.5 text-[11px] font-medium border border-border">
                        {cookie.category}
                      </span>
                    </td>
                    <td className="px-4 py-3">{cookie.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            4. Managing Cookie Settings
          </h2>
          <p className="mt-2">
            You can configure your browser to block or alert you about cookies. However, because our cookies are strictly necessary to authenticate your account and protect against CSRF attacks, disabling them will prevent you from signing in to the DeployMe dashboard.
          </p>
          <p className="mt-2">
            Most modern web browsers allow you to manage cookie preferences through their settings:
          </p>
          <ul className="mt-2 list-disc list-inside space-y-1 pl-2 text-xs">
            <li>Google Chrome: Settings &gt; Privacy and Security &gt; Cookies and other site data</li>
            <li>Mozilla Firefox: Settings &gt; Privacy &amp; Security &gt; Enhanced Tracking Protection</li>
            <li>Apple Safari: Preferences &gt; Privacy &gt; Block all cookies</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            5. Inquiries
          </h2>
          <p className="mt-2">
            If you have questions regarding our use of cookies or technical storage, please reach out to our security team at{" "}
            <a href="mailto:security@deployme.in" className="text-primary hover:underline">
              security@deployme.in
            </a>
            .
          </p>
        </section>
      </Card>
        </PageContainer>
      </div>
      <SiteFooter />
    </div>
  );
}
