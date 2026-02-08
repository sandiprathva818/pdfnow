import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import FloatingTrustBar from "@/components/FloatingTrustBar";

const inter = Inter({
  subsets: ["latin"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "PDFNow | Online PDF tools for PDF lovers",
  description: "PDFNow is an online service to work with PDF files completely free and easy to use. Merge PDF, split PDF, compress PDF, office to PDF, PDF to JPG and more!",
  keywords: "Merge PDF, split PDF, combine PDF, extract PDF, compress PDF, convert PDF, Word to PDF, Excel to PDF, Powerpoint to PDF, PDF to JPG, JPG to PDF",
  authors: [{ name: "PDFNow Team" }],
  openGraph: {
    title: "PDFNow | Online PDF tools for PDF lovers",
    description: "PDFNow is an online service to work with PDF files completely free and easy to use. Merge PDF, split PDF, compress PDF, office to PDF, PDF to JPG and more!",
    type: "website",
    url: "https://pdfnow.vercel.app",
    siteName: "PDFNow",
  },
  twitter: {
    card: "summary_large_image",
    title: "PDFNow | Online PDF tools for PDF lovers",
    description: "PDFNow is an online service to work with PDF files completely free and easy to use. Merge PDF, split PDF, compress PDF, office to PDF, PDF to JPG and more!",
  },
  viewport: "width=device-width, initial-scale=1.0",
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <FloatingTrustBar />
      </body>
    </html>
  );
}