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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${nunito.variable} ${inter.variable}`}>
      {/* pb-24 : laisse la place à la barre d'onglets fixe */}
      <body className="min-h-screen bg-sable pb-24 font-sans text-body text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
