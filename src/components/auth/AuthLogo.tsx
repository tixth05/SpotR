import Image from "next/image";
import Link from "next/link";

/**
 * Reusable auth-page logo header.
 * Renders: [←]  [SPOTR logo centered]  [spacer]
 * Used identically on Login, Signup, Forgot Password, Reset Password,
 * Verify Email, OTP and any future auth screens.
 */
export function AuthLogo({ backHref = "/" }: { backHref?: string }) {
  return (
    <div className="mb-8 flex items-center">
      {/* Back arrow — fixed width so logo stays optically centered */}
      <Link
        href={backHref}
        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:text-white"
        aria-label="Go back"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
      </Link>

      {/* Logo — centered in remaining space */}
      <div className="flex flex-1 items-center justify-center">
        <Image
          src="/logo.png"
          alt="SPOTR"
          width={180}
          height={60}
          className="logo-img h-9 w-auto"
          priority
        />
      </div>

      {/* Balancing spacer — same width as back arrow */}
      <span className="h-8 w-8 flex-shrink-0" aria-hidden="true" />
    </div>
  );
}
