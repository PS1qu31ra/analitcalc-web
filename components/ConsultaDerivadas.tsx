"use client";

import { useId, useState } from "react";

type Ponto = { volume: number | null; valor: number | null };
type Props = {
  primeira: Ponto[];
  segunda: Ponto[];
  casas?: number;
};

// Consulta apenas pontos já calculados. Cada derivada pode ter uma malha própria.
function pontosValidos(pontos: Ponto[]) {
  return pontos.filter((p): p is { volume: number; valor: number } =>
    p.volume !== null && p.valor !== null && Number.isFinite(p.volume) && Number.isFinite(p.valor));
}

export default function ConsultaDerivadas({ primeira, segunda, casas = 6 }: Props) {
  const id = useId();
  const [entrada, setEntrada] = useState("");
  const [volumeConsultado, setVolumeConsultado] = useState<number | null>(null);
  const [erro, setErro] = useState("");
  const series = [pontosValidos(primeira), pontosValidos(segunda)];
  const limites = series.reduce<number[]>((acc, serie) => {
    if (serie.length) {
      acc.push(serie.reduce((m, p) => Math.min(m, p.volume), Infinity));
      acc.push(serie.reduce((m, p) => Math.max(m, p.volume), -Infinity));
    }
    return acc;
  }, []);
  const minimo = limites.length ? Math.min(...limites) : 0;
  const maximo = limites.length ? Math.max(...limites) : 0;
  const formatar = (n: number, decimais: number) => n.toLocaleString("pt-BR", {
    minimumFractionDigits: decimais, maximumFractionDigits: decimais,
  });
  function consultar() {
    const texto = entrada.trim();
    const volume = Number(texto.replace(",", "."));
    if (!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(texto) || !Number.isFinite(volume) || !limites.length || volume < minimo || volume > maximo) {
      setVolumeConsultado(null);
      setErro(`Informe um volume entre ${formatar(minimo, 4)} e ${formatar(maximo, 4)} mL.`);
      return;
    }
    setErro("");
    setVolumeConsultado(volume);
  }
  return (
    <section className="resultsPanel consultaDerivadasPanel">
      <h2>Consultar ponto das derivadas</h2>
      <p>Consulte o ponto calculado mais próximo do volume informado em cada derivada. Não é realizada interpolação.</p>
      <form onSubmit={(event) => { event.preventDefault(); consultar(); }} className="consultaDerivadasForm">
        <label htmlFor={id}>Volume de titulante (mL)</label>
        <div>
          <input id={id} type="text" inputMode="decimal" placeholder="Ex.: 25,00" value={entrada} onChange={(event) => {
            setEntrada(event.target.value); setVolumeConsultado(null); setErro("");
          }} />
          <button type="submit" disabled={!limites.length} className="downloadChartButton">Consultar ponto</button>
        </div>
      </form>
      {erro && <p role="alert">{erro}</p>}
      {!limites.length && <p>Não há pontos válidos disponíveis.</p>}
      {volumeConsultado !== null && <div className="consultaDerivadasResultados" aria-live="polite">
        {series.map((serie, indice) => {
          const ponto = serie.reduce<{ volume: number; valor: number } | null>((melhor, atual) =>
            melhor === null || Math.abs(atual.volume - volumeConsultado) < Math.abs(melhor.volume - volumeConsultado) ? atual : melhor, null);
          return <article key={indice} className="resultCard">
            <span>{indice === 0 ? "1ª derivada" : "2ª derivada"}</span>
            <strong>{ponto ? formatar(ponto.valor, casas) : "Indisponível"}</strong>
            {ponto && <small>Volume do ponto: {formatar(ponto.volume, 4)} mL</small>}
          </article>;
        })}
      </div>}
    </section>
  );
}
