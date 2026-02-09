import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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
  title: "Gist Intelligence Platform",
  description: "A collaborative code intelligence platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gradient-to-br from-background to-muted min-h-screen`}
      >
        <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <Link href="/" className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Gist Intelligence
                </Link>
                <div className="hidden md:ml-10 md:flex md:space-x-1">
                  <Link
                    href="/gists"
                    className="text-sm font-medium text-foreground/80 hover:text-foreground px-3 py-2 rounded-md transition-colors"
                  >
                    Gists
                  </Link>
                  <Link
                    href="/gists/new"
                    className="text-sm font-medium text-foreground/80 hover:text-foreground px-3 py-2 rounded-md transition-colors"
                  >
                    New Gist
                  </Link>
                  <Link
                    href="/dashboard"
                    className="text-sm font-medium text-foreground/80 hover:text-foreground px-3 py-2 rounded-md transition-colors"
                  >
                    Dashboard
                  </Link>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Link
                  href="/sign-in"
                  className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="min-h-[calc(100vh-4rem)]">
          {children}
        </main>
        <footer className="py-6 border-t bg-background/50 backdrop-blur">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} Gist Intelligence Platform. All rights reserved.
              </p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Terms
                </Link>
                <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Privacy
                </Link>
                <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
