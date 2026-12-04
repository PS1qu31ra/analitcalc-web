import AnalysisTabs from "@/components/AnalysisTabs";

import type {
  SistemaPermanganometriaId,
} from "@/lib/oxirreducao/sistemasPermanganometria";


export type AbaPermanganometria =
  | "visao-geral"
  | "semirreacoes"
  | "estequiometria"
  | "curva"
  | "derivadas"
  | "concentracao"
  | "tempo-real"
  | "erro-experimental";


type PermanganometriaTabsProps = {
  abaAtiva:
    AbaPermanganometria;

  sistemaAtivo:
    SistemaPermanganometriaId;

  onChange: (
    aba: AbaPermanganometria
  ) => void;
};


const abas: {
  id: AbaPermanganometria;
  titulo: string;
}[] = [
  {
    id:
      "visao-geral",

    titulo:
      "Visão geral",
  },

  {
    id:
      "semirreacoes",

    titulo:
      "Semirreações + E°",
  },

  {
    id:
      "estequiometria",

    titulo:
      "Estequiometria",
  },

  {
    id:
      "curva",

    titulo:
      "Curva E × V",
  },

  {
    id:
      "derivadas",

    titulo:
      "Derivadas",
  },

  {
    id:
      "concentracao",

    titulo:
      "Efeito da concentração",
  },

  {
    id:
      "erro-experimental",

    titulo:
      "Erro experimental",
  },

  {
    id:
      "tempo-real",

    titulo:
      "Tempo real",
  },
];


function abaDisponivel({
  aba,
  sistemaAtivo,
}: {
  aba:
    AbaPermanganometria;

  sistemaAtivo:
    SistemaPermanganometriaId;
}) {
  if (
    aba ===
      "visao-geral" ||
    aba ===
      "semirreacoes" ||
    aba ===
      "estequiometria" ||
    aba ===
      "curva"
  ) {
    return true;
  }


  if (
    aba ===
      "derivadas" ||
    aba ===
      "concentracao" ||
    aba ===
      "tempo-real"
  ) {
    return (
      sistemaAtivo ===
        "ferro-ii" ||
      sistemaAtivo ===
        "peroxido-hidrogenio" ||
      sistemaAtivo ===
        "oxalato"
    );
  }


  if (
    aba ===
      "erro-experimental"
  ) {
    return (
      sistemaAtivo ===
        "ferro-ii" ||
      sistemaAtivo ===
        "peroxido-hidrogenio" ||
      sistemaAtivo ===
        "oxalato"
    );
  }


  return false;
}


export default function PermanganometriaTabs({
  abaAtiva,
  sistemaAtivo,
  onChange,
}: PermanganometriaTabsProps) {
  return (
    <AnalysisTabs
      id="permanganometria"
      label="Análises da permanganometria"
      abas={abas.map((aba) => ({ ...aba, disabled: !abaDisponivel({ aba: aba.id, sistemaAtivo }) }))}
      abaAtiva={abaAtiva}
      onChange={onChange}
    />
  );
}
