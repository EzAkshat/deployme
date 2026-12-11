import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = buildPublicMetadata({
  title: "Privacy Policy",
  description:
    "Learn how DeployMe collects, uses, encrypts, and protects your personal information, source code, and deployment data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="narrow">
      <Breadcrumbs items={[{ name: "Privacy Policy", href: "/privacy" }]} />
      <PageHeader
        eyebrow="Data Protection"
        title="Privacy Policy"
        description="Last updated: November 20, 2026. This policy outlines our commitment to protecting your privacy and personal information."
      />

      <Card className="space-y-8 p-6 sm:p-10 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-base font-semibold text-foreground">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            DeployMe collects minimal personal information required to authenticate you and deliver reliable deployment workflows:
          </p>
          <ul className="mt-3 list-disc list-inside space-y-1.5 pl-2">
            <li>
              <strong className="text-foreground">Authentication Information:</strong> Your email address when registering via email one-time passcode (OTP), or your public GitHub/Google account ID, username, and email when using OAuth.
            </li>
            <li>
              <strong className="text-foreground">Integration Tokens:</strong> Scoped OAuth installation tokens for GitHub repositories you explicitly authorize. These tokens are encrypted at rest with AES-256-GCM.
            </li>
            <li>
              <strong className="text-foreground">Deployment Data:</strong> Git commit SHAs, branch names, build configuration commands, stdout/stderr build logs, artifact counts, and build execution metrics.
            </li>
            <li>
              <strong className="text-foreground">Technical Log Data:</strong> IP addresses, browser user agent strings, and request timestamps strictly for rate limiting, abuse detection, and system observability.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            2. How We Use Your Information
          </h2>
          <p className="mt-2">
            We use collected data solely for operating, troubleshooting, and improving DeployMe:
          </p>
          <ul className="mt-3 list-disc list-inside space-y-1.5 pl-2">
            <li>Authenticating your session and validating tenant authorization boundaries.</li>
            <li>Cloning authorized repository commits inside ephemeral container sandboxes.</li>
            <li>Executing your configured build scripts and syncing artifacts to edge storage.</li>
            <li>Sending critical transactional notifications (such as login codes or service advisories).</li>
          </ul>
          <p className="mt-2 text-foreground font-medium">
            We never sell, rent, or trade your personal information or private codebases to third-party data brokers or advertisers.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            3. Security and Storage Architecture
          </h2>
          <p className="mt-2">
            DeployMe utilizes industry-standard cryptographic practices:
          </p>
          <ul className="mt-3 list-disc list-inside space-y-1.5 pl-2">
            <li>
              <strong className="text-foreground">Encryption at Rest:</strong> All database credentials, secrets, and environment variables are encrypted using AES-256-GCM.
            </li>
            <li>
              <strong className="text-foreground">Encryption in Transit:</strong> All HTTP traffic is protected by TLS 1.3 with strict HTTPS enforcement and modern cipher suites.
            </li>
            <li>
              <strong className="text-foreground">Container Isolation:</strong> Build jobs run in unprivileged ephemeral containers that cannot access other tenants or the host kernel.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            4. Third-Party Sub-processors
          </h2>
          <p className="mt-2">
            We partner with trusted infrastructure sub-processors who adhere to strict data security standards:
          </p>
          <ul className="mt-3 list-disc list-inside space-y-1.5 pl-2">
            <li>
              <strong className="text-foreground">Cloudflare:</strong> Object storage (Cloudflare R2) and global edge CDN content delivery.
            </li>
            <li>
              <strong className="text-foreground">GitHub:</strong> Source code repository integrations and webhook notifications.
            </li>
            <li>
              <strong className="text-foreground">Resend:</strong> Secure transactional email dispatching for authentication passcodes.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            5. Your Rights and Data Erasure
          </h2>
          <p className="mt-2">
            Depending on your jurisdiction (such as under GDPR or CCPA), you have the right to request access to your personal data, rectify inaccuracies, or demand complete erasure of your account and associated project deployments.
          </p>
          <p className="mt-2">
            To submit a data access or deletion request, please email{" "}
            <a href="mailto:security@deployme.in" className="text-primary hover:underline">
              security@deployme.in
            </a>
            . We will process your request within 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            6. Contact Us
          </h2>
          <p className="mt-2">
            If you have questions or concerns regarding our privacy practices, please contact our Data Protection team at{" "}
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
