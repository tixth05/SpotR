import Link from "next/link";
import Image from "next/image";

const footerColumns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "FAQs", href: "/support#sfaq" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Community",
    links: [
      {
        label: "Refer a Friend",
        href: "https://wa.me/?text=Hey!%20I've%20been%20using%20SpotR%20to%20track%20my%20matches%20and%20settle%20disputes%20fairly.%20Try%20it%20free%3A%20spotr.app",
        external: true,
      },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Contact Us", href: "/support#contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-navy py-10">
      <div className="mx-auto max-w-[1600px] px-4">
        <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="inline-block transition-opacity hover:opacity-90">
              <Image
                src="/logo.png"
                alt="SPOTR"
                width={180}
                height={60}
                className="logo-img h-9 w-auto"
                priority
              />
            </Link>
            <p className="mt-2 max-w-xs text-sm italic text-muted">
              Play the Sport. We handle the ARGUMENTS.
            </p>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-accent">
                {column.title}
              </p>
              <ul className="space-y-2 text-sm">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-muted transition-colors hover:text-white"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-muted transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:justify-between">
          <span>© 2026 SpotR. All rights reserved.</span>
          <span>Built for every sport in India</span>
        </div>
      </div>
    </footer>
  );
}
