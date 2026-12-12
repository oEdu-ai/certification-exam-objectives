// Dataset checks used by the validate workflow (and by the GH1 dry run).
//   node check-dataset.mjs <datasetRoot> [--links]
// Always: exams.json matches schema/exams.schema.json, and exams.json and the exams/ folders match one to one.
// With --links: every oedu.ai link (exam guide URLs and README links) must return 200 and keep its UTM query (failing);
// vendor source links are checked too, but only as warnings (vendor sites block bots).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import Ajv from 'ajv';

const root = process.argv[2] || '.';
const checkLinks = process.argv.includes('--links');
const failures = [];
const fail = (m) => { failures.push(m); console.error(`::error::${m}`); };
const warn = (m) => console.warn(`::warning::${m}`);

const data = JSON.parse(readFileSync(join(root, 'exams.json'), 'utf8'));
const schema = JSON.parse(readFileSync(join(root, 'schema', 'exams.schema.json'), 'utf8'));
const ajv = new Ajv({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
if (!validate(data)) for (const e of validate.errors) fail(`exams.json ${e.instancePath || '/'} ${e.message}`);

// exams.json <-> README folders
const expected = new Set(data.exams.map((e) => `exams/${e.vendorSlug}/${e.examSlug}/README.md`));
const found = new Set();
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name === 'README.md') found.add(relative(root, p).split(sep).join('/'));
  }
};
if (existsSync(join(root, 'exams'))) walk(join(root, 'exams'));
for (const p of expected) if (!found.has(p)) fail(`${p} is missing for an exam in exams.json`);
for (const p of found) if (!expected.has(p)) fail(`${p} has no exam in exams.json`);

// oedu.ai links: UTM tags present in the text (always), and live behavior (--links)
const required = { utm_source: 'github', utm_medium: 'referral', utm_campaign: 'exam-objectives' };
const urlsOf = (text) => [...text.replace(/`[^`]*`/g, '').matchAll(/https?:\/\/[^\s)>\]"]+/g)].map((m) => m[0].replace(/[.,;]+$/, ''));
const oeduLinks = new Set(data.exams.map((e) => e.examGuideUrl));
for (const p of ['README.md', ...found]) {
  if (!existsSync(join(root, p))) continue;
  for (const u of urlsOf(readFileSync(join(root, p), 'utf8'))) {
    let url; try { url = new URL(u); } catch { continue; }
    if (url.hostname !== 'oedu.ai' && url.hostname !== 'www.oedu.ai') continue;
    for (const [k, v] of Object.entries(required)) if (url.searchParams.get(k) !== v) fail(`${p}: oedu.ai link without ${k}=${v}: ${u}`);
    if (!url.searchParams.get('utm_content')) fail(`${p}: oedu.ai link without utm_content: ${u}`);
    oeduLinks.add(u);
  }
}

if (checkLinks) {
  const get = async (u) => {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'oedu-dataset-link-check/1.0' } });
        await r.arrayBuffer();
        return r;
      } catch (e) { if (attempt === 3) return { status: 0, url: u, error: String(e) }; }
    }
  };
  for (const u of [...oeduLinks].sort()) {
    const r = await get(u);
    if (r.status !== 200) { fail(`oedu.ai link did not return 200 (${r.status}): ${u}`); continue; }
    const final = new URL(r.url);
    for (const [k, v] of Object.entries(required)) if (final.searchParams.get(k) !== v) fail(`oedu.ai link lost ${k} on redirect: ${u}`);
    if (final.searchParams.get('utm_content') !== new URL(u).searchParams.get('utm_content')) fail(`oedu.ai link lost utm_content on redirect: ${u}`);
  }
  const sources = [...new Set(data.exams.flatMap((e) => e.sources))].sort();
  for (const u of sources) {
    const r = await get(u);
    if (r.status < 200 || r.status >= 400) warn(`vendor source link returned ${r.status}: ${u}`);
  }
}

console.log(failures.length ? `${failures.length} problem(s)` : `OK: ${data.exams.length} exams${checkLinks ? ', links checked' : ''}`);
process.exit(failures.length ? 1 : 0);
