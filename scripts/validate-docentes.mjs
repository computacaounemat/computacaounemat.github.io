import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const defaultJson = resolve(siteRoot, 'data/docentes.json');

const TOP_KEYS = new Set(['atualizado_em', 'total', 'docentes', 'total_historico', 'historico']);
const ALLOWED_KEYS = new Set([
  'slug',
  'nome',
  'campus',
  'titulacao',
  'apresentacao',
  'linhas_de_pesquisa',
  'lattes',
  'email',
  'foto',
  'disciplinas',
  'atualizado_em',
]);
const HISTORICO_ALLOWED_KEYS = new Set([
  'slug',
  'nome',
  'campus',
  'titulacao',
  'vinculo',
  'vinculo_rotulo',
  'periodo_inicio',
  'periodo_fim',
  'lattes',
  'disciplinas',
  'atualizado_em',
]);
const VINCULOS = new Set(['efetivo', 'temporario', 'colaborador']);
const PERIODO = /^\d{4}\.[12]$/;

// Nada disto pode aparecer no snapshot público, mesmo que um dia entre na lista acima por engano.
const FORBIDDEN_KEYS = new Set([
  'siape',
  'sigaa_id',
  'telefone',
  'ramal',
  'sala',
  'orientandos',
  'email_pessoal',
  'cpf',
  'sugestoes',
  'mostrar_email',
  'mostrar_foto',
  'mostrar_disciplinas',
  'confirmado_em',
  'confirmado_hash',
  'publicado_por',
]);

const CAMPI = new Set(['Alto Araguaia', 'Rondonópolis']);
const NIVEIS = new Set(['pos-doutorado', 'doutorado', 'mestrado', 'especializacao', 'graduacao']);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL = /^[a-z0-9._%+-]+@unemat\.br$/i;
const LATTES = /^https?:\/\/(?:lattes|buscatextual)\.cnpq\.br\/\S+$/i;
const FOTO = /^https:\/\/arquivos-sigaa\.unemat\.br\/\S+$/i;
const MAX_APRESENTACAO = 1200;
const MAX_LINHAS = 8;
const MAX_LINHA = 80;

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function validateDocente(docente, ctx, errors) {
  if (!isObject(docente)) {
    errors.push(`${ctx}: perfil inválido.`);
    return;
  }
  for (const key of Object.keys(docente)) {
    if (FORBIDDEN_KEYS.has(key) || !ALLOWED_KEYS.has(key)) {
      errors.push(`${ctx}: campo não permitido no snapshot público: ${key}.`);
    }
  }
  if (typeof docente.slug !== 'string' || !SLUG.test(docente.slug)) {
    errors.push(`${ctx}: slug ausente ou inválido.`);
  }
  if (typeof docente.nome !== 'string' || !docente.nome.trim()) {
    errors.push(`${ctx}: campo obrigatório vazio: nome.`);
  }
  if (!Array.isArray(docente.campus) || docente.campus.length === 0 || docente.campus.some((c) => !CAMPI.has(c))) {
    errors.push(`${ctx}: campus ausente ou fora de Alto Araguaia/Rondonópolis.`);
  }
  if (!isObject(docente.titulacao) || !(docente.titulacao.nivel === null || NIVEIS.has(docente.titulacao.nivel))) {
    errors.push(`${ctx}: titulação ausente ou com nível inválido.`);
  }
  if (docente.apresentacao != null) {
    if (typeof docente.apresentacao !== 'string' || docente.apresentacao.length > MAX_APRESENTACAO) {
      errors.push(`${ctx}: apresentação inválida ou maior que ${MAX_APRESENTACAO} caracteres.`);
    }
  }
  if (!Array.isArray(docente.linhas_de_pesquisa) || docente.linhas_de_pesquisa.length > MAX_LINHAS
    || docente.linhas_de_pesquisa.some((l) => typeof l !== 'string' || !l.trim() || l.length > MAX_LINHA)) {
    errors.push(`${ctx}: linhas de pesquisa inválidas (até ${MAX_LINHAS}, ${MAX_LINHA} caracteres cada).`);
  }
  if (docente.lattes != null && !(typeof docente.lattes === 'string' && LATTES.test(docente.lattes))) {
    errors.push(`${ctx}: endereço do Lattes inválido.`);
  }
  if (docente.email !== undefined && !(typeof docente.email === 'string' && EMAIL.test(docente.email))) {
    errors.push(`${ctx}: e-mail precisa ser institucional (@unemat.br).`);
  }
  if (docente.foto !== undefined && !(typeof docente.foto === 'string' && FOTO.test(docente.foto))) {
    errors.push(`${ctx}: foto precisa estar no endereço público do SIGAA.`);
  }
  if (docente.disciplinas !== undefined) {
    const disc = docente.disciplinas;
    const itensOk = isObject(disc) && Array.isArray(disc.itens) && disc.itens.every(
      (i) => isObject(i) && typeof i.codigo === 'string' && typeof i.nome === 'string'
        && Object.keys(i).every((k) => k === 'codigo' || k === 'nome'),
    );
    if (!itensOk || typeof disc.semestre !== 'string') {
      errors.push(`${ctx}: disciplinas inválidas (somente código e nome).`);
    }
  }
}

function validateHistorico(item, ctx, errors) {
  if (!isObject(item)) {
    errors.push(`${ctx}: registro histórico inválido.`);
    return;
  }
  for (const key of Object.keys(item)) {
    if (FORBIDDEN_KEYS.has(key) || !HISTORICO_ALLOWED_KEYS.has(key)) {
      errors.push(`${ctx}: campo não permitido no histórico público: ${key}.`);
    }
  }
  if (typeof item.slug !== 'string' || !SLUG.test(item.slug)) {
    errors.push(`${ctx}: slug ausente ou inválido.`);
  }
  if (typeof item.nome !== 'string' || !item.nome.trim()) {
    errors.push(`${ctx}: campo obrigatório vazio: nome.`);
  }
  if (!Array.isArray(item.campus) || item.campus.length === 0 || item.campus.some((c) => !CAMPI.has(c))) {
    errors.push(`${ctx}: campus ausente ou fora de Alto Araguaia/Rondonópolis.`);
  }
  if (!isObject(item.titulacao) || !(item.titulacao.nivel === null || NIVEIS.has(item.titulacao.nivel))) {
    errors.push(`${ctx}: titulação ausente ou com nível inválido.`);
  }
  if (typeof item.vinculo !== 'string' || !VINCULOS.has(item.vinculo)) {
    errors.push(`${ctx}: vínculo inválido no histórico.`);
  }
  if (typeof item.vinculo_rotulo !== 'string' || !item.vinculo_rotulo.trim()) {
    errors.push(`${ctx}: rótulo de vínculo ausente no histórico.`);
  }
  for (const campo of ['periodo_inicio', 'periodo_fim']) {
    if (item[campo] != null && !(typeof item[campo] === 'string' && PERIODO.test(item[campo]))) {
      errors.push(`${ctx}: ${campo} inválido (use AAAA.1 ou AAAA.2).`);
    }
  }
  if (item.lattes != null && !(typeof item.lattes === 'string' && LATTES.test(item.lattes))) {
    errors.push(`${ctx}: endereço do Lattes inválido.`);
  }
  if (item.disciplinas !== undefined) {
    const disc = item.disciplinas;
    const itensOk = isObject(disc) && Array.isArray(disc.itens) && disc.itens.every(
      (i) => isObject(i) && typeof i.codigo === 'string' && typeof i.nome === 'string'
        && Object.keys(i).every((k) => k === 'codigo' || k === 'nome'),
    );
    if (!itensOk || typeof disc.semestre !== 'string') {
      errors.push(`${ctx}: disciplinas inválidas (somente código e nome).`);
    }
  }
}

export function validateDocentes(payload) {
  const errors = [];
  if (!isObject(payload)) {
    return ['O snapshot do corpo docente deve ser um objeto JSON.'];
  }
  for (const key of Object.keys(payload)) {
    if (!TOP_KEYS.has(key)) errors.push(`Campo não permitido no topo do snapshot: ${key}.`);
  }
  if (!Array.isArray(payload.docentes)) {
    errors.push('Campo "docentes" ausente ou inválido no snapshot do corpo docente.');
    return errors;
  }
  if (typeof payload.atualizado_em !== 'string') {
    errors.push('Campo "atualizado_em" ausente ou inválido no snapshot do corpo docente.');
  }
  if (typeof payload.total !== 'number' || payload.total !== payload.docentes.length) {
    errors.push(`Campo "total" (${payload.total}) diverge da quantidade de perfis (${payload.docentes.length}).`);
  }
  const slugs = new Set();
  payload.docentes.forEach((docente, i) => {
    validateDocente(docente, `docentes[${i}]`, errors);
    if (isObject(docente) && typeof docente.slug === 'string') {
      if (slugs.has(docente.slug)) errors.push(`docentes[${i}]: slug duplicado (${docente.slug}).`);
      slugs.add(docente.slug);
    }
  });
  if (payload.historico !== undefined) {
    if (!Array.isArray(payload.historico)) {
      errors.push('Campo "historico" inválido no snapshot do corpo docente.');
      return errors;
    }
    if (typeof payload.total_historico !== 'number' || payload.total_historico !== payload.historico.length) {
      errors.push(`Campo "total_historico" (${payload.total_historico}) diverge da quantidade de perfis históricos (${payload.historico.length}).`);
    }
    payload.historico.forEach((item, i) => {
      validateHistorico(item, `historico[${i}]`, errors);
      if (isObject(item) && typeof item.slug === 'string') {
        if (slugs.has(item.slug)) errors.push(`historico[${i}]: slug duplicado (${item.slug}).`);
        slugs.add(item.slug);
      }
    });
  } else if (payload.total_historico !== undefined) {
    errors.push('Campo "total_historico" sem lista "historico".');
  }
  return errors;
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isMainModule()) {
  const jsonPath = resolve(process.argv[2] || defaultJson);
  try {
    const payload = JSON.parse(readFileSync(jsonPath, 'utf8'));
    const errors = validateDocentes(payload);
    if (errors.length) {
      for (const error of errors) console.error(error);
      process.exitCode = 1;
    } else {
      console.log(`Corpo docente público válido: ${payload.total} perfil(is), somente campos públicos.`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
