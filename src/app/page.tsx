import {
  ArrowUpRight,
  Calendar,
  CloudSun,
  Compass,
  LayoutGrid,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { BRIQUES, type BriqueItem } from "@/data/briques";

const ACCENT_STYLES: Record<
  BriqueItem["accentColor"],
  {
    card: string;
    iconBox: string;
    iconText: string;
    cta: string;
    tile: string;
  }
> = {
  sea: {
    card: "bg-gradient-to-br from-[#275E78] to-[#1E4A5F] border-[#31C6FF]/40 hover:border-[#31C6FF]",
    iconBox: "bg-[#091524]/45 border-white/15",
    iconText: "text-[#9BE3FF]",
    cta: "text-[#31C6FF] hover:text-white",
    tile: "bg-[#091524]/50 hover:bg-[#091524]/75 border-white/15 text-slate-100",
  },
  lagoon: {
    card: "bg-gradient-to-br from-[#1B7785] to-[#15606B] border-teal-300/35 hover:border-teal-200",
    iconBox: "bg-[#091F24]/45 border-white/15",
    iconText: "text-teal-200",
    cta: "text-teal-200 hover:text-white",
    tile: "bg-[#091F24]/50 hover:bg-[#091F24]/75 border-white/15 text-teal-50",
  },
  marsh: {
    card: "bg-gradient-to-br from-[#1C987D] to-[#167D67] border-emerald-200/35 hover:border-emerald-200",
    iconBox: "bg-[#092B23]/55 border-white/15",
    iconText: "text-emerald-200",
    cta: "text-emerald-100 hover:text-white",
    tile: "bg-[#092B23]/55 hover:bg-[#092B23]/75 border-white/15 text-emerald-50",
  },
  amber: {
    card: "bg-gradient-to-br from-[#6770A6] to-[#555C8A] border-indigo-200/35 hover:border-[#C8A04A]",
    iconBox: "bg-[#191E3B]/55 border-white/15",
    iconText: "text-[#F3DFAD]",
    cta: "text-[#F3DFAD] hover:text-white",
    tile: "bg-[#191E3B]/55 hover:bg-[#191E3B]/75 border-white/15 text-indigo-50",
  },
};

function BriqueIcon({
  name,
  className,
}: {
  name: BriqueItem["iconName"];
  className?: string;
}) {
  switch (name) {
    case "calendar":
      return <Calendar className={className} />;
    case "cloud":
      return <CloudSun className={className} />;
    case "map":
      return <MapPin className={className} />;
    case "compass":
      return <Compass className={className} />;
  }
}

export default function PortailHomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#07111F] via-[#091424] to-[#0B1728] text-slate-100">
      <header className="bg-[#0B1728]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-8 sm:py-11 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E4A5F]/70 border border-[#C8A04A]/45 text-xs font-extrabold text-[#F3DFAD]">
              <LayoutGrid className="w-3.5 h-3.5 text-[#C8A04A]" /> Tout près ! • Portail territorial
            </span>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#167D67]/30 border border-emerald-300/35 text-xs font-extrabold text-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Données ouvertes • Somme (80)
            </span>
          </div>

          <div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              Tout près !
            </h1>
            <p className="text-sm sm:text-base text-slate-200/90 mt-2 max-w-2xl leading-relaxed">
              Votre point d&apos;entrée modulaire pour sortir, consulter la météo locale et
              retrouver les repères utiles sur le territoire.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BRIQUES.map((brique) => {
            const style = ACCENT_STYLES[brique.accentColor];
            const isActive = brique.status === "active";

            return (
              <article
                key={brique.id}
                className={`rounded-3xl border ring-1 ring-white/15 p-6 sm:p-7 shadow-xl transition flex flex-col justify-between ${style.card} ${
                  !isActive ? "opacity-85" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`p-2.5 rounded-2xl border ${style.iconBox} ${style.iconText}`}
                    >
                      <BriqueIcon name={brique.iconName} className="w-6 h-6" />
                    </div>

                    {brique.badge && (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
                          isActive
                            ? "bg-[#31C6FF]/20 border-[#31C6FF]/45 text-white"
                            : "bg-[#091524]/55 border-white/15 text-slate-200"
                        }`}
                      >
                        {brique.badge}
                      </span>
                    )}
                  </div>

                  <p className={`text-xs font-extrabold uppercase tracking-wider mt-4 ${style.iconText}`}>
                    {brique.subtitle}
                  </p>
                  <h2 className="text-2xl font-black text-white mt-1">
                    {brique.title}
                  </h2>
                  <p className="text-sm text-slate-100/90 mt-2 leading-relaxed">
                    {brique.description}
                  </p>

                  {isActive && brique.tiles && brique.tiles.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {brique.tiles.map((tile) => (
                        <a
                          key={tile.href}
                          href={tile.href}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-extrabold transition ${style.tile}`}
                        >
                          <span>{tile.label}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-sm font-extrabold">
                  {isActive ? (
                    <a
                      href={brique.href}
                      className={`inline-flex items-center gap-1.5 transition ${style.cta}`}
                    >
                      <span>Ouvrir le service</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <span className="text-slate-200/80 text-xs font-bold">
                      Brique en préparation
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
