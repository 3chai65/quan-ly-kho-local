// Đo RAM WebKit (Playwright) — server thử, DB thử. 10 lần tải lại + 10 lần chuyển tab Bán lẻ↔Thuốc chén,
// mỗi lần đợi CHO giây rồi ghi phys_footprint (footprint -p) của tiến trình WebContent của Playwright; sau mỗi khối để yên YEN phút.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { batServer, moTrinhDuyet, napMau, URL0 } from './do/chung.mjs';
const OUT = process.env.OUT || path.join(process.env.HOME, 'kho-tam');
const CHO = Number(process.env.CHO || 60), YEN = Number(process.env.YEN || 10);
const F = path.join(OUT, `webkit-ram-${new Date().toISOString().slice(0, 10)}.txt`);
const ghi = s => { const l = new Date().toTimeString().slice(0, 8) + ' ' + s; fs.appendFileSync(F, l + '\n'); console.log(l); };
const wcPids = () => { try { return execFileSync('pgrep', ['-f', 'ms-playwright.*WebContent'], { encoding: 'utf8' }).trim().split('\n').filter(Boolean); } catch { return []; } };
const mb = pid => { try { const m = /phys_footprint:\s+([\d.]+)\s*(KB|MB|GB)/.exec(execFileSync('footprint', ['-p', pid], { encoding: 'utf8' })); return m ? +(m[1] * (m[2] === 'GB' ? 1024 : m[2] === 'KB' ? 1 / 1024 : 1)).toFixed(1) : null; } catch { return null; } };
const doRam = () => { const ps = wcPids(); const v = ps.map(p => [p, mb(p)]); return { tong: +v.reduce((a, [, m]) => a + (m || 0), 0).toFixed(1), chiTiet: v.map(([p, m]) => p + '=' + m).join(' ') }; };
const ngu = s => new Promise(r => setTimeout(r, s * 1000));

const s = await batServer();
try {
  const { b, pg } = await moTrinhDuyet(1113, 700); await napMau(pg);
  await pg.goto(URL0 + '/'); await ngu(CHO);
  let d = doRam(); ghi(`BẮT ĐẦU (sau mở + ${CHO}s) ${d.tong} MB [${d.chiTiet}]`);
  const A = [d.tong];
  for (let i = 1; i <= 10; i++) { await pg.reload(); await ngu(CHO); d = doRam(); A.push(d.tong); ghi(`tải lại ${i}: ${d.tong} MB [${d.chiTiet}]`); }
  await ngu(YEN * 60); d = doRam(); ghi(`để yên ${YEN} phút sau tải lại: ${d.tong} MB`);
  const yen1 = d.tong;
  const B = [d.tong];
  for (let i = 1; i <= 10; i++) { await pg.click(`#tabs [data-tab=${i % 2 ? 'remedyBox' : 'retailBox'}]`); await ngu(CHO); d = doRam(); B.push(d.tong); ghi(`chuyển tab ${i}: ${d.tong} MB [${d.chiTiet}]`); }
  await ngu(YEN * 60); d = doRam(); ghi(`để yên ${YEN} phút sau chuyển tab: ${d.tong} MB`);
  ghi(`TÓM TẮT tải lại: ${A[0]}→${A[10]} MB = ${((A[10] - A[0]) / 10).toFixed(1)} MB/lần; để yên → ${yen1} | chuyển tab: ${B[0]}→${B[10]} = ${((B[10] - B[0]) / 10).toFixed(1)} MB/lần; để yên → ${d.tong}`);
  await b.close();
} finally { s.tat(); }
