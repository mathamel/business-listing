import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

const poppins = Poppins({ weight: ["400","500","600","700"], variable: "--font-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BeautyHub",
  description: "BeautyHub",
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
