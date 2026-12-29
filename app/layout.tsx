import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { inter } from "@/lib/fonts";
import "./globals.css";

// On Vercel this is set automatically to the production domain, so link previews get absolute URLs.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const description =
  "Create your 2027 vision board: drag and drop photos, words, fonts and stickers, then download it as an image. Crie seu vision board 2027.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Vision Board 2027",
  applicationName: "Vision Board 2027",
  description,
  openGraph: {
    title: "Vision Board 2027",
    description,
    type: "website",
    siteName: "Vision Board 2027",
    locale: "pt_BR",
    alternateLocale: ["en_US"],
  },
  twitter: { card: "summary_large_image", title: "Vision Board 2027", description },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#faf7f2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className={`${inter.className} min-h-full`}>
        {children}
        {/* the analytics script is served by Vercel only (/_vercel/insights) */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
