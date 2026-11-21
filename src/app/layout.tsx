import type { Metadata } from "next";
import { Playfair_Display, Cormorant_Garamond, Inter, Dancing_Script } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/config/content";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-handwriting",
  display: "swap",
});

export const metadata: Metadata = {
  title: SITE_CONFIG.meta.title,
  description: SITE_CONFIG.meta.description,
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cormorant.variable} ${inter.variable} ${dancingScript.variable} scroll-smooth dark`}
    >
      <body className="min-h-screen bg-[#140209] text-rose-100 antialiased font-sans selection:bg-rose-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
