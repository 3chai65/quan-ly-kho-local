/**
 * Bộ giả lập đồng bộ (việc BA). Chạy MÃ THẬT: server.js (tiến trình con, DB tạm) + src/app.js (mỗi máy ảo một ngữ cảnh vm riêng,
 * localStorage + IndexedDB giả riêng, đồng hồ giả, hẹn giờ giả, mạng giả đặt ở giữa). Không thêm package.
 * Mô hình: mọi request của máy ảo vào HÀNG ĐỢI; kịch bản quyết định giao (ok), giao tới hub nhưng rớt phản hồi (drop), hoặc mất hẳn (lose),
 * và thứ tự giao (đảo/trễ). Bất biến I1–I9 kiểm trong checkInvariants().
 */
import vm from 'node:vm';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SETUP_CODE = 'SIMCODE2026KHO';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const tick = async (n = 6) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };

/* ---------- PRNG có seed ---------- */
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  next.int = n => Math.floor(next() * n);
  next.pick = a => a[next.int(a.length)];
  return next;
}

/* ---------- Hub thật (tiến trình con) ---------- */
function freePort() {
  return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); });
}
/** srcDir: thư mục chứa server.js (mặc định repo; bản đột biến là bản sao). today: ngày giả cho chốt sổ. */
export async function startHub({ srcDir = ROOT, today = '2027-02-10', env } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qlk-sim-'));
  const port = await freePort();
  const run = () => spawn(process.execPath, ['server.js'], { cwd: srcDir, env: { ...process.env, ...(env || {}), PORT: String(port), DATA_DIR: dir, QLK_SETUP_CODE: SETUP_CODE, QLK_CLOSE_TODAY: today }, stdio: 'ignore' });
  let child = run();
  const base = `http://127.0.0.1:${port}`;
  const up = async () => { for (let i = 0; i < 200; i++) { try { if ((await fetch(base + '/healthz')).ok) return; } catch (e) { /* chưa lên */ } await sleep(100); } };
  const down = async () => { if (child.exitCode === null && child.signalCode === null) { const done = new Promise(r => child.once('exit', r)); child.kill(); await done; } };
  await up();
  const su = await fetch(`${base}/auth/setup`, { method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: SETUP_CODE, name: 'Sim' }).toString() });
  const cookie = String(su.headers.getSetCookie()[0] || '').split(';')[0];
  if (!cookie) throw new Error('không thiết lập được thiết bị chủ cho hub giả lập');
  const hub = {
    base, dir, cookie,
    /** gọi HTTP thật tới hub; trả {status, json(), headers} (đã đọc thân) */
    async raw(method, url, headers, body) {
      const r = await fetch(base + url, { method, headers: { Cookie: cookie, ...(headers || {}) }, body });
      const text = await r.text();
      return { status: r.status, ok: r.status >= 200 && r.status < 300, headers: r.headers, text, json: async () => JSON.parse(text) };
    },
    async state() { const r = await hub.raw('GET', '/api/state?t=' + Date.now()); const j = await r.json(); return { ...j.data, updatedAt: Number(j.data.updatedAt || j.updatedAt) }; },
    /** chỉ cho HARNESS đặt lại hub giữa các kịch bản (máy ảo không bao giờ dùng X-Force) */
    async reset(st) {
      const r = await hub.raw('PUT', '/api/state', { 'Content-Type': 'application/json', 'X-Force': '1' }, JSON.stringify({ moneyUnit: 'dong', ...st }));
      if (r.status !== 200) throw new Error('reset hub lỗi ' + r.status + ' ' + r.text.slice(0, 200));
    },
    /* 2.41.21 (R3): chờ tiến trình con THOÁT (Windows khóa file đang mở) rồi mới xóa thư mục dữ liệu; lỗi xóa thì cảnh báo, không nuốt. */
    /* 2.41.28 (S3): sao lưu như hub (VACUUM INTO) và khôi phục đúng quy trình README-LOCAL (dừng, chép backup vào app.db, xóa WAL/SHM, chạy lại; auth.db giữ nên cookie còn) */
    async backup() { const Database = createRequire(path.join(srcDir, 'server.js'))('better-sqlite3'); const d = new Database(path.join(dir, 'app.db'), { readonly: true }); fs.rmSync(path.join(dir, 'sim-bak.db'), { force: true }); d.prepare('VACUUM INTO ?').run(path.join(dir, 'sim-bak.db')); d.close(); },
    async restore() { await down(); for (const f of ['app.db-wal', 'app.db-shm']) fs.rmSync(path.join(dir, f), { force: true }); fs.copyFileSync(path.join(dir, 'sim-bak.db'), path.join(dir, 'app.db')); child = run(); await up(); },
    async stop() {
      await down();
      try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) { console.warn('[sim] không xóa được ' + dir + ': ' + e.message); }
    }
  };
  return hub;
}

/* ---------- Mã client (có thể đột biến) ---------- */
const EXPORTS = `
globalThis.__sim = {
  getToasts: function(){ return globalThis.__toasts || []; }, getMl: function(){ return globalThis.__ml || []; },
  getDb: function(){ return db; }, setDb: function(v){ db = v; }, getBase: function(){ return cloudBase; }, isDirty: function(){ return dirty; },
  pushState: pushState, pullState: pullState, discardUnsynced: discardUnsynced, autoRefresh: autoRefresh, freshThen: freshThen, pushPendingNow: pushPendingNow,
  saveRetail: saveRetail, saveNhap: saveNhap, saveRemedy: saveRemedy, delTx: delTx, openTxEdit: openTxEdit, saveTxEdit: saveTxEdit, closeTxEdit: closeTxEdit, saveEdit: saveEdit, delProduct: delProduct,
  setRetailItems: function(v){ retailItems = v; }, getRetailItems: function(){ return retailItems; },
  setNhapList: function(v){ nhapList = v; }, getNhapList: function(){ return nhapList; },
  setRemedyItems: function(v){ remedyItems = v; }, getRemedyItems: function(){ return remedyItems; },
  isConflictOpen: function(){ return conflictOpen; }, isPushing: function(){ return pushing; }, isRejected: function(){ return serverRejected || syncRejected; },
  closePreview: closePreview, closeRun: closeRun, findProduct: findProduct, todayISO: todayISO, sanitize: sanitize, mergeAny: (typeof mergeState === 'function')
};
})();`;
let _APP = null;
async function appSource() {
  if (_APP) return _APP;
  const mod = await import(pathToFileURL(path.join(ROOT, 'src', 'page.js')).href);
  _APP = mod.APP;
  return _APP;
}
async function buildCode(mutate) {
  let js = (await appSource()).replace(/%%BOOT%%/g, 'null').replace(/%%NEEDFETCH%%/g, 'false');
  if (mutate) js = mutate(js);
  if (!js.includes('function toast(msg, kind){')) throw new Error('không thấy toast()');
  js = js.replace('function toast(msg, kind){', () => 'function toast(msg, kind){ (globalThis.__toasts = globalThis.__toasts || []).push(String(msg));');
  const end = js.lastIndexOf('})();');
  if (end === -1) throw new Error('không tìm thấy điểm kết thúc IIFE');
  return js.slice(0, end) + EXPORTS;
}

function makeEl() {
  return {
    style: {}, dataset: {}, children: [], value: '', textContent: '', hidden: false, checked: false, disabled: false,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {}, getAttribute() { return null; }, removeAttribute() {}, hasAttribute() { return false; },
    appendChild(c) { this.children.push(c); return c; }, remove() {}, focus() {}, select() {}, click() {},
    addEventListener() {}, removeEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; },
    getBoundingClientRect() { return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; }, dispatchEvent() { return true; }, scrollIntoView() {}
  };
}

/* ---------- Mô phỏng ---------- */
export class Sim {
  constructor(hub, { seed = 1, mutate = null, machines = 2 } = {}) {
    this.hub = hub; this.rand = rng(seed); this.mutate = mutate; this.nMachines = machines;
    this.t0 = Date.parse('2027-02-01T05:00:00Z'); this.t = this.t0; this.queue = []; this.seq = 0; this.violations = []; this.log = [];
    this.hubMax = 0; this.writeSeen = new Set(); this.rxGrand = new Map(); this.edited = new Set(); this.conflicts409 = 0; this.expect = new Map(); this.removed = new Set(); this.forceSeen = 0; this.machines = [];
  }
  note(msg) { this.log.push(msg); }
  bad(code, msg) { this.violations.push({ code, msg }); }

  /* kịch bản mới: đặt lại hub (2 vị, tồn đầu 10 kg mỗi vị bằng dòng nhập) và dựng máy ảo */
  async init() {
    const mkP = (id, name, stock = 10) => ({ id, name, stock, costPrice: 1000 });
    const mkT = (id, pid) => ({ id, date: '2026-11-01', type: 'NHAP', productId: pid, qty: 10, price: 1000, total: 10000, cost: null, ts: 1793000000000 });
    await this.hub.reset({ products: [mkP('PA', 'Vị A'), mkP('PB', 'Vị B'), mkP('PC', 'Vị C', 0)], transactions: [mkT('T0A', 'PA'), mkT('T0B', 'PB')], prescriptions: [] });
    this.hubMax = (await this.hub.state()).updatedAt;
    for (let i = 0; i < this.nMachines; i++) this.machines.push(new Machine(this, 'M' + (i + 1)));
    for (const m of this.machines) await m.boot();
  }
  stop() { this.queue.length = 0; }

  /* đồng hồ giả toàn cục; chạy hẹn giờ đến hạn của mọi máy */
  async advance(ms) {
    const target = this.t + ms;
    for (;;) {
      let best = null;
      for (const m of this.machines) for (const tm of m.timers) if (!tm.dead && tm.at <= target && (!best || tm.at < best.tm.at)) best = { m, tm };
      if (!best) break;
      this.t = Math.max(this.t, best.tm.at);
      if (best.tm.period) best.tm.at += best.tm.period; else best.tm.dead = true;
      try { best.tm.fn(); } catch (e) { /* lỗi hẹn giờ không làm sập mô phỏng */ }
      await tick(2);
    }
    this.t = target;
    await tick(3);
  }

  pending() { return this.queue.filter(r => !r.done); }
  /** giao một request: mode 'ok' | 'drop' (hub ghi, mất phản hồi) | 'lose' (hub không thấy) */
  async deliver(req, mode = 'ok') {
    if (req.done) return;
    req.done = true;
    if (mode === 'lose') { req.reject(new TypeError('Failed to fetch')); await tick(); return; }
    const o = req.opts || {}, h = { ...(o.headers || {}) };
    if (h['X-Force'] === '1') { this.forceSeen++; this.bad('I6', 'máy ' + req.m.name + ' gửi X-Force (' + req.url + ')'); }
    let r;
    try { r = await this.hub.raw(o.method || 'GET', req.url, h, o.body); } catch (e) { req.reject(new TypeError('Failed to fetch')); return; }
    if ((o.method || 'GET') === 'PUT' && r.status === 409 && !/"closed"/.test(r.text)) { let j = null; try { j = JSON.parse(r.text); } catch (e) { /* bỏ qua */ } if (!(j && j.opsComplete === true && Array.isArray(j.ops) && j.ops.length)) this.conflicts409++; /* 409 có danh sách ops đầy đủ = client nhận ra lần ghi của chính mình (ownConflict), êm */ }
    if ((o.method || 'GET') === 'PUT' && r.status === 200) {
      let j = null; try { j = JSON.parse(r.text); } catch (e) { /* bỏ qua */ }
      const u = j && Number(j.updatedAt);
      /* gửi lại cùng X-Op-Id: hub trả đúng kết quả cũ (không phải lần ghi mới) nên cho phép trùng */
      if (u && !this.writeSeen.has(u)) { if (!(u > this.hubMax)) this.bad('I4', 'updatedAt hub không tăng chặt: ' + u + ' sau ' + this.hubMax); this.hubMax = Math.max(this.hubMax, u); this.writeSeen.add(u); }
    }
    if (mode === 'drop') { req.reject(new TypeError('Load failed')); await tick(); return; }
    req.resolve({ status: r.status, ok: r.ok, headers: r.headers, json: async () => JSON.parse(r.text), text: async () => r.text });
    await tick();
  }
  async deliverAll(mode = 'ok') { for (let g = 0; g < 50 && this.pending().length; g++) { for (const r of this.pending()) await this.deliver(r, mode); await tick(); } }

  /** lắng: mạng ổn, mọi máy đồng bộ xong */
  async settle() {
    for (let round = 0; round < 40; round++) {
      await this.deliverAll('ok');
      await this.advance(20000);
      await this.deliverAll('ok');
      for (const m of this.machines) { m.fire('visibilitychange'); await tick(3); }
      await this.deliverAll('ok');
      const hs = await this.hub.state();
      let ok = !this.pending().length;
      for (const m of this.machines) {
        const a = m.api;
        if (a.isDirty() || a.isPushing() || a.isConflictOpen() || a.getBase() !== hs.updatedAt) ok = false;
      }
      if (ok) return true;
    }
    return false;
  }
}

/* ---------- Máy ảo ---------- */
export class Machine {
  constructor(sim, name) {
    this.sim = sim; this.name = name; this.ls = new Map(); this.idb = new Map();
    this.timers = []; this.handlers = {}; this.confirms = []; this.toasts = []; this.api = null; this.bootN = 0;
  }
  fire(ev) { for (const h of [...(this.handlers[ev] || []), ...(this.handlers['w:' + ev] || [])]) { try { h({}); } catch (e) { /* bỏ qua */ } } }
  async boot() {
    const sim = this.sim, self = this;
    this.timers = []; this.handlers = {}; this.bootN++; this.els = {}; for (const k of ['#closeOut', '#closeConfirm', '#remedyThang', '#remedyUnitPrice', '#remedyName', '#editId', '#editName', '#editPrice', '#txEditName', '#txEditQty', '#txEditPrice']) this.els[k] = makeEl(); this.promptAnswer = null;
    const hs = await sim.hub.state();
    const code = await buildCode(sim.mutate);
    const store = this.ls, idb = this.idb;
    /* tải lại trang: bản app cũ chết hẳn (trình duyệt hủy mọi lời hứa/hẹn giờ) — nếu không, lời hứa dở của bản cũ ghi đè localStorage/IDB bằng dữ liệu cũ (lỗi giả lập đã gặp ở 6877/9257/16827) */
    const gen = this.bootN, alive = () => self.bootN === gen;
    const doc = {
      readyState: 'complete', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(),
      querySelector(sel) { return self.els[sel] || null; }, querySelectorAll() { return []; },
      createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
      addEventListener(ev, fn) { (self.handlers[ev] = self.handlers[ev] || []).push(fn); }, removeEventListener() {}
    };
    const localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { if (alive()) store.set(k, String(v)); }, removeItem: k => { if (alive()) store.delete(k); }, clear() { if (alive()) store.clear(); } };
    const indexedDB = {
      open() {
        const rq = {};
        setImmediate(() => {
          const dbh = {
            createObjectStore() {}, close() {},
            transaction() {
              const tx = {};
              tx.objectStore = () => ({
                get(k) { const r = {}; setImmediate(() => { r.result = idb.get(k); if (r.onsuccess) r.onsuccess({ target: r }); }); return r; },
                put(v, k) { if (alive()) idb.set(k, v); const r = {}; return r; }
              });
              setImmediate(() => setImmediate(() => { if (tx.oncomplete) tx.oncomplete(); }));
              return tx;
            }
          };
          rq.result = dbh; if (rq.onupgradeneeded) rq.onupgradeneeded(); if (rq.onsuccess) rq.onsuccess();
        });
        return rq;
      }
    };
    const FakeDate = class extends Date {
      constructor(...a) { if (a.length) super(...a); else super(sim.t); }
      static now() { return sim.t; }
    };
    const win = { addEventListener(ev, fn) { (self.handlers['w:' + ev] = self.handlers['w:' + ev] || []).push(fn); }, removeEventListener() {} };
    const fetchFn = (url, opts = {}) => !alive() ? new Promise(() => {}) : new Promise((resolve, reject) => { /* bản app cũ (đã tải lại) không gửi thêm gì */
      const req = { id: ++sim.seq, m: self, url: String(url), opts, resolve, reject, done: false };
      if (opts.signal && opts.signal.addEventListener) opts.signal.addEventListener('abort', () => { if (!req.done) { req.done = true; const e = new Error('aborted'); e.name = 'AbortError'; reject(e); } });
      sim.queue.push(req);
    });
    const sandbox = {
      console: { log() {}, warn() {}, error() {}, info() {} }, Intl, Date: FakeDate, Math, JSON, Number, String, Array, Object, parseFloat, isFinite, NaN, Infinity, Map, Set, Promise, AbortController,
      setTimeout(fn, ms) { const tm = { at: sim.t + (Number(ms) || 0), fn, period: 0, dead: !alive() }; self.timers.push(tm); return tm; },
      clearTimeout(tm) { if (tm && typeof tm === 'object') tm.dead = true; },
      setInterval(fn, ms) { const tm = { at: sim.t + ms, fn, period: ms, dead: !alive(), name: fn && fn.name }; self.timers.push(tm); return tm; },
      clearInterval(tm) { if (tm && typeof tm === 'object') tm.dead = true; },
      localStorage, indexedDB, document: doc, navigator: {}, location: { href: 'https://example.test/', reload() {} },
      crypto: { randomUUID: () => '00000000-0000-4000-8000-' + String(Math.random()).slice(2, 14) },
      confirm: (m) => { self.confirms.push(String(m)); return true; }, alert() {}, prompt: () => self.promptAnswer,
      addEventListener: win.addEventListener, removeEventListener() {},
      innerWidth: 1280, innerHeight: 720, scrollY: 0, scrollX: 0, devicePixelRatio: 1, requestAnimationFrame() { return 0; }, cancelAnimationFrame() {},
      getComputedStyle() { return { getPropertyValue() { return ''; } }; }, URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} },
      Blob: class {}, FileReader: class {}, MouseEvent: class {}, TextEncoder, matchMedia: () => ({ matches: false, addEventListener() {} }),
      fetch: fetchFn, __DB__: hs, __NEED_FETCH__: false
    };
    sandbox.window = sandbox; sandbox.globalThis = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox, { filename: 'sim-client.js' });
    this.api = sandbox.__sim;
    this.sandbox = sandbox;
    await tick(10);
  }
  /** tải lại trang: nạp lại từ localStorage + IndexedDB (đã ghi xong) và bản hub nhúng sẵn */
  async reload() {
    await tick(10);
    for (const r of this.sim.queue) if (r.m === this && !r.done) { r.done = true; r.reject(new TypeError('Failed to fetch')); }
    await this.boot();
  }
}

/* ---------- Bất biến ---------- */
const isInt = n => Number.isInteger(n);
const near = (a, b) => Math.abs(a - b) < 1e-6;
export function stockCheck(st, skip = new Set()) {
  const bad = [], sum = {};
  for (const t of st.transactions) sum[t.productId] = (sum[t.productId] || 0) + (t.type === 'NHAP' ? Number(t.qty) : -Number(t.qty));
  for (const p of st.products) if (!skip.has(p.id) && !near(Number(p.stock), sum[p.id] || 0)) bad.push(p.id + ': tồn ' + p.stock + ' ≠ nhập−bán ' + (sum[p.id] || 0));
  return bad;
}
/** 2.41.13 (SIM-A1/A2): tên vị trong toast gộp → id. clamped: vị bị kẹp tồn về 0; refused: vị có phiếu nhập bị từ chối xóa/sửa. */
function mergeNotes(sim, hs) {
  const idOf = {}; for (const p of hs.products) idOf[p.name] = p.id;
  const clamped = new Set(), refused = new Set(), add = (set, name) => { const id = idOf[name.trim()]; if (id) set.add(id); };
  for (const m of sim.machines) for (const x of m.api.getToasts()) {
    const c = /tồn âm sau gộp đặt về 0: (.*?) — hãy đối soát/.exec(x); if (c) c[1].split(', ').forEach(n => add(clamped, n));
    for (const r of x.matchAll(/Phiếu nhập (.+?) \d{2}\/\d{2}\/\d{4} không xóa[/]sửa được vì máy khác đã bán/g)) add(refused, r[1]);
  }
  return { clamped, refused };
}
export async function checkInvariants(sim, { settled = true, solo = false } = {}) {
  const v = [];
  const hs = await sim.hub.state();
  /* bán quá tồn từ hai máy (mỗi máy thấy đủ hàng): gộp kẹp tồn về 0 và cảnh báo "tồn âm sau gộp" — có chủ ý; 2.41.13: chỉ miễn I1 cho ĐÚNG vị bị kẹp */
  const notes = mergeNotes(sim, hs);
  for (const b of stockCheck(hs, notes.clamped)) v.push({ code: 'I1', msg: b });
  const cnt = {}; for (const t of hs.transactions) cnt[t.id] = (cnt[t.id] || 0) + 1;
  for (const [id, n] of Object.entries(cnt)) if (n > 1) v.push({ code: 'I2', msg: 'giao dịch ' + id + ' xuất hiện ' + n + ' lần trên hub' });
  if (settled) {
    for (const [id, who] of sim.expect) if (!sim.removed.has(id) && !cnt[id]) v.push({ code: 'I2', msg: 'giao dịch ' + id + ' (' + who + ') mất trên hub' });
    /* 2.41.3: lệnh xóa/giảm phiếu nhập bị gộp từ chối thì phiếu được phép hiện lại. 2.41.13: chỉ miễn phiếu NHAP của vị bị từ chối (vị bị kẹp thì toast từ chối bị ẩn, nên tính cả vị kẹp) */
    const txOf = {}; for (const t of hs.transactions) txOf[t.id] = t;
    const refusedOk = t => t && t.type === 'NHAP' && (notes.refused.has(t.productId) || notes.clamped.has(t.productId));
    for (const id of sim.removed) if (cnt[id] && !refusedOk(txOf[id]) && !sim.edited.has(id)) /* xóa ↔ sửa: giữ dòng đã sửa (thiết kế) */ v.push({ code: 'I2', msg: 'giao dịch đã xóa ' + id + ' hiện lại trên hub', id, oid: txOf[id] && txOf[id].oid || null });
    for (const m of sim.machines) {
      const a = m.api, d = a.getDb();
      if (a.isDirty()) v.push({ code: 'I3', msg: m.name + ' vẫn còn thay đổi chưa gửi sau khi lắng' });
      if (a.getBase() !== hs.updatedAt || String(a.getBase()).length !== 13) v.push({ code: 'I3', msg: m.name + ' base ' + a.getBase() + ' ≠ updatedAt hub ' + hs.updatedAt });
      const ids = x => JSON.stringify([...x.transactions].map(t => t.id).sort());
      if (ids(d) !== ids(hs)) v.push({ code: 'I3', msg: m.name + ' không hội tụ: giao dịch khác hub' });
      /* I11: cờ open (tồn đầu kỳ) trên máy phải y như hub: rơi cờ thì dòng đã chốt sửa/xóa được và bị tính vào thống kê (đột biến chot-open) */
      const opens = x => JSON.stringify(x.transactions.filter(t => t.open).map(t => t.id).sort());
      if (opens(d) !== opens(hs)) v.push({ code: 'I11', msg: m.name + ' khác hub ở cờ open (tồn đầu kỳ): máy ' + opens(d) + ', hub ' + opens(hs) });
      const st = x => JSON.stringify([...x.products].map(p => [p.id, Number(p.stock)]).sort());
      if (st(d) !== st(hs)) v.push({ code: 'I3', msg: m.name + ' không hội tụ: tồn khác hub' });
    }
  }
  { /* I7: Σ tiền dòng = tiền khách trả của đơn thuốc; I10: giao dịch không trỏ vào vị đã xóa */
    const sumO = {}; for (const t of hs.transactions) if (t.oid) sumO[t.oid] = (sumO[t.oid] || 0) + Number(t.total);
    for (const [oid, g] of sim.rxGrand) if (sumO[oid] != null && sumO[oid] !== g) v.push({ code: 'I7', msg: 'đơn thuốc ' + oid + ': Σ tiền dòng ' + sumO[oid] + ' ≠ tiền đơn ' + g, oid });
    const pid = new Set(hs.products.map(p => p.id)); for (const t of hs.transactions) if (!pid.has(t.productId)) v.push({ code: 'I10', msg: 'giao dịch ' + t.id + ' trỏ vào vị đã xóa ' + t.productId });
  }
  for (const t of hs.transactions) for (const k of ['price', 'total', 'cost']) if (t[k] != null && !isInt(Number(t[k]))) v.push({ code: 'I7', msg: 'tiền không nguyên đồng: ' + t.id + '.' + k + '=' + t[k] });
  for (const m of sim.machines) {
    const want = m.draftExpect;
    if (want != null && m.api.getRetailItems().length !== want) v.push({ code: 'I5', msg: m.name + ' mất đơn đang soạn (' + m.api.getRetailItems().length + '/' + want + ')' });
    if (solo) for (const c of m.confirms) if (!/^(Xóa |Chốt sổ)/.test(c)) v.push({ code: 'I9', msg: m.name + ' hỏi hộp xác nhận khi chỉ một máy thao tác: ' + c.slice(0, 60) });
  }
  return [...sim.violations, ...v];
}
