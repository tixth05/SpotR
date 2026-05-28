import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-navy py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="font-syne text-lg font-bold text-white">
              SpotR
            </p>
            <p className="mt-2 text-sm italic text-muted">
              Never argue about OUT again.
            </p>
            <p className="mt-3 text-xs text-muted">
              Made with ❤️ in India 
            </p>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-accent">
              Product
            </p>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link href="/features" className="text-muted hover:text-white">Features</Link>
              </li>
              <li>
                <Link href="/support" className="text-muted hover:text-white">Support</Link>
              </li>
              <li>
                <Link href="/pricing" className="text-muted hover:text-white">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-accent">
              Legal
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/privacy" className="text-muted hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <a
                  href="mailto:hello@spotr.app"
                  className="text-muted hover:text-white"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:justify-between">
          <span>© 2026 SpotR. All rights reserved.</span>
          <span>Built for court players </span>
        </div>
      </div>
    </footer>
  );
}
