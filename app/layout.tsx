import type { Metadata, Viewport } from "next";
import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}
