import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/providers/theme-provider";
import { QueryProvider } from "@/providers/query-provider";
import { ShortcutsProvider } from "@/providers/shortcuts-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { CommandPalette } from "@/components/command-palette";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "NEXORA Studio",
  description: "Your platform. One screen. Total control.",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <ThemeProvider>
          <QueryProvider>
          <ShortcutsProvider>
            <div className="flex min-h-screen bg-[rgb(var(--bg-primary))]">
              {/* Sidebar */}
              <Sidebar />

              {/* Command Palette (Ctrl+K) */}
              <CommandPalette />

              {/* Main Content Area */}
              <div className="flex-1 transition-all duration-300" style={{ marginLeft: "var(--sidebar-current-width, 260px)" }}>
                {/* Header */}
                <Header />

                {/* Page Content */}
                <main className="pt-14 min-h-screen">
                  {children}
                </main>
              </div>
            </div>
          </ShortcutsProvider>
          </QueryProvider>

          {/* Toast Notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "rgb(var(--bg-surface))",
                border: "1px solid rgb(var(--border-subtle))",
                color: "rgb(var(--text-primary))",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
