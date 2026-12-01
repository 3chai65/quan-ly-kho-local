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
/* CHE_DO=tab300: N lần (mặc định 300) chuyển vòng 5 tab, cứ 50 lần ghi footprint + số node DOM + listener + timer (hook trong trang thử). */
const HOOK = `(() => { const T = [], ap = EventTarget.prototype.addEventListener, rp = EventTarget.prototype.removeEventListener, M = new WeakMap();
  EventTarget.prototype.addEventListener = function (t, f, o) { if (f) { let m = M.get(this); if (!m) { m = new Set(); M.set(this, m); T.push(new WeakRef(this)); } m.add(t + '|' + !!(o === true || (o && o.capture)) + '|' + (f.__id || (f.__id = Math.random()))); } return ap.call(this, t, f, o); };
  EventTarget.prototype.removeEventListener = function (t, f, o) { const m = M.get(this); if (m && f) m.delete(t + '|' + !!(o === true || (o && o.capture)) + '|' + f.__id); return rp.call(this, t, f, o); };
  const I = new Set(), O = new Set(), si = setInterval, ci = clearInterval, st = setTimeout, ct = clearTimeout;
  window.setInterval = function (f, d, ...a) { const id = si(f, d, ...a); I.add(id); return id; }; window.clearInterval = function (id) { I.delete(id); return ci(id); };
  window.setTimeout = function (f, d, ...a) { const id = st(function () { O.delete(id); return typeof f === 'function' ? f.apply(this, arguments) : undefined; }, d, ...a); O.add(id); return id; }; window.clearTimeout = function (id) { O.delete(id); return ct(id); };
  window.__doDem = () => { let nghe = 0, el = 0, song = 0; for (const w of T) { const x = w.deref(); if (!x) continue; const m = M.get(x); if (!m || !m.size) continue; song++; nghe += m.size; if (x.nodeType === 1 && x.isConnected) el++; }
    return { dom: document.querySelectorAll('*').length, listener: nghe, dichCoListener: song, phanTuGanTrang: el, interval: I.size, timeoutCho: O.size }; }; })();`;
async function tab300() {
  const N = Number(process.env.N || 300), TABS = ['retailBox', 'remedyBox', 'nhapBox', 'invBox', 'expBox'];
  const s = await batServer();
  try {
    const { b, pg } = await moTrinhDuyet(1113, 700); await napMau(pg); await pg.addInitScript(HOOK);
    await pg.goto(URL0 + '/'); await ngu(10);
    const diem = [];
    const do1 = async i => { await ngu(3); const d = doRam(), c = await pg.evaluate(() => window.__doDem()); diem.push({ lan: i, mb: d.tong, ...c }); ghi(`tab300 lần ${i}: ${d.tong} MB, DOM ${c.dom}, listener ${c.listener} (${c.phanTuGanTrang} phần tử trên trang), interval ${c.interval}, timeout chờ ${c.timeoutCho}`); };
    await do1(0);
    for (let i = 1; i <= N; i++) { await pg.click(`#tabs [data-tab=${TABS[i % 5]}]`); await ngu(0.3); if (i % 50 === 0) await do1(i); }
    fs.writeFileSync(F.replace(/\.txt$/, '-tab300.json'), JSON.stringify(diem, null, 1));
    const buoc = diem.slice(1).map((d, k) => +((d.mb - diem[k].mb) / 50).toFixed(3));
    ghi(`TÓM TẮT tab300: MB/lần theo từng 50 lần = ${buoc.join(', ')}; DOM ${diem[0].dom}→${diem.at(-1).dom}; listener ${diem[0].listener}→${diem.at(-1).listener}; interval ${diem[0].interval}→${diem.at(-1).interval}`);
    await b.close();
  } finally { s.tat(); }
}
if (process.env.CHE_DO === 'tab300') { await tab300(); process.exit(0); }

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
