"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { type ReactNode } from "react";

const HIDE_CHROME = ["/login", "/signup"];

function shouldHideChrome(pathname: string | null): boolean {
  if (!pathname) return false;
  if (HIDE_CHROME.includes(pathname)) return true;
  if (pathname.startsWith("/match/")) return true;
  return false;
}

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hide = shouldHideChrome(pathname);

  return (
    <>
      {!hide && <Header />}
      <div className={hide ? "" : "pt-14"}>{children}</div>
      {!hide && <Footer />}
    </>
  );
}
