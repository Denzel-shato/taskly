import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeInitializer } from "./components/taskly/shell/ThemeInitializer";
import "./globals.css";

const schibstedGrotesk = localFont({
  src: "../public/fonts/schibsted-grotesk-latin-wght-normal.woff2",
  variable: "--font-schibsted",
  weight: "400 900",
  display: "swap",
  preload: true,
});

const newsreader = localFont({
  src: [
    {
      path: "../public/fonts/newsreader-latin-standard-normal.woff2",
      weight: "200 800",
      style: "normal",
    },
    {
      path: "../public/fonts/newsreader-latin-standard-italic.woff2",
      weight: "200 800",
      style: "italic",
    },
  ],
  variable: "--font-newsreader",
  display: "swap",
  preload: true,
});

const ibmPlexMono = localFont({
  src: "../public/fonts/ibm-plex-mono-latin-400-normal.woff2",
  variable: "--font-plex",
  weight: "400",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Taskly",
  description: "A considered client workspace for agencies and the people they work with. Keep relationships, projects, invoices and conversations connected.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${schibstedGrotesk.variable} ${newsreader.variable} ${ibmPlexMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeInitializer />
        {children}
      </body>
    </html>
  );
}
