import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "../styles/global.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { AppLayout } from "@/components/layout/AppLayout";
import GlobalLoggerProvider from "@/components/GlobalLoggerProvider";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://spotr.in"),
  title: "SpotR - Play the sport. We handle the ARGUMENTS",
  description:
    "AI-powered line detection for pickleball, tennis, badminton, and padel.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icons/icon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SpotR",
  },
  openGraph: {
    title: "SpotR - Play the sport. We handle the ARGUMENTS",
    description: "AI-powered line detection for pickleball, tennis, badminton, and padel.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 400,
        alt: "SPOTR",
      },
    ],
    siteName: "SpotR",
  },
  twitter: {
    card: "summary",
    title: "SpotR - Play the sport. We handle the ARGUMENTS",
    description: "AI-powered line detection for pickleball, tennis, badminton, and padel.",
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0F1E",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${barlowCondensed.variable} ${inter.variable}`}>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
      </head>
      <body className="font-sans antialiased bg-[#020817] text-white selection:bg-accent/30 min-h-screen flex flex-col">
        <AppProviders>
          <GlobalLoggerProvider>
            <AppLayout>{children}</AppLayout>
          </GlobalLoggerProvider>
        </AppProviders>
      </body>
    </html>
  );
}
