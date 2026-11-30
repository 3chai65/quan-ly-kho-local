/** Hồi quy 2.41.5 — lỗi (a): op đã tới hub nhưng mất phản hồi, tải lại, rồi xóa dòng → dòng không được hiện lại (B dựng từ thân op đã gửi). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { startHub } from './engine.mjs';
import { runScenario } from './ops.mjs';
import { describe } from './run.mjs';

const CASES = {
  'don-thuoc: rx, nhap, rot phan hoi, tai lai, xoa vi': [
    { a: 'op', m: 0, k: 'rx', pids: ['PA', 'PB'], thang: 2, unit: 7 }, { a: 'op', m: 0, k: 'nhap', pid: 'PB', qty: 2 },
    { a: 'deliver', idx: 2, mode: 'drop' }, { a: 'op', m: 0, k: 'reload' }, { a: 'op', m: 0, k: 'del', i: 2 }],
  'don-thuoc: rx, rot phan hoi, xoa vi (khong tai lai)': [
    { a: 'op', m: 0, k: 'rx', pids: ['PA', 'PB'], thang: 2, unit: 7 }, { a: 'deliver', idx: 2, mode: 'drop' }, { a: 'op', m: 0, k: 'del', i: 2 }],
};
for (const [name, steps] of Object.entries(CASES)) {
  test('hồi quy (a): ' + name, { timeout: 60000 }, async () => {
    const hub = await startHub();
    try {
      const r = await runScenario(hub, steps, { seed: 1, machines: 2 });
      assert.equal(r.ok, true, r.violations.map(v => v.code + ': ' + v.msg).join('\n'));
    } finally { hub.stop(); }
  });
}
