import fs from "node:fs/promises";
import path from "node:path";

const SECTEURS_SOMME = [
  { id: "amiens", nom: "Amiens", zone: "Centre & Vallée de Somme", lat: 49.8941, lon: 2.2958, littoral: false },
  { id: "abbeville", nom: "Abbeville", zone: "Picardie Maritime", lat: 50.1058, lon: 1.8358, littoral: false },
  { id: "saint-valery", nom: "Saint-Valery-sur-Somme", zone: "Baie de Somme Sud", lat: 50.1883, lon: 1.6297, littoral: true },
  { id: "rue", nom: "Rue & Le Crotoy", zone: "Marquenterre & Baie Nord", lat: 50.2725, lon: 1.6681, littoral: true },
  { id: "friville", nom: "Friville-Escarbotin & Ault", zone: "Vimeu & Falaises", lat: 50.0906, lon: 1.5494, littoral: true },
  { id: "albert", nom: "Albert", zone: "Pays du Coquelicot", lat: 50.0022, lon: 2.6525, littoral: false },
  { id: "peronne", nom: "Péronne", zone: "Haute Somme", lat: 49.9297, lon: 2.9364, littoral: false },
  { id: "roye", nom: "Roye", zone: "Santerre Est", lat: 49.6989, lon: 2.7908, littoral: false },
  { id: "montdidier", nom: "Montdidier", zone: "Santerre Sud", lat: 49.6481, lon: 2.5697, littoral: false },
  { id: "doullens", nom: "Doullens", zone: "Vallée de l'Authie", lat: 50.1567, lon: 2.3408, littoral: false },
];

function decodeWeatherCode(code) {
  if (code === 0) return { label: "Ciel dégagé", icon: "sun" };
  if (code === 1 || code === 2) return { label: "Éclaircies", icon: "partly-cloudy" };
  if (code === 3) return { label: "Couvert", icon: "cloud" };
  if (code === 45 || code === 48) return { label: "Brouillard", icon: "fog" };
  if ([51, 53, 55, 56, 57].includes(code)) return { label: "Bruine", icon: "drizzle" };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: "Pluie / Averses", icon: "rain" };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: "Neige", icon: "snow" };
  if ([95, 96, 99].includes(code)) return { label: "Orages", icon: "storm" };
  return { label: "Variable", icon: "partly-cloudy" };
}

function directionVent(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  return dirs[Math.round(deg / 45) % 8];
}

function qualiteAirLabel(aqi) {
  if (aqi <= 20) return { niveau: "Bon", couleur: "emerald" };
  if (aqi <= 40) return { niveau: "Correct", couleur: "teal" };
  if (aqi <= 60) return { niveau: "Moyen", couleur: "amber" };
  if (aqi <= 80) return { niveau: "Dégradé", couleur: "orange" };
  return { niveau: "Mauvais", couleur: "red" };
}

function calculerCreneauxSecs(hourlyTimes, hourlyPrecipProb, hourlyPrecip, hourlyCode) {
  const slots = [];
  let start = null;

  // On analyse les 24 prochaines heures (indices 0 à 23)
  for (let i = 0; i < Math.min(24, hourlyTimes.length); i++) {
    const heure = Number(hourlyTimes[i].slice(11, 13));
    const isDayWindow = heure >= 7 && heure <= 21;
    const isDry = (hourlyPrecip[i] ?? 0) < 0.2 && (hourlyPrecipProb[i] ?? 0) < 35 && ![95, 96, 99].includes(hourlyCode[i]);

    if (isDayWindow && isDry) {
      if (start === null) start = hourlyTimes[i].slice(11, 16);
    } else if (start !== null) {
      slots.push(`${start} – ${hourlyTimes[i].slice(11, 16)}`);
      start = null;
    }
  }
  if (start !== null) {
    slots.push(`${start} – 22:00`);
  }
  return slots.slice(0, 3);
}

async function main() {
  const lats = SECTEURS_SOMME.map((s) => s.lat).join(",");
  const lons = SECTEURS_SOMME.map((s) => s.lon).join(",");

  const meteoUrl =
    `https://api.open-meteo.com/v1/meteofrance?latitude=${lats}&longitude=${lons}` +
    `&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m` +
    `&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset,uv_index_max` +
    `&timezone=Europe%2FParis&forecast_days=7`;

  const airUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}` +
    `&current=european_aqi,pm10,pm2_5,nitrogen_dioxide,ozone` +
    `&timezone=Europe%2FParis`;

  const [meteoRes, airRes] = await Promise.all([fetch(meteoUrl), fetch(airUrl)]);

  if (!meteoRes.ok) {
    throw new Error(`Erreur Open-Meteo (${meteoRes.status})`);
  }

  const meteoJson = await meteoRes.json();
  const airJson = airRes.ok ? await airRes.json() : [];

  const meteoList = Array.isArray(meteoJson) ? meteoJson : [meteoJson];
  const airList = Array.isArray(airJson) ? airJson : [airJson];

  const vigilances = [];
  let maxRafaleDept = 0;
  let secteurMaxRafale = "";
  let minTempDept = 99;
  let maxPluieDept = 0;

  const secteurs = SECTEURS_SOMME.map((sec, idx) => {
    const m = meteoList[idx];
    const a = airList[idx];

    const cur = m.current;
    const weather = decodeWeatherCode(cur.weather_code);
    const rafales = Math.round(cur.wind_gusts_10m ?? cur.wind_speed_10m ?? 0);
    const vent = Math.round(cur.wind_speed_10m ?? 0);

    if (rafales > maxRafaleDept) {
      maxRafaleDept = rafales;
      secteurMaxRafale = sec.nom;
    }

    const daily = m.daily.time.map((date, dIdx) => {
      const tMin = Math.round(m.daily.temperature_2m_min[dIdx]);
      const tMax = Math.round(m.daily.temperature_2m_max[dIdx]);
      const pluie = Number((m.daily.precipitation_sum[dIdx] ?? 0).toFixed(1));
      const rafMax = Math.round(m.daily.wind_gusts_10m_max[dIdx] ?? 0);

      if (dIdx === 0) {
        if (tMin < minTempDept) minTempDept = tMin;
        if (pluie > maxPluieDept) maxPluieDept = pluie;
      }

      return {
        date,
        weather: decodeWeatherCode(m.daily.weather_code[dIdx]),
        tempMin: tMin,
        tempMax: tMax,
        pluieMm: pluie,
        pluieProb: Math.round(m.daily.precipitation_probability_max[dIdx] ?? 0),
        ventMax: Math.round(m.daily.wind_speed_10m_max[dIdx] ?? 0),
        rafalesMax: rafMax,
        uvMax: Number((m.daily.uv_index_max?.[dIdx] ?? 0).toFixed(1)),
        leverSoleil: m.daily.sunrise?.[dIdx]?.slice(11, 16) ?? "",
        coucherSoleil: m.daily.sunset?.[dIdx]?.slice(11, 16) ?? "",
      };
    });

    const hourly = m.hourly.time.slice(0, 24).map((t, hIdx) => ({
      heure: t.slice(11, 16),
      temp: Math.round(m.hourly.temperature_2m[hIdx]),
      pluieProb: Math.round(m.hourly.precipitation_probability[hIdx] ?? 0),
      pluieMm: Number((m.hourly.precipitation[hIdx] ?? 0).toFixed(1)),
      rafales: Math.round(m.hourly.wind_gusts_10m[hIdx] ?? 0),
      weather: decodeWeatherCode(m.hourly.weather_code[hIdx]),
    }));

    const creneauxSecs = calculerCreneauxSecs(
      m.hourly.time,
      m.hourly.precipitation_probability,
      m.hourly.precipitation,
      m.hourly.weather_code
    );

    const aqi = Math.round(a?.current?.european_aqi ?? 25);

    return {
      ...sec,
      actuel: {
        temp: Math.round(cur.temperature_2m),
        ressenti: Math.round(cur.apparent_temperature),
        pluieMm: Number((cur.precipitation ?? 0).toFixed(1)),
        ventKmh: vent,
        rafalesKmh: rafales,
        direction: directionVent(cur.wind_direction_10m ?? 0),
        weather,
      },
      air: {
        aqi,
        ...qualiteAirLabel(aqi),
        pm10: Math.round(a?.current?.pm10 ?? 0),
        pm25: Math.round(a?.current?.pm2_5 ?? 0),
      },
      creneauxSecs,
      hourly,
      daily,
    };
  });

  if (maxRafaleDept >= 65) {
    vigilances.push({
      niveau: maxRafaleDept >= 85 ? "orange" : "jaune",
      titre: `Rafales de vent jusqu'à ${maxRafaleDept} km/h (${secteurMaxRafale})`,
      conseil: "Prudence sur le littoral de la Baie de Somme, les falaises du Vimeu et les axes exposés.",
    });
  }
  if (minTempDept <= 0) {
    vigilances.push({
      niveau: minTempDept <= -4 ? "orange" : "jaune",
      titre: `Risque de gel matinal (${minTempDept}°C relevés)`,
      conseil: "Attention aux plaques de givre ou verglas localisé en vallée et en campagne au lever du jour.",
    });
  }
  if (maxPluieDept >= 15) {
    vigilances.push({
      niveau: maxPluieDept >= 30 ? "orange" : "jaune",
      titre: `Cumuls de pluie marqués (jusqu'à ${maxPluieDept} mm)`,
      conseil: "Privilégiez les activités abritées ou consultez le Plan B météo de Sortir dans la Somme.",
    });
  }
  if (vigilances.length === 0) {
    vigilances.push({
      niveau: "vert",
      titre: "Conditions calmes sur l'ensemble du département",
      conseil: "Aucun phénomène météorologique marquant signalé sur les 10 secteurs de la Somme.",
    });
  }

  const output = {
    updatedAt: new Date().toISOString(),
    source: "Open Data Météo-France (AROME/ARPEGE) & Copernicus CAMS via Open-Meteo",
    departement: {
      code: "80",
      nom: "Somme",
      maxRafaleDept,
      secteurMaxRafale,
      minTempDept,
      maxPluieDept,
      vigilances,
    },
    secteurs,
  };

  const outDir = path.join(process.cwd(), "public", "data");
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, "meteo-somme.json"), JSON.stringify(output, null, 2), "utf8");
  console.log("Fichier public/data/meteo-somme.json généré avec succès.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
