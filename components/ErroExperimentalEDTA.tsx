"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

import {
  calcularErroExperimentalEDTA,
  calcularPontoCurvaEDTA,
  formatarNumeroBR,
  gerarCurvaEDTA,
} from "../lib/curvaEdta";
import type {
  CurvaEDTA,
  ResultadoAvaliacaoEDTA,
} from "../lib/curvaEdta";
import { converterEntradaDecimalEDTA } from "../lib/validacaoComplexometria";
import { formatarFormulaQuimica } from "./formatarFormulaQuimica";
import { CurvaEdtaChart } from "./CurvaEdtaChart";

type ErroExperimentalEDTAProps = {
  resultado: ResultadoAvaliacaoEDTA;
  curva: CurvaEDTA;
};

function formatarComSinal(valor: number, casas = 3): string {
  return `${valor > 0 ? "+" : ""}${formatarNumeroBR(valor, casas)}`;
}

export default function ErroExperimentalEDTA({
  resultado,
  curva,
}: ErroExperimentalEDTAProps) {
  const volumePE = resultado.volumePE ?? curva.volumePE ?? 0;
  const volumeMaximoBureta =
    Number(resultado.entradas.volBureta) || curva.volumeMaximo;
  const curvaErroExperimental = useMemo(
    () =>
      gerarCurvaEDTA(resultado, {
        passo: curva.passo,
        volumeMaximo: volumeMaximoBureta,
      }),
    [resultado, curva.passo, volumeMaximoBureta]
  );

  const [volumeExperimentalDigitado, setVolumeExperimentalDigitado] =
    useState(formatarNumeroBR(volumePE, 2));
  const [volumeExperimental, setVolumeExperimental] = useState(volumePE);
  const [toleranciaDigitada, setToleranciaDigitada] = useState("0,10");
  const [tolerancia, setTolerancia] = useState(0.1);
  const [erroEntrada, setErroEntrada] = useState("");

  useEffect(() => {
    const novoVolumePE = resultado.volumePE ?? curva.volumePE ?? 0;
    setVolumeExperimental(novoVolumePE);
    setVolumeExperimentalDigitado(formatarNumeroBR(novoVolumePE, 2));
    setToleranciaDigitada("0,10");
    setTolerancia(0.1);
    setErroEntrada("");
  }, [resultado, curva]);

  const analiseErro = useMemo(() => {
    if (volumePE <= 0) return null;

    return calcularErroExperimentalEDTA(
      volumePE,
      volumeExperimental,
      tolerancia
    );
  }, [volumePE, volumeExperimental, tolerancia]);

  const pontoExperimental = useMemo(
    () => calcularPontoCurvaEDTA(resultado, volumeExperimental),
    [resultado, volumeExperimental]
  );

  function analisarErroExperimental(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const volumeNumerico = converterEntradaDecimalEDTA(
      volumeExperimentalDigitado
    );
    const toleranciaNumerica = converterEntradaDecimalEDTA(
      toleranciaDigitada
    );

    if (volumeNumerico === null || volumeNumerico < 0) {
      setErroEntrada("Informe um volume experimental válido e não negativo.");
      return;
    }

    if (volumeNumerico > volumeMaximoBureta + 1e-9) {
      setErroEntrada(
        `O volume experimental não pode exceder a capacidade informada da bureta (${formatarNumeroBR(
          volumeMaximoBureta,
          2
        )} mL).`
      );
      return;
    }

    if (toleranciaNumerica === null || toleranciaNumerica < 0) {
      setErroEntrada("Informe uma tolerância percentual válida e não negativa.");
      return;
    }

    setVolumeExperimental(volumeNumerico);
    setTolerancia(toleranciaNumerica);
    setErroEntrada("");
  }

  function usarVolumeTeorico() {
    setVolumeExperimental(volumePE);
    setVolumeExperimentalDigitado(formatarNumeroBR(volumePE, 2));
    setErroEntrada("");
  }

  if (volumePE <= 0 || !analiseErro) {
    return (
      <section className="precipitacaoErrorExpanded">
        <header className="precipitacaoErrorExpandedIntro">
          <div>
            <span className="precipitacaoSectionLabel">Erro experimental</span>
            <h5>Não foi possível calcular o erro experimental</h5>
            <p>
              Avalie novamente o sistema e confira se o volume de equivalência
              foi calculado corretamente.
            </p>
          </div>
        </header>
      </section>
    );
  }

  const coincideComPE = analiseErro.erroAbsolutoModulo < 0.005;
  const antesDoPE = analiseErro.erroAbsoluto < 0;
  const classificacao = coincideComPE
    ? "Coincidente com o ponto de equivalência"
    : antesDoPE
      ? "Volume experimental abaixo do PE"
      : "Volume experimental acima do PE";

  const impactoAnalitico = coincideComPE
    ? "Sem tendência relevante de desvio volumétrico"
    : antesDoPE
      ? "Tendência de subestimação do teor do metal"
      : "Tendência de superestimação do teor do metal";

  const interpretacaoQuimica = coincideComPE
    ? "O volume experimental coincide com o volume estequiométrico dentro da precisão adotada. A quantidade de EDTA adicionada está próxima da proporção 1:1 necessária para complexar o metal."
    : antesDoPE
      ? "A titulação foi interrompida antes do ponto de equivalência. A quantidade de EDTA adicionada ainda não é suficiente para complexar todo o metal; permanece metal não complexado na solução."
      : "O ponto de equivalência foi ultrapassado. Todo o metal já foi complexado estequiometricamente e há EDTA em excesso na solução.";

  const interpretacaoAnalitica = coincideComPE
    ? "O volume observado está dentro da tolerância informada em relação ao volume teórico, sem tendência volumétrica relevante para o resultado analítico."
    : antesDoPE
      ? "Como foi utilizado menos EDTA que o necessário para atingir a equivalência, o cálculo do teor do metal baseado diretamente nesse volume tende a apresentar resultado abaixo do valor teórico."
      : "Como foi utilizado mais EDTA que o necessário para atingir a equivalência, o cálculo do teor do metal baseado diretamente nesse volume tende a apresentar resultado acima do valor teórico.";

  return (
    <section className="precipitacaoErrorExpanded">
      <header className="precipitacaoErrorExpandedIntro">
        <div>
          <span className="precipitacaoSectionLabel">Avaliação experimental</span>
          <h5>Erro experimental e impacto analítico</h5>
          <p>
            Compare o volume de EDTA observado experimentalmente com o volume
            teórico de equivalência, avalie a composição da solução nesse ponto
            e estime a tendência de desvio no resultado analítico.
          </p>
        </div>
      </header>

      <section className="precipitacaoErrorContext">
        <div className="precipitacaoErrorContextHeading">
          <span className="precipitacaoSectionLabel">Contexto da análise</span>
          <h6>Sistema complexométrico avaliado</h6>
        </div>

        <div className="precipitacaoErrorContextGrid">
          <article>
            <span>Metal analisado</span>
            <strong>{formatarFormulaQuimica(resultado.metalPrincipal.metal)}</strong>
          </article>
          <article>
            <span>Complexo formado</span>
            <strong>{formatarFormulaQuimica(resultado.metalPrincipal.complexo)}</strong>
          </article>
          <article>
            <span className="preservarNotacaoQuimica">pH</span>
            <strong>{formatarNumeroBR(resultado.entradas.pH, 2)}</strong>
          </article>
          <article>
            <span>PE teórico</span>
            <strong>{formatarNumeroBR(volumePE, 2)} mL</strong>
          </article>
          <article>
            <span>Capacidade da bureta</span>
            <strong>{formatarNumeroBR(volumeMaximoBureta, 2)} mL</strong>
          </article>
        </div>
      </section>

      <div className="precipitacaoErrorWorkspace">
        <aside className="precipitacaoErrorControls">
          <span className="precipitacaoSectionLabel">Determinação experimental</span>
          <h6>Informe o volume observado</h6>
          <p>
            Digite o volume de EDTA correspondente ao ponto final observado
            durante a titulação.
          </p>

          <form
            className="precipitacaoErrorForm"
            onSubmit={analisarErroExperimental}
          >
            <label htmlFor="volumeExperimentalEDTA">
              Volume experimental
            </label>
            <div className="precipitacaoErrorInputGroup">
              <input
                id="volumeExperimentalEDTA"
                type="text"
                inputMode="decimal"
                value={volumeExperimentalDigitado}
                onChange={(event) => {
                  setVolumeExperimentalDigitado(event.target.value);
                  setErroEntrada("");
                }}
              />
              <span>mL</span>
            </div>

            <label htmlFor="toleranciaExperimentalEDTA">
              Tolerância aceita
            </label>
            <div className="precipitacaoErrorInputGroup">
              <input
                id="toleranciaExperimentalEDTA"
                type="text"
                inputMode="decimal"
                value={toleranciaDigitada}
                onChange={(event) => {
                  setToleranciaDigitada(event.target.value);
                  setErroEntrada("");
                }}
              />
              <span>%</span>
            </div>

            {erroEntrada && (
              <p className="precipitacaoErrorInputMessage" role="alert">
                {erroEntrada}
              </p>
            )}

            <button
              type="submit"
              className="precipitacaoErrorPrimaryButton"
            >
              Analisar erro experimental
            </button>
          </form>

          <button
            type="button"
            className="precipitacaoErrorSecondaryButton"
            onClick={usarVolumeTeorico}
          >
            Usar volume teórico
          </button>

          <div className="precipitacaoErrorControlReference">
            <span>Intervalo permitido da bureta</span>
            <strong>0 a {formatarNumeroBR(volumeMaximoBureta, 2)} mL</strong>
          </div>
        </aside>

        <div className="precipitacaoErrorGraphCard">
          <header>
            <div>
              <span className="precipitacaoSectionLabel">Comparação visual</span>
              <h6>Volume experimental × ponto de equivalência</h6>
              <p>
                A faixa sombreada destaca a diferença entre o ponto de
                equivalência teórico e o volume experimental informado.
              </p>
            </div>
          </header>

          <CurvaEdtaChart
            curva={curvaErroExperimental}
            pontoConsulta={pontoExperimental}
            pontoConsultaLabel="Ponto experimental"
            titulo="Curva pM × volume de EDTA"
            descricao="Comparação entre o ponto teórico e o volume observado"
            metalPrincipalLabel={formatarFormulaQuimica(resultado.metalPrincipal.metal)}
            destacarIntervaloPEConsulta
          />

          <footer>
            <span>
              PE: <strong>{formatarNumeroBR(volumePE, 2)} mL</strong>
            </span>
            <span>
              Experimental:{" "}
              <strong>{formatarNumeroBR(volumeExperimental, 2)} mL</strong>
            </span>
            <span>
              ΔV: <strong>{formatarComSinal(analiseErro.erroAbsoluto)} mL</strong>
            </span>
          </footer>
        </div>
      </div>

      <section className="precipitacaoErrorMetrics">
        <article>
          <span>PE teórico</span>
          <strong>{formatarNumeroBR(volumePE, 3)} mL</strong>
          <small>Calculado pela estequiometria 1:1</small>
        </article>
        <article>
          <span>Volume experimental</span>
          <strong>{formatarNumeroBR(volumeExperimental, 3)} mL</strong>
          <small>Informado pelo usuário</small>
        </article>
        <article>
          <span>Erro absoluto</span>
          <strong>{formatarNumeroBR(analiseErro.erroAbsolutoModulo, 3)} mL</strong>
          <small>
            Desvio assinado (ΔV): {formatarComSinal(analiseErro.erroAbsoluto)} mL
          </small>
        </article>
        <article>
          <span>Erro relativo</span>
          <strong>{formatarNumeroBR(analiseErro.erroRelativoModulo, 4)}%</strong>
          <small>
            Desvio relativo assinado: {formatarComSinal(analiseErro.erroRelativo, 4)}%
          </small>
        </article>
        <article>
          <span>Impacto analítico</span>
          <strong>{impactoAnalitico}</strong>
          <small>Tendência sobre o teor calculado</small>
        </article>
        <article>
          <span>Tolerância</span>
          <strong>
            {analiseErro.dentroTolerancia ? "Dentro da faixa" : "Fora da faixa"}
          </strong>
          <small>Limite de ±{formatarNumeroBR(tolerancia, 2)}%</small>
        </article>
      </section>

      <div className="precipitacaoErrorInterpretationGrid">
        <section className="precipitacaoErrorChemicalState">
          <span className="precipitacaoSectionLabel">Estado químico</span>
          <h6>{classificacao}</h6>
          <div className="precipitacaoErrorChemicalValues">
            <article>
              <span className="preservarNotacaoQuimica">pM no volume experimental</span>
              <strong>
                {pontoExperimental?.pM !== null && pontoExperimental?.pM !== undefined
                  ? formatarNumeroBR(pontoExperimental.pM, 4)
                  : "Não calculado"}
              </strong>
            </article>
            <article>
              <span>Metal complexado</span>
              <strong>
                {pontoExperimental
                  ? `${formatarNumeroBR(pontoExperimental.percentualComplexado, 3)}%`
                  : "Não calculado"}
              </strong>
            </article>
            <article>
              <span>Metal livre</span>
              <strong>
                {pontoExperimental
                  ? `${formatarNumeroBR(pontoExperimental.metalLivre, 6)} mol L⁻¹`
                  : "Não calculado"}
              </strong>
            </article>
            <article>
              <span>EDTA livre</span>
              <strong>
                {pontoExperimental
                  ? `${formatarNumeroBR(pontoExperimental.edtaLivre, 6)} mol L⁻¹`
                  : "Não calculado"}
              </strong>
            </article>
          </div>
          <div className="precipitacaoErrorChemicalExplanation">
            <strong>Interpretação química</strong>
            <p>{interpretacaoQuimica}</p>
          </div>
        </section>

        <section className="precipitacaoErrorAnalyticalImpact">
          <span className="precipitacaoSectionLabel">Interpretação analítica</span>
          <h6>Consequência do desvio volumétrico</h6>
          <p>{interpretacaoAnalitica}</p>
          <div className="precipitacaoErrorImpactMain">
            <span>Desvio relativo absoluto</span>
            <strong>{formatarNumeroBR(analiseErro.erroRelativoModulo, 4)}%</strong>
            <small>
              Comparado ao volume teórico de equivalência de EDTA.
            </small>
          </div>
          <div
            className={`precipitacaoErrorToleranceDiagnosis ${
              analiseErro.dentroTolerancia
                ? "precipitacaoErrorToleranceDiagnosisOk"
                : "precipitacaoErrorToleranceDiagnosisAlert"
            }`}
          >
            <span>Diagnóstico da tolerância</span>
            <strong>
              {analiseErro.dentroTolerancia
                ? "O desvio está dentro da tolerância informada."
                : "O desvio ultrapassa a tolerância informada."}
            </strong>
          </div>
        </section>
      </div>

      <section className="precipitacaoErrorFinalDiagnosis">
        <div className="precipitacaoErrorFinalDiagnosisHeader">
          <div>
            <span className="precipitacaoSectionLabel">Conclusão da análise</span>
            <h6>{analiseErro.dentroTolerancia ? "Resultado dentro do critério" : "Resultado fora do critério"}</h6>
          </div>
          <span className="precipitacaoErrorFinalStatus">
            {analiseErro.dentroTolerancia ? "Aceitável" : "Revisar"}
          </span>
        </div>
        <p>
          O volume experimental apresentou erro relativo de{" "}
          {formatarComSinal(analiseErro.erroRelativo, 4)}%, com tolerância
          estabelecida em ±{formatarNumeroBR(tolerancia, 2)}%. {classificacao}.
        </p>
      </section>
    </section>
  );
}
