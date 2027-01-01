// Checks the production build in dist/ against bundle-budget.json (gzip kB).
// Prints a table, adds it to the GitHub job summary when run in CI, and
// exits with 1 when any budget is exceeded.
import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = process.argv[2] ?? 'dist';
const budget = JSON.parse(readFileSync('bundle-budget.json', 'utf8'));
const assets = join(dist, 'assets');
const kb = (bytes) => Math.round((bytes / 1024) * 100) / 100;
const gz = (file) => gzipSync(readFileSync(join(assets, file))).length;

const html = readFileSync(join(dist, 'index.html'), 'utf8');
const entryName = html.match(/<script[^>]+src="[^"]*assets\/([^"]+\.js)"/)?.[1];
if (!entryName) {
  console.error('Could not find the entry script in index.html.');
  process.exit(1);
}

const files = readdirSync(assets);
const js = files.filter((f) => f.endsWith('.js')).map((f) => ({ f, size: gz(f) }));
const css = files.filter((f) => f.endsWith('.css')).map((f) => ({ f, size: gz(f) }));
const lazy = js.filter((x) => x.f !== entryName).sort((a, b) => b.size - a.size);
const entry = js.find((x) => x.f === entryName);

const rows = [
  ['Entry JS', entry ? kb(entry.size) : 0, budget.entryJs, entryName],
  [
    'Largest lazy chunk',
    lazy[0] ? kb(lazy[0].size) : 0,
    budget.largestLazyChunk,
    lazy[0]?.f ?? '-',
  ],
  ['All JS', kb(js.reduce((n, x) => n + x.size, 0)), budget.totalJs, `${js.length} files`],
  ['All CSS', kb(css.reduce((n, x) => n + x.size, 0)), budget.totalCss, `${css.length} files`],
];

const table = [
  '| Check | Size (kB gzip) | Budget | Status | File |',
  '| --- | ---: | ---: | --- | --- |',
  ...rows.map(
    ([name, size, max, file]) =>
      `| ${name} | ${size} | ${max} | ${size <= max ? 'ok' : 'OVER'} | ${file} |`,
  ),
].join('\n');

process.stdout.write(`${table}\n`);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Bundle size\n\n${table}\n`);
}
const over = rows.filter(([, size, max]) => size > max);
if (over.length) {
  console.error(`\nOver budget: ${over.map(([name]) => name).join(', ')}`);
  process.exit(1);
}
