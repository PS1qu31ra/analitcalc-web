import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, REFRESH_COOKIE, validateSession, loginUrl } from "../lib/sso";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";

import "./globals.css";
import { Header } from "../components/Header";
import { AnalitBotProvider } from "./contexts/AnalitBotContext";
import AnalitoMaintenanceFloating from "../components/AnalitoMaintenanceFloating";

export const metadata: Metadata = {
  title: "AnalitCalc",
  description: "Plataforma educacional para cálculos de Química Analítica com apoio inteligente.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // O middleware renova o ID token quando necessário usando o refresh token HttpOnly.
  if (!(await validateSession(cookies().get(COOKIE)?.value, cookies().get(REFRESH_COOKIE)?.value)).ok) redirect(loginUrl("/"));
  return (
    <html lang="pt-BR">
      <body>
        <AnalitBotProvider>
          <Header />
          {children}
        </AnalitBotProvider>
        <AnalitoMaintenanceFloating />
        <Analytics />
      </body>
    </html>
  );
}
