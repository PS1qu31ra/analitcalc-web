// Formatação exclusivamente visual; os identificadores químicos originais não mudam.
export function formatarFormulaQuimica(valor: string) {
  return valor
    .replace(/UO2(?=Y|\s|$)/g, "UO₂")
    .replace(/4-/g, "⁴⁻")
    .replace(/3-/g, "³⁻")
    .replace(/2-/g, "²⁻")
    .replace(/1-/g, "⁻")
    .replace(/4\+/g, "⁴⁺")
    .replace(/3\+/g, "³⁺")
    .replace(/2\+/g, "²⁺")
    .replace(/1\+/g, "⁺")
    .replace(/([A-Z][a-z]?)\+/g, "$1⁺")
    .replace(/^([A-Z][A-Za-z₀-₉0-9]*)-$/, "$1⁻");
}
