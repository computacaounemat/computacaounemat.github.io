import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const defaultJson = resolve(siteRoot, 'data/defesas-tcc.json');

const FORBIDDEN_KEYS = new Set(['drive_file_id', 'filename', 'raw_excerpt', 'daily_notified_at', 'cpf', 'email']);

export function validateDefesas(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return ['O snapshot de defesas de TCC deve ser um objeto JSON.'];
  }
  if (!Array.isArray(payload.defesas)) {
    return ['Campo "defesas" ausente ou inválido.'];
  }
  if (typeof payload.total !== 'number' || payload.total !== payload.defesas.length) {
    errors.push(`Campo "total" (${payload.total}) diverge de defesas.length (${payload.defesas.length}).`);
  }
  payload.defesas.forEach((d, i) => {
    if (!d || typeof d !== 'object') return errors.push(`defesas[${i}] inválido.`);
    for (const fk of FORBIDDEN_KEYS) {
      if (fk in d) errors.push(`defesas[${i}]: campo interno/privado proibido (${fk}).`);
    }
    for (const req of ['student_name', 'title', 'advisor_name']) {
      if (typeof d[req] !== 'string' || !d[req].trim()) {
        errors.push(`defesas[${i}]: campo obrigatório vazio: ${req}.`);
      }
    }
    if (!Array.isArray(d.banca_members)) {
      errors.push(`defesas[${i}]: banca_members deve ser uma lista.`);
    }
  });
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
    const errors = validateDefesas(payload);
    if (errors.length) {
      errors.forEach((e) => console.error(e));
      process.exitCode = 1;
    } else {
      console.log(`Defesas de TCC público válido: ${payload.total} defesa(s).`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
