import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve('src/data/site.json');
const site = JSON.parse(fs.readFileSync(file, 'utf8'));
const timeZone = site.timeZone ?? 'Europe/Madrid';
const parts = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).formatToParts(new Date());
const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
site.profileUpdated = `${values.year}-${values.month}-${values.day}`;
fs.writeFileSync(file, `${JSON.stringify(site, null, 2)}\n`);
console.log(`Profile date updated to ${site.profileUpdated} (${timeZone}).`);
