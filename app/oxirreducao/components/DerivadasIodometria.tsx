import ConsultaDerivadas from "@/components/ConsultaDerivadas";
import GraficoRedoxExportavel from "./GraficoRedoxExportavel";
import { formatarCientificoPtBr } from "@/lib/oxirreducao/formatacao";
import type {
  ResultadoDerivadasIodometria,
  SistemaIodometriaId,
} from "@/lib/oxirreducao/iodometria";

type Props = {
  sistema: SistemaIodometriaId;
  derivadas: ResultadoDerivadasIodometria;
  volumeEquivalenciaMl: number;
};

type PontoGrafico = {
  volumeMl: number;
  valor: number;
};

function formatarNumero(valor: number, casas = 3) {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  }).format(valor);
}

function formatarEixo(valor: number) {
  const absoluto = Math.abs(valor);
  if (absoluto !== 0 && (absoluto >= 1000 || absoluto < 0.001)) {
    return formatarCientificoPtBr(valor, 2);
  }
  if (absoluto >= 10) return formatarNumero(valor, 1);
  if (absoluto >= 1) return formatarNumero(valor, 2);
  return formatarNumero(valor, 3);
}

function GraficoDerivadaIodometria({
  pontos,
  tituloEixoY,
  volumeEquivalenciaMl,
  volumeDestaque = null,
  valorDestaque = null,
  centralizarEmZero = false,
  nomeArquivo,
}: {
  pontos: PontoGrafico[];
  tituloEixoY: string;
  volumeEquivalenciaMl: number;
  volumeDestaque?: number | null;
  valorDestaque?: number | null;
  centralizarEmZero?: boolean;
  nomeArquivo: string;
}) {
  const largura = 1000;
  const altura = 430;
  const margemEsquerda = 105;
  const margemDireita = 40;
  const margemSuperior = 42;
  const margemInferior = 78;
  const larguraUtil = largura - margemEsquerda - margemDireita;
  const alturaUtil = altura - margemSuperior - margemInferior;

  // Mesmo enquadramento usado na aba de derivadas da permanganatometria.
  const meiaJanela = Math.max(volumeEquivalenciaMl * 0.12, 1);
  const inicioJanela = Math.max(0, volumeEquivalenciaMl - meiaJanela);
  const fimJanela = volumeEquivalenciaMl + meiaJanela;
  const pontosJanela = pontos.filter(
    (ponto) =>
      ponto.volumeMl >= inicioJanela &&
      ponto.volumeMl <= fimJanela &&
      Number.isFinite(ponto.valor)
  );
  const pontosVisiveis = pontosJanela.length >= 3 ? pontosJanela : pontos;

  if (pontosVisiveis.length < 2) {
    return (
      <div className="oxirreducaoEmptyChart">
        Não existem pontos suficientes para gerar o gráfico.
      </div>
    );
  }

  const volumes = pontosVisiveis.map((ponto) => ponto.volumeMl);
  const valores = pontosVisiveis.map((ponto) => ponto.valor);
  const volumeMinimo = Math.min(...volumes);
  const volumeMaximo = Math.max(...volumes);
  const valorMinimoOriginal = Math.min(...valores);
  const valorMaximoOriginal = Math.max(...valores);

  let valorMinimo: number;
  let valorMaximo: number;

  if (centralizarEmZero) {
    const maximoAbsoluto = Math.max(
      Math.abs(valorMinimoOriginal),
      Math.abs(valorMaximoOriginal),
      1e-9
    );
    valorMinimo = -maximoAbsoluto * 1.1;
    valorMaximo = maximoAbsoluto * 1.1;
  } else {
    const amplitude = Math.max(
      valorMaximoOriginal - valorMinimoOriginal,
      Math.abs(valorMaximoOriginal) * 0.05,
      1e-9
    );
    valorMinimo =
      valorMinimoOriginal >= 0
        ? 0
        : valorMinimoOriginal - amplitude * 0.08;
    valorMaximo =
      Math.max(0, valorMaximoOriginal) + amplitude * 0.1;
  }

  const x = (volume: number) =>
    margemEsquerda +
    ((volume - volumeMinimo) /
      Math.max(volumeMaximo - volumeMinimo, 1e-12)) *
      larguraUtil;

  const y = (valor: number) =>
    margemSuperior +
    ((valorMaximo - valor) /
      Math.max(valorMaximo - valorMinimo, 1e-12)) *
      alturaUtil;

  const polyline = pontosVisiveis
    .map((ponto) => `${x(ponto.volumeMl)},${y(ponto.valor)}`)
    .join(" ");

  const marcacoesX = Array.from(
    { length: 6 },
    (_, indice) =>
      volumeMinimo + ((volumeMaximo - volumeMinimo) / 5) * indice
  );

  const marcacoesY = Array.from(
    { length: 6 },
    (_, indice) =>
      valorMinimo + ((valorMaximo - valorMinimo) / 5) * indice
  );

  const zeroDentro = valorMinimo <= 0 && valorMaximo >= 0;
  const peDentro =
    volumeEquivalenciaMl >= volumeMinimo &&
    volumeEquivalenciaMl <= volumeMaximo;
  const destaqueDentro =
    volumeDestaque !== null &&
    valorDestaque !== null &&
    volumeDestaque >= volumeMinimo &&
    volumeDestaque <= volumeMaximo &&
    valorDestaque >= valorMinimo &&
    valorDestaque <= valorMaximo;

  return (
    <GraficoRedoxExportavel className="oxirreducaoDerivativeChart" nomeArquivo={nomeArquivo}>
      <svg
        viewBox={`0 0 ${largura} ${altura}`}
        role="img"
        aria-label={tituloEixoY}
      >
        {marcacoesY.map((valor, indice) => (
          <g key={`y-${indice}`}>
            <line
              x1={margemEsquerda}
              x2={largura - margemDireita}
              y1={y(valor)}
              y2={y(valor)}
              className="oxirreducaoChartGrid"
            />
            <text
              x={margemEsquerda - 15}
              y={y(valor) + 5}
              textAnchor="end"
              className="oxirreducaoChartTick"
            >
              {formatarEixo(valor)}
            </text>
          </g>
        ))}

        {marcacoesX.map((volume, indice) => (
          <g key={`x-${indice}`}>
            <line
              x1={x(volume)}
              x2={x(volume)}
              y1={margemSuperior}
              y2={altura - margemInferior}
              className="oxirreducaoChartGrid"
            />
            <text
              x={x(volume)}
              y={altura - margemInferior + 28}
              textAnchor="middle"
              className="oxirreducaoChartTick"
            >
              {formatarNumero(volume, 2)}
            </text>
          </g>
        ))}

        {centralizarEmZero && zeroDentro && (
          <line
            x1={margemEsquerda}
            x2={largura - margemDireita}
            y1={y(0)}
            y2={y(0)}
            className="oxirreducaoDerivativeZero"
          />
        )}

        {peDentro && (
          <line
            x1={x(volumeEquivalenciaMl)}
            x2={x(volumeEquivalenciaMl)}
            y1={margemSuperior}
            y2={altura - margemInferior}
            className="oxirreducaoChartPELine"
          />
        )}

        {destaqueDentro && (
          <line
            x1={x(volumeDestaque as number)}
            x2={x(volumeDestaque as number)}
            y1={margemSuperior}
            y2={altura - margemInferior}
            className="oxirreducaoDerivativePFLine"
          />
        )}

        <polyline
          points={polyline}
          fill="none"
          className="oxirreducaoChartCurve"
        />

        {destaqueDentro && (
          <circle
            cx={x(volumeDestaque as number)}
            cy={y(valorDestaque as number)}
            r="5.5"
            className="oxirreducaoChartPEPoint"
          />
        )}

        <text
          x="22"
          y={margemSuperior + alturaUtil / 2}
          textAnchor="middle"
          transform={`rotate(-90 22 ${margemSuperior + alturaUtil / 2})`}
          className="oxirreducaoChartAxisLabel"
        >
          {tituloEixoY}
        </text>

        <text
          x={margemEsquerda + larguraUtil / 2}
          y={altura - 17}
          textAnchor="middle"
          className="oxirreducaoChartAxisLabel"
        >
          Volume de Na₂S₂O₃ (mL)
        </text>
      </svg>

      <div className="oxirreducaoDerivativeLegend">
        <span>
          <i className="oxirreducaoDerivativeLegendPE" />
          PE teórico (estequiométrico)
        </span>
        <span>
          <i className="oxirreducaoDerivativeLegendPF" />
          PEpot pela derivada
        </span>
      </div>
    </GraficoRedoxExportavel>
  );
}

export default function DerivadasIodometria({
  sistema,
  derivadas,
  volumeEquivalenciaMl,
}: Props) {
  const erroPrimeira =
    derivadas.volumePFPrimeiraDerivadaMl - volumeEquivalenciaMl;
  const erroSegunda =
    derivadas.volumePFSegundaDerivadaMl !== null
      ? derivadas.volumePFSegundaDerivadaMl - volumeEquivalenciaMl
      : null;

  const pontosPrimeira = derivadas.primeiraDerivada.map((ponto) => ({
    volumeMl: ponto.volumeMl,
    valor: ponto.primeiraDerivada,
  }));

  const pontosSegunda = derivadas.segundaDerivada.map((ponto) => ({
    volumeMl: ponto.volumeMl,
    valor: ponto.segundaDerivada,
  }));

  return (
    <section className="oxirreducaoTabPanel">
      <header className="oxirreducaoTabHeader">
        <span className="oxirreducaoSectionLabel">Derivadas</span>
        <h3>PE teórico × PEpot</h3>
        <p>
          O PE teórico é calculado pela estequiometria global da iodometria,
          considerando a geração de I₃⁻ e sua titulação com tiossulfato.
          O PEpot (ponto de equivalência potenciométrico) é estimado pela
          região de inflexão da curva potenciométrica calculada pelo modelo.
          Como o potencial diminui durante a titulação, a primeira derivada
          apresenta um vale negativo; a segunda derivada cruza zero nessa região.
        </p>
      </header>

      <div className="oxirreducaoDerivativeSummary">
        <article>
          <span>PE teórico (estequiométrico)</span>
          <strong>{formatarNumero(volumeEquivalenciaMl, 3)} mL</strong>
          <small>Determinado pela reação global</small>
        </article>
        <article>
          <span>PEpot — 1ª derivada</span>
          <strong>{formatarNumero(derivadas.volumePFPrimeiraDerivadaMl, 3)} mL</strong>
          <small>Vale de dE/dV</small>
        </article>
        <article>
          <span>Desvio — 1ª derivada</span>
          <strong>{formatarNumero(erroPrimeira, 4)} mL</strong>
          <small>PEpot₁ − PEteo</small>
        </article>
        <article>
          <span>PEpot — 2ª derivada</span>
          <strong>
            {derivadas.volumePFSegundaDerivadaMl !== null
              ? `${formatarNumero(derivadas.volumePFSegundaDerivadaMl, 3)} mL`
              : "Não localizado"}
          </strong>
          <small>
            {erroSegunda !== null
              ? `PEpot₂ − PEteo = ${formatarNumero(erroSegunda, 4)} mL`
              : "Sem cruzamento real por zero"}
          </small>
        </article>
        <article>
          <span>Extremo de dE/dV</span>
          <strong>{formatarNumero(derivadas.valorExtremoPrimeiraDerivada, 4)}</strong>
          <small>V/mL</small>
        </article>
      </div>

      <section className="oxirreducaoDerivativeSection">
        <header>
          <span>1ª derivada</span>
          <h4>ΔE / ΔV</h4>
          <p>
            O potencial diminui com a adição de tiossulfato. O PEpot é
            estimado pelo mínimo algébrico (vale) da primeira derivada.
          </p>
        </header>
        <GraficoDerivadaIodometria
          pontos={pontosPrimeira}
          tituloEixoY="ΔE/ΔV (V/mL)"
          nomeArquivo={`primeira-derivada-iodometria-${sistema}.png`}
          volumeEquivalenciaMl={volumeEquivalenciaMl}
          volumeDestaque={derivadas.volumePFPrimeiraDerivadaMl}
          valorDestaque={derivadas.valorExtremoPrimeiraDerivada}
        />
      </section>

      <section className="oxirreducaoDerivativeSection">
        <header>
          <span>2ª derivada</span>
          <h4>Δ²E / ΔV²</h4>
          <p>
            O PEpot pela segunda derivada é identificado no cruzamento
            real por zero, que marca a mudança de concavidade da curva
            potenciométrica.
          </p>
        </header>
        <GraficoDerivadaIodometria
          pontos={pontosSegunda}
          tituloEixoY="Δ²E/ΔV² (V/mL²)"
          nomeArquivo={`segunda-derivada-iodometria-${sistema}.png`}
          volumeEquivalenciaMl={volumeEquivalenciaMl}
          volumeDestaque={derivadas.volumePFSegundaDerivadaMl}
          valorDestaque={
            derivadas.volumePFSegundaDerivadaMl !== null ? 0 : null
          }
          centralizarEmZero
        />
      </section>

      <div className="oxirreducaoEducationalNote">
        <strong>Como interpretar?</strong>
        <p>
          A linha tracejada marca o PE teórico (estequiométrico). O vale da
          primeira derivada e o cruzamento da segunda derivada são métodos
          independentes para estimar o PEpot. Pequenas diferenças entre as
          estimativas podem ocorrer devido à discretização e às aproximações
          numéricas da curva.
        </p>
      </div>
    <ConsultaDerivadas
        primeira={pontosPrimeira.map(({ volumeMl, valor }) => ({ volume: volumeMl, valor }))}
        segunda={pontosSegunda.map(({ volumeMl, valor }) => ({ volume: volumeMl, valor }))}
      />
    </section>
  );
}
