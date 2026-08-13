import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(projectRoot, 'src', 'data', 'site.json');
const trackedContent = [
  'src/data/content',
  'src/data/site.json',
  'src/data/resumes.json'
];

const site = JSON.parse(fs.readFileSync(file, 'utf8'));

function git(args) {
  return execFileSync('git', args, {
    cwd: projectRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore']
  }).trim();
}

function localDate(timeZone = 'Europe/Madrid') {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${value.year}-${value.month}-${value.day}`;
}

let nextDate = site.profileUpdated;
let source = 'configured fallback';

try {
  git(['rev-parse', '--is-inside-work-tree']);

  let dirty = false;
  try {
    execFileSync('git', ['diff', '--quiet', '--', ...trackedContent], { cwd: projectRoot, stdio: 'ignore' });
    execFileSync('git', ['diff', '--cached', '--quiet', '--', ...trackedContent], { cwd: projectRoot, stdio: 'ignore' });
  } catch {
    dirty = true;
  }

  if (dirty) {
    nextDate = localDate(site.timeZone);
    source = 'uncommitted content changes';
  } else {
    const commitDate = git(['log', '-1', '--format=%aI', '--', ...trackedContent]);
    if (commitDate) {
      nextDate = commitDate.slice(0, 10);
      source = 'latest content commit';
    }
  }
} catch {
  // The distributed ZIP is not a Git repository. Keep the configured editorial date.
}

if (site.profileUpdated !== nextDate) {
  site.profileUpdated = nextDate;
  fs.writeFileSync(file, `${JSON.stringify(site, null, 2)}\n`);
}

console.log(`Profile date: ${nextDate} (${source}).`);
