import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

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
  return (
    <html lang="en">
      <body className={`${poppins.variable} antialiased`}>
        <Nav />
          {children}
        <Footer />
      </body>
    </html>
  );
}
