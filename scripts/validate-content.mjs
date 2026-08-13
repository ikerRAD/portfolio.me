import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = join(projectRoot, 'public');
const sourceRoot = join(projectRoot, 'src');

function fail(message) {
  throw new Error(message);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

function readJson(file) {
  const absolute = join(projectRoot, file);
  try {
    return JSON.parse(readFileSync(absolute, 'utf8'));
  } catch (error) {
    fail(`${file}: JSON no válido (${error.message})`);
  }
}

function sortedKeys(value) {
  return Object.keys(value).sort();
}

function assertSameKeys(left, right, location = 'raíz') {
  assert(
    JSON.stringify(sortedKeys(left)) === JSON.stringify(sortedKeys(right)),
    `Las traducciones no comparten las mismas claves en ${location}.`
  );

  for (const key of Object.keys(left)) {
    const leftValue = left[key];
    const rightValue = right[key];
    const bothObjects =
      leftValue && rightValue &&
      typeof leftValue === 'object' && typeof rightValue === 'object' &&
      !Array.isArray(leftValue) && !Array.isArray(rightValue);

    if (bothObjects) assertSameKeys(leftValue, rightValue, `${location}.${key}`);
  }
}

function ids(items, label) {
  assert(Array.isArray(items), `${label} debe ser una lista.`);
  const values = items.map((item) => item?.id);
  assert(values.every(Boolean), `${label} contiene un elemento sin id.`);
  assert(new Set(values).size === values.length, `${label} contiene ids duplicados.`);
  return values;
}

function assertSameIds(left, right, label) {
  assert(
    JSON.stringify(ids(left, `${label} (es)`)) === JSON.stringify(ids(right, `${label} (en)`)),
    `${label} no mantiene el mismo orden e ids en ambos idiomas.`
  );
}

function resolveResume(locale, config) {
  const visited = new Set();
  let current = locale;

  while (current) {
    assert(!visited.has(current), `Ciclo de fallback detectado en los CV: ${[...visited, current].join(' -> ')}`);
    visited.add(current);

    const entry = config.locales[current];
    assert(entry, `No existe configuración de CV para el idioma "${current}".`);
    if (entry.file) return entry.file;
    current = entry.fallback;
  }

  return null;
}

function walk(directory) {
  return readdirSync(directory).flatMap((name) => {
    const absolute = join(directory, name);
    return statSync(absolute).isDirectory() ? walk(absolute) : [absolute];
  });
}

const site = readJson('src/data/site.json');
const resumes = readJson('src/data/resumes.json');
const es = readJson('src/data/content/es.json');
const en = readJson('src/data/content/en.json');

assert(Array.isArray(site.locales) && site.locales.length > 0, 'site.locales debe contener al menos un idioma.');
assert(site.locales.includes(site.defaultLocale), 'El idioma predeterminado no está incluido en site.locales.');
assert(/^\d{4}-\d{2}-\d{2}$/.test(site.profileUpdated), 'profileUpdated debe usar el formato YYYY-MM-DD.');
assert(!Number.isNaN(Date.parse(`${site.profileUpdated}T00:00:00Z`)), 'profileUpdated no es una fecha válida.');
assert(typeof site.timeZone === 'string' && site.timeZone.length > 0, 'site.timeZone debe contener una zona horaria IANA.');
try {
  new Intl.DateTimeFormat('es-ES', { timeZone: site.timeZone }).format(new Date());
} catch {
  fail(`site.timeZone no es válida: ${site.timeZone}`);
}
assert(/^https:\/\/www\.linkedin\.com\//.test(site.linkedin), 'La URL de LinkedIn debe ser HTTPS y pertenecer a linkedin.com.');

assertSameKeys(es, en);
assertSameIds(es.experiences, en.experiences, 'experiences');
assertSameIds(es.projects, en.projects, 'projects');

for (const [label, items] of [['experiences', es.experiences], ['projects', es.projects]]) {
  for (const item of items) {
    for (const field of ['start', 'end']) {
      const value = item[field];
      if (value === null || value === undefined) continue;
      assert(/^\d{4}-\d{2}$/.test(value), `${label}.${item.id}.${field} debe usar YYYY-MM o ser null.`);
      const [, month] = value.split('-').map(Number);
      assert(month >= 1 && month <= 12, `${label}.${item.id}.${field} contiene un mes inválido.`);
    }
    if (item.start && item.end) {
      assert(item.start <= item.end, `${label}.${item.id} termina antes de empezar.`);
    }
  }
}

assert(es.aboutPage.languages.length === en.aboutPage.languages.length, 'La lista de idiomas hablados no coincide entre traducciones.');
assert(es.skills.groups.length === en.skills.groups.length, 'Los grupos de tecnologías no coinciden entre traducciones.');
assert(es.courses.length === en.courses.length, 'La lista de cursos no coincide entre traducciones.');

assert(resumes.locales && typeof resumes.locales === 'object', 'resumes.locales debe ser un objeto.');
assert(resumes.default in resumes.locales, 'El CV predeterminado no tiene configuración.');

for (const locale of site.locales) {
  assert(locale in resumes.locales, `Falta la configuración del CV para "${locale}".`);
  const resolved = resolveResume(locale, resumes);
  assert(resolved, `No existe ningún PDF resoluble para "${locale}".`);
  assert(resolved.startsWith('/'), `La ruta del CV para "${locale}" debe empezar por /.`);
  assert(existsSync(join(publicRoot, resolved.slice(1))), `No se encuentra el PDF configurado para "${locale}": ${resolved}`);
}

const sourceFiles = walk(sourceRoot).filter((file) => ['.astro', '.json', '.ts'].includes(extname(file)));
const forbiddenPatterns = [
  { label: 'teléfono', regex: /(?:\+34[\s-]*)?696[\s-]*451[\s-]*781/g },
  { label: 'correo personal', regex: /ikerpingar\s*@\s*gmail\.com/gi }
];

for (const file of sourceFiles) {
  const source = readFileSync(file, 'utf8');
  for (const pattern of forbiddenPatterns) {
    assert(!pattern.regex.test(source), `${relative(projectRoot, file)} publica el ${pattern.label}.`);
    pattern.regex.lastIndex = 0;
  }
}

console.log('Validación completada: idiomas, ids, fecha editorial, CV, fallbacks y privacidad básica correctos.');
