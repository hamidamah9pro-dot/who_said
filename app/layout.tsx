import type { Metadata, Viewport } from "next";
import { Bangers } from "next/font/google";
import InstallPromptBanner from "@/components/InstallPromptBanner";
import "./globals.css";

const bangers = Bangers({ subsets: ["latin"], weight: "400", variable: "--font-bangers" });

export const metadata: Metadata = {
  title: "Qui a balancé ?",
  description: "Le jeu des secrets entre amis",
  appleWebApp: { capable: true, title: "Balancé ?", statusBarStyle: "black" },
  icons: { apple: "/icon-192.png" },
};
export const viewport: Viewport = { themeColor: "#0a0a0a", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={bangers.variable}>
        {children}
        <InstallPromptBanner />
      </body>
    </html>
  );
}
