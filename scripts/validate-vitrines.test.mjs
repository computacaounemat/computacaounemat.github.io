import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateColegiado } from './validate-colegiado.mjs';
import { validateParcerias } from './validate-parcerias.mjs';
import { validateDefesas } from './validate-defesas.mjs';

const siteRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));

test('colegiado.json real passa sem erros e possui NDE + Colegiado', () => {
  const payload = JSON.parse(readFileSync(resolve(siteRoot, 'data/colegiado.json'), 'utf8'));
  assert.deepEqual(validateColegiado(payload), []);
  assert.ok(payload.nde.length >= 5);
  assert.ok(payload.colegiado.length >= 8);
});

test('validateColegiado bloqueia campos privados de atas ou pessoais', () => {
  const errors = validateColegiado({
    atualizado_em: '2026-12-07',
    nde: [{ nome: 'Docente', funcao: 'Membro', email_pessoal: 'x@x.com' }],
    colegiado: [],
    registros_publicos: [],
  });
  assert.ok(errors.some((e) => e.includes('email_pessoal')));
});

test('parcerias.json real passa sem erros e garante LGPD', () => {
  const payload = JSON.parse(readFileSync(resolve(siteRoot, 'data/parcerias.json'), 'utf8'));
  assert.deepEqual(validateParcerias(payload), []);
  assert.ok(payload.roteamento_atendimento.PIXEL);
  assert.ok(payload.roteamento_atendimento.COORDENACAO);
});

test('validateParcerias rejeita vazamento de contato ou parceria sem documento_ref', () => {
  const errors = validateParcerias({
    atualizado_em: '2026-12-07',
    roteamento_atendimento: { PIXEL: 'ok' },
    parcerias_assinadas: [{ id: 1, organizacao: 'Org X', contato_email: 'a@b.com', documento_ref: '' }],
  });
  assert.ok(errors.some((e) => e.includes('contato_email')));
  assert.ok(errors.some((e) => e.includes('documento_ref')));
});

test('defesas-tcc.json real passa sem erros', () => {
  const payload = JSON.parse(readFileSync(resolve(siteRoot, 'data/defesas-tcc.json'), 'utf8'));
  assert.deepEqual(validateDefesas(payload), []);
  assert.ok(payload.defesas.length >= 1);
});

test('matriz-ppc-2024.json e indicadores.json possuem valores verificados', () => {
  const matriz = JSON.parse(readFileSync(resolve(siteRoot, 'data/matriz-ppc-2024.json'), 'utf8'));
  assert.equal(matriz.resumo_ch.total_curso, 3366);
  assert.equal(matriz.resumo_ch.extensao_curricular, 306);
  assert.ok(Array.isArray(matriz.componentes) && matriz.componentes.length >= 40);

  const ind = JSON.parse(readFileSync(resolve(siteRoot, 'data/indicadores.json'), 'utf8'));
  assert.equal(ind.ruf.posicao_brasil_2026, 77);
  assert.equal(ind.ruf.total_ies_avaliadas, 592);
});
