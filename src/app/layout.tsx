import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import AppHeader from "@/components/AppHeader";

export const metadata: Metadata = {
  title: {
    default: "Votre météo locale • Tout près ! dans la Somme",
    template: "%s • Tout près ! dans la Somme",
  },
  description:
    "Prévisions, créneaux secs, vigilances et conditions au fil de la journée",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fr"
      style={
        {
          "--font-nunito": "'Nunito', sans-serif",
          "--font-inter": "'Inter', sans-serif",
        } as React.CSSProperties
      }
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Nunito:wght@700;800&display=swap"
        />
      </head>
      <body className="min-h-screen bg-sable pb-24 font-sans text-body text-ink antialiased">
        <AppHeader active="meteo" showBackToPortal={true} />
        {children}
      </body>
    </html>
  );
}
