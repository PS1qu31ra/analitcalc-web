"use client";

import type { KeyboardEvent } from "react";

export type AnalysisTab<T extends string> = {
  id: T;
  titulo: string;
  disabled?: boolean;
};

type AnalysisTabsProps<T extends string> = {
  id: string;
  label: string;
  abas: readonly AnalysisTab<T>[];
  abaAtiva: T;
  onChange: (aba: T) => void;
};

/** Navegação compartilhada das ferramentas de análise. Não controla cálculos. */
export default function AnalysisTabs<T extends string>({
  id, label, abas, abaAtiva, onChange,
}: AnalysisTabsProps<T>) {
  function navegar(event: KeyboardEvent<HTMLButtonElement>, atual: T) {
    const disponiveis = abas.filter((aba) => !aba.disabled);
    const indice = disponiveis.findIndex((aba) => aba.id === atual);
    if (indice < 0 || disponiveis.length === 0) return;
    let destino: number;
    switch (event.key) {
      case "ArrowRight": destino = (indice + 1) % disponiveis.length; break;
      case "ArrowLeft": destino = (indice + disponiveis.length - 1) % disponiveis.length; break;
      case "Home": destino = 0; break;
      case "End": destino = disponiveis.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const proxima = disponiveis[destino];
    document.getElementById(`${id}-tab-${proxima.id}`)?.focus();
    onChange(proxima.id);
  }

  return (
    <nav className="analysisTabs" role="tablist" aria-label={label} aria-orientation="horizontal">
      {abas.map((aba) => {
        const ativa = aba.id === abaAtiva;
        return (
          <button
            key={aba.id}
            id={`${id}-tab-${aba.id}`}
            type="button"
            role="tab"
            aria-selected={ativa}
            aria-controls={`${id}-panel`}
            tabIndex={ativa && !aba.disabled ? 0 : -1}
            disabled={aba.disabled}
            className={`analysisTab${ativa ? " analysisTab--active" : ""}`}
            onClick={() => onChange(aba.id)}
            onKeyDown={(event) => navegar(event, aba.id)}
          >
            {aba.titulo}
            {aba.disabled && <small>Em breve</small>}
          </button>
        );
      })}
    </nav>
  );
}

/** A área de conteúdo acompanha a aba ativa sem remontar toda a seção. */
export function analysisPanelProps(id: string, aba: string) {
  return {
    id: `${id}-panel`,
    role: "tabpanel" as const,
    "aria-labelledby": `${id}-tab-${aba}`,
    tabIndex: 0,
  };
}
