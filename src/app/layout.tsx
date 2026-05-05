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

const description =
  "Turn generic car ownership reports into your personalized car-buying decision model. Compare TCO using your mileage, financing, and fuel assumptions.";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3005");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "OwnCost — Personalized car cost-to-own comparison",
  description,
  openGraph: {
    title: "OwnCost — Personalized car cost-to-own comparison",
    description,
    type: "website",
    siteName: "OwnCost",
  },
  twitter: {
    card: "summary_large_image",
    title: "OwnCost — Personalized car cost-to-own comparison",
    description,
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        className="min-h-full flex flex-col"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
