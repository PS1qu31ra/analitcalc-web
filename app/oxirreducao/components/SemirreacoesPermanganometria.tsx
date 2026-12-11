import EquacaoComEstadosFisicos from "@/components/EquacaoComEstadosFisicos";

import {
  PAR_DIOXIDO_CARBONO_ACIDO_OXALICO,
  PAR_FERRO_III_FERRO_II,
  PAR_OXIGENIO_PEROXIDO,
  PAR_PERMANGANATO_MANGANES,
} from "@/lib/oxirreducao/dadosRedox";
import { REACAO_PERMANGANATO_FERRO } from "@/lib/oxirreducao/permanganometria";
import { REACAO_PERMANGANATO_PEROXIDO } from "@/lib/oxirreducao/permanganometriaPeroxido";
import { REACAO_PERMANGANATO_OXALATO } from "@/lib/oxirreducao/permanganometriaOxalato";
import type { SistemaPermanganometriaId } from "@/lib/oxirreducao/sistemasPermanganometria";
import type { ParRedox } from "@/lib/oxirreducao/tipos";

// Mesma estrutura didática e classes visuais da aba Semirreações + E° da iodometria.
const sistemas = {
  "ferro-ii": {
    nome: "Ferro(II)", formula: "Fe²⁺", par: PAR_FERRO_III_FERRO_II,
    rotuloPar: "Fe³⁺/Fe²⁺", produto: "Fe³⁺",
    global: REACAO_PERMANGANATO_FERRO,
    explicacao: "O Fe²⁺ perde um elétron e passa a Fe³⁺. O número de oxidação do ferro aumenta de +2 para +3.",
    cancelamento: "Cancelam-se os 5 e⁻ presentes nos dois lados. Os 8 H⁺ permanecem entre os reagentes.",
    numerador: "[Fe²⁺]", denominador: "[Fe³⁺]",
    notaNernst: "Antes do PE, o aumento de Fe³⁺ e o consumo de Fe²⁺ elevam o potencial do par.",
    observacao: "A proporção de cinco mols de Fe²⁺ para um mol de MnO₄⁻ decorre diretamente do balanço eletrônico.",
  },
  "peroxido-hidrogenio": {
    nome: "Peróxido de hidrogênio", formula: "H₂O₂", par: PAR_OXIGENIO_PEROXIDO,
    rotuloPar: "O₂/H₂O₂", produto: "O₂(g)",
    global: REACAO_PERMANGANATO_PEROXIDO,
    explicacao: "O H₂O₂ atua como redutor: os dois átomos de oxigênio passam de NOX −1 para 0, liberando dois elétrons por molécula e formando O₂(g).",
    cancelamento: "Cancelam-se 10 e⁻ e 10 H⁺ de ambos os lados. Dos 16 H⁺ iniciais, restam 6 H⁺ entre os reagentes.",
    numerador: "[H₂O₂]", denominador: "a(O₂) × [H⁺]²",
    notaNernst: "Antes do PE, o motor aproxima a atividade do O₂ pela concentração calculada a partir dos mols produzidos e do volume total. No cálculo formal do PE, adota atividade unitária de O₂. A curva não modela explicitamente a perda do gás para a atmosfera.",
    observacao: "O H₂O₂ pode atuar como oxidante ou redutor em outros sistemas; nesta titulação, é o redutor e há formação de O₂(g).",
  },
  "oxalato": {
    nome: "Ácido oxálico", formula: "H₂C₂O₄", par: PAR_DIOXIDO_CARBONO_ACIDO_OXALICO,
    rotuloPar: "CO₂/H₂C₂O₄", produto: "CO₂(g)",
    global: REACAO_PERMANGANATO_OXALATO,
    explicacao: "Cada átomo de carbono passa de NOX +3 para +4. A oxidação de uma molécula de H₂C₂O₄ forma duas moléculas de CO₂(g) e libera dois elétrons.",
    cancelamento: "Cancelam-se 10 e⁻ e 10 H⁺ de ambos os lados. Dos 16 H⁺ iniciais, restam 6 H⁺ entre os reagentes.",
    numerador: "a(H₂C₂O₄)", denominador: "a(CO₂)² × [H⁺]²",
    notaNernst: "O modelo representa o par pelo ácido oxálico e considera CO₂ na fase gasosa, com atividade igual a 1 na configuração padrão. A especiação do oxalato é tratada no motor de equilíbrio.",
    observacao: "A reação pode apresentar um período inicial lento. O Mn²⁺ produzido atua como autocatalisador e o aquecimento favorece a velocidade. E° descreve a tendência termodinâmica, não a velocidade da reação.",
  },
} satisfies Record<SistemaPermanganometriaId, {
  nome: string; formula: string; par: ParRedox; rotuloPar: string; produto: string;
  global: string; explicacao: string; cancelamento: string; numerador: string;
  denominador: string; notaNernst: string; observacao: string;
}>;

function potencial(valor: number, sinal = false) {
  const numero = Math.abs(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: 3, maximumFractionDigits: 3,
  });
  return `${valor < 0 ? "−" : sinal ? "+" : ""}${numero}`;
}

function inverter(equacao: string) {
  const [esquerda, direita] = equacao.split(" ⇌ ");
  return `${direita} ⇌ ${esquerda}`;
}

// Ajusta apenas coeficientes estequiométricos, nunca índices nem cargas.
function ajustar(equacao: string, fator: number) {
  return equacao.split(" ⇌ ").map(lado => lado.split(" + ").map(termo => {
    const partes = termo.match(/^(\d+) (.+)$/);
    const coeficiente = fator * (partes ? Number(partes[1]) : 1);
    return `${coeficiente === 1 ? "" : `${coeficiente} `}${partes ? partes[2] : termo}`;
  }).join(" + ")).join(" ⇌ ");
}

function NernstCard({ par, rotulo, numerador, denominador, nota }: {
  par: ParRedox; rotulo: string; numerador: string; denominador: string; nota: string;
}) {
  return (
    <div className="reactionWideCard">
      <span>Equação de Nernst — {rotulo}</span>
      <div className="redoxMathEquation" role="math"
        aria-label={`E igual a E padrão menos 0,0592 dividido por ${par.numeroEletrons} vezes o logaritmo de ${numerador} dividido por ${denominador}`}>
        <span>E = E° −</span>
        <span className="redoxMathFraction"><span>0,0592</span><span>{par.numeroEletrons}</span></span>
        <span>log₁₀ (</span>
        <span className="redoxMathFraction"><span>{numerador}</span><span>{denominador}</span></span>
        <span>)</span>
      </div>
      <small>E°red = {potencial(par.potencialPadraoReducao, true)} V a 25 °C.</small>
      <p><EquacaoComEstadosFisicos texto={nota} /></p>
    </div>
  );
}

export default function SemirreacoesPermanganometria({ sistema }: { sistema: SistemaPermanganometriaId }) {
  const dados = sistemas[sistema];
  const mn = PAR_PERMANGANATO_MANGANES;
  const analito = dados.par;
  const eMn = mn.potencialPadraoReducao;
  const eAnalito = analito.potencialPadraoReducao;
  const deltaE = eMn - eAnalito;
  let eletrons = mn.numeroEletrons;
  while (eletrons % analito.numeroEletrons !== 0) eletrons += mn.numeroEletrons;
  const fatorMn = eletrons / mn.numeroEletrons;
  const fatorAnalito = eletrons / analito.numeroEletrons;
  const oxidacao = inverter(analito.semirreacaoReducao);
  const reducaoAjustada = ajustar(mn.semirreacaoReducao, fatorMn);
  const oxidacaoAjustada = ajustar(oxidacao, fatorAnalito);
  const [redEsq, redDir] = reducaoAjustada.split(" ⇌ ");
  const [oxEsq, oxDir] = oxidacaoAjustada.split(" ⇌ ");
  const potencialAnalitoSubtracao = eAnalito < 0 ? `(${potencial(eAnalito)})` : potencial(eAnalito);

  return (
    <section className="oxirreducaoTabPanel permanganometriaSemirreacoes">
      <div className="resultsPanel">
        <span className="eyebrow">Semirreações + E° · {dados.nome}</span>
        <h2>Semirreações e potenciais padrão</h2>
        <p className="redoxDerivationIntro">
          Na permanganometria, a titulação é direta: o MnO₄⁻ oxida {dados.formula} em meio ácido.
          Os potenciais padrão são apresentados no sentido de redução, mesmo quando o analito sofre oxidação na reação real.
        </p>
        <div className="reactionDetailsStack">
          <div className="reactionWideCard">
            <span>Par do titulante · MnO₄⁻/Mn²⁺ — agente oxidante</span>
            <strong>{mn.semirreacaoReducao}</strong>
            <small>{mn.numeroEletrons} e⁻ · E°red = {potencial(eMn, true)} V</small>
            <p>O manganês passa de NOX +7 para +2, recebendo cinco elétrons. Os H⁺ permitem balancear os oxigênios na forma de água e favorecem a formação de Mn²⁺.</p>
          </div>
          <div className="reactionWideCard">
            <span>Par do analito · {dados.rotuloPar} — agente redutor</span>
            <strong><EquacaoComEstadosFisicos texto={analito.semirreacaoReducao} /></strong>
            <small>{analito.numeroEletrons} e⁻ · E°red = {potencial(eAnalito, true)} V{sistema === "oxalato" ? " (aproximado)" : ""}</small>
            <p><EquacaoComEstadosFisicos texto={`${dados.explicacao} Por isso, a semirreação tabelada do analito deve ser invertida na dedução da reação global.`} /></p>
          </div>
        </div>
        <p className="redoxDerivationFootnote">Valores a 25 °C, conforme os pares redox cadastrados no AnalitCalc.</p>
      </div>

      <div className="resultsPanel">
        <span className="eyebrow">Dedução eletroquímica</span>
        <h2>Balanceamento e potencial padrão global</h2>
        <p className="redoxDerivationIntro">
          O permanganato apresenta o maior E°red e permanece no sentido de redução.
          Invertemos a semirreação do analito, que fornece os elétrons. O mínimo múltiplo comum
          entre {mn.numeroEletrons} e {analito.numeroEletrons} é {eletrons}; portanto, ajustamos os coeficientes para que os elétrons recebidos e liberados sejam iguais.
        </p>
        <div className="redoxSourceReactionGrid">
          <article className="redoxSourceReactionCard">
            <header><span>1. Redução — cátodo</span><span className={`redoxOperationBadge${fatorMn === 1 ? " redoxOperationBadge--neutral" : ""}`}>×{fatorMn}</span></header>
            <strong>{mn.semirreacaoReducao}</strong>
            <small>E°red = {potencial(eMn, true)} V · {mn.numeroEletrons} e⁻</small>
            <div className="redoxAdjustedReaction">
              <span>Após ajuste · sentido mantido</span><strong>{reducaoAjustada}</strong>
              <span>{fatorMn} × {mn.numeroEletrons} e⁻ = {eletrons} e⁻ recebidos</span>
            </div>
          </article>
          <article className="redoxSourceReactionCard">
            <header><span>2. Oxidação — ânodo</span><span className="redoxOperationBadge redoxOperationBadge--inverted">⇌ invertida ×{fatorAnalito}</span></header>
            <strong><EquacaoComEstadosFisicos texto={oxidacao} /></strong>
            <small>E°ox = −E°red = {potencial(-eAnalito, true)} V · {analito.numeroEletrons} e⁻</small>
            <div className="redoxAdjustedReaction">
              <span>Após inversão e ajuste dos coeficientes</span><strong><EquacaoComEstadosFisicos texto={oxidacaoAjustada} /></strong>
              <span>{fatorAnalito} × {analito.numeroEletrons} e⁻ = {eletrons} e⁻ liberados</span>
            </div>
          </article>
        </div>
        <div className="redoxAlgebraPanel">
          <span>3. Somatório das semirreações ajustadas</span>
          <div className="redoxEquationOneLine" role="math" tabIndex={0}><EquacaoComEstadosFisicos texto={`${redEsq} + ${oxEsq} ⇌ ${redDir} + ${oxDir}`} /></div>
          <div className="redoxAlgebraRule" />
          <small>{dados.cancelamento}</small>
          <div className="redoxDerivationResult">
            <span>Reação global balanceada</span><strong><EquacaoComEstadosFisicos texto={dados.global} /></strong>
          </div>
        </div>
        <div className="redoxGlobalReactionCard">
          <span>4. Relação molar analito : titulante</span>
          <strong>{fatorAnalito} {dados.formula} : {fatorMn} MnO₄⁻</strong>
          <div className="redoxPotentialResult">
            <span>5. Potencial padrão da reação global</span>
            <strong>E°global = E°red(cátodo) − E°red(ânodo)</strong>
            <strong>E°global = {potencial(eMn)} − {potencialAnalitoSubtracao} = {potencial(deltaE, true)} V</strong>
          </div>
        </div>
        <p className="redoxDerivationFootnote">
          E° não é multiplicado pelos coeficientes estequiométricos: é uma propriedade intensiva. A multiplicação ajusta os elétrons e a energia livre (ΔG° = −nFE°), mas não altera o potencial de cada par. Como E°global é positivo, a reação é termodinamicamente favorecida nas condições padrão.
        </p>
      </div>

      <div className="resultsPanel">
        <span className="eyebrow">Potencial ao longo da titulação</span>
        <h2>Equações de Nernst</h2>
        <p className="redoxDerivationIntro">
          A 25 °C, E = E° − (0,0592/n) log₁₀ Q, em volts. Q é o quociente de reação no sentido de redução e n é o número de elétrons da semirreação original. A água líquida pura é omitida de Q. Colchetes indicam concentrações usadas como aproximação das atividades; a(X) indica atividade.
        </p>
        <div className="reactionDetailsStack">
          <NernstCard par={analito} rotulo={dados.rotuloPar} numerador={dados.numerador} denominador={dados.denominador} nota={dados.notaNernst} />
          <NernstCard par={mn} rotulo="MnO₄⁻/Mn²⁺" numerador="[Mn²⁺]" denominador="[MnO₄⁻] × [H⁺]⁸" nota="O expoente 8 vem do coeficiente de H⁺ na semirreação de redução. Neste módulo, [H⁺] é fixada em 1 mol L⁻¹; a expressão completa evidencia a dependência do potencial com a acidez." />
        </div>
        <div className="redoxDerivationNotice">
          <strong>Qual par controla o potencial?</strong>
          <p>Antes do PE: predomina o par {dados.rotuloPar}, pois ainda há {dados.formula} em excesso e formação de <EquacaoComEstadosFisicos texto={dados.produto} />.</p>
          <p>No PE: a quantidade adicionada de titulante é estequiometricamente equivalente à de analito. Os pares apresentam um potencial comum no equilíbrio, obtido pelo modelo do sistema.</p>
          <p>Após o PE: predomina o par MnO₄⁻/Mn²⁺, devido ao excesso de permanganato.</p>
          <strong>E°global não é o potencial medido no PE.</strong>
          <p>O primeiro representa a diferença de potenciais padrão entre os pares; o segundo depende do equilíbrio e das condições da titulação.</p>
        </div>
      </div>
      <div className="oxirreducaoEducationalNote">
        <strong>Interpretação química e experimental</strong>
        <p><EquacaoComEstadosFisicos texto={`${dados.observacao} O permanganato funciona como autoindicador: uma leve coloração rosa persistente indica pequeno excesso de titulante no ponto final visual, que não é necessariamente idêntico ao ponto de equivalência teórico.`} /></p>
      </div>
    </section>
  );
}
