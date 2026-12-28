import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";
import "leaflet/dist/leaflet.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source",
});

export const metadata: Metadata = {
  title: {
    default: "The Summit Church | Hackensack, NJ",
    template: "%s | The Summit Church",
  },
  description:
    "The Summit Church is a church in Hackensack, NJ. Join us for Sunday worship at 10:00 AM at 720 Summit Avenue.",
  metadataBase: new URL(SITE_URL),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${sourceSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
