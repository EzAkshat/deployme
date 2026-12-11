import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface text-sm text-muted-foreground">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 229 206"
                aria-hidden="true"
                className="size-6 shrink-0"
              >
                <path
                  fill="currentColor"
                  d="m 39.417418,187.215 c -4.623258,-1.42748 -12.86145,-9.29157 -14.887065,-14.21102 -2.482795,-6.02978 -2.27264,-15.08583 0.486105,-20.94736 3.245334,-6.89539 10.601376,-13.33522 17.534839,-15.35083 13.749052,-3.99696 28.181131,3.72555 32.089848,17.17107 1.955925,6.72814 1.387189,11.74405 -2.162674,19.07348 -4.363681,9.00972 -12.817234,14.39385 -23.418321,14.91529 -3.575,0.17585 -7.914229,-0.11693 -9.642732,-0.65063 z m 66.748712,-1.53304 c -6.834389,-5.75076 -6.00316,-14.34884 2.12067,-21.93572 9.11834,-8.51565 39.48666,-35.47061 56.27335,-49.9483 19.83454,-17.106294 22.62888,-18.4825 30.21693,-14.881734 7.04727,3.344144 9.55621,12.889004 5.03307,19.147514 -1.2375,1.71228 -9.90143,9.76633 -19.25319,17.89788 -9.35175,8.13155 -25.26433,21.98464 -35.36128,30.78464 -25.41289,22.1486 -24.48564,21.5 -30.73694,21.5 -4.17092,0 -5.86927,-0.52517 -8.29261,-2.56428 z m -6.907891,-38.07395 c -5.679524,-2.85852 -7.870509,-10.24477 -4.793967,-16.16143 0.772267,-1.48519 4.467636,-5.40034 8.211928,-8.70034 3.7443,-3.3 12.25295,-10.95 18.90812,-17 6.65517,-6.049999 17.66359,-15.949999 24.46316,-21.999999 6.79956,-6.05 15.25443,-13.5875 18.78859,-16.75 6.00812,-5.376297 6.75065,-5.75 11.42491,-5.75 4.38671,0 5.431,0.431834 8.52401,3.524842 3.31636,3.316359 3.49561,3.829058 3.03063,8.668238 -0.45945,4.781538 -0.9447,5.571272 -6.89739,11.225158 -13.48451,12.807645 -59.86344,54.200311 -68.35808,61.008811 -4.09636,3.28325 -9.15941,4.01966 -13.301911,1.93472 z m -29.89954,-23.32129 c -3.716846,-2.26629 -6.298549,-6.70683 -6.298549,-10.83354 0,-5.7581 4.316352,-10.80116 25.537003,-29.836414 11.570347,-10.378789 28.919617,-26.070525 38.553927,-34.870525 31.91719,-29.153237 32.37398,-29.502355 38.59333,-29.496262 7.43173,0.0073 13.31574,5.971056 13.31574,13.496262 0,5.578641 -1.96619,8.210205 -14.56953,19.5 -6.44691,5.775 -17.40631,15.675 -24.35421,22 -6.94791,6.325 -18.21172,16.45 -25.03071,22.5 -6.81898,6.049999 -16.518466,14.694989 -21.554411,19.211089 -12.09637,10.8477 -17.187601,12.60059 -24.19259,8.32939 z"
                />
              </svg>
              DeployMe
            </Link>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground leading-relaxed">
              The modern static site deployment platform. Isolated Docker container builds,
              instant Git ingestion, live deployment logs, and multi-tenant subdomains.
            </p>
            <p className="mt-4 text-xs text-subtle-foreground">
              Designed for speed, built with complete tenant isolation.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h2 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              Product
            </h2>
            <ul className="mt-3 space-y-2.5">
              <li>
                <Link href="/features" className="transition-colors hover:text-foreground">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/docs" className="transition-colors hover:text-foreground">
                  Documentation
                </Link>
              </li>
              <li>
                <Link href="/security" className="transition-colors hover:text-foreground">
                  Security
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition-colors hover:text-foreground">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h2 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              Company
            </h2>
            <ul className="mt-3 space-y-2.5">
              <li>
                <Link href="/about" className="transition-colors hover:text-foreground">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/status" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Status
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-foreground">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/help" className="transition-colors hover:text-foreground">
                  Help & Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h2 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              Legal
            </h2>
            <ul className="mt-3 space-y-2.5">
              <li>
                <Link href="/terms" className="transition-colors hover:text-foreground">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-foreground">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="transition-colors hover:text-foreground">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-xs text-subtle-foreground">
            © 2026 DeployMe Platform. All rights reserved.
          </p>

          <div className="flex items-center gap-6 text-xs text-subtle-foreground">
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/security" className="hover:text-foreground">
              Security Practices
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
