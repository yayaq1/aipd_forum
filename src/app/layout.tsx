import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Campus Start — student startup ideas & collaborators",
    template: "%s · Campus Start",
  },
  description:
    "Public board for student startup ideas. Post a pitch and find collaborators on your campus and beyond.",
  openGraph: {
    title: "Campus Start",
    description: "Student startup ideas and collaboration.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground">
        <SiteNav />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-foreground/10 py-8 text-center text-xs text-foreground/55">
          Open submissions — be kind, verify people off-platform, and keep contacts safe.
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
