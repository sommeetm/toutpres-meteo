import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CloudSun, MapPin, ShieldCheck } from "lucide-react";

export default function MeteoHomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#07111F] via-[#091424] to-[#0B1728] text-slate-100">
      <header className="bg-[#0B1728]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-7 sm:py-9 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <a
              href="https://toutpres.org/"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E4A5F]/65 hover:bg-[#1E4A5F] border border-[#31C6FF]/35 text-xs font-bold text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#31C6FF]" /> Portail Tout près !
            </a>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#167D67]/30 border border-emerald-300/35 text-xs font-extrabold text-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Open Data • Mise à jour auto 3h
            </span>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E4A5F]/70 border border-[#C8A04A]/45 text-[#F3DFAD] text-[11px] font-extrabold tracking-wide mb-3">
              <CloudSun className="w-3.5 h-3.5 text-[#C8A04A]" /> Service Météo • Tout près !
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Météo &amp; Conditions locales
            </h1>
            <p className="text-sm sm:text-base text-slate-200/90 mt-1.5 max-w-2xl leading-relaxed">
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
            className="group rounded-3xl bg-gradient-to-br from-[#275E78] to-[#1E4A5F] border border-[#31C6FF]/45 ring-1 ring-white/15 p-7 shadow-xl hover:border-[#31C6FF] transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#167D67]/50 border border-emerald-200/40 text-emerald-100 text-xs font-extrabold">
                  Actif • 10 secteurs
                </span>
                <span className="text-xs font-bold text-[#E8CE91]">Département 80</span>
              </div>

              <h2 className="text-2xl font-black text-white mt-4 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-[#31C6FF]" />
                Somme (80)
              </h2>
              <p className="text-sm text-slate-100/90 mt-2 leading-relaxed">
                D&apos;Amiens à la Baie de Somme, en passant par Abbeville, Rue, le Vimeu,
                Albert, Péronne, Roye, Montdidier et Doullens.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-sm font-extrabold text-[#31C6FF]">
              <span>Ouvrir le bulletin de la Somme</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </Link>

          <div className="rounded-3xl bg-[#13273B] border border-white/15 ring-1 ring-white/10 p-7 shadow-xl flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#C8A04A]/20 border border-[#C8A04A]/45 text-[#F3DFAD] text-xs font-extrabold">
                Prochainement
              </span>
              <h2 className="text-2xl font-black text-white mt-4">
                Départements voisins
              </h2>
              <p className="text-sm text-slate-200/90 mt-2 leading-relaxed">
                Extension progressive prévue vers l&apos;Oise (60), l&apos;Aisne (02), le
                Pas-de-Calais (62) et la Seine-Maritime (76).
              </p>
            </div>
            <p className="mt-6 pt-4 border-t border-white/10 text-xs font-semibold text-slate-300">
              Architecture multi-départements prête
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
