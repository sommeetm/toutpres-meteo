import type { Metadata } from "next";
import { Nunito, Inter } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-nunito",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Tout près ! dans la Somme",
    template: "%s • Tout près ! dans la Somme",
  },
  description:
    "Les services utiles et sorties locales dans la Somme, propulsés par Tout près !",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${nunito.variable} ${inter.variable}`}>
      {/* pb-24 : laisse la place à la barre d'onglets fixe */}
      <body className="min-h-screen bg-nuit pb-24 font-sans text-body text-nuit-ink antialiased">
        {children}
      </body>
    </html>
  );
}
