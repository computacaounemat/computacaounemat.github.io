import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const defaultJson = resolve(siteRoot, 'data/colegiado.json');

const FORBIDDEN_KEYS = new Set(['ata_completa', 'email_pessoal', 'cpf', 'matricula', 'parecer_privado', 'rascunho']);

export function validateColegiado(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return ['O snapshot de colegiado deve ser um objeto JSON.'];
  }
  if (typeof payload.atualizado_em !== 'string' || !payload.atualizado_em.trim()) {
    errors.push('Campo "atualizado_em" ausente ou inválido.');
  }
  for (const key of ['nde', 'colegiado', 'registros_publicos']) {
    if (!Array.isArray(payload[key])) {
      errors.push(`Campo "${key}" ausente ou inválido.`);
    }
  }
  if (Array.isArray(payload.nde)) {
    payload.nde.forEach((m, i) => {
      if (!m || typeof m !== 'object') return errors.push(`nde[${i}] inválido.`);
      for (const fk of FORBIDDEN_KEYS) {
        if (fk in m) errors.push(`nde[${i}]: campo proibido ${fk}.`);
      }
      if (typeof m.nome !== 'string' || !m.nome.trim()) errors.push(`nde[${i}]: nome vazio.`);
      if (typeof m.funcao !== 'string' || !m.funcao.trim()) errors.push(`nde[${i}]: funcao vazia.`);
    });
  }
  if (Array.isArray(payload.colegiado)) {
    payload.colegiado.forEach((m, i) => {
      if (!m || typeof m !== 'object') return errors.push(`colegiado[${i}] inválido.`);
      for (const fk of FORBIDDEN_KEYS) {
        if (fk in m) errors.push(`colegiado[${i}]: campo proibido ${fk}.`);
      }
      if (typeof m.nome !== 'string' || !m.nome.trim()) errors.push(`colegiado[${i}]: nome vazio.`);
    });
  }
  if (Array.isArray(payload.registros_publicos)) {
    payload.registros_publicos.forEach((r, i) => {
      if (!r || typeof r !== 'object') return errors.push(`registros_publicos[${i}] inválido.`);
      for (const fk of FORBIDDEN_KEYS) {
        if (fk in r) errors.push(`registros_publicos[${i}]: campo proibido ${fk}.`);
      }
      if (typeof r.titulo !== 'string' || !r.titulo.trim()) errors.push(`registros_publicos[${i}]: titulo vazio.`);
    });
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
    const errors = validateColegiado(payload);
    if (errors.length) {
      errors.forEach((e) => console.error(e));
      process.exitCode = 1;
    } else {
      console.log(`Colegiado/NDE público válido: ${payload.nde.length} NDE, ${payload.colegiado.length} Colegiado.`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
