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
  metadataBase: new URL("https://semikon.com.tr"),
  title: "Semikon Elektronik | Fikrinizi Akıma Dönüştürüyoruz",
  description:
    "PCB tasarımı, elektronik AR-GE, prototipleme ve seri üretim için uçtan uca mühendislik.",
  icons: {
    icon: "/assets/semikon-favicon.png",
    shortcut: "/assets/semikon-favicon.png",
  },
  openGraph: {
    title: "Semikon Elektronik",
    description: "Fikrinizi akıma dönüştürüyoruz.",
    images: ["/og-v2.png"],
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Semikon Elektronik",
    description: "Fikrinizi akıma dönüştürüyoruz.",
    images: ["/og-v2.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}
