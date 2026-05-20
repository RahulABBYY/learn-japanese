import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { DesktopSideNav, MobileBottomNav, MobileTopBar } from "@/components/shared/nav";
import { ThemeBootScript } from "@/components/shared/theme-script";
import { ThemeSync } from "@/components/shared/theme-sync";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nihongo N5",
  description: "Personal JLPT N5 study app",
  applicationName: "Nihongo N5",
  appleWebApp: {
    capable: true,
    title: "Nihongo N5",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f5ef" },
    { media: "(prefers-color-scheme: dark)", color: "#151110" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <ThemeBootScript />
      </head>
      <body className="min-h-full bg-background text-foreground">
        <ThemeSync />
        <DesktopSideNav />
        <MobileTopBar />
        <main className="md:pl-72">
          <div className="mx-auto w-full max-w-5xl px-4 pb-24 pt-4 md:px-8 md:pb-10 md:pt-10">
            {children}
          </div>
        </main>
        <MobileBottomNav />
      </body>
    </html>
  );
}
