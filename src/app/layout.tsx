import type { Metadata } from "next";
import { GoogleAnalytics } from "@/lib/analytics";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VidSnap — Free Online Video Tools",
  description:
    "Compress, trim, and convert videos right in your browser. Nothing is uploaded — your files stay 100% private. Free to use, no signup required.",
  keywords: ["video compressor", "compress video", "trim video", "video to gif", "free video compression", "online video editor"],
  manifest: "/manifest.json",
  openGraph: {
    title: "VidSnap — Free Online Video Tools",
    description: "Compress, trim, and convert videos right in your browser. 100% private, no uploads.",
    type: "website",
  },
  robots: "index, follow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "VidSnap",
              description:
                "Free online video tools. Compress, trim, and convert videos right in your browser. 100% private.",
              applicationCategory: "MultimediaApplication",
              operatingSystem: "Any",
              url: "https://zgy518.github.io/vidsnap/",
            }),
          }}
        />
      </head>
      <body className="min-h-full">
        <GoogleAnalytics />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
