/** Exporta o SVG exibido, sem recalcular ou reamostrar os pontos. */
export async function exportarGraficoPng(
  svg: SVGSVGElement,
  nomeArquivo: string,
  legenda?: HTMLElement | null
): Promise<void> {
  const { x, y, width, height } = svg.viewBox.baseVal;
  if (!(width > 0 && height > 0)) {
    throw new Error("O gráfico não possui dimensões válidas.");
  }

  const clone = svg.cloneNode(true) as SVGSVGElement;
  const ns = "http://www.w3.org/2000/svg";
  // As classes CSS do site não existem no SVG carregado como imagem.
  // Materializa somente os estilos gráficos, mantendo a geometria original.
  const propriedades = [
    "fill", "fill-opacity", "stroke", "stroke-opacity", "stroke-width",
    "stroke-dasharray", "stroke-dashoffset", "stroke-linecap", "stroke-linejoin",
    "stroke-miterlimit", "opacity", "paint-order", "font-size", "font-weight",
    "font-style", "text-anchor", "dominant-baseline", "visibility", "display",
    "letter-spacing",
  ];
  const originais = [svg, ...Array.from(svg.querySelectorAll<SVGElement>("*"))];
  const copias = [clone, ...Array.from(clone.querySelectorAll<SVGElement>("*"))];
  originais.forEach((original, indice) => {
    const estilo = window.getComputedStyle(original);
    propriedades.forEach((propriedade) => {
      const valor = estilo.getPropertyValue(propriedade);
      if (valor) copias[indice].style.setProperty(propriedade, valor);
    });
    // Fonte local, disponível também quando o SVG é carregado isoladamente.
    copias[indice].style.fontFamily = "Arial, sans-serif";
  });

  // Inclui a legenda da curva ou das derivadas, que no site fica fora do SVG.
  const itens = legenda ? Array.from(legenda.querySelectorAll<HTMLElement>("span")) : [];
  const alturaExtra = itens.length ? 16 + itens.length * 23 : 0;
  itens.forEach((item, indice) => {
    const linhaY = y + height + 15 + indice * 23;
    const amostra = item.querySelector("i");
    if (amostra) {
      const estilo = window.getComputedStyle(amostra);
      if (
        amostra.classList.contains("legendLine") &&
        (
          amostra.classList.contains("pf") ||
          amostra.classList.contains("consult")
        )
      ) {
        const ponto = document.createElementNS(ns, "circle");
        ponto.setAttribute("cx", String(x + 45));
        ponto.setAttribute("cy", String(linhaY));
        ponto.setAttribute("r", "5");
        ponto.setAttribute("fill", estilo.backgroundColor);
        clone.appendChild(ponto);
      } else {
        const linha = document.createElementNS(ns, "line");
        const temBorda = parseFloat(estilo.borderTopWidth) > 0 && estilo.borderTopStyle !== "none";
        linha.setAttribute("x1", String(x + 32));
        linha.setAttribute("x2", String(x + 59));
        linha.setAttribute("y1", String(linhaY));
        linha.setAttribute("y2", String(linhaY));
        linha.setAttribute("stroke", temBorda ? estilo.borderTopColor : estilo.backgroundColor);
        linha.setAttribute("stroke-width", "2.5");
        if (estilo.borderTopStyle === "dashed") linha.setAttribute("stroke-dasharray", "5 4");
        if (estilo.borderTopStyle === "dotted") linha.setAttribute("stroke-dasharray", "1 4");
        clone.appendChild(linha);
      }
    }
    const texto = document.createElementNS(ns, "text");
    texto.setAttribute("x", String(x + 69));
    texto.setAttribute("y", String(linhaY + 4));
    texto.setAttribute("fill", "#52525b");
    texto.setAttribute("font-size", "13");
    texto.setAttribute("font-weight", "600");
    texto.textContent = item.textContent?.trim() ?? "";
    clone.appendChild(texto);
  });

  const escala = 2;
  const largura = Math.round(width * escala);
  const altura = Math.round((height + alturaExtra) * escala);
  clone.setAttribute("xmlns", ns);
  clone.setAttribute("viewBox", `${x} ${y} ${width} ${height + alturaExtra}`);
  clone.setAttribute("width", String(largura));
  clone.setAttribute("height", String(altura));
  const urlSvg = URL.createObjectURL(new Blob(
    [new XMLSerializer().serializeToString(clone)],
    { type: "image/svg+xml;charset=utf-8" }
  ));

  try {
    const imagem = new Image();
    await new Promise<void>((resolve, reject) => {
      imagem.onload = () => resolve();
      imagem.onerror = () => reject(new Error("Não foi possível converter o SVG."));
      imagem.src = urlSvg;
    });
    const canvas = document.createElement("canvas");
    canvas.width = largura;
    canvas.height = altura;
    const contexto = canvas.getContext("2d");
    if (!contexto) throw new Error("Canvas indisponível.");
    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, largura, altura);
    contexto.drawImage(imagem, 0, 0, largura, altura);
    const png = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG indisponível.")), "image/png");
    });
    const urlPng = URL.createObjectURL(png);
    const link = document.createElement("a");
    link.href = urlPng;
    link.download = nomeArquivo;
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
      // Permite que o navegador inicie o download antes de liberar o Blob.
      window.setTimeout(() => URL.revokeObjectURL(urlPng), 1000);
    }
  } finally {
    URL.revokeObjectURL(urlSvg);
  }
}
