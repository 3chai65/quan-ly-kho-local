/** Hồi quy 2.41.5 (Auditor): hai thẻ dùng chung localStorage/IDB; B tải lại không được lấy thân op của thẻ A làm B. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, startHub } from './engine.mjs';
import { doOp } from './ops.mjs';
const tick = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
const OLD = false;
test('hồi quy 2.41.5: hai thẻ cùng origin, op của thẻ khác không bị coi là đã xóa', { timeout: 60000 }, async () => {
const hub = await startHub();
try {
  const sim = new Sim(hub, { seed: 1, machines: 2, mutate: OLD ? js => js.replace('var B = ownLandedBase(d) || baseFor(cloudBase)', 'var B = baseFor(cloudBase)') : null });
  await sim.init();
  const [A, B2] = sim.machines;
  B2.ls = A.ls; B2.idb = A.idb; await B2.reload(); /* hai thẻ cùng origin: chung localStorage + IndexedDB */
  await sim.deliverAll('ok'); await tick();
  const q = () => sim.pending().map(r => r.m.name + ' ' + (r.opts.method || 'GET') + ' ' + r.url);
  // thẻ B sửa Y1, PUT treo (pushing=true)
  await doOp(sim, { m: 1, k: 'nhap', pid: 'PB', qty: 2 }); await tick();
  for (const r of sim.pending()) if (r.m === B2 && (r.opts.method || 'GET') === 'GET') await sim.deliver(r, 'ok');
  await tick();
  console.log('sau Y1', q());
  // thẻ A nhập X1 (PA 3), PUT tới hub nhưng rớt phản hồi; rồi đóng thẻ A
  await doOp(sim, { m: 0, k: 'nhap', pid: 'PA', qty: 3 }); await tick();
  for (const r of sim.pending()) if (r.m === A && (r.opts.method || 'GET') === 'GET') await sim.deliver(r, 'ok');
  await tick();
  for (const r of sim.pending()) if (r.m === A && r.opts.method === 'PUT') await sim.deliver(r, 'drop');
  await tick(20);
  const xIds = A.api.getDb().transactions.filter(t => t.productId === 'PA' && t.qty === 3).map(t => t.id);
  console.log('X1 id', xIds, 'hub co X1:', (await hub.state()).transactions.some(t => xIds.includes(t.id)));
  A.bootN += 100; A.timers = []; for (const r of sim.queue) if (r.m === A) r.done = true;
  sim.machines = [B2];
  // thẻ B sửa Y2 khi PUT Y1 còn treo → ghi KEY chung (không có X1)
  await doOp(sim, { m: 0, k: 'nhap', pid: 'PB', qty: 1 }); await tick(20);
  console.log('truoc reload', q(), 'B dirty', B2.api.isDirty());
  await B2.reload(); await tick(20);
  await sim.settle();
  const hs = await hub.state();
  assert.equal(hs.transactions.some(t => xIds.includes(t.id)), true, 'phiếu của thẻ A bị mất khỏi hub');
  assert.equal(hs.products.find(p => p.id === 'PA').stock, 13);
  console.log('so tx hub', hs.transactions.map(t => t.productId + ':' + t.qty).join(' '));
} finally { await hub.stop(); }
});
