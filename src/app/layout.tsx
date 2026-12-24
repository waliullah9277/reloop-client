import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";

import SiteLayout from "@/components/layout/site-layout";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";

import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ReLoop | Buy Smart. Sell Again.",
    template: "%s | ReLoop",
  },
  description:
    "Discover great pre-loved products, buy smarter, and give quality items a second life with ReLoop.",
  applicationName: "ReLoop",
  keywords: [
    "ReLoop",
    "online marketplace",
    "buy and sell",
    "pre-loved products",
    "sustainable shopping",
  ],
  openGraph: {
    title: "ReLoop | Buy Smart. Sell Again.",
    description:
      "Good finds deserve a second life. Discover, buy, and sell on ReLoop.",
    siteName: "ReLoop",
    type: "website",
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
      className={`${jakarta.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-screen font-sans">
        <WishlistProvider>
          <SiteLayout>{children}</SiteLayout>
        </WishlistProvider>

        <Toaster position="top-right" richColors closeButton duration={3500} />
      </body>
    </html>
  );
}
