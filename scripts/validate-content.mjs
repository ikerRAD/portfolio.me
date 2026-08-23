import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = join(projectRoot, 'public');
const sourceRoot = join(projectRoot, 'src');
const contentRoot = join(sourceRoot, 'data', 'content');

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
    fail(`${file}: Invalid JSON (${error.message})`);
  }
}

function sortedKeys(value) {
  return Object.keys(value).sort();
}

function assertSameShape(left, right, location = 'raíz') {
  if (Array.isArray(left) || Array.isArray(right)) {
    assert(Array.isArray(left) && Array.isArray(right), `Translations do not use the same type in ${location}.`);
    assert(left.length === right.length, `Translations do not have the same length in ${location}.`);
    left.forEach((item, index) => assertSameShape(item, right[index], `${location}[${index}]`));
    return;
  }

  const leftIsObject = left !== null && typeof left === 'object';
  const rightIsObject = right !== null && typeof right === 'object';
  if (leftIsObject || rightIsObject) {
    assert(leftIsObject && rightIsObject, `Translations do not use the same type in ${location}.`);
    assert(
      JSON.stringify(sortedKeys(left)) === JSON.stringify(sortedKeys(right)),
      `Translations do not share the same keys in ${location}.`
    );
    for (const key of Object.keys(left)) {
      assertSameShape(left[key], right[key], `${location}.${key}`);
    }
    return;
  }

  assert(typeof left === typeof right, `Translations do not use the same type in ${location}.`);
}

function ids(items, label) {
  assert(Array.isArray(items), `${label} must be a list.`);
  const values = items.map((item) => item?.id);
  assert(values.every(Boolean), `${label} contains an element without an id.`);
  assert(new Set(values).size === values.length, `${label} contains duplicate ids.`);
  return values;
}

function assertSameIds(left, right, label, baseLocale, locale) {
  assert(
    JSON.stringify(ids(left, `${label} (${baseLocale})`)) === JSON.stringify(ids(right, `${label} (${locale})`)),
    `${label} does not maintain the same order and ids between "${baseLocale}" and "${locale}".`
  );
}

function resolveResume(locale, config) {
  const visited = new Set();
  let current = locale;

  while (current) {
    assert(!visited.has(current), `Cycle of fallback detected in the resumes: ${[...visited, current].join(' -> ')}`);
    visited.add(current);

    const entry = config.locales[current];
    assert(entry, `No configuration exists for the locale "${current}".`);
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

assert(Array.isArray(site.locales) && site.locales.length > 0, 'site.locales must contain at least one locale.');

const requiredLocaleFields = ['code', 'label', 'shortLabel', 'htmlLang', 'dateLocale', 'ogLocale'];
for (const [index, locale] of site.locales.entries()) {
  assert(locale && typeof locale === 'object' && !Array.isArray(locale), `site.locales[${index}] must be an object.`);
  for (const field of requiredLocaleFields) {
    assert(typeof locale[field] === 'string' && locale[field].trim(), `site.locales[${index}].${field} is required.`);
  }
  assert(/^[a-z]{2,3}(?:-[A-Za-z0-9]+)*$/.test(locale.code), `Invalid locale code: ${locale.code}`);
  try {
    new Intl.DateTimeFormat(locale.dateLocale).format(new Date());
  } catch {
    fail(`Invalid dateLocale for "${locale.code}": ${locale.dateLocale}`);
  }
}

const localeCodes = site.locales.map(({ code }) => code);
assert(new Set(localeCodes).size === localeCodes.length, 'site.locales contains duplicate codes.');
assert(localeCodes.includes(site.defaultLocale), 'The default locale is not included in site.locales.');

const contents = Object.fromEntries(localeCodes.map((locale) => {
  const relativePath = `src/data/content/${locale}.json`;
  assert(existsSync(join(projectRoot, relativePath)), `Missing content for locale "${locale}": ${relativePath}`);
  return [locale, readJson(relativePath)];
}));

const baseLocale = site.defaultLocale;
const baseContent = contents[baseLocale];
for (const locale of localeCodes) {
  if (locale === baseLocale) continue;
  const content = contents[locale];
  assertSameShape(baseContent, content, `contenido ${baseLocale}/${locale}`);
  assertSameIds(baseContent.experiences, content.experiences, 'experiences', baseLocale, locale);
  assertSameIds(baseContent.projects, content.projects, 'projects', baseLocale, locale);
  assert(
      baseContent.home.languages.length === content.home.languages.length,
      `The list of spoken languages does not match between "${baseLocale}" and "${locale}".`
  );
  assert(baseContent.skills.groups.length === content.skills.groups.length, `The technology groups do not match between "${baseLocale}" and "${locale}".`);
  assert(baseContent.courses.length === content.courses.length, `The list of courses does not match between "${baseLocale}" and "${locale}".`);
}

assert(/^\d{4}-\d{2}-\d{2}$/.test(site.profileUpdated), 'profileUpdated must use the YYYY-MM-DD format.');
assert(!Number.isNaN(Date.parse(`${site.profileUpdated}T00:00:00Z`)), 'profileUpdated is not a valid date.');
assert(typeof site.timeZone === 'string' && site.timeZone.length > 0, 'site.timeZone must contain a valid IANA time zone.');
try {
  new Intl.DateTimeFormat('es-ES', { timeZone: site.timeZone }).format(new Date());
} catch {
  fail(`site.timeZone is not valid: ${site.timeZone}`);
}
assert(/^https:\/\/www\.linkedin\.com\//.test(site.linkedin), 'The LinkedIn URL must be HTTPS and belong to linkedin.com.');

for (const [locale, content] of Object.entries(contents)) {
  for (const [label, items] of [['experiences', content.experiences], ['projects', content.projects]]) {
    for (const item of items) {
      for (const field of ['start', 'end']) {
        const value = item[field];
        if (value === null || value === undefined) continue;
        assert(/^\d{4}-\d{2}$/.test(value), `${locale}.${label}.${item.id}.${field} must use YYYY-MM or be null.`);
        const [, month] = value.split('-').map(Number);
        assert(month >= 1 && month <= 12, `${locale}.${label}.${item.id}.${field} contains an invalid month.`);
      }
      if (item.start && item.end) {
        assert(item.start <= item.end, `${locale}.${label}.${item.id} terminates before it starts.`);
      }
    }
  }
}

assert(resumes.locales && typeof resumes.locales === 'object', 'resumes.locales must be an object.');
assert(resumes.default in resumes.locales, 'The default resume does not have a configuration.');
assert(localeCodes.includes(resumes.default), 'The default language of the resume is not configured as a site language.');

for (const locale of localeCodes) {
  assert(locale in resumes.locales, `The resume configuration for "${locale}" is missing.`);
  const resolved = resolveResume(locale, resumes);
  assert(resolved, `No resolvable PDF exists for "${locale}".`);
  assert(resolved.startsWith('/'), `The resume path for "${locale}" must start with /.`);
  assert(existsSync(join(publicRoot, resolved.slice(1))), `The configured PDF for "${locale}" was not found: ${resolved}`);
}

const configuredFiles = new Set(localeCodes.map((locale) => `${locale}.json`));
for (const filename of readdirSync(contentRoot).filter((name) => name.endsWith('.json'))) {
  assert(configuredFiles.has(filename), `There is a content file not configured in site.json: ${filename}`);
}

console.log(`Validation completed: ${localeCodes.length} languages, IDs, publication dates, resumes, and fallbacks settings are correct.`);
