// The kit stylesheets in the kit's order, then shared styles for new UI.
// They are imported here, not through @import in a CSS file: any @import makes
// the Tailwind PostCSS plugin (postcss.config.mjs) compile that file, inlining
// and re-minifying the kit CSS and adding its banner. Files with no @import
// pass through the plugin untouched.
import "./kit/main.css";
import "./kit/story.css";
import "./kit/site.css";
import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "@/components/kit/Header";
import Drawer from "@/components/kit/Drawer";
import Footer from "@/components/kit/Footer";
import RouteEffects from "@/components/kit/RouteEffects";

export const metadata: Metadata = {
  metadataBase: new URL('https://spartans-advisor.vercel.app'),
  title: {
    default: 'SPARTANS Advisors — Financial Planning Singapore',
    template: '%s | SPARTANS Advisors',
  },
  description:
    'AIA-affiliated financial advisors based in Tampines, Singapore. Expert guidance on life insurance, CPF, retirement planning, and wealth management. Book a free consultation.',
  keywords: [
    'financial advisor Singapore',
    'AIA financial consultant Singapore',
    'insurance planning Singapore',
    'retirement planning Singapore',
    'CPF planning Singapore',
    'wealth management Singapore',
    'financial planning Tampines',
    'become financial advisor Singapore',
    'join insurance agency Singapore',
  ],
  openGraph: {
    siteName: 'SPARTANS Advisors',
    locale: 'en_SG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#060a11",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-SG">
      <body style={{ backgroundColor: "#020409", color: "#f5f7fc" }}>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <Drawer />
        <main id="main" tabIndex={-1} style={{ backgroundColor: "#020409", color: "#f5f7fc" }}>{children}</main>
        <Footer />
        <RouteEffects />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
