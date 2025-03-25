import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script"
import "./globals.css";
import { ModalProvider } from "@/components/ModalProvider";
import { ToastProvider } from "@/components/Toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Quinox | AI-Powered Creative Platform",
  description: "Unlock creativity with Quinox, an AI platform where you can generate stunning videos, music, images, code, and converse with AI. Transform your ideas into reality instantly.",
  keywords: "AI platform, video generation, music generation, image creation, AI chat, creative tools, code generation",
  openGraph: {
    title: "Quinox | AI-Powered Creative Platform",
    description: "Generate videos, music, images, code, and chat with AI. Transform your creative ideas into reality instantly.",
    url: "https://quinox.app",
    siteName: "Quinox",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Quinox - AI-Powered Creative Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Quinox | AI-Powered Creative Platform",
    description: "Generate videos, music, images, code, and chat with AI. Transform your creative ideas into reality instantly.",
    images: ["/twitter-image.jpg"],
    creator: "@quinox",
  },
  robots: {
    index: true,
    follow: true,
  },
  themeColor: "#ffffff",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  viewport: "width=device-width, initial-scale=1",
  canonical: "https://quinox.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ToastProvider>
          <ModalProvider />
          {children}
        </ToastProvider>
        <Script id="chatway" strategy="lazyOnload" src="https://cdn.chatway.app/widget.js?id=sT8Dxxpw9QsB" />
      </body>
    </html>
  );
}
