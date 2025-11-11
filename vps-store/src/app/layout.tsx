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

export const metadata: Metadata = {
  title: {
    default: "OrbitCloud VPS",
    template: "%s | OrbitCloud VPS",
  },
  description:
    "Sell VPS instances with automated UPI payments, instant provisioning, and a powerful admin panel built on Next.js.",
  keywords: [
    "VPS hosting",
    "UPI payment gateway",
    "Indian cloud",
    "Razorpay UPI",
    "Automated provisioning",
  ],
  metadataBase: new URL("https://orbitcloud.example.com"),
  openGraph: {
    title: "OrbitCloud VPS",
    description:
      "High-performance VPS hosting with instant UPI payments, provisioning automation, and 24x7 SRE support.",
    url: "https://orbitcloud.example.com",
    siteName: "OrbitCloud VPS",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OrbitCloud VPS",
    description:
      "High-performance VPS hosting with instant UPI payments, provisioning automation, and 24x7 support.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
