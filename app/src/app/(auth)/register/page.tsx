import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

import { AuthCardSkeleton } from "@/features/auth/components/auth-card";
import { AuthFlow } from "@/features/auth/components/auth-flow";
import { homePathFor } from "@/features/auth/paths";
import { getCurrentUser } from "@/lib/server/session";
import { getRequestSite } from "@/lib/server/request-site";

export const metadata: Metadata = {
  title: "Create an Account",
  description: "Sign up for DeployMe to deploy static websites and apps directly from Git with isolated Docker builds.",
  alternates: { canonical: "/register" },
  robots: { index: false, follow: true },
};

type RegisterPageProps = {
  searchParams?: Promise<{ error?: string }>;
};

async function RegisterContent({ searchParams }: RegisterPageProps) {
  const site = await getRequestSite();
  const user = await getCurrentUser();
  const params = searchParams ? await searchParams : undefined;

  if (user) {
    if (!site.isAdmin) {
      redirect(homePathFor(user));
    }
    redirect("/dashboard");
  }

  return (
    <AuthFlow
      initialScreen="email"
      initialError={params?.error}
      admin={site.isAdmin}
      mode="register"
    />
  );
}

export default function RegisterPage(props: RegisterPageProps) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <RegisterContent {...props} />
    </Suspense>
  );
}
