/** Giả lập đồng bộ: npm run sim -- [--n 5000] [--seed 1] [--exhaustive 3] [--close 10] [--len 10] [--nodel] [--mutant 2.40.3|all] */
import { runAll, describe } from '../tests/sim/run.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from '../tests/sim/engine.mjs';
import { MUTANTS, makeServerDir, removeServerDir } from '../tests/sim/mutants.mjs';
import { startHub } from '../tests/sim/engine.mjs';
import { runScenario } from '../tests/sim/ops.mjs';
import { REGRESS_CASES } from '../tests/sim/hoi-quy.mjs';

const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : (a[i + 1] === undefined || a[i + 1].startsWith('--') ? true : a[i + 1]); };
const opts = { n: Number(arg('n', 500)), seed0: Number(arg('seed', 1)), exhaustiveOps: Number(arg('exhaustive', 2)), closeEvery: Number(arg('close', 10)), len: Number(arg('len', 10)), del: !arg('nodel', false), ext: !!arg('ext', false), maxFailures: Number(arg('max', 5)) };
const which = arg('mutant', null);

/* Đột biến server: chạy tests/server.test.mjs trong bản sao đã đột biến (không ghi vào repo). Bản sao KHÔNG đột biến phải xanh trước, nếu không "đỏ" chẳng chứng minh gì. */
function serverTests(dir, file = 'tests/server.test.mjs', pattern = null) {
  fs.cpSync(path.join(ROOT, 'tests'), path.join(dir, 'tests'), { recursive: true });
  const r = spawnSync(process.execPath, ['--test', ...(pattern ? ['--test-name-pattern=' + pattern] : []), file], { cwd: dir, encoding: 'utf8', timeout: 180000 });
  if (r.status === null) throw new Error('server test không chạy xong (' + (r.signal || (r.error && r.error.message)) + ')');
  return { ok: r.status === 0, tail: String(r.stdout || '').split('\n').filter(l => /^# (pass|fail)/.test(l)).join(' ') || ('exit ' + r.status) };
}
const cleanChecked = new Set(); /* 2.41.28: mutant có thể chỉ định file test (m.test, vd client.test cho đột biến src/app.js) */
function serverTestsCatch(m, dir) {
  if (!m || !m.server) return null;
  const file = m.test || 'tests/server.test.mjs', pat = m.testPattern || null, key = file + '|' + pat; /* bản sao chỉ có mã + tests: test cần docs/git thì lọc theo tên */
  if (!cleanChecked.has(key)) {
    const clean = makeServerDir({ id: 'goc' });
    try { const r = serverTests(clean, file, pat); if (!r.ok) throw new Error(file + ' đỏ khi CHƯA đột biến: ' + r.tail); } finally { removeServerDir(clean); }
    cleanChecked.add(key);
  }
  const r = serverTests(dir, file, pat);
  return r.ok ? null : r.tail; /* test xanh dưới đột biến = chưa bắt được */
}
async function one(m) {
  const o = { ...opts, stopAtFirst: true };
  if (m) { if (m.client) o.mutate = m.client; if (m.server) o.srcDir = makeServerDir(m); }
  try {
    /* ca hoi quy co dinh chay TRUOC (nhanh); khong bat duoc moi tim kiem ngau nhien day du */
    const hq = [];
    const norm = x => Array.isArray(x) ? { steps: x } : x; /* ca cũ là mảng bước; ca mới {steps, env, skip} */
    if (m) for (const [name, raw] of Object.entries(REGRESS_CASES)) { const { steps, env, skip } = norm(raw);
      if (skip) continue;
      const hub = await startHub({ srcDir: o.srcDir, env });
      try { const rr = await runScenario(hub, steps, { seed: 1, machines: 2, mutate: o.mutate, srcDir: o.srcDir }); if (!rr.ok) { hq.push({ phase: 'hoi-quy: ' + name, seed: 1, steps, violations: rr.violations }); break; } }
      finally { await hub.stop(); }
    }
    if (hq.length) return { count: hq.length, ms: 0, failures: hq, known: [] };
    const stc = serverTestsCatch(m, o.srcDir);
    if (stc) return { count: 0, ms: 0, failures: [{ phase: 'server-test', seed: 0, steps: [], violations: [{ code: 'TEST', msg: 'test server đỏ dưới đột biến: ' + stc }] }], known: [] };
    return await runAll(o);
  } finally { if (m && m.server) try { removeServerDir(o.srcDir); } catch (e) { console.warn('[sim] không xóa được ' + o.srcDir + ': ' + e.message); } }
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
