import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://meteo.toutpres.org"),
  title: "Météo & Conditions locales — Tout près !",
  description:
    "Prévisions locales haute résolution, vent sur le littoral, créneaux secs et qualité de l'air dans la Somme (80), actualisés automatiquement en Open Data.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="min-h-screen flex flex-col bg-gradient-to-b from-[#07111F] via-[#091424] to-[#0B1728] text-slate-100 antialiased selection:bg-[#31C6FF]/30 selection:text-white">
        <main className="flex-1">{children}</main>

        <footer className="bg-[#07111F]/95 border-t border-cyan-500/20 text-slate-300 mt-16 py-10 px-4">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div>
              <p className="font-bold text-white text-base">
                Météo &amp; Conditions locales{" "}
                <span className="text-[#31C6FF] font-semibold">• Tout près !</span>
              </p>
              <p className="text-xs text-slate-300/80 mt-1.5">
                Données publiques ouvertes (Météo-France AROME/ARPEGE &amp; Copernicus CAMS) actualisées automatiquement toutes les 3 heures.
              </p>
            </div>
            <div className="flex items-center gap-5 text-xs font-semibold text-slate-300">
              <a href="https://toutpres.org/" className="hover:text-[#31C6FF] transition">
                Portail Tout près !
              </a>
              <a
                href="https://sortirdanslasomme.toutpres.org/"
                className="hover:text-[#C8A04A] transition"
              >
                Sortir dans la Somme
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
