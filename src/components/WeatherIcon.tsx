"use client";

import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from "lucide-react";

interface WeatherIconProps {
  icon?: string;
  label?: string;
  className?: string;
}

export function WeatherIcon({ icon = "", label = "", className = "w-5 h-5" }: WeatherIconProps) {
  const key = `${icon} ${label}`.toLowerCase();

  if (key.includes("thunder") || key.includes("orage")) {
    return <CloudLightning className={`${className} text-amber-300`} />;
  }
  if (key.includes("snow") || key.includes("neige")) {
    return <CloudSnow className={`${className} text-sky-200`} />;
  }
  if (key.includes("rain") || key.includes("drizzle") || key.includes("pluie") || key.includes("bruine") || key.includes("averse")) {
    return <CloudRain className={`${className} text-[#31C6FF]`} />;
  }
  if (key.includes("fog") || key.includes("brouillard") || key.includes("brume")) {
    return <CloudFog className={`${className} text-slate-300`} />;
  }
  if (key.includes("partly") || key.includes("variable") || key.includes("éclaircie") || key.includes("peu nuageux")) {
    return <CloudSun className={`${className} text-[#E8CE91]`} />;
  }
  if (key.includes("clear") || key.includes("sun") || key.includes("soleil") || key.includes("dégagé")) {
    return <Sun className={`${className} text-[#C8A04A]`} />;
  }

  return <Cloud className={`${className} text-slate-200`} />;
}
