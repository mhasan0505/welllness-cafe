import type { Metadata, Viewport } from "next";
import Script from "next/script";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#9CAF88",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://wellnesscafebd.com"
  ),
  title: "Wellness Cafe | Coffee Shop in Dhaka · Dhanmondi Open 24/7",
  description:
    "Wellness Cafe is a calm coffee house in Bangladesh. Espresso, iced coffee, fresh bakes and meals. Dhanmondi is open 24 hours. Order on foodpanda.",
  manifest: "/site.webmanifest",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Wellness Cafe",
    locale: "en_US",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Wellness Cafe logo on sage green",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og.png"],
  },
  other: {
    "format-detection": "telephone=no",
    "geo.region": "BD-13",
    "geo.placename": "Dhaka",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Raleway:wght@400;500;600;700&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,400,100;1,9..144,400,100&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(!/^\\/admin/.test(location.pathname)&&!localStorage.getItem('wc_intro_v1')&&!/bot|crawl|spider|slurp|lighthouse|pagespeed|headless/i.test(navigator.userAgent))document.documentElement.classList.add('intro-on')}catch(e){}`,
          }}
        />
        <Script src="/order-config.js" strategy="beforeInteractive" />
      </head>
      <body>{children}</body>
    </html>
  );
}
