import type { Metadata } from "next";
import { Orbitron, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CodeXa Agency — Official Contact & Connect Platform",
  description:
    "Connect with CodeXa Agency for Artificial Intelligence, Software Development, Cybersecurity, and Technology Services. Submit enquiries, track tickets, and reach our departments directly.",
  keywords: [
    "CodeXa Agency",
    "Software Development",
    "Artificial Intelligence",
    "Cybersecurity",
    "Contact CodeXa",
    "Narasaraopet",
    "Andhra Pradesh",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#050505] text-[#F7F7F7] font-sans selection:bg-[#D90429]/40 selection:text-[#F7F7F7]">
        {children}
      </body>
    </html>
  );
}
