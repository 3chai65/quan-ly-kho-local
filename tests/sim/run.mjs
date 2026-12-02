/** Chạy vét cạn + ngẫu nhiên, thu gọn phản ví dụ. Dùng bởi tests/sim/sim.test.mjs và scripts/sim.mjs. */
import { startHub } from './engine.mjs';
import { runScenario, randomSteps, exhaustive, shrink } from './ops.mjs';

/**
 * opts: { n (ngẫu nhiên), seed0, exhaustiveOps (0 = bỏ), closeEvery (cứ k kịch bản ngẫu nhiên thì thêm chốt sổ), mutate, srcDir, stopAtFirst, maxFailures, steps (độ dài ngẫu nhiên), solo }
 * Trả { count, ms, failures: [{ phase, seed, steps, violations }] } (steps đã thu gọn).
 */
export async function runAll(opts = {}) {
  const { n = 200, seed0 = 1, exhaustiveOps = 3, closeEvery = 10, mutate = null, srcDir, stopAtFirst = false, maxFailures = 5, len = 10, del = true, ext = false, onProgress } = opts;
  const hub = await startHub({ srcDir });
  const t0 = Date.now(), failures = [], known = []; /* known: lớp THẬT đã báo, chưa sửa (docs/review.md §5b): xóa dòng sau khi PUT mất phản hồi → dòng hiện lại; chỉ đếm, không thu gọn */
  /* I7 kèm theo chỉ được miễn khi là đơn của chính dòng vừa hiện lại (2.41.13 SIM-B1; trước đây miễn mọi đơn) */
  const isKnown = r => { const back = r.violations.filter(v => v.code === 'I2' && v.id), oids = new Set(back.map(v => v.oid).filter(Boolean)); return back.length > 0 && r.violations.every(v => back.includes(v) || (v.code === 'I7' && oids.has(v.oid))); };
  let count = 0;
  const base = { mutate, srcDir };
  const fail = async (phase, seed, steps, r, o) => {
    const small = await shrink(hub, steps, o);
    const rr = await runScenario(hub, small, o);
    failures.push({ phase, seed, steps: small, violations: rr.violations.length ? rr.violations : r.violations });
  };
  try {
    if (exhaustiveOps > 0) {
      for (const steps of exhaustive(exhaustiveOps)) {
        count++;
        const o = { ...base, seed: 1 };
        const r = await runScenario(hub, steps, o);
        if (!r.ok) { await fail('exhaustive', 1, steps, r, o); if (stopAtFirst || failures.length >= maxFailures) return { count, ms: Date.now() - t0, failures, known }; }
      }
    }
    for (let i = 0; i < n; i++) {
      const seed = seed0 + i;
      const withClose = closeEvery > 0 && i % closeEvery === 0;
      const machines = withClose ? 3 : 2; /* ca chốt sổ: 3 máy */
      const steps = randomSteps(seed, { n: len, del, machines, ext });
      count++;
      const o = { ...base, seed, machines, closeAtEnd: withClose };
      const r = await runScenario(hub, steps, o);
      if (!r.ok && isKnown(r)) known.push(seed);
      else if (!r.ok) { await fail('random', seed, steps, r, o); if (stopAtFirst || failures.length >= maxFailures) break; }
      if (onProgress && i % 500 === 499) onProgress(i + 1, failures.length);
    }
  } finally { await hub.stop(); }
  return { count, ms: Date.now() - t0, failures, known };
}

export function describe(f) {
  return `[${f.phase} seed=${f.seed}] ` + [...new Set(f.violations.map(v => v.code))].join(',') + '\n  ' + f.violations.slice(0, 3).map(v => v.code + ': ' + v.msg).join('\n  ') + '\n  bước: ' + f.steps.map(s => JSON.stringify(s)).join(' ');
}
