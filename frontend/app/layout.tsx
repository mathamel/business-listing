import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Script from "next/script";
import GA from "@/components/analytics/GA";

const poppins = Poppins({ weight: ["400","500","600","700"], variable: "--font-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "BeautyHub", template: "%s | BeautyHub" },
  description: "Discover beauty salons, hair dressers and aesthetics clinics near you.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "BeautyHub",
    url: "/",
    title: "BeautyHub",
    description: "Discover beauty salons, hair dressers and aesthetics clinics near you.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BeautyHub",
    description: "Discover beauty salons, hair dressers and aesthetics clinics near you.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <html lang="en">
      <body className={`${poppins.variable} antialiased`}>
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);} 
              gtag('js', new Date());
              gtag('config', '${gaId}', { anonymize_ip: true, send_page_view: false });
              `}
            </Script>
            <GA />
          </>
        )}
        <Nav />
          {children}
        <Footer />
      </body>
    </html>
  );
}
