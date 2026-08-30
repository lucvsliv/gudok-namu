import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "구독나무 | AI 구독 관리",
  description: "Manage your subscriptions with AI intelligence.",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

import Providers from "@/components/providers";
import { NotificationProvider } from "@/components/providers/NotificationProvider";
import { Toaster as SonnerToaster } from "sonner";
import { Toaster } from "@/components/ui/toaster";
import { BottomNav } from "@/components/bottom-nav";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-slate-50 dark:bg-zinc-900">
        <div className="mx-auto flex h-[100dvh] max-w-md flex-col bg-primary/5 shadow-2xl relative overflow-hidden ring-1 ring-zinc-200 dark:ring-zinc-800">
          <Providers>
            <NotificationProvider>
              <main className="flex-1 min-h-0 pb-32 overflow-y-auto">
                {children}
              </main>
              <BottomNav />
            </NotificationProvider>
          </Providers>
          <Toaster />
          <SonnerToaster 
            position="top-center" 
            toastOptions={{
              classNames: {
                toast: "group rounded-[24px] border-none shadow-none font-bold text-[14px] px-5 py-4 flex items-center gap-3 w-full",
                success: "bg-primary/10 text-primary",
                error: "bg-red-500/10 text-red-500",
                info: "bg-blue-500/10 text-blue-500",
                warning: "bg-amber-500/10 text-amber-500",
              }
            }}
          />
        </div>
      </body>
    </html>
  );
}
