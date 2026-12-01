import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter, Noto_Nastaliq_Urdu, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

/**
 * Premium typography system — Clean & Green Malakand
 * - Display/headings: Plus Jakarta Sans (geometric, contemporary, authoritative)
 * - Body/interface:   Inter (highly readable UI face)
 * - Urdu/RTL primary: Noto Nastaliq Urdu — traditional Nastaliq Khatati, self-hosted
 *                     as the always-available fallback inside the classic Nastaliq
 *                     stack (Jameel Noori → Mehr → Alvi → Nafees → Noto → Urdu
 *                     Typesetting, see globals.css @font-face + RTL block)
 * - Arabic fallback:  Noto Naskh Arabic (compact last-resort script face)
 * All fonts self-hosted by next/font as WOFF2 subsets with display: swap.
 */
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

const naskh = Noto_Naskh_Arabic({
  variable: "--font-naskh",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Clean & Green Malakand — Together for a Cleaner, Greener Malakand",
  description:
    "Environmental activity management platform for Malakand Division, Khyber Pakhtunkhwa. Community cleanliness, waste management, tree plantation and climate action — recorded, verified and measured.",
  keywords: ["Malakand", "environment", "plantation", "cleanliness", "waste management", "volunteer", "Pakistan"],
  manifest: "/manifest.json",
  openGraph: {
    title: "Clean & Green Malakand",
    description: "Together for a Cleaner, Greener and Climate-Resilient Malakand",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#063B2B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${jakarta.variable} ${inter.variable} ${nastaliq.variable} ${naskh.variable} font-sans antialiased bg-background text-foreground min-h-screen`}
      >
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
