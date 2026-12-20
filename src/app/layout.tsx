import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PortfolioProvider } from "@/components/PortfolioProvider";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Handaa01 | Portfolio",
  description:
    "Interactive personal developer portfolio featuring multi-layer parallax, X-ray portrait reveal, 3D folders, scroll-driven showcase, and private CMS dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${outfit.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#060A14] text-slate-50 selection:bg-blue-600 selection:text-white">
        <PortfolioProvider>{children}</PortfolioProvider>
      </body>
    </html>
  );
}
