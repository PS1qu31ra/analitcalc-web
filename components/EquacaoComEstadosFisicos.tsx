import type { ReactNode } from "react";

type EquacaoComEstadosFisicosProps = {
  texto: string;
  className?: string;
};

/**
 * Renderiza os estados físicos (g), (s), (l) e (aq) em subscrito.
 * A string química original permanece intacta; somente a apresentação muda.
 */
export default function EquacaoComEstadosFisicos({
  texto,
  className,
}: EquacaoComEstadosFisicosProps) {
  const partes = texto.split(/(\((?:aq|s|l|g)\))/gi);

  return (
    <span className={["redoxTextWithPhysicalStates", className ?? ""].join(" ")} aria-label={texto}>
      {partes.map((parte, indice): ReactNode =>
        /^\((aq|s|l|g)\)$/i.test(parte) ? (
          <sub key={`${parte}-${indice}`} className="redoxPhysicalState">
            {parte}
          </sub>
        ) : (
          <span key={`${parte}-${indice}`}>{parte}</span>
        )
      )}
    </span>
  );
}
