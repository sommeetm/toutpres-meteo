"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  LayoutGrid,
  MapPin,
  ShieldAlert,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from "lucide-react";
import { WeatherIcon } from "@/components/WeatherIcon";

interface WeatherInfo {
  label: string;
  icon: string;
}

interface DailyItem {
  date: string;
  weather: WeatherInfo;
  tempMin: number;
  tempMax: number;
  pluieMm: number;
  pluieProb: number;
  ventMax: number;
  rafalesMax: number;
  uvMax: number;
  leverSoleil: string;
  coucherSoleil: string;
}

interface HourlyItem {
  heure: string;
  temp: number;
  pluieProb: number;
  pluieMm: number;
  rafales: number;
  weather: WeatherInfo;
}

interface SecteurMeteo {
  id: string;
  nom: string;
  zone: string;
  littoral: boolean;
  actuel: {
    temp: number;
    ressenti: number;
    pluieMm: number;
    ventKmh: number;
    rafalesKmh: number;
    direction: string;
    weather: WeatherInfo;
  };
  air: {
    aqi: number;
    niveau: string;
    couleur: string;
    pm10: number;
    pm25: number;
  };
  creneauxSecs: string[];
  hourly: HourlyItem[];
  daily: DailyItem[];
}

interface MeteoSommePayload {
  updatedAt: string;
  source: string;
  departement: {
    code: string;
    nom: string;
    maxRafaleDept: number;
    secteurMaxRafale: string;
    minTempDept: number;
    maxPluieDept: number;
    vigilances: { niveau: string; titre: string; conseil: string }[];
  };
  secteurs: SecteurMeteo[];
}

function formatDayFr(isoDate: string, idx: number): string {
  if (idx === 0) return "Aujourd'hui";
  if (idx === 1) return "Demain";
  const d = new Date(`${isoDate}T12:00:00`);
  return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

export default function MeteoSommePage() {
  const [data, setData] = useState<MeteoSommePayload | null>(null);
  const [selectedId, setSelectedId] = useState<string>("amiens");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/data/meteo-somme.json")
      .then((res) => {
        if (!res.ok) throw new Error("Données météo indisponibles");
        return res.json();
      })
      .then((json: MeteoSommePayload) => setData(json))
      .catch((e) => setError(e.message));
  }, []);

  const secteur =
    data?.secteurs.find((s) => s.id === selectedId) ?? data?.secteurs[0] ?? null;

  const updatedLabel = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#07111F] via-[#091424] to-[#0B1728] text-slate-100">
      {/* En-tête Bento lumineux et institutionnel */}
      <header className="bg-[#0B1728]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-7 sm:py-9 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <a
                href="https://toutpres.org/"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E4A5F]/65 hover:bg-[#1E4A5F] border border-[#31C6FF]/35 text-xs font-bold text-white transition"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#31C6FF]" /> Portail Tout près !
              </a>
              <a
                href="https://sortirdanslasomme.toutpres.org/services/"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C8A04A]/20 hover:bg-[#C8A04A]/30 border border-[#C8A04A]/45 text-xs font-bold text-[#F3DFAD] transition"
              >
                Sortir dans la Somme <ArrowUpRight className="w-3.5 h-3.5 text-[#C8A04A]" />
              </a>
            </div>

            {updatedLabel && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E4A5F]/75 border border-[#31C6FF]/40 text-xs font-extrabold text-[#9BE3FF]">
                <CloudSun className="w-3.5 h-3.5 text-[#31C6FF]" />
                Actualisé le {updatedLabel}
              </span>
            )}
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E4A5F]/70 border border-[#C8A04A]/45 text-[#F3DFAD] text-[11px] font-extrabold tracking-wide mb-3">
              <LayoutGrid className="w-3.5 h-3.5 text-[#C8A04A]" /> Météo &amp; Conditions locales • Somme (80)
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              La météo locale dans la Somme
            </h1>
            <p className="text-sm sm:text-base text-slate-200/90 mt-1.5 max-w-2xl leading-relaxed">
              Prévisions haute résolution par secteur, vent sur le littoral, créneaux secs du
              jour et qualité de l&apos;air.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-7 sm:py-9 space-y-6">
        {error && (
          <div className="rounded-3xl bg-rose-950/80 border border-rose-500/50 p-6 text-sm text-rose-100 font-semibold">
            {error}
          </div>
        )}

        {!data && !error && (
          <div className="rounded-3xl bg-[#1E4A5F]/70 border border-white/15 p-8 text-sm font-semibold text-white">
            Chargement du bulletin météorologique de la Somme...
          </div>
        )}

        {data && secteur && (
          <>
            {/* Sélecteur rapide des 10 secteurs */}
            <section className="rounded-3xl bg-[#13273B] border border-white/15 ring-1 ring-white/10 p-4 sm:p-5 shadow-xl">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#31C6FF]" /> Choisir un secteur du 80
                </span>
                <span className="text-xs font-bold text-[#E8CE91]">{secteur.zone}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {data.secteurs.map((s) => {
                  const active = s.id === secteur.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedId(s.id)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold transition cursor-pointer ${
                        active
                          ? "bg-[#31C6FF] text-[#07111F] shadow-md shadow-[#31C6FF]/25 ring-2 ring-white/50"
                          : "bg-[#1E4A5F]/55 hover:bg-[#1E4A5F] text-slate-100 border border-white/15"
                      }`}
                    >
                      {s.nom} • {s.actuel.temp}°
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Grille Bento principale : les 4 tuiles thématiques */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Tuile 1 : Conditions actuelles */}
              <article className="rounded-3xl bg-gradient-to-br from-[#275E78] to-[#1E4A5F] border border-[#31C6FF]/40 ring-1 ring-white/15 p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9BE3FF]">
                    En ce moment • {secteur.nom}
                  </span>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-3">
                      <span className="text-4xl font-black text-white">
                        {secteur.actuel.temp}°C
                      </span>
                      <span className="text-xs font-bold text-slate-100/90">
                        Ressenti {secteur.actuel.ressenti}°C
                      </span>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-[#091524]/45 border border-white/15">
                      <WeatherIcon
                        icon={secteur.actuel.weather.icon}
                        label={secteur.actuel.weather.label}
                        className="w-7 h-7"
                      />
                    </div>
                  </div>
                  <p className="text-sm font-bold text-white mt-1.5">
                    {secteur.actuel.weather.label}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-slate-100 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Sunrise className="w-3.5 h-3.5 text-[#E8CE91]" />
                    {secteur.daily[0]?.leverSoleil}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Sunset className="w-3.5 h-3.5 text-[#C8A04A]" />
                    {secteur.daily[0]?.coucherSoleil}
                  </span>
                  <span className="text-[#9BE3FF] font-bold">UV {secteur.daily[0]?.uvMax}</span>
                </div>
              </article>

              {/* Tuile 2 : Vent & Littoral */}
              <article className="rounded-3xl bg-gradient-to-br from-[#1B7785] to-[#15606B] border border-teal-300/35 ring-1 ring-white/15 p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-100 flex items-center gap-1">
                    <Wind className="w-3.5 h-3.5 text-teal-200" /> Vent &amp; Littoral
                  </span>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-black text-white">
                      {secteur.actuel.rafalesKmh}
                    </span>
                    <span className="text-xs font-bold text-teal-100/90">km/h en rafales</span>
                  </div>
                  <p className="text-xs font-semibold text-white/95 mt-1">
                    Vent moyen {secteur.actuel.ventKmh} km/h • Secteur{" "}
                    <strong className="text-white">{secteur.actuel.direction}</strong>
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-white/15 text-xs text-teal-50 font-semibold">
                  Pointe 80 : <strong className="text-white">{data.departement.maxRafaleDept} km/h</strong> (
                  {data.departement.secteurMaxRafale})
                </div>
              </article>

              {/* Tuile 3 : Créneaux secs du jour */}
              <article className="rounded-3xl bg-gradient-to-br from-[#1C987D] to-[#167D67] border border-emerald-200/35 ring-1 ring-white/15 p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-100 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-200" /> Créneaux secs (7h – 22h)
                  </span>
                  {secteur.creneauxSecs.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {secteur.creneauxSecs.map((slot) => (
                        <span
                          key={slot}
                          className="px-2.5 py-1 rounded-xl bg-[#092B23]/65 border border-emerald-200/35 text-white text-xs font-extrabold"
                        >
                          {slot}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs font-bold text-[#F3DFAD]">
                      Temps humide dominant aujourd&apos;hui sur ce secteur.
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-white/15">
                  <a
                    href="https://sortirdanslasomme.toutpres.org/plan-b-meteo/"
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-white hover:text-[#F3DFAD] transition"
                  >
                    Idées de sorties adaptées <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>

              {/* Tuile 4 : Qualité de l'air & Vigilance */}
              <article className="rounded-3xl bg-gradient-to-br from-[#6770A6] to-[#555C8A] border border-indigo-200/35 ring-1 ring-white/15 p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-100 flex items-center gap-1">
                    <Compass className="w-3.5 h-3.5 text-indigo-100" /> Air &amp; Vigilance 80
                  </span>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-2xl font-black text-white">
                      Air {secteur.air.niveau}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#191E3B]/65 text-white border border-white/20">
                      IQA {secteur.air.aqi}
                    </span>
                  </div>
                  <p className="text-xs text-indigo-50/90 mt-1">
                    PM2.5 : {secteur.air.pm25} µg/m³ • PM10 : {secteur.air.pm10} µg/m³
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-white/15 text-xs font-bold text-white">
                  {data.departement.vigilances[0]?.titre}
                </div>
              </article>
            </section>

            {/* Encart Vigilance départementale */}
            <section className="rounded-3xl bg-gradient-to-r from-[#14293E] via-[#173049] to-[#1E4A5F]/65 border border-[#C8A04A]/35 ring-1 ring-white/10 p-6 shadow-xl space-y-3">
              <h2 className="font-black text-base text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#C8A04A] shrink-0" />
                <span>Points d&apos;attention dans la Somme</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.departement.vigilances.map((v, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#091524]/80 border border-white/10 p-4"
                  >
                    <p className="text-xs sm:text-sm font-extrabold text-white">{v.titre}</p>
                    <p className="text-xs text-slate-200/90 mt-1 leading-relaxed">{v.conseil}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Prévisions heure par heure avec icônes */}
            <section className="rounded-3xl bg-[#13273B] border border-white/15 ring-1 ring-white/10 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-black text-base sm:text-lg text-white flex items-center gap-2">
                  <Sun className="w-5 h-5 text-[#C8A04A]" />
                  <span>Évolution heure par heure — {secteur.nom}</span>
                </h2>
                <span className="text-xs font-semibold text-slate-300">Prochaines 24h</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-8 gap-2.5">
                {secteur.hourly.slice(0, 16).map((h) => (
                  <div
                    key={h.heure}
                    className="rounded-2xl bg-[#1E4A5F]/45 p-3 text-center border border-white/10 flex flex-col items-center"
                  >
                    <span className="text-xs font-extrabold text-slate-200">{h.heure}</span>
                    <div className="my-1.5 p-1.5 rounded-xl bg-[#091524]/55 border border-white/10">
                      <WeatherIcon
                        icon={h.weather.icon}
                        label={h.weather.label}
                        className="w-5 h-5"
                      />
                    </div>
                    <span className="text-lg font-black text-white leading-tight">
                      {h.temp}°
                    </span>
                    <span className="text-[11px] text-slate-100/90 truncate w-full mt-0.5">
                      {h.weather.label}
                    </span>
                    <span className="text-[11px] font-bold text-[#31C6FF] inline-flex items-center gap-0.5 mt-1">
                      <Droplets className="w-3 h-3" /> {h.pluieProb}%
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Prévisions sur 7 jours avec icônes */}
            <section className="rounded-3xl bg-[#13273B] border border-white/15 ring-1 ring-white/10 p-6 shadow-xl">
              <h2 className="font-black text-base sm:text-lg text-white mb-4 flex items-center gap-2">
                <CloudRain className="w-5 h-5 text-[#31C6FF]" />
                <span>Tendance sur 7 jours — {secteur.nom}</span>
              </h2>

              <div className="divide-y divide-white/10">
                {secteur.daily.map((d, idx) => (
                  <div
                    key={d.date}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div className="w-32 font-extrabold text-white capitalize">
                      {formatDayFr(d.date, idx)}
                    </div>
                    <div className="flex-1 min-w-[150px] text-slate-100 font-semibold flex items-center gap-2.5">
                      <span className="p-1.5 rounded-xl bg-[#1E4A5F]/55 border border-white/10 shrink-0">
                        <WeatherIcon
                          icon={d.weather.icon}
                          label={d.weather.label}
                          className="w-4 h-4"
                        />
                      </span>
                      <span>{d.weather.label}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-200">
                      <span className="inline-flex items-center gap-1 text-[#31C6FF]">
                        <Droplets className="w-3.5 h-3.5" /> {d.pluieProb}% ({d.pluieMm} mm)
                      </span>
                      <span className="inline-flex items-center gap-1 text-teal-200">
                        <Wind className="w-3.5 h-3.5" /> {d.rafalesMax} km/h
                      </span>
                    </div>
                    <div className="w-24 text-right font-black">
                      <span className="text-slate-300 mr-2">{d.tempMin}°</span>
                      <span className="text-white">{d.tempMax}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
