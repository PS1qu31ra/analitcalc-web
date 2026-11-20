# Iodometria — modelo de equilíbrio e validação numérica

## Dados de referência: cloro ativo

| Parâmetro | Valor |
|---|---:|
| [Cl₂] | 0,010 mol/L |
| Volume da amostra | 25,00 mL |
| [Na₂S₂O₃] | 0,020 mol/L |
| Temperatura | 25 °C |
| E°(I₃⁻/I⁻) | +0,536 V |
| E°(S₄O₆²⁻/S₂O₃²⁻) | +0,080 V |

Reações:

- Geração do iodo: `Cl₂ + 3 I⁻ → 2 Cl⁻ + I₃⁻`
- Titulação: `I₃⁻ + 2 S₂O₃²⁻ ⇌ 3 I⁻ + S₄O₆²⁻`

## Quantidade de KI com 100% de excesso

`n(Cl₂) = 0,010 × 0,025 = 2,50 × 10⁻⁴ mol`

`n(KI) estequiométrico = 3 × n(Cl₂) = 7,50 × 10⁻⁴ mol = 0,75 mmol`

`n(KI) com 100% de excesso = 2 × 0,75 mmol = 1,50 mmol`

`[KI] de referência = 1,50 mmol / 25,00 mL = 0,0600 mol/L`

O coeficiente 3 da reação global `Cl₂ + 3 I⁻ → 2 Cl⁻ + I₃⁻` já inclui o iodeto oxidado e o iodeto incorporado ao I₃⁻. O excesso de 100% é aplicado sobre essa quantidade estequiométrica total, portanto a quantidade final de KI é o dobro. A concentração exibida usa o volume inicial da amostra como referência; a concentração da solução-estoque depende do volume de solução de KI efetivamente adicionado.

**Nota sobre a curva:** a dose de KI com excesso é apresentada como orientação de preparo. A curva potenciométrica mantém os balanços e as referências da validação acadêmica atual; o iodeto adicional não é somado ao iodeto livre do modelo, pois a concentração real após a adição depende do volume e da concentração da solução-estoque. Assim, os potenciais de referência já validados não são alterados por esta atualização da dose de KI.

## Modelo de equilíbrio e tratamento do PE

Antes e depois do PE, o motor resolve simultaneamente os potenciais dos pares I₃⁻/I⁻ e S₄O₆²⁻/S₂O₃²⁻ pelas equações de Nernst, usando os balanços de matéria da reação:

`I₃⁻ + 2 S₂O₃²⁻ ⇌ 3 I⁻ + S₄O₆²⁻`

A extensão da reação é encontrada por bisseção em escala logarítmica, preservando os balanços de massa e evitando subtrações numéricas instáveis quando a reação se aproxima da completude.

No volume exato do PE estequiométrico, o código aplica a referência formal de potencial adotada na validação acadêmica: a média ponderada dos potenciais padrão dos dois pares, igual a `0,308 V`. Nesse ponto, os balanços estequiométricos são aplicados diretamente: `I₃⁻ = 0`, `S₂O₃²⁻ = 0`, `I⁻ = 3 n(I₃⁻ inicial)` e `S₄O₆²⁻ = n(I₃⁻ inicial)`.

O ponto exato do PE é excluído do cálculo das derivadas. Assim, a primeira e a segunda derivadas são calculadas nos ramos anteriores e posteriores ao PE, sem usar a referência formal isolada como se fosse um ponto interpolado da curva. Isso evita um pico numérico artificial na transição entre os critérios de cálculo.

## Resultados de referência do motor

| Volume de Na₂S₂O₃ | Potencial calculado |
|---:|---:|
| 10,00 mL | 0,6494528 V |
| 25,00 mL (PE teórico) | 0,3080000 V (referência formal) |
| 30,00 mL | 0,1728938 V |

Em 10,00 mL, os valores de `[I₃⁻]` e `[I⁻]` permanecem compatíveis com a validação acadêmica (0,004286 e 0,008571 mol/L, respectivamente). Em 30,00 mL, `[S₂O₃²⁻]` e `[S₄O₆²⁻]` também reproduzem os valores da validação.

## Volume zero

Em 0,00 mL ainda não há tiossulfato/tetrationato para definir o equilíbrio entre os dois pares. Por isso, o motor não inventa um potencial nesse ponto; a curva começa no primeiro volume positivo.

## Outros sistemas iodimétricos

O mesmo resolvedor é aplicado aos quatro sistemas ativos: cloro ativo, peróxido de hidrogênio, hipoclorito e iodato. A quantidade inicial de I₃⁻ e o volume de equivalência continuam determinados pela estequiometria específica de cada analito.


## Dedução dos potenciais padrão globais apresentada na interface

A aba **Semirreações** agora explicita a construção das reações globais por soma de semirreações. Para a etapa de geração de I₃⁻, mantém-se a redução do analito e inverte-se a redução do par I₃⁻/I⁻, de modo que o iodeto seja oxidado. O número de elétrons é balanceado antes da soma.

| Sistema | E°red do analito | E°red(I₃⁻/I⁻) | E°global = E°cátodo − E°ânodo |
|---|---:|---:|---:|
| Cl₂ | +1,359 V | +0,536 V | +0,823 V |
| H₂O₂ | +1,776 V | +0,536 V | +1,240 V |
| HClO/Cl⁻ | +1,4945 V | +0,536 V | +0,9585 V |
| IO₃⁻/I⁻ | +1,0859167 V | +0,536 V | +0,5499167 V |

Para a etapa titulométrica comum:

- Redução: `I₃⁻ + 2 e⁻ ⇌ 3 I⁻` — E°red = +0,536 V.
- Oxidação (semirreação invertida): `2 S₂O₃²⁻ → S₄O₆²⁻ + 2 e⁻` — E°ox = −0,080 V.
- Reação global: `I₃⁻ + 2 S₂O₃²⁻ → 3 I⁻ + S₄O₆²⁻`.
- Potencial padrão global: `E° = 0,536 − 0,080 = +0,456 V`.

Esses potenciais globais são referências termodinâmicas a 25 °C. Não devem ser confundidos com o potencial instantâneo da curva nem com o potencial no ponto de equivalência, obtidos pelo equilíbrio e pelas equações de Nernst.
