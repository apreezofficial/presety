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
  title: "Presety — Photo Editor & Custom Preset Studio",
  description:
    "Edit your images, explore curated presets, build your own presets, export .cube LUTs, and batch process photos privately in your browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#0F0F0F] text-[#F4F4F5] font-sans selection:bg-[#7D4AFA]/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
