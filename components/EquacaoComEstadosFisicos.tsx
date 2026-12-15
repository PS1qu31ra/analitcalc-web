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
  // Cada captura mantém juntos o coeficiente, a espécie e o estado físico.
  const partes = texto.split(/((?:\d+ |½ )?[^\s()]*\((?:aq|s|l|g)\))/gi);

  return (
    <span className={["redoxTextWithPhysicalStates", className].filter(Boolean).join(" ")} aria-label={texto}>
      {partes.map((parte, indice) => {
        if (indice % 2 === 0) return parte;

        const inicioEstado = parte.indexOf("(");
        return (
          <span key={indice} className="redoxSpeciesWithState">
            {parte.slice(0, inicioEstado)}<sub className="redoxPhysicalState">{parte.slice(inicioEstado)}</sub>
          </span>
        );
      })}
    </span>
  );
}
