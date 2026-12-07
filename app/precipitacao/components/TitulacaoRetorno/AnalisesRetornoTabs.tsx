"use client";

import AnalysisTabs, { analysisPanelProps } from "@/components/AnalysisTabs";

import { useState } from "react";

import { formatarNumeroBR } from "@/lib/precipitacao/formatadores";

import type {
  ResultadoTitulacaoRetornoPrecipitacao,
} from "@/lib/precipitacao/tipos";

import DerivadasCurvaRetorno from "./DerivadasCurvaRetorno";

import ErroTitulacaoRetorno from "./ErroTitulacaoRetorno";

import SimulacaoTempoRealRetorno from "./SimulacaoTempoRealRetorno";

import MetodoVolhard from "./MetodoVolhard";

import SimulacaoCondicoesRetorno from "./SimulacaoCondicoesRetorno";

import AnaliseInterferentesRetorno from "./AnaliseInterferentesRetorno";

type AbaRetorno =
  | "derivadas"
  | "erro"
  | "tempo-real"
  | "metodos"
  | "simulacao"
  | "interferentes";

type AnalisesRetornoTabsProps = {
  resultado: ResultadoTitulacaoRetornoPrecipitacao;
};

type ConfiguracaoAbaRetorno = {
    id: AbaRetorno;
    titulo: string;
    descricao: string;
  };

  const abas: ConfiguracaoAbaRetorno[] = [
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
        "Consulte o princípio, as condições e os cuidados do método de Volhard.",
    },
    {
      id: "interferentes",
      titulo: "Interferentes",
      descricao:
        "Avalie espécies que podem consumir Ag⁺ ou SCN⁻.",
    },
    {
      id: "simulacao",
      titulo: "Efeito da concentração",
      descricao:
        "Avalie como alterações nas concentrações afetam a retrotitulação.",
    },
    {
      id: "erro",
      titulo: "Erro experimental",
      descricao:
        "Compare o volume experimental com o ponto final teórico da retrotitulação.",
    },
    {
      id: "tempo-real",
      titulo: "Tempo real",
      descricao:
        "Registre dados experimentais durante a retrotitulação.",
    },
  ];

export default function AnalisesRetornoTabs({
  resultado,
}: AnalisesRetornoTabsProps) {
  const [
    abaAtiva,
    setAbaAtiva,
  ] =
  useState<AbaRetorno>(
    "derivadas"
  );

  const configuracaoAbaAtiva =
    abas.find(
      (aba) =>
        aba.id === abaAtiva
    ) ?? abas[0];

  return (
    <section className="precipitacaoDirectAnalysisSection">
      <header className="precipitacaoDirectAnalysisHeader">
        <div>
          <span className="precipitacaoSectionLabel">
            Análises complementares
          </span>

          <h3>
            Explore a titulação por retorno
          </h3>

          <p>
            Consulte os dados da curva e
            ferramentas adicionais do método
            de Volhard sem sair da página.
          </p>
        </div>
      </header>

      <AnalysisTabs id="precipitacao-retorno" label="Análises da titulação por retorno" abas={abas} abaAtiva={abaAtiva} onChange={setAbaAtiva} />

      <div className="precipitacaoDirectTabPanel" {...analysisPanelProps("precipitacao-retorno", abaAtiva)}>
        <header className="precipitacaoDirectTabPanelHeader">
          <div>
            <span className="precipitacaoSectionLabel">
              Ferramenta selecionada
            </span>

            <h4>
              {
                configuracaoAbaAtiva.titulo
              }
            </h4>

            <p>
              {
                configuracaoAbaAtiva.descricao
              }
            </p>
          </div>

          <span className="precipitacaoWorkspaceBadge">
            Volhard
          </span>
        </header>

        <div className="precipitacaoDirectTabSummary">
          <article>
            <span>
              Precipitante em excesso
            </span>

            <strong>
              Ag⁺
            </strong>
          </article>

          <article>
            <span>
              Titulante de retorno
            </span>

            <strong>
              SCN⁻
            </strong>
          </article>

          <article>
            <span>
              Ponto final
            </span>

            <strong>
              {formatarNumeroBR(
                resultado
                  .volumeTitulanteRetorno,
                2
              )}{" "}
              mL
            </strong>
          </article>

          <article>
            <span>
              Precipitado do retorno
            </span>

            <strong>
              AgSCN
            </strong>
          </article>
        </div>

        {abaAtiva === "derivadas" ? (
                    <DerivadasCurvaRetorno
                      resultado={resultado}
                    />
                    ) : abaAtiva === "erro" ? (
                        <ErroTitulacaoRetorno
                          resultado={resultado}
                        />
                        ) : abaAtiva === "tempo-real" ? (
                            <SimulacaoTempoRealRetorno
                              resultado={resultado}
                            />
                            ) : abaAtiva === "metodos" ? (
                                <MetodoVolhard
                                  resultado={resultado}
                                />
                                ) : abaAtiva === "simulacao" ? (
                                    <SimulacaoCondicoesRetorno
                                      resultado={resultado}
                                    />
                                  ) : abaAtiva === "interferentes" ? (
                                    <AnaliseInterferentesRetorno
                                      resultado={resultado}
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
              {
                configuracaoAbaAtiva.titulo
              }
            </h5>

            <p>
              Esta ferramenta será
              integrada aos dados da
              retrotitulação de Volhard
              nas próximas etapas.
            </p>
          </section>
        )}
      </div>
    </section>
  );
}