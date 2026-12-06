import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateDocentes } from './validate-docentes.mjs';

const perfil = (extra = {}) => ({
  slug: 'fulana-de-tal',
  nome: 'Fulana de Tal',
  campus: ['Alto Araguaia'],
  titulacao: { nivel: 'doutorado', rotulo: 'Doutorado em Ciência de Exemplo — UFN (2024)' },
  apresentacao: 'Pesquisa sistemas de exemplo.',
  linhas_de_pesquisa: ['Sistemas de Exemplo'],
  lattes: 'https://lattes.cnpq.br/1111222233334444',
  atualizado_em: '2026-12-06T00:00:00Z',
  ...extra,
});
const snapshot = (docentes) => ({ atualizado_em: '2026-12-06T00:00:00Z', total: docentes.length, docentes });

test('o snapshot versionado no site é válido', () => {
  const real = JSON.parse(readFileSync(new URL('../data/docentes.json', import.meta.url), 'utf8'));
  assert.deepEqual(validateDocentes(real), []);
});

test('perfil completo e opcionais são aceitos', () => {
  const completo = perfil({
    email: 'fulana@unemat.br',
    foto: 'https://arquivos-sigaa.unemat.br//arquivos/abc/foto.jpeg',
    disciplinas: { semestre: '2027.1', itens: [{ codigo: 'FALECT-CC-001', nome: 'Algoritmos' }] },
  });
  assert.deepEqual(validateDocentes(snapshot([completo])), []);
});

test('campos pessoais ou fora da lista são recusados', () => {
  for (const campo of ['siape', 'telefone', 'sala', 'orientandos', 'sigaa_id', 'email_pessoal', 'inventado']) {
    const erros = validateDocentes(snapshot([perfil({ [campo]: 'x' })]));
    assert.ok(erros.some((e) => e.includes(campo)), `deveria recusar ${campo}`);
  }
});

test('e-mail externo, foto de outro endereço e Lattes falso são recusados', () => {
  assert.ok(validateDocentes(snapshot([perfil({ email: 'fulana@gmail.com' })])).length);
  assert.ok(validateDocentes(snapshot([perfil({ foto: 'https://exemplo.com/a.jpg' })])).length);
  assert.ok(validateDocentes(snapshot([perfil({ lattes: 'https://exemplo.com/cv' })])).length);
  assert.ok(validateDocentes(snapshot([perfil({ lattes: 'javascript:alert(1)' })])).length);
});

test('disciplinas só aceitam código e nome', () => {
  const erros = validateDocentes(snapshot([perfil({
    disciplinas: { semestre: '2027.1', itens: [{ codigo: 'X', nome: 'Y', ch: 60 }] },
  })]));
  assert.ok(erros.length);
});

test('total, slug duplicado, câmpus e nível são conferidos', () => {
  assert.ok(validateDocentes({ atualizado_em: 'x', total: 2, docentes: [perfil()] }).length);
  assert.ok(validateDocentes(snapshot([perfil(), perfil()])).some((e) => e.includes('duplicado')));
  assert.ok(validateDocentes(snapshot([perfil({ campus: ['Cuiabá'] })])).length);
  assert.ok(validateDocentes(snapshot([perfil({ titulacao: { nivel: 'phd', rotulo: null } })])).length);
});

test('limites de tamanho valem', () => {
  assert.ok(validateDocentes(snapshot([perfil({ apresentacao: 'x'.repeat(1201) })])).length);
  assert.ok(validateDocentes(snapshot([perfil({ linhas_de_pesquisa: Array.from({ length: 9 }, (_, i) => `l${i}`) })])).length);
});
