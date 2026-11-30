/** Giả lập đồng bộ: npm run sim -- [--n 5000] [--seed 1] [--exhaustive 3] [--close 10] [--len 10] [--nodel] [--mutant 2.40.3|all] */
import { runAll, describe } from '../tests/sim/run.mjs';
import { MUTANTS, makeServerDir } from '../tests/sim/mutants.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../tests/sim/engine.mjs';

const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : (a[i + 1] === undefined || a[i + 1].startsWith('--') ? true : a[i + 1]); };
const opts = { n: Number(arg('n', 500)), seed0: Number(arg('seed', 1)), exhaustiveOps: Number(arg('exhaustive', 2)), closeEvery: Number(arg('close', 10)), len: Number(arg('len', 10)), del: !arg('nodel', false), ext: !!arg('ext', false), maxFailures: Number(arg('max', 5)) };
const which = arg('mutant', null);

async function one(m) {
  const o = { ...opts, stopAtFirst: true };
  if (m) { if (m.client) o.mutate = m.client; if (m.server) o.srcDir = makeServerDir(m); }
  try { return await runAll(o); } finally { if (m && m.server) try { fs.rmSync(path.join(ROOT, 'tests', 'sim', '.mut-' + m.id), { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch {} }
}
if (which) {
  const list = which === true || which === 'all' ? MUTANTS : MUTANTS.filter(m => m.id === which);
  for (const m of list) {
    const r = await one(m), f = r.failures[0];
    console.log((f ? 'BẮT ĐƯỢC ' : 'KHÔNG BẮT ') + m.id + ' (' + m.desc + ') sau ' + r.count + ' kịch bản, ' + r.ms + ' ms' + (f ? '\n' + describe(f) : ''));
  }
} else {
  const r = await runAll({ ...opts, onProgress: (i, f) => console.log('...', i, 'ngẫu nhiên, lỗi', f) });
  console.log('kịch bản', r.count, 'ms', r.ms, 'phản ví dụ', r.failures.length, 'lớp đã biết (xóa dòng hiện lại, chưa sửa):', r.known.length);
  for (const f of r.failures) console.log(describe(f));
  process.exit(r.failures.length ? 1 : 0);
}
