"use client";

import { ToastProvider } from "@/components/Toast";
import { AuthProvider } from "@/hooks/useAuth";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { type ReactNode } from "react";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <ServiceWorkerRegister />
        {children}
      </ToastProvider>
    </AuthProvider>
  );
}
