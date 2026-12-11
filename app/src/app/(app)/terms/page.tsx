import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card } from "@/components/ui/card";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = buildPublicMetadata({
  title: "Terms of Service",
  description:
    "Read the DeployMe Terms of Service, acceptable use policies, account responsibilities, and resource usage guidelines.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="narrow">
      <Breadcrumbs items={[{ name: "Terms of Service", href: "/terms" }]} />
      <PageHeader
        eyebrow="Legal Agreement"
        title="Terms of Service"
        description="Last updated: November 20, 2026. Please read these terms carefully before using the DeployMe platform."
      />

      <Card className="space-y-8 p-6 sm:p-10 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-base font-semibold text-foreground">
            1. Acceptance of Terms
          </h2>
          <p className="mt-2">
            By creating an account, accessing, or utilizing the DeployMe platform, website, APIs, or build worker services (collectively, the &ldquo;Service&rdquo;), you agree to be bound by these Terms of Service (&ldquo;Terms&rdquo;). If you are using the Service on behalf of an organization or corporate entity, you represent and warrant that you have full legal authority to bind that entity to these Terms.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            2. Account Registration and Authentication
          </h2>
          <p className="mt-2">
            To use DeployMe, you must register using a verified email address (via one-time password verification) or authenticated OAuth identity (such as GitHub or Google). You are solely responsible for maintaining the confidentiality and integrity of your authentication tokens and session credentials. You agree to notify DeployMe immediately at{" "}
            <a href="mailto:security@deployme.in" className="text-primary hover:underline">
              security@deployme.in
            </a>{" "}
            upon discovering any unauthorized access to your account.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            3. Acceptable Use Policy
          </h2>
          <p className="mt-2">
            DeployMe provides automated Docker container build and static site hosting services. You agree not to misuse the Service or assist any other party in doing so. Prohibited activities include, but are not limited to:
          </p>
          <ul className="mt-3 list-disc list-inside space-y-1.5 pl-2">
            <li>Running cryptocurrency mining scripts, hash-cracking, or distributed computing operations.</li>
            <li>Hosting or distributing malicious software, ransomware, phishing campaigns, or command-and-control infrastructure.</li>
            <li>Conducting unauthorized vulnerability scanning, denial-of-service (DoS) attacks, or probing our build worker network.</li>
            <li>Attempting to break or escape the container isolation sandbox or access host filesystems.</li>
            <li>Hosting content that violates applicable laws or infringes intellectual property rights.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            4. Resource Quotas and Build Limits
          </h2>
          <p className="mt-2">
            To maintain service reliability and prevent noisy-neighbor degradation, builds are subject to resource limitations, including a maximum execution window of 10 minutes (600 seconds) per build attempt, memory thresholds, and concurrency limits based on your subscription tier. DeployMe reserves the right to throttle or terminate processes that exceed reasonable operational parameters.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            5. Intellectual Property and User Content
          </h2>
          <p className="mt-2">
            You retain 100% ownership and copyright of your source code, assets, and compiled static distributions. By deploying code to DeployMe, you grant us only the limited, non-exclusive license strictly necessary to clone your repository, execute your designated build command, store compiled artifacts, and serve your site over our edge network.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            6. Service Availability and Termination
          </h2>
          <p className="mt-2">
            We strive to maintain an operational uptime of 99.95%. However, the Service is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. DeployMe reserves the right to suspend or terminate accounts that violate our Acceptable Use Policy with or without prior notice.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            7. Limitation of Liability
          </h2>
          <p className="mt-2">
            To the maximum extent permitted by applicable law, DeployMe and its operators shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data loss, or business interruption arising out of your access or inability to access the Service.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">
            8. Modifications and Inquiries
          </h2>
          <p className="mt-2">
            We may revise these Terms periodically. Continued use of the Service following published updates constitutes acceptance of the modified Terms. If you have any questions regarding these Terms, please contact{" "}
            <a href="mailto:support@deployme.in" className="text-primary hover:underline">
              support@deployme.in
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
