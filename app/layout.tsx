import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar, Footer } from "@/components/layout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ChessBet - Bet on Your Chess Skills",
  description: "Challenge our AI opponents, stake your crypto, and prove you're the grandmaster. Win up to 10x your stake playing chess.",
  keywords: ["chess", "betting", "crypto", "bitcoin", "btc", "gambling", "ai chess"],
  openGraph: {
    title: "ChessBet - Bet on Your Chess Skills",
    description: "Challenge our AI opponents, stake your crypto, and prove you're the grandmaster.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-950 text-white`}
      >
        <Providers>
          <Navbar />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
