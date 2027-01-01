import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Sprite } from "@/components/Sprite";
import { Shell } from "@/components/Shell";
import { Cursor } from "@/components/Cursor";
import { PageMotion } from "@/components/PageMotion";
import { PageViews } from "@/components/PageViews";
import { CommandMenu } from "@/components/CommandMenu";
import { themeInitScript } from "@/components/ThemeToggle";
import { introScript } from "@/lib/intro";
import { site, asset, absoluteUrl, integrations } from "@/content/site";
import { profile } from "@/content/profile";

const roboto = localFont({
  src: "./fonts/roboto-latin-var.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-roboto",
});

const ICON_VERSION = 2;

const ogImage = {
  url: absoluteUrl("/assets/images/og.png"),
  width: 1200,
  height: 630,
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s · ${profile.name}`,
  },
  description: site.description,
  authors: [{ name: profile.name }],
  alternates: { canonical: absoluteUrl("/") },
  icons: {
    icon: asset(`/favicon.ico?v=${ICON_VERSION}`),
    apple: asset(`/assets/images/apple-touch-icon.png?v=${ICON_VERSION}`),
  },
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: site.title,
    description: site.shortDescription,
    url: absoluteUrl("/"),
    locale: site.locale,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description:
      "I build AI systems, LLM pipelines and full-stack applications.",
    images: [ogImage.url],
  },
  ...(integrations.googleSiteVerification && {
    verification: { google: integrations.googleSiteVerification },
  }),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f0ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1017" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={roboto.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`${profile.name} — Notes`}
          href={absoluteUrl("/feed.xml")}
        />
      </head>
      <body>
        <Sprite />
        <Shell>{children}</Shell>
        <Cursor />
        <PageMotion />
        <CommandMenu />
        {integrations.goatCounter && <PageViews />}
        {integrations.goatCounter && (
          <script
            data-goatcounter={`https://${integrations.goatCounter}.goatcounter.com/count`}
            async
            src="https://gc.zgo.at/count.js"
          />
        )}
      </body>
    </html>
  );
}
