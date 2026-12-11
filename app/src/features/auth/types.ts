export type PlatformRole = "USER" | "SITE_ADMIN" | "SUPER_ADMIN";
export type OAuthProvider = "github" | "google";

export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  onboardingCompletedAt: string | null;
  /**
   * Older authentication responses may omit the role. Only explicit
   * administrator roles should show admin navigation.
   */
  platformRole?: PlatformRole;
  githubConnected?: boolean;
  githubUsername?: string | null;
  googleConnected?: boolean;
  googleEmail?: string | null;
}