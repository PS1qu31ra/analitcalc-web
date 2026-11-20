# Registro da atualização — Iodometria

Base: `analitcalc-web (20).zip`

## Interface
- Nova dedução do potencial global da geração de triiodeto.
- Exibição das semirreações de redução e oxidação, com inversão explícita da semirreação I₃⁻/I⁻.
- Balanceamento de elétrons exibido para cada sistema.
- Nova dedução da reação I₃⁻ × tiossulfato, com E°global = +0,456 V.

## Arquivos alterados
- `app/oxirreducao/components/Iodometria.tsx`
- `app/globals.css`
- `scripts/testar-oxirreducao.js`
- `VALIDACAO_IODOMETRIA.md`
- `README.md`

## Validação
- Compilação das rotinas redox: aprovada.
- 58 testes: aprovados.
- Sintaxe TSX: aprovada.

## Atualização do iodeto de potássio (KI)
- O cartão passou a se chamar **Iodeto de potássio (KI)**, sem o termo "necessidade".
- A quantidade e a concentração exibidas agora incluem **100% de excesso** sobre o consumo estequiométrico total da reação global de formação de I₃⁻.
- Exemplo de cloro ativo: 0,0600 mol/L e 1,500 mmol para 25,00 mL de amostra a 0,010 mol/L.
- A aba de efeito da concentração também apresenta o KI com 100% de excesso.
- A curva potenciométrica e os potenciais de referência validados não foram alterados.
