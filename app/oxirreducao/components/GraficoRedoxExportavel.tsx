"use client";

import { useRef, useState, type ReactNode } from "react";
import { exportarGraficoPng } from "./exportarGraficoPng";

type Props = {
  className: string;
  nomeArquivo: string;
  children: ReactNode;
};

/** Usa a mesma apresentação do botão PNG da precipitação. */
export default function GraficoRedoxExportavel({ className, nomeArquivo, children }: Props) {
  const painel = useRef<HTMLDivElement>(null);
  const [baixando, setBaixando] = useState(false);
  const [erro, setErro] = useState("");

  async function baixar() {
    const svg = painel.current?.querySelector<SVGSVGElement>("svg[viewBox]");
    if (!svg || baixando) return;
    setBaixando(true);
    setErro("");
    try {
      const legendaInterna = painel.current?.querySelector<HTMLElement>(
        ".oxirreducaoMarkerLegend, .oxirreducaoDerivativeLegend"
      );
      const legendaExterna = painel.current?.nextElementSibling;
      const legenda = legendaInterna ?? (legendaExterna instanceof HTMLElement &&
        legendaExterna.matches(".chartLegend") ? legendaExterna : null);
      await exportarGraficoPng(svg, nomeArquivo, legenda);
    } catch {
      setErro("Não foi possível baixar o gráfico. Tente novamente.");
    } finally {
      setBaixando(false);
    }
  }

  return (
    <div className={className} ref={painel}>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
        <button
          type="button"
          className="precipitacaoDerivativeDownloadButton"
          onClick={baixar}
          disabled={baixando}
          aria-label={`Baixar gráfico PNG: ${nomeArquivo}`}
        >
          {baixando ? "Gerando PNG…" : "Baixar PNG"}
        </button>
      </div>
      {erro && <p role="alert" className="oxirreducaoError">{erro}</p>}
      {children}
    </div>
  );
}
