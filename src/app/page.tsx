import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CloudSun, MapPin, ShieldCheck } from "lucide-react";

const focusClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function MeteoHomePage() {
  return (
    <div className="min-h-screen bg-sable text-ink font-sans pb-24">
      <header className="bg-gradient-to-b from-[#D4EEE7] to-sable border-b border-line">
        <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3.5">
              <a
                href="https://toutpres.org/"
                aria-label="Portail Tout près !"
                className={`min-h-11 min-w-11 shrink-0 flex items-center justify-center rounded-control ${focusClass}`}
              >
                <img
                  src="/logo-toutpres.svg"
                  alt="Tout près !"
                  className="w-11 h-11 object-contain"
                />
              </a>
              <div>
                <a
                  href="https://toutpres.org/"
                  className={`font-display font-extrabold text-ink text-h2 leading-tight hover:text-primary transition rounded-control ${focusClass}`}
                >
                  Tout près !
                </a>
                <p className="text-small text-ink-soft">
                  Service Météo • Tout près !
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <a
                href="https://toutpres.org/"
                className={`min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-control bg-surface hover:bg-primary-tint border border-line text-small font-display font-bold text-ink transition ${focusClass}`}
              >
                <ArrowLeft className="w-4 h-4 text-primary" aria-hidden />
                <span>Portail Tout près !</span>
              </a>

              <span className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-territoire-tint text-territoire text-small font-display font-bold">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden />
                <span>Open Data • Mise à jour auto 3h</span>
              </span>
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-meteo-tint text-meteo text-small font-display font-bold mb-3">
              <CloudSun className="w-4 h-4 shrink-0" aria-hidden />
              <span>Service Météo • Tout près !</span>
            </div>
            <h1 className="font-display text-h1 tracking-tight text-ink">
              Météo &amp; Conditions locales
            </h1>
            <p className="text-body text-ink-soft mt-1.5 max-w-2xl">
              Prévisions haute résolution par secteur, rafales sur le littoral, créneaux secs
              et qualité de l&apos;air. Sélectionnez votre territoire.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/somme/"
            className={`group rounded-card bg-surface border border-line hover:border-meteo p-6 sm:p-7 shadow-card transition flex flex-col justify-between ${focusClass}`}
          >
            <div>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-territoire-tint text-territoire text-small font-display font-bold">
                  Actif • 10 secteurs
                </span>
                <span className="text-small font-display font-bold text-meteo">
                  Département 80
                </span>
              </div>

              <h2 className="font-display text-h2 font-bold text-ink mt-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-meteo shrink-0" aria-hidden />
                <span>Somme (80)</span>
              </h2>
              <p className="text-body text-ink-soft mt-2">
                D&apos;Amiens à la Baie de Somme, en passant par Abbeville, Rue, le Vimeu,
                Albert, Péronne, Roye, Montdidier et Doullens.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-line flex items-center justify-between text-body font-display font-bold text-meteo">
              <span>Ouvrir le bulletin de la Somme</span>
              <ArrowUpRight
                className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </div>
          </Link>

          <div className="rounded-card bg-surface border border-line p-6 sm:p-7 shadow-card flex flex-col justify-between opacity-90">
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-tint text-amber-ink text-small font-display font-bold">
                Prochainement
              </span>
              <h2 className="font-display text-h2 font-bold text-ink mt-4">
                Départements voisins
              </h2>
              <p className="text-body text-ink-soft mt-2">
                Extension progressive prévue vers l&apos;Oise (60), l&apos;Aisne (02), le
                Pas-de-Calais (62) et la Seine-Maritime (76).
              </p>
            </div>
            <p className="mt-6 pt-4 border-t border-line text-small font-semibold text-ink-soft">
              Architecture multi-départements prête
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
