import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((arg) => {
  const match = arg.match(/^--([^=]+)=(.*)$/);
  if (!match) return [arg.replace(/^--/, ''), true];
  return [match[1], match[2]];
}));

function fail(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeJson(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

const code = String(args.code ?? '').trim();
const label = String(args.label ?? '').trim();
const from = String(args.from ?? 'es').trim();
const shortLabel = String(args.short ?? code.toUpperCase()).trim();
const htmlLang = String(args['html-lang'] ?? code).trim();
const dateLocale = String(args['date-locale'] ?? code).trim();
const ogLocale = String(args['og-locale'] ?? code.replaceAll('-', '_')).trim();

if (!code || !label) {
  fail('Uso: npm run locale:add -- --code=fr --label=Français --from=es --date-locale=fr-FR --og-locale=fr_FR');
}
if (!/^[a-z]{2,3}(?:-[A-Za-z0-9]+)*$/.test(code)) {
  fail(`Código de idioma no válido: ${code}`);
}

const sitePath = join(root, 'src/data/site.json');
const resumesPath = join(root, 'src/data/resumes.json');
const sourceContent = join(root, `src/data/content/${from}.json`);
const targetContent = join(root, `src/data/content/${code}.json`);
const site = readJson(sitePath);
const resumes = readJson(resumesPath);

if (!existsSync(sourceContent)) fail(`The base language file does not exist: ${from}`);
if (existsSync(targetContent) || site.locales.some((locale) => locale.code === code)) {
  fail(`The language "${code}" already exists.`);
}

site.locales.push({ code, label, shortLabel, htmlLang, dateLocale, ogLocale });
resumes.locales[code] = { file: null, fallback: resumes.default };
copyFileSync(sourceContent, targetContent);
writeJson(sitePath, site);
writeJson(resumesPath, resumes);

console.log(`Language "${label}" created.`);
console.log(`1. Translate src/data/content/${code}.json`);
console.log(`2. Review the metadata in src/data/site.json`);
console.log(`3. Configure its PDF or fallback in src/data/resumes.json`);
console.log('4. Run npm run validate');
