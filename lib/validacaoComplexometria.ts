import type { PayloadEDTA } from "./complexometria";
import {
  alphaEdtaPh,
  betasComplexantes,
  metaisEdta,
} from "./data";

export type EntradasFormularioEDTA = {
  metalPrincipal: string;
  pH: string;
  concMetal: string;
  volAmostra: string;
  concEDTA: string;
  volBureta: string;
  metalComplexado: "sim" | "nao";
  complexanteAuxiliar: string;
  concComplexanteAuxiliar: string;
};

type ValidacaoEDTASucesso = {
  valido: true;
  payload: PayloadEDTA;
  volumePE: number;
  volumeMaximoBureta: number;
};

type ValidacaoEDTAFalha = {
  valido: false;
  mensagem: string;
};

export type ResultadoValidacaoEDTA =
  | ValidacaoEDTASucesso
  | ValidacaoEDTAFalha;

/**
 * Converte valores decimais digitados no padrão brasileiro ou internacional.
 * Aceita apenas um separador decimal para evitar interpretar milhares como decimais.
 */
export function converterEntradaDecimalEDTA(valor: string): number | null {
  const texto = String(valor ?? "").trim();

  if (!texto || !/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(texto)) {
    return null;
  }

  const convertido = Number(texto.replace(",", "."));
  return Number.isFinite(convertido) ? convertido : null;
}

function formatarVolume(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function validarEntradasEDTA(
  entradas: EntradasFormularioEDTA,
  interferentes: string[] = []
): ResultadoValidacaoEDTA {
  const metal = metaisEdta.find(
    (item) => item.idMetal === entradas.metalPrincipal
  );

  if (!metal) {
    return {
      valido: false,
      mensagem: "Selecione um metal principal válido.",
    };
  }

  const pH = converterEntradaDecimalEDTA(entradas.pH);
  if (
    pH === null ||
    !alphaEdtaPh.some((item) => Math.abs(item.ph - pH) < 0.0001)
  ) {
    return {
      valido: false,
      mensagem: "Selecione um valor de pH disponível na tabela do EDTA.",
    };
  }

  const camposNumericos: Array<{
    chave: "concMetal" | "volAmostra" | "concEDTA" | "volBureta";
    rotulo: string;
  }> = [
    { chave: "concMetal", rotulo: "concentração do metal" },
    { chave: "volAmostra", rotulo: "volume da amostra" },
    { chave: "concEDTA", rotulo: "concentração do EDTA" },
    { chave: "volBureta", rotulo: "volume máximo da bureta" },
  ];

  const valores: Partial<Record<(typeof camposNumericos)[number]["chave"], number>> = {};

  for (const campo of camposNumericos) {
    const valor = converterEntradaDecimalEDTA(entradas[campo.chave]);

    if (valor === null || valor <= 0) {
      return {
        valido: false,
        mensagem: `Informe um valor numérico maior que zero para a ${campo.rotulo}.`,
      };
    }

    valores[campo.chave] = valor;
  }

  const concMetal = valores.concMetal!;
  const volAmostra = valores.volAmostra!;
  const concEDTA = valores.concEDTA!;
  const volBureta = valores.volBureta!;
  const volumePE = (concMetal * volAmostra) / concEDTA;

  if (!Number.isFinite(volumePE) || volumePE <= 0) {
    return {
      valido: false,
      mensagem: "Não foi possível calcular um volume de equivalência válido. Confira as concentrações e o volume da amostra.",
    };
  }

  if (volumePE > volBureta + 1e-9) {
    return {
      valido: false,
      mensagem: `O volume teórico de equivalência (${formatarVolume(volumePE)} mL) excede o volume máximo informado para a bureta (${formatarVolume(volBureta)} mL). Revise os dados ou informe uma bureta com capacidade suficiente.`,
    };
  }

  let complexanteAuxiliar: string | undefined;
  let concComplexanteAuxiliar: number | undefined;

  if (entradas.metalComplexado === "sim") {
    if (!entradas.complexanteAuxiliar) {
      return {
        valido: false,
        mensagem: "Selecione o complexante auxiliar utilizado para o metal previamente complexado.",
      };
    }

    const betaDisponivel = betasComplexantes.some(
      (item) =>
        item.idMetal === entradas.metalPrincipal &&
        item.idComplexante === entradas.complexanteAuxiliar
    );

    if (!betaDisponivel) {
      return {
        valido: false,
        mensagem: "O complexante auxiliar selecionado não possui constantes cadastradas para o metal principal.",
      };
    }

    const concentracaoAuxiliar = converterEntradaDecimalEDTA(
      entradas.concComplexanteAuxiliar
    );

    if (concentracaoAuxiliar === null || concentracaoAuxiliar <= 0) {
      return {
        valido: false,
        mensagem: "Informe uma concentração positiva e válida para o complexante auxiliar.",
      };
    }

    complexanteAuxiliar = entradas.complexanteAuxiliar;
    concComplexanteAuxiliar = concentracaoAuxiliar;
  }

  // Evita spread sobre Set, incompatível com o target ES5 do tsconfig principal.
  // O filter + indexOf mantém a deduplicação sem exigir downlevelIteration.
  const interferentesValidos = interferentes.filter(
    (idMetal, indice, lista) =>
      lista.indexOf(idMetal) === indice &&
      idMetal !== entradas.metalPrincipal &&
      metaisEdta.some((item) => item.idMetal === idMetal)
  );

  return {
    valido: true,
    volumePE,
    volumeMaximoBureta: volBureta,
    payload: {
      metalPrincipal: entradas.metalPrincipal,
      pH,
      concMetal,
      volAmostra,
      concEDTA,
      volBureta,
      metalComplexado: entradas.metalComplexado,
      complexanteAuxiliar,
      concComplexanteAuxiliar,
      interferentes: interferentesValidos,
    },
  };
}
