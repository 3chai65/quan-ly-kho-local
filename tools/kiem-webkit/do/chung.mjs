// Dùng chung: server thử (cổng riêng, DB thử), thiết bị chủ thử, dữ liệu mẫu. KHÔNG dùng ~/kho/data.
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { webkit } from 'playwright';
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..', '..'); /* gốc repo (có server.js); file này nằm ở tools/kiem-webkit/do/ */
export const PORT = 18787, URL0 = 'http://127.0.0.1:' + PORT, CODE = 'THU-WEBKIT-1234-5678';
export async function batServer() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kiem-webkit-db-'));
  const p = spawn(process.execPath, [path.join(ROOT, 'server.js')], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', DATA_DIR: dir, QLK_SETUP_CODE: CODE }, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
  for (let i = 0; i < 100 && !/đang chạy/.test(log); i++) await new Promise(r => setTimeout(r, 100));
  return { p, dir, log: () => log, tat() { p.kill(); fs.rmSync(dir, { recursive: true, force: true }); } };
}
const P = (id, name, stock, cost) => ({ id, name, stock, costPrice: cost });
export const MAU = {
  products: [P('A', 'A Giao', 5, 900000), P('B', 'Bạch Truật', 12.5, 250000), P('C', 'Cam Thảo', 30, 180000), P('D', 'Đương Quy Toàn Thân Loại Một', 8, 420000), P('E', 'Hoàng Kỳ', 20, 300000)],
  transactions: [
    { id: 'n1', date: '2026-11-20', type: 'NHAP', productId: 'B', qty: 12.5, price: 250000, total: 3125000 },
    { id: 'n2', date: '2026-11-21', type: 'NHAP', productId: 'C', qty: 31, price: 180000, total: 5580000 },
    { id: 'b1', date: '2026-11-25', type: 'BAN', productId: 'C', qty: 1, price: 300000, total: 300000, retail: true, oid: 'o1' },
    { id: 'b2', date: '2026-11-26', type: 'BAN', productId: 'A', qty: 0.011, price: 1500000, total: 16500, rx: true, g: 11, thang: 1, oid: 'o2', oname: 'Bác Thử' }],
  prescriptions: [{ id: 'r1', name: 'Bác Thử', total: 120000, thang: 1, items: [{ productId: 'A', grams: 11 }, { productId: 'B', grams: 150 }] }],
  updatedAt: 0, moneyUnit: 'dong' };
export async function moTrinhDuyet(w, h) {
  const b = await webkit.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: false, isMobile: false });
  const pg = await ctx.newPage();
  await pg.goto(URL0 + '/auth/setup');
  if (await pg.locator('input[name=code]').count()) {
    await pg.fill('input[name=code]', CODE);
    if (await pg.locator('input[name=name]').count()) await pg.fill('input[name=name]', 'webkit-thu');
    await pg.locator('form button, form input[type=submit]').first().click();
    await pg.waitForLoadState('load');
  }
  return { b, ctx, pg };
}
export async function napMau(pg) {
  const r = await pg.evaluate(async (m) => {
    const g = await fetch('/api/state'); const s = await g.json(); const base = (s.data || s).updatedAt || 0;
    const p = await fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'text/plain', 'X-Base-Updated': String(base) }, body: JSON.stringify(m) });
    return p.status + ' ' + (await p.text()).slice(0, 200);
  }, MAU);
  return r;
}
