"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { logger } from "@/lib/logger";
import { useAuth } from "@/hooks/useAuth";

export default function GlobalLoggerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();

  useEffect(() => {
    const handleWindowError = (event: ErrorEvent) => {
      logger.critical({
        message: event.message || "Uncaught Exception",
        error: String(event.error),
        stack: event.error?.stack,
        userId: user?.uid,
        username: user?.displayName || undefined,
        route: pathname,
      });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      logger.critical({
        message: "Unhandled Promise Rejection",
        error: String(event.reason),
        stack: event.reason?.stack,
        userId: user?.uid,
        username: user?.displayName || undefined,
        route: pathname,
      });
    };

    window.addEventListener("error", handleWindowError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      window.removeEventListener("error", handleWindowError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, [pathname, user]);

  return <>{children}</>;
}
