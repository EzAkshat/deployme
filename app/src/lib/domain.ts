export const DEPLOY_DOMAIN = (
  process.env.NEXT_PUBLIC_DEPLOY_DOMAIN?.trim().toLowerCase() || "deployme.in"
).replace(/^\.+/, "");

export function projectHost(subdomain: string): string {
  return `${subdomain}.${DEPLOY_DOMAIN}`;
}

export function projectUrl(subdomain: string): string {
  return `https://${projectHost(subdomain)}`;
}
