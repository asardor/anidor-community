// Builds index.json, the list of plugins Anidor shows. With --check it only
// checks the files (for pull requests) and writes nothing.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const MAX = 4_000_000;
const KINDS = new Set(['effect', 'look', 'motion', 'template']);
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');
const problems = [];
const list = [];

for (const file of readdirSync('plugins').filter((f) => f.endsWith('.anidorplugin')).sort()) {
  const bad = (why) => problems.push(`plugins/${file}: ${why}`);
  if (!/^[\w .()-]{1,80}\.anidorplugin$/.test(file)) { bad('the file name may only have letters, digits, spaces, dots, dashes and brackets'); continue; }
  const text = readFileSync(`plugins/${file}`, 'utf8');
  if (text.length > MAX) { bad('bigger than 4 MB'); continue; }
  let p;
  try { p = JSON.parse(text); } catch { bad('not a plugin file'); continue; }
  if (!p || typeof p !== 'object' || !Array.isArray(p.items) || !p.items.length || p.items.length > 40) { bad('not a plugin file, or it is empty'); continue; }
  if (typeof p.id !== 'string' || !/^[\w-]{4,40}$/.test(p.id)) { bad('the plugin has no id'); continue; }
  if (!clean(p.name, 60)) { bad('the plugin has no name'); continue; }
  if (p.items.some((i) => !KINDS.has(i?.kind))) { bad('it holds something Anidor does not know'); continue; }
  if (list.some((x) => x.plugin === p.id)) { bad(`another file already has the plugin id ${p.id}`); continue; }
  let createdAt = Date.now();
  try {
    const first = execFileSync('git', ['log', '--diff-filter=A', '--format=%ct', '--', `plugins/${file}`], { encoding: 'utf8' }).trim().split('\n').pop();
    if (first) createdAt = Number(first) * 1000;
  } catch { /* A new file in a pull request has no history yet. */ }
  list.push({ id: file.replace(/\.anidorplugin$/, ''), plugin: p.id, file: `plugins/${file}`, name: clean(p.name, 60), description: clean(p.description, 600), author: clean(p.author, 40) || 'Someone', kinds: p.items.map((i) => i.kind), size: text.length, version: Math.round(Number(p.version) || 1), createdAt });
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
if (process.argv.includes('--check')) console.log(`${list.length} plugins, all fine`);
else {
  writeFileSync('index.json', `${JSON.stringify({ format: 1, plugins: list }, null, 1)}\n`);
  console.log(`index.json: ${list.length} plugins`);
}
