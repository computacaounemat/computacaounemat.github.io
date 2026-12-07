import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const defaultJson = resolve(siteRoot, 'data/parcerias.json');

const FORBIDDEN_KEYS = new Set([
  'contato_nome',
  'contato_email',
  'contato_telefone',
  'email',
  'telefone',
  'descricao',
  'status',
]);

export function validateParcerias(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return ['O snapshot de parcerias deve ser um objeto JSON.'];
  }
  if (typeof payload.atualizado_em !== 'string' || !payload.atualizado_em.trim()) {
    errors.push('Campo "atualizado_em" ausente ou inválido.');
  }
  if (!payload.roteamento_atendimento || typeof payload.roteamento_atendimento !== 'object') {
    errors.push('Campo "roteamento_atendimento" ausente ou inválido.');
  }
  if (!Array.isArray(payload.parcerias_assinadas)) {
    errors.push('Campo "parcerias_assinadas" ausente ou inválido.');
  } else {
    payload.parcerias_assinadas.forEach((p, i) => {
      if (!p || typeof p !== 'object') return errors.push(`parcerias_assinadas[${i}] inválido.`);
      for (const fk of FORBIDDEN_KEYS) {
        if (fk in p) errors.push(`parcerias_assinadas[${i}]: dado privado vazado (${fk}).`);
      }
      if (typeof p.organizacao !== 'string' || !p.organizacao.trim()) {
        errors.push(`parcerias_assinadas[${i}]: organizacao vazia.`);
      }
      if (typeof p.documento_ref !== 'string' || !p.documento_ref.trim()) {
        errors.push(`parcerias_assinadas[${i}]: parceria sem documento_ref oficial.`);
      }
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
    const errors = validateParcerias(payload);
    if (errors.length) {
      errors.forEach((e) => console.error(e));
      process.exitCode = 1;
    } else {
      console.log(`Parcerias público válido: ${payload.parcerias_assinadas.length} parceria(s) assinada(s).`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
