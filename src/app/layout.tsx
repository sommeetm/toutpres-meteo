import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://toutpres.org"),
  title: "Tout près ! — Le portail pratique et local des territoires",
  description:
    "Sorties, météo locale, vie pratique et découvertes autour de chez vous. Données publiques ouvertes et mises à jour automatiquement.",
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

        <footer className="bg-[#07111F]/95 border-t border-white/10 text-slate-300 mt-16 py-10 px-4">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div>
              <p className="font-bold text-white text-base">
                Tout près !{" "}
                <span className="text-[#31C6FF] font-semibold">• Territoires &amp; services</span>
              </p>
              <p className="text-xs text-slate-300/80 mt-1.5">
                Portail modulaire alimenté par des données publiques ouvertes et actualisé automatiquement.
              </p>
            </div>
            <div className="flex items-center gap-5 text-xs font-semibold text-slate-300">
              <a
                href="https://sortirdanslasomme.toutpres.org/"
                className="hover:text-[#31C6FF] transition"
              >
                Sortir dans la Somme
              </a>
              <a
                href="https://meteo.toutpres.org/somme/"
                className="hover:text-[#C8A04A] transition"
              >
                Météo Somme (80)
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
