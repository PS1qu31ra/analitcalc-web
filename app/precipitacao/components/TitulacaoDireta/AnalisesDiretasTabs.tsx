"use client";

import AnalysisTabs, { analysisPanelProps } from "@/components/AnalysisTabs";

import { useState } from "react";

import { formatarNumeroBR } from "@/lib/precipitacao/formatadores";

import type {
  ConfiguracaoAnalitoDireto,
} from "@/lib/precipitacao/metodosDiretos";

import type {
  ResultadoTitulacaoDiretaPrecipitacao,
} from "@/lib/precipitacao/tipos";

import DerivadasCurva from "./DerivadasCurva";

import ErroTitulacao from "./ErroTitulacao";

import SimulacaoTempoReal from "./SimulacaoTempoReal";

import ComparacaoMetodos from "./ComparacaoMetodos";

import SimulacaoCondicoes from "./SimulacaoCondicoes";

import AnaliseInterferentes from "./AnaliseInterferentes";

type AbaDireta =
  | "derivadas"
  | "erro"
  | "tempo-real"
  | "metodos"
  | "simulacao"
  | "interferentes";

type AnalisesDiretasTabsProps = {
  resultado: ResultadoTitulacaoDiretaPrecipitacao;
  analito: ConfiguracaoAnalitoDireto;
};

type ConfiguracaoAba = {
  id: AbaDireta;
  titulo: string;
  descricao: string;
};

const abas: ConfiguracaoAba[] = [
  {
    id: "derivadas",
    titulo: "Derivadas",
    descricao:
      "Analise a primeira e a segunda derivadas da curva.",
  },
  {
    id: "metodos",
    titulo: "Métodos",
    descricao:
      "Compare os métodos de Mohr e Fajans.",
  },
  {
    id: "interferentes",
    titulo: "Interferentes",
    descricao:
      "Avalie precipitados concorrentes e seletividade.",
  },
  {
    id: "simulacao",
    titulo: "Efeito da concentração",
    descricao:
      "Avalie como alterações nas concentrações afetam a titulação.",
  },
  {
    id: "erro",
    titulo: "Erro experimental",
    descricao:
      "Compare o volume experimental com o ponto de equivalência teórico.",
  },
  {
    id: "tempo-real",
    titulo: "Tempo real",
    descricao:
      "Registre dados experimentais durante a titulação.",
  },
];

export default function AnalisesDiretasTabs({
  resultado,
  analito,
}: AnalisesDiretasTabsProps) {
  const [abaAtiva, setAbaAtiva] =
  useState<AbaDireta>("derivadas");

  const formulaAnalito =
    resultado.especieAnalito === "cation"
      ? resultado.sal.cation.formulaExibicao
      : resultado.sal.anion.formulaExibicao;

  const formulaTitulante =
    resultado.especieTitulante === "cation"
      ? resultado.sal.cation.formulaExibicao
      : resultado.sal.anion.formulaExibicao;

  const configuracaoAbaAtiva =
    abas.find(
      (aba) => aba.id === abaAtiva
    ) ?? abas[0];

  return (
    <section className="precipitacaoDirectAnalysisSection">
      <header className="precipitacaoDirectAnalysisHeader">
        <div>
          <span className="precipitacaoSectionLabel">
            Análises complementares
          </span>

          <h3>
            Explore a titulação direta
          </h3>

          <p>
            Consulte dados, métodos e ferramentas
            adicionais sem sair da página de
            resultados.
          </p>
        </div>
      </header>

      <AnalysisTabs id="precipitacao-direta" label="Análises da titulação direta" abas={abas} abaAtiva={abaAtiva} onChange={setAbaAtiva} />

      <div className="precipitacaoDirectTabPanel" {...analysisPanelProps("precipitacao-direta", abaAtiva)}>
        <header className="precipitacaoDirectTabPanelHeader">
          <div>
            <span className="precipitacaoSectionLabel">
              Ferramenta selecionada
            </span>

            <h4>
              {configuracaoAbaAtiva.titulo}
            </h4>

            <p>
              {configuracaoAbaAtiva.descricao}
            </p>
          </div>

          <span className="precipitacaoWorkspaceBadge">
          {analito.formulaExibicao}
          </span>
        </header>

        <div className="precipitacaoDirectTabSummary">
          <article>
            <span>Analito</span>
            <strong>
              {formulaAnalito}
            </strong>
          </article>

          <article>
            <span>Titulante</span>
            <strong>
              {formulaTitulante}
            </strong>
          </article>

          <article>
            <span>Ponto de equivalência</span>
            <strong>
              {formatarNumeroBR(
                resultado.volumePE,
                2
              )}{" "}
              mL
            </strong>
          </article>

          <article>
            <span>Precipitado</span>
            <strong>
              {resultado.sal.formulaExibicao}
            </strong>
          </article>
        </div>

        {abaAtiva === "derivadas" ? (
                  <DerivadasCurva
                    resultado={resultado}
                    formulaTitulante={formulaTitulante}
                  />
                  ) : abaAtiva === "erro" ? (
                    <ErroTitulacao
                      resultado={resultado}
                      formulaAnalito={formulaAnalito}
                      formulaTitulante={formulaTitulante}
                    />
                    ) : abaAtiva === "tempo-real" ? (
                      <SimulacaoTempoReal
                        resultado={resultado}
                        formulaAnalito={formulaAnalito}
                        formulaTitulante={formulaTitulante}
                      />
                      ) : abaAtiva === "metodos" ? (
                        <ComparacaoMetodos
                          analito={analito}
                        />
                        ) : abaAtiva === "simulacao" ? (
                          <SimulacaoCondicoes
                            resultado={resultado}
                            formulaAnalito={formulaAnalito}
                            formulaTitulante={formulaTitulante}
                          />
                        ) : abaAtiva === "interferentes" ? (
                          <AnaliseInterferentes
                            resultado={resultado}
                            formulaAnalito={formulaAnalito}
                            formulaTitulante={formulaTitulante}
                          />
                        ) : (
          <section className="precipitacaoDirectTabDevelopment">
            <div className="precipitacaoDirectTabDevelopmentIcon">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M4 19V5" />
                <path d="M4 19h16" />
                <path d="m7 15 4-5 3 2 4-6" />
              </svg>
            </div>

            <span className="precipitacaoSectionLabel">
              Próxima implementação
            </span>

            <h5>
              {configuracaoAbaAtiva.titulo}
            </h5>

            <p>
              Esta área já está integrada aos dados da
              titulação atual. Os cálculos e controles
              específicos serão adicionados na próxima
              etapa.
            </p>
          </section>
        )}
      </div>
    </section>
  );
}