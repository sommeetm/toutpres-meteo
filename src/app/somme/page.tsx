"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  LocateFixed,
  MapPin,
  ShieldAlert,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from "lucide-react";
import { WeatherIcon } from "@/components/WeatherIcon";
import BottomNav from "@/components/BottomNav";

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

const GEO_ID = "ma-position";

function formatDayFr(isoDate: string, idx: number): string {
  if (idx === 0) return "Aujourd'hui";
  if (idx === 1) return "Demain";
  const d = new Date(`${isoDate}T12:00:00`);
  return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

function isNightAtTime(
  timeHHMM: string,
  sunriseHHMM?: string,
  sunsetHHMM?: string
): boolean {
  const toMinutes = (hhmm?: string) => {
    if (!hhmm || !hhmm.includes(":")) return null;
    const [h, m] = hhmm.split(":").map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return h * 60 + m;
  };

  const current = toMinutes(timeHHMM);
  const sunrise = toMinutes(sunriseHHMM);
  const sunset = toMinutes(sunsetHHMM);

  if (current === null) return false;
  if (sunrise !== null && sunset !== null) {
    return current < sunrise || current >= sunset;
  }
  return current < 7 * 60 + 30 || current >= 18 * 60;
}

function degToCardinal(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  return dirs[Math.round(((deg % 360) / 45)) % 8];
}

function wmoToWeatherInfo(code: number): WeatherInfo {
  if (code === 0) return { label: "Ensoleillé", icon: "clear" };
  if (code === 1 || code === 2) return { label: "Variable", icon: "partly" };
  if (code === 3) return { label: "Couvert", icon: "cloud" };
  if (code === 45 || code === 48) return { label: "Brouillard", icon: "fog" };
  if (code >= 51 && code <= 57) return { label: "Bruine", icon: "drizzle" };
  if (code >= 61 && code <= 67) return { label: "Pluie", icon: "rain" };
  if (code >= 71 && code <= 77) return { label: "Neige", icon: "snow" };
  if (code >= 80 && code <= 82) return { label: "Averses", icon: "rain" };
  if (code >= 85 && code <= 86) return { label: "Averses de neige", icon: "snow" };
  if (code >= 95) return { label: "Orage", icon: "thunder" };
  return { label: "Variable", icon: "partly" };
}

function computeCreneauxSecs(
  times: string[],
  precipProb: number[],
  precipMm: number[]
): string[] {
  const todayStr = times[0]?.slice(0, 10) ?? "";
  const dryHours: number[] = [];

  times.forEach((iso, i) => {
    if (!iso.startsWith(todayStr)) return;
    const hour = Number(iso.slice(11, 13));
    if (hour >= 7 && hour <= 22) {
      const prob = precipProb[i] ?? 0;
      const mm = precipMm[i] ?? 0;
      if (prob < 35 && mm < 0.2) {
        dryHours.push(hour);
      }
    }
  });

  if (dryHours.length === 0) return [];

  const slots: string[] = [];
  let start = dryHours[0];
  let prev = dryHours[0];

  for (let i = 1; i <= dryHours.length; i++) {
    const curr = dryHours[i];
    if (curr === prev + 1) {
      prev = curr;
    } else {
      const endHour = Math.min(prev + 1, 23);
      slots.push(`${String(start).padStart(2, "0")}h–${String(endHour).padStart(2, "0")}h`);
      start = curr;
      prev = curr;
    }
  }

  return slots;
}

function getUpcomingHourly(hourly: HourlyItem[], count = 16): HourlyItem[] {
  if (!hourly || hourly.length === 0) return [];

  const now = new Date();
  const nextHour = new Date(now);
  nextHour.setMinutes(0, 0, 0);
  nextHour.setHours(nextHour.getHours() + 1);

  const targetMinutes = nextHour.getHours() * 60;

  // Si un élément est déjà à l'heure suivante (cas "Ma position"), on le prend tel quel
  const firstMatch = String(hourly[0]?.heure || "").match(/^(\d{1,2}):(\d{2})/);
  if (firstMatch && Number(firstMatch[1]) * 60 === targetMinutes) {
    return hourly.slice(0, count);
  }

  const filtered = hourly.filter((item) => {
    const match = String(item.heure || "").match(/^(\d{1,2}):(\d{2})/);
    if (!match) return false;
    const h = Number(match[1]);
    const m = Number(match[2]);
    return h * 60 + m >= targetMinutes;
  });

  if (filtered.length < count) {
    const remaining = count - filtered.length;
    return [...filtered, ...hourly.slice(0, remaining)];
  }

  return filtered.slice(0, count);
}

async function resolveCityName(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10`,
      { headers: { Accept: "application/json" } }
    );
    if (!res.ok) return "Ma position";
    const json = await res.json();
    return (
      json?.address?.city ||
      json?.address?.town ||
      json?.address?.village ||
      json?.address?.municipality ||
      "Ma position"
    );
  } catch {
    return "Ma position";
  }
}

async function fetchGeolocSecteur(lat: number, lon: number): Promise<SecteurMeteo> {
  const [weatherRes, airRes, cityName] = await Promise.all([
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_gusts_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max,sunrise,sunset&timezone=auto&forecast_days=7`
    ),
    fetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm10,pm2_5`
    ),
    resolveCityName(lat, lon),
  ]);

  if (!weatherRes.ok) {
    throw new Error("Impossible de récupérer la météo à votre position.");
  }

  const wJson = await weatherRes.json();
  const aJson = airRes.ok ? await airRes.json() : null;

  const nextHour = new Date();
  nextHour.setMinutes(0, 0, 0);
  nextHour.setHours(nextHour.getHours() + 1);
  const pad = (n: number) => String(n).padStart(2, "0");
  const nextHourLocalPrefix = `${nextHour.getFullYear()}-${pad(nextHour.getMonth() + 1)}-${pad(nextHour.getDate())}T${pad(nextHour.getHours())}`;

  const hTimes: string[] = wJson.hourly?.time ?? [];
  const startIdx = Math.max(
    0,
    hTimes.findIndex((t) => t.slice(0, 13) >= nextHourLocalPrefix)
  );

  const hourly: HourlyItem[] = hTimes.slice(startIdx, startIdx + 24).map((iso, offset) => {
    const idx = startIdx + offset;
    const code = wJson.hourly.weather_code?.[idx] ?? 0;
    return {
      heure: iso.slice(11, 16),
      temp: Math.round(wJson.hourly.temperature_2m?.[idx] ?? 0),
      pluieProb: Math.round(wJson.hourly.precipitation_probability?.[idx] ?? 0),
      pluieMm: Number((wJson.hourly.precipitation?.[idx] ?? 0).toFixed(1)),
      rafales: Math.round(wJson.hourly.wind_gusts_10m?.[idx] ?? 0),
      weather: wmoToWeatherInfo(code),
    };
  });

  const dDates: string[] = wJson.daily?.time ?? [];
  const daily: DailyItem[] = dDates.map((date, idx) => ({
    date,
    weather: wmoToWeatherInfo(wJson.daily.weather_code?.[idx] ?? 0),
    tempMin: Math.round(wJson.daily.temperature_2m_min?.[idx] ?? 0),
    tempMax: Math.round(wJson.daily.temperature_2m_max?.[idx] ?? 0),
    pluieMm: Number((wJson.daily.precipitation_sum?.[idx] ?? 0).toFixed(1)),
    pluieProb: Math.round(wJson.daily.precipitation_probability_max?.[idx] ?? 0),
    ventMax: Math.round(wJson.daily.wind_speed_10m_max?.[idx] ?? 0),
    rafalesMax: Math.round(wJson.daily.wind_gusts_10m_max?.[idx] ?? 0),
    uvMax: Math.round(wJson.daily.uv_index_max?.[idx] ?? 0),
    leverSoleil: (wJson.daily.sunrise?.[idx] ?? "").slice(11, 16) || "--:--",
    coucherSoleil: (wJson.daily.sunset?.[idx] ?? "").slice(11, 16) || "--:--",
  }));

  const aqi = Math.round(aJson?.current?.european_aqi ?? 30);
  const niveau =
    aqi <= 20 ? "Bon" : aqi <= 40 ? "Correct" : aqi <= 60 ? "Moyen" : "Dégradé";

  const currentCode = wJson.current?.weather_code ?? 0;
  const windDeg = wJson.current?.wind_direction_10m ?? 0;

  return {
    id: GEO_ID,
    nom: cityName,
    zone: `Géolocalisation (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
    littoral: false,
    actuel: {
      temp: Math.round(wJson.current?.temperature_2m ?? 0),
      ressenti: Math.round(wJson.current?.apparent_temperature ?? 0),
      pluieMm: Number((wJson.current?.precipitation ?? 0).toFixed(1)),
      ventKmh: Math.round(wJson.current?.wind_speed_10m ?? 0),
      rafalesKmh: Math.round(wJson.current?.wind_gusts_10m ?? 0),
      direction: degToCardinal(windDeg),
      weather: wmoToWeatherInfo(currentCode),
    },
    air: {
      aqi,
      niveau,
      couleur: "emerald",
      pm10: Math.round(aJson?.current?.pm10 ?? 12),
      pm25: Math.round(aJson?.current?.pm2_5 ?? 8),
    },
    creneauxSecs: computeCreneauxSecs(
      hTimes,
      wJson.hourly?.precipitation_probability ?? [],
      wJson.hourly?.precipitation ?? []
    ),
    hourly,
    daily,
  };
}

const focusNuitClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nuit-accent";

export default function MeteoSommePage() {
  const [data, setData] = useState<MeteoSommePayload | null>(null);
  const [selectedId, setSelectedId] = useState<string>("amiens");
  const [geoSecteur, setGeoSecteur] = useState<SecteurMeteo | null>(null);
  const [geoLoading, setGeoLoading] = useState<boolean>(false);
  const [geoError, setGeoError] = useState<string | null>(null);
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

  function handleLocateMe() {
    setGeoError(null);

    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGeoError("La géolocalisation n'est pas prise en charge par ce navigateur.");
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const built = await fetchGeolocSecteur(
            pos.coords.latitude,
            pos.coords.longitude
          );
          setGeoSecteur(built);
          setSelectedId(GEO_ID);
        } catch (err) {
          setGeoError(
            err instanceof Error
              ? err.message
              : "Erreur lors de la récupération de la météo locale."
          );
        } finally {
          setGeoLoading(false);
        }
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            "Accès à la position refusé. Autorisez la géolocalisation dans votre navigateur pour utiliser ce mode."
          );
        } else {
          setGeoError("Impossible de déterminer votre position actuelle.");
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  const secteur: SecteurMeteo | null =
    selectedId === GEO_ID && geoSecteur
      ? geoSecteur
      : data?.secteurs.find((s) => s.id === selectedId) ?? data?.secteurs[0] ?? null;

  const updatedLabel = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const nowHHMM = new Date().toTimeString().slice(0, 5);
  const isCurrentNight = secteur
    ? isNightAtTime(
        nowHHMM,
        secteur.daily[0]?.leverSoleil,
        secteur.daily[0]?.coucherSoleil
      )
    : false;

  const upcomingHourly = secteur ? getUpcomingHourly(secteur.hourly, 16) : [];

  return (
    <div className="min-h-screen bg-nuit text-nuit-ink font-sans pb-24">
      <header className="bg-nuit-surface border-b border-white/15">
        <div className="max-w-6xl mx-auto px-4 py-7 sm:py-9 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 flex-wrap">
              <img
                src="/logo-toutpres.svg"
                alt="Tout près !"
                className="w-11 h-11 shrink-0 rounded-control bg-surface p-1"
              />
              <a
                href="https://toutpres.org/"
                className={`min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-control bg-nuit hover:bg-nuit/80 border border-white/15 text-small font-display font-bold text-nuit-ink transition ${focusNuitClass}`}
              >
                <ArrowLeft className="w-4 h-4 text-nuit-accent" aria-hidden /> Portail Tout près !
              </a>
              <a
                href="https://sortirdanslasomme.toutpres.org/services/"
                className={`min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-control bg-nuit hover:bg-nuit/80 border border-amber/60 text-small font-display font-bold text-nuit-ink transition ${focusNuitClass}`}
              >
                Sortir dans la Somme <ArrowUpRight className="w-4 h-4 text-amber" aria-hidden />
              </a>
            </div>

            {updatedLabel && (
              <span className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-nuit border border-white/15 text-small font-display font-bold text-nuit-accent">
                <CloudSun className="w-4 h-4 text-nuit-accent" aria-hidden />
                Actualisé le {updatedLabel}
              </span>
            )}
          </div>

          <div>
            <h1 className="font-display text-h1 sm:text-4xl font-extrabold tracking-tight text-nuit-ink">
              La météo locale dans la Somme
            </h1>
            <p className="text-body text-nuit-soft mt-1.5 max-w-2xl leading-relaxed">
              Prévisions haute résolution par secteur ou selon votre position actuelle, vent sur le
              littoral, créneaux secs du jour et qualité de l&apos;air.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-7 sm:py-9 space-y-6">
        {error && (
          <div className="rounded-card bg-nuit-surface border-2 border-amber p-6 text-body text-nuit-ink font-semibold shadow-card">
            {error}
          </div>
        )}

        {!data && !error && (
          <div className="rounded-card bg-nuit-surface border border-white/15 p-8 text-body font-semibold text-nuit-ink shadow-card">
            Chargement du bulletin météorologique de la Somme...
          </div>
        )}

        {data && secteur && (
          <>
            {/* Sélecteur des secteurs + Géolocalisation */}
            <section className="rounded-card bg-nuit-surface border border-white/15 p-4 sm:p-5 shadow-card">
              <div className="flex items-center justify-between gap-2 mb-3.5 flex-wrap">
                <span className="text-small font-display font-bold text-nuit-ink flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-nuit-accent" aria-hidden /> Choisir un secteur du 80 ou votre position
                </span>
                <span className="text-small font-semibold text-nuit-soft">{secteur.zone}</span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleLocateMe}
                  disabled={geoLoading}
                  className={`min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-control text-small font-display font-bold transition cursor-pointer ${focusNuitClass} ${
                    selectedId === GEO_ID
                      ? "bg-nuit-accent text-nuit shadow-card"
                      : "bg-nuit hover:bg-nuit/75 text-nuit-ink border border-white/15"
                  }`}
                >
                  <LocateFixed className="w-4 h-4" aria-hidden />
                  {geoLoading
                    ? "Localisation..."
                    : geoSecteur
                    ? `${geoSecteur.nom} • ${geoSecteur.actuel.temp}°`
                    : "Ma position"}
                </button>

                {data.secteurs.map((s) => {
                  const active = s.id === secteur.id && selectedId !== GEO_ID;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedId(s.id)}
                      className={`min-h-11 px-4 py-2 rounded-control text-small font-display font-bold transition cursor-pointer ${focusNuitClass} ${
                        active
                          ? "bg-nuit-accent text-nuit shadow-card"
                          : "bg-nuit hover:bg-nuit/75 text-nuit-ink border border-white/15"
                      }`}
                    >
                      {s.nom} • {s.actuel.temp}°
                    </button>
                  );
                })}
              </div>

              {geoError && (
                <p className="mt-3 text-small font-semibold text-nuit-ink bg-nuit border border-amber rounded-control px-3.5 py-2.5">
                  {geoError}
                </p>
              )}
            </section>

            {/* 1. Carte principale « En ce moment » (chiffre 56 px Nunito) */}
            <article className="rounded-card bg-nuit-surface border border-white/15 p-6 sm:p-7 shadow-card">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <span className="text-small font-display font-extrabold uppercase tracking-wider text-nuit-accent">
                    En ce moment • {secteur.nom}
                  </span>
                  <div className="mt-2 flex flex-wrap items-baseline gap-4">
                    <span className="font-display text-[56px] leading-none font-extrabold text-nuit-ink">
                      {secteur.actuel.temp}°C
                    </span>
                    <span className="text-body font-semibold text-nuit-soft">
                      Ressenti {secteur.actuel.ressenti}°C
                    </span>
                  </div>
                  <p className="text-h2 font-display font-bold text-nuit-ink mt-2">
                    {secteur.actuel.weather.label}
                  </p>
                </div>

                <div className="p-3.5 rounded-control bg-nuit border border-white/15 self-start sm:self-center">
                  <WeatherIcon
                    icon={secteur.actuel.weather.icon}
                    label={secteur.actuel.weather.label}
                    isNight={isCurrentNight}
                    className="w-8 h-8"
                  />
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-small text-nuit-soft font-semibold">
                <span className="inline-flex items-center gap-1.5 text-nuit-ink">
                  <Sunrise className="w-4 h-4 text-nuit-accent" aria-hidden />
                  Lever {secteur.daily[0]?.leverSoleil}
                </span>
                <span className="inline-flex items-center gap-1.5 text-nuit-ink">
                  <Sunset className="w-4 h-4 text-amber" aria-hidden />
                  Coucher {secteur.daily[0]?.coucherSoleil}
                </span>
                <span className="text-nuit-accent font-display font-bold">
                  UV max {secteur.daily[0]?.uvMax}
                </span>
              </div>
            </article>

            {/* 2. Deux cartes côte à côte : Vent & Littoral / Créneaux secs */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Carte Vent & Littoral */}
              <article className="rounded-card bg-nuit-surface border border-white/15 p-6 shadow-card flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-h2 font-bold text-nuit-ink flex items-center gap-2">
                    <Wind className="w-5 h-5 text-nuit-accent shrink-0" aria-hidden />
                    <span>Vent &amp; Littoral</span>
                  </h2>
                  <div className="mt-3 flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-extrabold text-nuit-ink">
                      {secteur.actuel.rafalesKmh} km/h
                    </span>
                    <span className="text-small font-semibold text-nuit-soft">en rafales</span>
                  </div>
                  <p className="text-body text-nuit-soft mt-1.5">
                    Vent moyen <strong className="text-nuit-ink">{secteur.actuel.ventKmh} km/h</strong> • Secteur{" "}
                    <strong className="text-nuit-ink">{secteur.actuel.direction}</strong>
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-white/15 text-small text-nuit-soft">
                  Pointe dans le 80 :{" "}
                  <strong className="text-nuit-ink">{data.departement.maxRafaleDept} km/h</strong> (
                  {data.departement.secteurMaxRafale})
                </div>
              </article>

              {/* Carte Créneaux secs */}
              {/* Carte Créneaux secs (fond vert de la maquette) */}
              <article className="rounded-card bg-[#167D67] border border-white/15 p-6 shadow-card flex flex-col justify-between text-white">
                <div>
                  <h2 className="font-display text-h2 font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-white shrink-0" aria-hidden />
                    <span>Créneaux secs (7h – 22h)</span>
                  </h2>
                  {secteur.creneauxSecs.length > 0 ? (
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {secteur.creneauxSecs.map((slot) => (
                        <span
                          key={slot}
                          className="px-3 py-1.5 rounded-full bg-[#0C4639] border border-white/20 text-white text-small font-display font-bold"
                        >
                          {slot}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-body font-semibold text-white/90">
                      Temps humide dominant aujourd&apos;hui sur ce secteur.
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-white/20">
                  <a
                    href="https://sortirdanslasomme.toutpres.org/plan-b-meteo/"
                    className={`min-h-11 inline-flex items-center gap-1.5 text-small font-display font-bold text-white hover:underline ${focusNuitClass}`}
                  >
                    Idées de sorties adaptées <ArrowUpRight className="w-4 h-4" aria-hidden />
                  </a>
                </div>
              </article>
            </section>

            {/* 3. Carte d'alerte avec bordure ambre : Gel, Vigilance, Qualité de l'air & Points d'attention */}
            <section className="rounded-card bg-nuit-surface border-2 border-amber p-6 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h2 className="font-display text-h2 font-bold text-nuit-ink flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-amber shrink-0" aria-hidden />
                  <span>Vigilance, gel, qualité de l&apos;air &amp; points d&apos;attention</span>
                </h2>

                <div className="inline-flex items-center gap-2 text-small text-nuit-soft">
                  <Compass className="w-4 h-4 text-nuit-accent shrink-0" aria-hidden />
                  <span>
                    Air <strong className="text-nuit-ink">{secteur.air.niveau}</strong> (IQA{" "}
                    <strong className="text-nuit-accent">{secteur.air.aqi}</strong> • PM2.5{" "}
                    {secteur.air.pm25} µg/m³ • PM10 {secteur.air.pm10} µg/m³)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.departement.vigilances.map((v, idx) => (
                  <div
                    key={idx}
                    className="rounded-control bg-nuit border border-white/15 p-4"
                  >
                    <p className="text-body font-display font-bold text-nuit-ink">{v.titre}</p>
                    <p className="text-small text-nuit-soft mt-1 leading-relaxed">{v.conseil}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 4a. Évolution heure par heure : ligne défilante horizontale */}
            <section className="rounded-card bg-nuit-surface border border-white/15 p-6 shadow-card">
              <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
                <h2 className="font-display text-h2 font-bold text-nuit-ink flex items-center gap-2">
                  <Sun className="w-5 h-5 text-nuit-accent shrink-0" aria-hidden />
                  <span>Évolution heure par heure — {secteur.nom}</span>
                </h2>
                <span className="text-small font-semibold text-nuit-soft">Prochaines 24h</span>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2">
                {upcomingHourly.map((h, idx) => (
                  <div
                    key={`${h.heure}-${idx}`}
                    className="min-w-[112px] shrink-0 rounded-control bg-nuit p-3.5 text-center border border-white/15 flex flex-col items-center"
                  >
                    <span className="text-small font-display font-bold text-nuit-ink">{h.heure}</span>
                    <div className="my-2 p-2 rounded-control bg-nuit-surface border border-white/15">
                      <WeatherIcon
                        icon={h.weather.icon}
                        label={h.weather.label}
                        isNight={isNightAtTime(
                          h.heure,
                          secteur.daily[0]?.leverSoleil,
                          secteur.daily[0]?.coucherSoleil
                        )}
                        className="w-5 h-5"
                      />
                    </div>
                    <span className="font-display text-h2 font-extrabold text-nuit-ink leading-tight">
                      {h.temp}°
                    </span>
                    <span className="text-small text-nuit-soft truncate w-full mt-0.5">
                      {h.weather.label}
                    </span>
                    <span className="text-small font-display font-bold text-nuit-accent inline-flex items-center gap-1 mt-1">
                      <Droplets className="w-3.5 h-3.5" aria-hidden /> {h.pluieProb}%
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 4b. Tendance sur 7 jours */}
            <section className="rounded-card bg-nuit-surface border border-white/15 p-6 shadow-card">
              <h2 className="font-display text-h2 font-bold text-nuit-ink mb-4 flex items-center gap-2">
                <CloudRain className="w-5 h-5 text-nuit-accent shrink-0" aria-hidden />
                <span>Tendance sur 7 jours — {secteur.nom}</span>
              </h2>

              <div className="divide-y divide-white/15">
                {secteur.daily.map((d, idx) => (
                  <div
                    key={d.date}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-body"
                  >
                    <div className="w-32 font-display font-bold text-nuit-ink capitalize">
                      {formatDayFr(d.date, idx)}
                    </div>
                    <div className="flex-1 min-w-[150px] text-nuit-ink font-semibold flex items-center gap-2.5">
                      <span className="p-1.5 rounded-control bg-nuit border border-white/15 shrink-0">
                        <WeatherIcon
                          icon={d.weather.icon}
                          label={d.weather.label}
                          className="w-4 h-4"
                        />
                      </span>
                      <span>{d.weather.label}</span>
                    </div>
                    <div className="flex items-center gap-4 text-small font-semibold text-nuit-soft">
                      <span className="inline-flex items-center gap-1 text-nuit-accent">
                        <Droplets className="w-4 h-4" aria-hidden /> {d.pluieProb}% ({d.pluieMm} mm)
                      </span>
                      <span className="inline-flex items-center gap-1 text-nuit-ink">
                        <Wind className="w-4 h-4 text-nuit-accent" aria-hidden /> {d.rafalesMax} km/h
                      </span>
                    </div>
                    <div className="w-24 text-right font-display font-extrabold">
                      <span className="text-nuit-soft mr-2">{d.tempMin}°</span>
                      <span className="text-nuit-ink">{d.tempMax}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <BottomNav active="meteo" nuit />
    </div>
  );
}
