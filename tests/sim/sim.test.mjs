/** Bộ giả lập đồng bộ trên HEAD: vét cạn 2 máy × ≤2 thao tác (mạng giao/rớt/trễ) + bộ seed cố định. Chạy dài: npm run sim -- --n 50000 (xem tests/sim/engine.mjs). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { runAll, describe } from './run.mjs';

test('giả lập đồng bộ: vét cạn ≤2 thao tác + 80 seed cố định, mọi bất biến giữ', { timeout: 180000 }, async () => {
  /* del=false: xóa phiếu nhập song song với bán là phản ví dụ I1 đã biết (báo cáo BA), chưa sửa nên bộ cố định bỏ qua */
  const r = await runAll({ n: 80, seed0: 1, exhaustiveOps: 2, closeEvery: 10, del: true });
  assert.equal(r.failures.length, 0, r.failures.map(describe).join('\n'));
  assert.equal(r.known.length, 0, '2.41.13 SIM-B1: bộ cố định không được rơi vào lớp "đã biết" (seed ' + r.known.join(',') + ')');
  assert.ok(r.count >= 200);
});

/* 2.41.13 SIM-B2: lượt ext (đơn thuốc chén, sửa phiếu, xóa phiếu sinh ngẫu nhiên), seed nhỏ để CI ~10–15 s. */
test('giả lập đồng bộ ext: 60 seed cố định có thuốc chén/sửa/xóa phiếu, mọi bất biến giữ', { timeout: 180000 }, async () => {
  const r = await runAll({ n: 60, seed0: 1, exhaustiveOps: 0, closeEvery: 10, del: true, ext: true });
  assert.equal(r.failures.length, 0, r.failures.map(describe).join('\n'));
  assert.equal(r.known.length, 0, 'seed rơi lớp đã biết: ' + r.known.join(','));
  assert.equal(r.count, 60);
});
