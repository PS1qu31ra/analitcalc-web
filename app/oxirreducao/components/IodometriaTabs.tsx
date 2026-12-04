import AnalysisTabs from "@/components/AnalysisTabs";

export type AbaIodometria =
  | "visao-geral"
  | "semirreacoes"
  | "estequiometria"
  | "curva"
  | "derivadas"
  | "concentracao"
  | "tempo-real"
  | "erro-experimental";


type IodometriaTabsProps = {
  abaAtiva:
    AbaIodometria;

  onChange: (
    aba:
      AbaIodometria
  ) => void;
};


const abas: {
  id:
    AbaIodometria;

  titulo:
    string;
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


export default function IodometriaTabs({
  abaAtiva,
  onChange,
}: IodometriaTabsProps) {
  return (
    <AnalysisTabs
      id="iodometria"
      label="Análises da iodometria"
      abas={abas}
      abaAtiva={abaAtiva}
      onChange={onChange}
    />
  );
}
