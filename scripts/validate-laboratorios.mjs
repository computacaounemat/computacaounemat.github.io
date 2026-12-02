import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const defaultJson = resolve(siteRoot, 'data/laboratorios.json');
const defaultHtml = resolve(siteRoot, 'laboratorios/index.html');

const ALLOWED_STATUS = new Set(['verificado', 'aguardando_validacao']);

export function validateLaboratorios(payload, { rootDir = siteRoot, htmlText = null } = {}) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return ['O catálogo de laboratórios deve ser um objeto JSON.'];
  }
  if (!Array.isArray(payload.laboratorios) || payload.laboratorios.length === 0) {
    return ['Campo "laboratorios" ausente ou vazio.'];
  }
  if (typeof payload.atualizado_em !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(payload.atualizado_em)) {
    errors.push('Campo "atualizado_em" ausente ou fora do padrão YYYY-MM-DD.');
  }

  const seenIds = new Set();
  for (let i = 0; i < payload.laboratorios.length; i += 1) {
    const lab = payload.laboratorios[i];
    const ctx = `laboratorios[${i}]`;
    if (!lab || typeof lab !== 'object' || Array.isArray(lab)) {
      errors.push(`${ctx}: item inválido.`);
      continue;
    }

    for (const req of ['id', 'sigla', 'nome_oficial', 'tipo', 'coordenacao', 'resumo']) {
      if (typeof lab[req] !== 'string' || !lab[req].trim()) {
        errors.push(`${ctx}: campo obrigatório vazio ou inválido: ${req}.`);
      }
    }

    if (typeof lab.id === 'string' && lab.id.trim()) {
      if (!/^[a-z0-9-]+$/.test(lab.id)) {
        errors.push(`${ctx}: id inválido (${lab.id}); use apenas minúsculas, números e hífen.`);
      }
      if (seenIds.has(lab.id)) {
        errors.push(`${ctx}: id duplicado (${lab.id}).`);
      }
      seenIds.add(lab.id);
      if (htmlText !== null && !htmlText.includes(`id="${lab.id}"`)) {
        errors.push(`${ctx}: âncora id="${lab.id}" não encontrada em laboratorios/index.html.`);
      }
    }

    if (!ALLOWED_STATUS.has(lab.status_dados)) {
      errors.push(`${ctx}: status_dados inválido (${lab.status_dados}).`);
    }

    if (!Array.isArray(lab.campi)) {
      errors.push(`${ctx}: campo "campi" deve ser um array.`);
    }
    if (!Array.isArray(lab.categorias) || lab.categorias.length === 0) {
      errors.push(`${ctx}: campo "categorias" deve ser um array não vazio.`);
    }

    if (typeof lab.logo === 'string' && lab.logo.trim()) {
      const logoPath = resolve(rootDir, lab.logo.trim());
      if (!existsSync(logoPath)) {
        errors.push(`${ctx}: arquivo de logo não encontrado: ${lab.logo}`);
      }
    } else {
      errors.push(`${ctx}: campo "logo" obrigatório vazio.`);
    }

    if (typeof lab.url === 'string' && lab.url.trim()) {
      if (!/^https?:\/\//i.test(lab.url.trim())) {
        errors.push(`${ctx}: url inválida (${lab.url}).`);
      }
    }

    if (lab.links !== undefined) {
      if (!Array.isArray(lab.links)) {
        errors.push(`${ctx}: campo "links" deve ser um array.`);
      } else {
        for (let j = 0; j < lab.links.length; j += 1) {
          const link = lab.links[j];
          if (!link || typeof link.label !== 'string' || !link.label.trim() || typeof link.url !== 'string' || !/^https?:\/\//i.test(link.url.trim())) {
            errors.push(`${ctx}.links[${j}]: link inválido.`);
          }
        }
      }
    }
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
  const htmlPath = resolve(process.argv[3] || defaultHtml);
  try {
    const payload = JSON.parse(readFileSync(jsonPath, 'utf8'));
    const htmlText = existsSync(htmlPath) ? readFileSync(htmlPath, 'utf8') : null;
    const errors = validateLaboratorios(payload, { rootDir: siteRoot, htmlText });
    if (errors.length) {
      for (const error of errors) console.error(error);
      process.exitCode = 1;
    } else {
      console.log(`Catálogo de laboratórios válido: ${payload.laboratorios.length} iniciativa(s), logos e âncoras verificadas.`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
