import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CloudSun, MapPin, ShieldCheck } from "lucide-react";

export default function MeteoHomePage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <header className="bg-slate-900/75 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 py-7 sm:py-9 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <a
              href="https://toutpres.org/"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Portail Tout près !
            </a>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-xs font-extrabold text-sky-300">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
              Open Data • Mise à jour auto 3h
            </span>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-[11px] font-extrabold tracking-wide mb-3">
              <CloudSun className="w-3.5 h-3.5 text-amber-400" /> Service Météo • Tout près !
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Météo &amp; Conditions locales
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              Prévisions haute résolution par secteur, rafales sur le littoral, créneaux secs
              et qualité de l&apos;air. Sélectionnez votre territoire.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-7 sm:py-9">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/somme/"
            className="group rounded-3xl bg-slate-900/90 border border-slate-800 p-7 shadow-lg hover:border-sky-500/60 hover:bg-slate-900 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold">
                  Actif • 10 secteurs
                </span>
                <span className="text-xs font-bold text-slate-400">Département 80</span>
              </div>

              <h2 className="text-2xl font-black text-white mt-4 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-sky-400" />
                Somme (80)
              </h2>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                D&apos;Amiens à la Baie de Somme, en passant par Abbeville, Rue, le Vimeu,
                Albert, Péronne, Roye, Montdidier et Doullens.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-sm font-extrabold text-sky-400">
              <span>Ouvrir le bulletin de la Somme</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </Link>

          <div className="rounded-3xl bg-slate-900/40 border border-slate-800/70 p-7 flex flex-col justify-between opacity-75">
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-800 text-slate-400 text-xs font-extrabold">
                Prochainement
              </span>
              <h2 className="text-2xl font-black text-slate-200 mt-4">
                Départements voisins
              </h2>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Extension progressive prévue vers l&apos;Oise (60), l&apos;Aisne (02), le
                Pas-de-Calais (62) et la Seine-Maritime (76).
              </p>
            </div>
            <p className="mt-6 pt-4 border-t border-slate-800/70 text-xs font-semibold text-slate-500">
              Architecture multi-départements prête
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
