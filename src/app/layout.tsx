import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import FloatingTrustBar from "@/components/FloatingTrustBar";
import ToolTopBar from "@/components/ToolTopBar";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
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
    <html lang="en" className={`${jakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased bg-[#FAFAFB] text-slate-900 selection:bg-blue-600/15 selection:text-blue-700">
        <ToolTopBar />
        {children}
        <FloatingTrustBar />
      </body>
    </html>
  );
}