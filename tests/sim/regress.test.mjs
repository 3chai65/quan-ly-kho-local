/** Hồi quy 2.41.5 — lỗi (a): op đã tới hub nhưng mất phản hồi, tải lại, rồi xóa dòng → dòng không được hiện lại (B dựng từ thân op đã gửi). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { startHub } from './engine.mjs';
import { runScenario } from './ops.mjs';

import { REGRESS_CASES as CASES } from './hoi-quy.mjs';
for (const [name, raw] of Object.entries(CASES)) { const { steps, env, skip } = Array.isArray(raw) ? { steps: raw } : raw;
  test('hồi quy (a): ' + name, { timeout: 60000, skip }, async () => {
    const hub = await startHub({ env });
    try {
      const r = await runScenario(hub, steps, { seed: 1, machines: 2 });
      assert.equal(r.ok, true, r.violations.map(v => v.code + ': ' + v.msg).join('\n'));
    } finally { await hub.stop(); }
  });
}
