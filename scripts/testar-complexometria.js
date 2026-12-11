const assert = require('node:assert/strict');

const {
  validarEntradasEDTA,
  converterEntradaDecimalEDTA,
} = require('../.complexometria-build/validacaoComplexometria.js');
const {
  calcularErroExperimentalEDTA,
  gerarCurvaEDTA,
} = require('../.complexometria-build/curvaEdta.js');
const { avaliarSistemaEDTA } = require('../.complexometria-build/complexometria.js');

let aprovados = 0;
let falhas = 0;

function teste(nome, fn) {
  try {
    fn();
    aprovados += 1;
    process.stdout.write(`✓ ${nome}\n`);
  } catch (erro) {
    falhas += 1;
    process.stderr.write(`✗ ${nome}\n  ${erro.stack || erro}\n`);
  }
}

const entradaBase = {
  metalPrincipal: 'MG',
  pH: '10',
  concMetal: '0,010',
  volAmostra: '25,00',
  concEDTA: '0,010',
  volBureta: '50,00',
  metalComplexado: 'nao',
  complexanteAuxiliar: '',
  concComplexanteAuxiliar: '',
};

teste('Aceita decimal com vírgula e ponto', () => {
  assert.equal(converterEntradaDecimalEDTA('0,010'), 0.01);
  assert.equal(converterEntradaDecimalEDTA('0.010'), 0.01);
});

teste('Rejeita campo vazio, texto e separadores ambíguos', () => {
  assert.equal(converterEntradaDecimalEDTA(''), null);
  assert.equal(converterEntradaDecimalEDTA('abc'), null);
  assert.equal(converterEntradaDecimalEDTA('1.000,00'), null);
});

teste('Valida entrada completa e calcula PE estequiométrico de 25 mL', () => {
  const validacao = validarEntradasEDTA(entradaBase);
  assert.equal(validacao.valido, true);
  if (!validacao.valido) return;
  assert.equal(validacao.volumePE, 25);
  assert.equal(validacao.payload.concMetal, 0.01);
  assert.equal(validacao.payload.volAmostra, 25);
  assert.equal(validacao.payload.concEDTA, 0.01);
});

teste('Exige metal principal válido', () => {
  const validacao = validarEntradasEDTA({ ...entradaBase, metalPrincipal: '' });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /metal principal/i);
});

teste('Exige pH cadastrado na tabela do EDTA', () => {
  const validacao = validarEntradasEDTA({ ...entradaBase, pH: '15' });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /pH/i);
});

teste('Exige concentração positiva para o metal', () => {
  const validacao = validarEntradasEDTA({ ...entradaBase, concMetal: '0' });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /concentração do metal/i);
});

teste('Exige volume positivo para a amostra', () => {
  const validacao = validarEntradasEDTA({ ...entradaBase, volAmostra: '' });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /volume da amostra/i);
});

teste('Exige concentração positiva para o EDTA', () => {
  const validacao = validarEntradasEDTA({ ...entradaBase, concEDTA: '-0,01' });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /concentração do EDTA/i);
});

teste('Exige capacidade de bureta suficiente para atingir o PE', () => {
  const validacao = validarEntradasEDTA({ ...entradaBase, volBureta: '20' });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /excede o volume máximo/i);
});

teste('Exige que o volume máximo da bureta seja informado', () => {
  const validacao = validarEntradasEDTA({ ...entradaBase, volBureta: '' });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /volume máximo da bureta/i);
});

teste('Exige complexante auxiliar quando o metal foi previamente complexado', () => {
  const validacao = validarEntradasEDTA({ ...entradaBase, metalPrincipal: 'AG', metalComplexado: 'sim' });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /complexante auxiliar/i);
});

teste('Rejeita complexante sem constante beta cadastrada para o metal', () => {
  const validacao = validarEntradasEDTA({
    ...entradaBase,
    metalPrincipal: 'MG',
    metalComplexado: 'sim',
    complexanteAuxiliar: 'COMP_NH3',
    concComplexanteAuxiliar: '0,10',
  });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /não possui constantes/i);
});

teste('Exige concentração positiva do complexante auxiliar', () => {
  const validacao = validarEntradasEDTA({
    ...entradaBase,
    metalPrincipal: 'AG',
    metalComplexado: 'sim',
    complexanteAuxiliar: 'COMP_NH3',
    concComplexanteAuxiliar: '0',
  });
  assert.equal(validacao.valido, false);
  if (!validacao.valido) assert.match(validacao.mensagem, /concentração positiva/i);
});

teste('Aceita sistema com complexante auxiliar válido', () => {
  const validacao = validarEntradasEDTA({
    ...entradaBase,
    metalPrincipal: 'AG',
    metalComplexado: 'sim',
    complexanteAuxiliar: 'COMP_NH3',
    concComplexanteAuxiliar: '0,10',
  });
  assert.equal(validacao.valido, true);
  if (!validacao.valido) return;
  assert.equal(validacao.payload.concComplexanteAuxiliar, 0.1);
});

teste('Avalia corretamente o sistema quando há complexante auxiliar', () => {
  const validacao = validarEntradasEDTA({
    ...entradaBase,
    metalPrincipal: 'AG',
    metalComplexado: 'sim',
    complexanteAuxiliar: 'COMP_NH3',
    concComplexanteAuxiliar: '0,10',
  });
  assert.equal(validacao.valido, true);
  if (!validacao.valido) return;
  const resultado = avaliarSistemaEDTA(validacao.payload);
  assert.ok(Number.isFinite(resultado.metalPrincipal.kfEfetivo));
  assert.ok(resultado.metalPrincipal.kfEfetivo > 0);
  assert.equal(resultado.equilibrio.calculado, true);
});

teste('Aceita ponto de equivalência exatamente no limite da bureta', () => {
  const validacao = validarEntradasEDTA({
    ...entradaBase,
    concMetal: '0,020',
    volAmostra: '25',
    concEDTA: '0,010',
    volBureta: '50',
  });
  assert.equal(validacao.valido, true);
  if (!validacao.valido) return;
  assert.equal(validacao.volumePE, validacao.volumeMaximoBureta);
});

teste('Ignora o próprio metal na lista de interferentes', () => {
  const validacao = validarEntradasEDTA(entradaBase, ['MG', 'CA']);
  assert.equal(validacao.valido, true);
  if (!validacao.valido) return;
  assert.deepEqual(validacao.payload.interferentes, ['CA']);
});

teste('Calcula erro absoluto, relativo e classificação por tolerância', () => {
  const fora = calcularErroExperimentalEDTA(25, 25.25, 0.1);
  assert.equal(fora.erroAbsoluto, 0.25);
  assert.equal(fora.erroRelativo, 1);
  assert.equal(fora.dentroTolerancia, false);

  const dentro = calcularErroExperimentalEDTA(25, 25.01, 0.1);
  assert.ok(Math.abs(dentro.erroRelativo - 0.04) < 1e-12);
  assert.equal(dentro.dentroTolerancia, true);
});

teste('Rejeita volumes teóricos nulos e volumes experimentais negativos no cálculo do erro', () => {
  assert.throws(() => calcularErroExperimentalEDTA(0, 1, 0.1), /volume teórico/i);
  assert.throws(() => calcularErroExperimentalEDTA(25, -1, 0.1), /volume experimental/i);
});

teste('Gera curva EDTA e ponto experimental a partir de dados validados', () => {
  const validacao = validarEntradasEDTA(entradaBase);
  assert.equal(validacao.valido, true);
  if (!validacao.valido) return;
  const resultado = avaliarSistemaEDTA(validacao.payload);
  const curva = gerarCurvaEDTA(resultado, { passo: 0.25 });
  assert.equal(curva.volumePE, 25);
  assert.ok(curva.pontos.length > 0);
  assert.ok(curva.pontoPE);
});

teste('Respeita a capacidade da bureta mesmo quando o PE está próximo do limite', () => {
  const validacao = validarEntradasEDTA({
    ...entradaBase,
    concMetal: '0,0192',
    volAmostra: '25',
    concEDTA: '0,010',
    volBureta: '50',
  });
  assert.equal(validacao.valido, true);
  if (!validacao.valido) return;
  const resultado = avaliarSistemaEDTA(validacao.payload);
  const curva = gerarCurvaEDTA(resultado, { passo: 0.25, volumeMaximo: 50 });
  assert.equal(curva.volumePE, 48);
  assert.equal(curva.volumeMaximo, 50);
});

teste('Inclui o limite exato da bureta quando ele não coincide com o passo da curva', () => {
  const validacao = validarEntradasEDTA({ ...entradaBase, volBureta: '49,90' });
  assert.equal(validacao.valido, true);
  if (!validacao.valido) return;
  const resultado = avaliarSistemaEDTA(validacao.payload);
  const curva = gerarCurvaEDTA(resultado, { passo: 0.25, volumeMaximo: 49.9 });
  assert.equal(curva.pontos[curva.pontos.length - 1].volume, 49.9);
});

process.stdout.write(`\nResultado: ${aprovados} aprovados; ${falhas} falhas.\n`);
if (falhas > 0) process.exitCode = 1;
