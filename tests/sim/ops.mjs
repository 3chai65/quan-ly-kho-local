/**
 * Thao tác người dùng (gọi hàm THẬT của app), kịch bản, vét cạn, ngẫu nhiên, thu gọn. Xem engine.mjs.
 */
import { Sim, checkInvariants, startHub, stockCheck } from './engine.mjs';

const tick = async (n = 6) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
const PIDS = ['PA', 'PB'];
const NAMES = { PA: 'Vị A', PB: 'Vị B' };

/* Ghi nhận giao dịch mới/mất của máy sau một thao tác lưu (I2). */
function track(sim, m, label, fn) {
  const before = new Set(m.api.getDb().transactions.map(t => t.id));
  fn();
  const d = m.api.getDb(), now = new Set(d.transactions.map(t => t.id));
  for (const t of d.transactions) if (!before.has(t.id)) sim.expect.set(t.id, m.name + ':' + label);
  for (const id of before) if (!now.has(id)) sim.removed.add(id);
}

/** op: {m, k, pid?, qty?, i?} ; k ∈ nhap | ban | del | draft | focus | hide | reload | wait */
export async function doOp(sim, op) {
  const m = sim.machines[op.m || 0], a = m.api;
  switch (op.k) {
    case 'nhap': {
      const pid = op.pid || 'PA', qty = op.qty || 2;
      a.setNhapList([{ pid, name: NAMES[pid], qty, price: 1000 }]);
      a.freshThen(() => track(sim, m, 'nhap', () => { a.saveNhap(); a.setNhapList([]); /* như giao diện: tờ ghi trống sau khi lưu */ }));
      break;
    }
    case 'ban': {
      const pid = op.pid || 'PA', p = a.findProduct(pid);
      const qty = Math.min(op.qty || 1, p ? Math.floor(p.stock) : 0);
      if (!p || qty < 1) return false;
      a.setRetailItems([{ pid, kg: qty, amount: qty * 1500 }]);
      m.draftExpect = null;
      a.freshThen(() => track(sim, m, 'ban', () => { a.saveRetail(); a.setRetailItems([]); /* resetRetail cần DOM thật */ }));
      break;
    }
    case 'del': {
      const txs = a.getDb().transactions.filter(t => !t.open);
      if (!txs.length) return false;
      const t = txs[(op.i || 0) % txs.length];
      track(sim, m, 'del', () => a.delTx(t.id));
      break;
    }
    case 'rx': { /* thuốc chén: lưu/bán một đơn (mỗi vị 50 g/thang) */
      const pids = op.pids || ['PA'], thang = op.thang || 1, unit = op.unit || 5;
      for (const pid of pids) { const p = a.findProduct(pid); if (!p || Math.floor(p.stock * 1000) < 50 * thang) return false; }
      a.setRemedyItems(pids.map(pid => ({ productId: pid, grams: 50 })));
      m.els['#remedyThang'].value = String(thang); m.els['#remedyUnitPrice'].value = String(unit); m.els['#remedyName'].value = 'Đơn thử';
      a.freshThen(() => {
        const seen = new Set(a.getDb().transactions.map(t => t.id));
        track(sim, m, 'rx', () => { a.saveRemedy(); a.setRemedyItems([]); });
        for (const t of a.getDb().transactions) if (!seen.has(t.id) && t.oid) sim.rxGrand.set(t.oid, t.thang * t.unitPrice); /* theo giá trị app đã lưu: form thuốc chén dùng chung nên hai thao tác chồng nhau lưu theo ô nhập cuối */
      });
      break;
    }
    case 'edit': { /* sửa giao dịch (SL) bằng hộp sửa thật: openTxEdit → saveTxEdit */
      const txs = a.getDb().transactions.filter(t => !t.open);
      if (!txs.length) return false;
      const t = txs[(op.i || 0) % txs.length];
      a.openTxEdit(t.id); sim.edited.add(t.id);
      m.els['#txEditQty'].value = String(t.rx ? 60 : (op.q || 1));
      track(sim, m, 'edit', () => a.saveTxEdit());
      a.closeTxEdit(); /* saveTxEdit lỗi (tồn không đủ…) giữ hộp mở như UI thật, mà hộp mở chặn đồng bộ: người dùng bấm Hủy */
      break;
    }
    case 'pedit': { /* sửa tên + giá nhập một vị */
      m.els['#editId'].value = op.pid || 'PA'; m.els['#editName'].value = op.name || ('Vị ' + (op.pid || 'PA') + ' ' + (op.n || 1)); m.els['#editPrice'].value = String(op.price || 1.2);
      a.saveEdit();
      break;
    }
    case 'pdel': a.delProduct(op.pid || 'PC'); break; /* PA/PB đã dùng → bị chặn; PC trống → xóa được */
    case 'draft': {
      if (a.getRetailItems().length) return false;
      a.setRetailItems([{ pid: 'PB', kg: 1, amount: 1500 }]);
      m.draftExpect = 1;
      break;
    }
    case 'banNgay': { /* bán không qua freshThen (như freshThen hết 3 s chờ): lưu ngay, PUT đi ngay */
      const pid = op.pid || 'PA', p = a.findProduct(pid);
      if (!p || p.stock < (op.qty || 1)) return false;
      a.setRetailItems([{ pid, kg: op.qty || 1, amount: (op.qty || 1) * 1500 }]); m.draftExpect = null;
      track(sim, m, 'ban', () => { a.saveRetail(); a.setRetailItems([]); });
      break;
    }
    case 'giuPull': { /* 2.41.28 (A): pullState gửi GET; hub đọc NGAY nhưng phản hồi giữ lại, thả ở 'thaPull' (đảo thứ tự ở tầng vận chuyển: h3/hai kết nối) */
      a.pullState(false); await tick();
      const g = sim.pending().find(r => r.m === m && (r.opts.method || 'GET') === 'GET' && r.url.startsWith('/api/state'));
      if (!g) return false;
      g.done = true;
      const r = await sim.hub.raw('GET', g.url, g.opts.headers || {});
      sim.held = () => g.resolve({ status: r.status, ok: r.ok, headers: r.headers, json: async () => JSON.parse(r.text), text: async () => r.text });
      break;
    }
    case 'boNhapGiu': { /* auditor 2.41.28: bấm Bỏ thay đổi (discardUnsynced); hub đọc GET ngay, phản hồi giữ tới 'thaPull' */
      sim.discardP = a.discardUnsynced(); await tick();
      const g = sim.pending().find(r => r.m === m && (r.opts.method || 'GET') === 'GET' && r.url.startsWith('/api/state'));
      if (!g) throw new Error('boNhapGiu: Bỏ thay đổi không gửi GET (kịch bản không còn đi đường cần thử)');
      g.done = true;
      const r = await sim.hub.raw('GET', g.url, g.opts.headers || {});
      sim.held = () => g.resolve({ status: r.status, ok: r.ok, headers: r.headers, json: async () => JSON.parse(r.text), text: async () => r.text });
      break;
    }
    case 'thaPull': if (sim.held) { const f = sim.held; sim.held = null; f(); await tick(); } break;
    case 'suaKhiPull': { /* 2.41.28 (B): mở hộp sửa giao dịch khi pullState đang bay; GET về khi hộp còn mở; lưu số lượng mới */
      const txs = a.getDb().transactions.filter(t => !t.open && t.type === 'BAN');
      if (!txs.length) return false;
      const t = txs[(op.i || 0) % txs.length];
      a.pullState(false); await tick();
      a.openTxEdit(t.id); sim.edited.add(t.id);
      await sim.deliverAll('ok'); await tick();
      m.els['#txEditQty'].value = String(op.q || 2);
      track(sim, m, 'edit', () => a.saveTxEdit());
      a.closeTxEdit();
      break;
    }
    case 'focus': m.fire('focus'); break;
    case 'hide': m.fire('visibilitychange'); break;
    case 'reload': m.draftExpect = null; /* app hỏi xác nhận trước khi mất đơn nháp (draftOk) */ for (const r of sim.pending()) if (r.m === m && (r.opts.method || 'GET') === 'GET') await sim.deliver(r, 'ok'); for (let i = 0; i < 10; i++) await new Promise(r => setImmediate(r)); await m.reload(); break; /* người dùng đợi thao tác lưu (đang làm mới) xong rồi mới tải lại; PUT vẫn có thể treo */
    case 'wait': await sim.advance(op.ms == null ? 20000 : op.ms); break;
    default: throw new Error('op lạ ' + op.k);
  }
  await tick(4);
  return true;
}

/** Chốt sổ do chủ làm bằng CODE THẬT của client (closePreview → closeRun), ngày giả 2027-02-10, D = 2027-02-05. Chỉ gọi sau settle. */
export async function doClose(sim, mi = 0, { noSettle = false } = {}) {
  const m = sim.machines[mi], a = m.api;
  /* không bấm Chốt khi còn lệnh lưu đang bay (nếu không, checker so trước/sau sẽ báo oan). 2.41.28 (C) noSettle: máy khác còn thay đổi chưa gửi lúc chốt; chỉ giao yêu cầu của máy chốt */
  const deliverMine = async () => { for (let g = 0; g < 50; g++) { const p = sim.pending().filter(r => r.m === m); if (!p.length) break; for (const r of p) await sim.deliver(r, 'ok'); await tick(); } };
  if (noSettle) await deliverMine(); else { await sim.deliverAll('ok'); await sim.settle(); }
  const hs0 = await sim.hub.state();
  const before = { stock: hs0.products.map(p => [p.id, p.stock]), months: monthTotals(hs0) };
  sim.t = Date.parse('2027-02-10T05:00:00Z');
  m.promptAnswer = '2027-02-05';
  const p = a.closePreview();
  const dl = noSettle ? deliverMine : () => sim.deliverAll('ok');
  await tick(); await dl(); await p; await tick(4);
  m.els['#closeConfirm'].value = 'CHOT 2026';
  const r = a.closeRun();
  await tick(); await dl(); await r; await tick(4);
  if (!noSettle) await sim.settle(); /* noSettle: so trước/sau NGAY sau chốt; đơn máy kia gộp vào sau đó không phải lỗi chốt */
  const hs = await sim.hub.state();
  const v = [];
  /* tồn lệch lịch sử (hai máy cùng bán quá tồn, gộp kẹp 0) thì xem trước chốt sổ khóa nút Chốt (thiết kế AY) — không phải lỗi */
  if (!hs.closed && stockCheck(hs).length) return { v, closed: false };
  if (!hs.closed && !hs.transactions.some(t => !t.open && t.date < '2027-02-06')) return { v, closed: false }; /* không còn giao dịch nào trước mốc: không có gì để chốt */
  if (!hs.closed) { v.push({ code: 'I8', msg: 'chốt sổ không thành' }); return { v, closed: false }; }
  if (hs.closed.cutoff !== '2027-02-06') v.push({ code: 'I8', msg: 'mốc chốt ' + hs.closed.cutoff + ' ≠ 2027-02-06 (D + 1)' });
  for (const t of hs.transactions) if (!t.open && t.date < hs.closed.cutoff) v.push({ code: 'I8', msg: 'còn giao dịch trước mốc: ' + t.id + ' ' + t.date });
  const dropped = hs.transactions.filter(t => t.date < '2027-02-06' && !t.open).length;
  if (dropped) v.push({ code: 'I8', msg: dropped + ' giao dịch < mốc' });
  if (JSON.stringify(hs.products.map(p => [p.id, p.stock])) !== JSON.stringify(before.stock)) v.push({ code: 'I8', msg: 'tồn từng vị đổi sau chốt' });
  const after = monthTotals(hs);
  if (JSON.stringify(after) !== JSON.stringify(before.months)) v.push({ code: 'I8', msg: 'tổng tiền theo tháng đổi sau chốt: ' + JSON.stringify(before.months) + ' → ' + JSON.stringify(after) });
  if (noSettle) { const was = new Set(hs0.transactions.map(t => t.id)), now = new Set(hs.transactions.map(t => t.id)); for (const id of [...sim.expect.keys()]) if (was.has(id) && !now.has(id)) sim.expect.delete(id); sim.removed.clear(); await sim.settle(); } /* đơn chưa gửi của máy kia vẫn phải lên hub (I2) */
  else { sim.expect.clear(); sim.removed.clear(); }
  return { v, closed: true };
}
function monthTotals(st) {
  const m = {};
  const add = (k, f, x) => { m[k] = m[k] || { imp: 0, rev: 0, cost: 0 }; m[k][f] += x; };
  for (const t of st.transactions) {
    if (t.open) continue;
    if (t.type === 'NHAP') add(t.date.slice(0, 7), 'imp', Number(t.total)); else { add(t.date.slice(0, 7), 'rev', Number(t.total)); add(t.date.slice(0, 7), 'cost', Number(t.cost != null ? t.cost : 0)); }
  }
  for (const e of (st.closed ? st.closed.months : [])) { add(e.m, 'imp', e.imp); add(e.m, 'rev', e.rev); add(e.m, 'cost', e.cost); }
  return Object.keys(m).sort().map(k => [k, m[k].imp, m[k].rev, m[k].cost]);
}

/* ---------- chạy một kịch bản (mảng bước) ---------- */
/** step: {a:'op', ...op} | {a:'deliver', idx, mode} | {a:'wait', ms} | {a:'settle'} | {a:'close'} | {a:'khongKep'} ; mode mặc định 'ok' */
export async function runScenario(hub0, steps, { seed = 1, mutate = null, machines = 2, solo = false, closeAtEnd = false, srcDir, env } = {}) {
  /* chốt sổ khóa hub (không đặt lại được): kịch bản có chốt dùng hub riêng */
  const ownHub = closeAtEnd || steps.some(s => s.a === 'close');
  const hub = ownHub ? await startHub({ srcDir, env }) : hub0;
  /* I9: chỉ một máy thao tác (máy kia ngồi yên) → không được hiện hộp hỏi 409 */
  solo = solo || steps.every(x => x.a !== 'op' || !x.m);
  const sim = new Sim(hub, { seed, mutate, machines });
  await sim.init();
  const trace = [];
  const stepViol = []; let didClose = false;
  try {
    for (const s of steps) {
      trace.push(JSON.stringify(s));
      if (s.a === 'op') await doOp(sim, s);
      else if (s.a === 'deliver') { const p = sim.pending(); if (p.length) await sim.deliver(p[s.idx % p.length], s.mode || 'ok'); }
      else if (s.a === 'deliverM') { const r = sim.pending().find(r => r.m === sim.machines[s.m] && (r.opts.method || 'GET') === s.method && r.url.startsWith('/api/state')); if (r) await sim.deliver(r, s.mode || 'ok'); }
      else if (s.a === 'deliverAll') await sim.deliverAll(s.mode || 'ok');
      else if (s.a === 'wait') await sim.advance(s.ms == null ? 20000 : s.ms);
      else if (s.a === 'settle') await sim.settle();
      else if (s.a === 'khongKep') { /* chỉ đặt trong ca KHÔNG ai bán quá tồn: có toast kẹp tồn = mất phiếu nhập (guard 2.41.3) */
        for (const m of sim.machines) for (const x of m.api.getToasts()) if (/tồn âm sau gộp đặt về 0/.test(x)) stepViol.push({ code: 'I1', msg: m.name + ' kẹp tồn dù không ai bán quá tồn: ' + x.slice(0, 120) });
      }
      else if (s.a === 'settime') sim.t = Date.parse(s.t + 'T05:00:00Z');
      else if (s.a === 'close') { didClose = true; const c = await doClose(sim, s.m || 0, { noSettle: !!s.noSettle }); stepViol.push(...c.v); }
      else if (s.a === 'backup') await sim.hub.backup();
      else if (s.a === 'restore') { /* giao dịch hub mất do khôi phục: không còn "phải có" (I2), mà KHÔNG được sống lại */
        await sim.hub.restore();
        const ids = new Set((await sim.hub.state()).transactions.map(t => t.id));
        sim.goneByRestore = new Set([...sim.expect.keys()].filter(id => !ids.has(id)));
        for (const id of sim.goneByRestore) sim.expect.delete(id);
      }
      else if (s.a === 'khongLech') { /* máy báo sạch (không dirty, không đang gửi/gộp) thì db phải khớp hub */
        const hs = await sim.hub.state(), ids = x => x.transactions.map(t => t.id + ':' + t.qty + ':' + t.total).sort().join(',') + '|' + x.products.map(p => p.id + ':' + p.stock).sort().join(',');
        for (const m of [sim.machines[s.m || 0]]) { const a = m.api; if (!a.isDirty() && !a.isPushing() && !a.isConflictOpen() && ids(a.getDb()) !== ids(hs)) stepViol.push({ code: 'DL', msg: m.name + ' báo sạch nhưng db lệch hub: máy ' + a.getDb().transactions.length + ' GD, hub ' + hs.transactions.length + ' GD, base ' + a.getBase() + ' hub ' + hs.updatedAt }); }
      }
      else if (s.a === 'khongHoiSinh') { for (const t of (await sim.hub.state()).transactions) if (sim.goneByRestore && sim.goneByRestore.has(t.id)) stepViol.push({ code: 'S3', msg: 'giao dịch đã mất do khôi phục backup sống lại trên hub (máy khác ghi đè bản khôi phục): ' + t.id }); }
      await tick(2);
    }
    /* I5 kiểm khi còn đang soạn; rồi người dùng soạn xong/hủy để máy được phép gửi lại (busyEditing chặn gửi lại) */
    const lastIsClose = steps.length > 0 && steps[steps.length - 1].a === 'close'; /* chốt đã tự settle: bỏ vòng chờ/kéo sau chốt (hub đã khóa, thử lại có backoff) */
    let viol = stepViol.concat((await checkInvariants(sim, { settled: false, solo })).filter(x => x.code === 'I5'));
    /* đang soạn vẫn phải kéo bản mới (2.39.10): máy không dirty phải theo kịp hub sau các nhịp autoRefresh */
    const lag = async () => { const hu = String((await hub.state()).updatedAt); return sim.machines.filter(m => !m.api.isDirty() && !m.api.isConflictOpen() && String(m.api.getBase()) !== hu); };
    for (let i = 0; i < 12 && !lastIsClose && (await lag()).length; i++) { await sim.advance(20000); await sim.deliverAll('ok'); }
    if (!lastIsClose) { const hu = String((await hub.state()).updatedAt); for (const m of await lag()) viol.push({ code: 'I3', msg: m.name + ' đang soạn/không dirty nhưng không kéo bản hub (base ' + m.api.getBase() + ' ≠ ' + hu + ')' }); }
    for (const m of sim.machines) { m.api.setRetailItems([]); m.api.setNhapList([]); m.api.setRemedyItems([]); m.draftExpect = null; }
    const settled = lastIsClose ? true : await sim.settle();
    viol = viol.concat(await checkInvariants(sim, { settled: !lastIsClose, solo })); /* sau chốt ở cuối: máy khác chưa kéo bản mới là bình thường */
    if (solo && sim.conflicts409) viol.push({ code: 'I9', msg: 'hub trả 409 không nhận ra được lần ghi của chính máy đó ' + sim.conflicts409 + ' lần khi chỉ một máy ghi (409 giả)' });
    if (!settled) viol.push({ code: 'I3', msg: 'không lắng được: máy chưa hội tụ sau 40 vòng' });
    if (closeAtEnd && !viol.length) { const c = await doClose(sim); viol = viol.concat(c.v); viol = viol.concat(await checkInvariants(sim, { settled: true, solo })); }
    const hsEnd = didClose ? await hub.state() : { closed: null };
    if (hsEnd.closed) for (const t of hsEnd.transactions) if (!t.open && t.date < hsEnd.closed.cutoff) viol.push({ code: 'I8', msg: 'sau chốt, hub có lại giao dịch trước mốc: ' + t.id + ' ' + t.date });
    return { ok: !viol.length, violations: viol, trace };
  } finally { sim.stop(); if (ownHub) await hub.stop(); }
}

/* ---------- ngẫu nhiên ---------- */
export function randomSteps(seed, { n = 10, machines = 2, del = true, ext = false } = {}) {
  // dùng PRNG riêng, độc lập engine
  let s = (seed * 2654435761) >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const steps = [];
  for (let i = 0; i < n; i++) {
    const r = rnd(), m = Math.floor(rnd() * machines);
    if (r < 0.20) steps.push({ a: 'op', m, k: 'nhap', pid: pick(PIDS), qty: 1 + Math.floor(rnd() * 3) });
    else if (r < 0.37) steps.push({ a: 'op', m, k: 'ban', pid: pick(PIDS), qty: 1 + Math.floor(rnd() * 2) });
    else if (r < 0.45) steps.push({ a: 'op', m, k: 'rx', pids: rnd() < 0.5 ? ['PA'] : ['PA', 'PB'], thang: 1 + Math.floor(rnd() * 2), unit: pick([4, 5, 7]) });
    else if (r < 0.50) { const i = Math.floor(rnd() * 5); if (del) steps.push({ a: 'op', m, k: 'del', i }); }
    else if (r < 0.55) steps.push({ a: 'op', m, k: 'edit', i: Math.floor(rnd() * 5), q: 1 + Math.floor(rnd() * 3) });
    else if (r < 0.58) steps.push({ a: 'op', m, k: 'pedit', pid: pick(['PA', 'PB', 'PC']), n: 1 + Math.floor(rnd() * 3), price: pick([1.1, 1.2, 1.5]) });
    else if (r < 0.60) steps.push({ a: 'op', m, k: 'pdel', pid: pick(['PA', 'PC', 'PC']) });
    else if (r < 0.64) steps.push({ a: 'op', m, k: 'draft' });
    else if (r < 0.68) steps.push({ a: 'op', m, k: 'focus' });
    else if (r < 0.72) steps.push({ a: 'op', m, k: 'reload' });
    else if (r < 0.78) steps.push({ a: 'wait', ms: pick([0, 0, 500, 4000, 16000, 70000]) });
    else steps.push({ a: 'deliver', idx: Math.floor(rnd() * 4), mode: pick(['ok', 'ok', 'ok', 'ok', 'drop', 'lose']) });
  }
  /* ext=false: bộ cơ bản (nhập/bán/xóa/gõ dở/mạng); ext=true thêm thuốc chén, sửa giao dịch, sửa/xóa vị (còn nhiều phản ví dụ chưa phân loại, xem báo cáo BC) */
  return ext ? steps : steps.map(x => (x.a === 'op' && ['rx', 'edit', 'pedit', 'pdel'].includes(x.k) ? { a: 'op', m: x.m, k: 'ban', pid: 'PB', qty: 1 } : x));
}
void Sim;

/* ---------- vét cạn: 2 máy × ≤ L thao tác, mỗi thao tác một chế độ mạng ---------- */
const KINDS = [{ k: 'nhap', pid: 'PA', qty: 2 }, { k: 'ban', pid: 'PA', qty: 1 }, { k: 'del', i: 0 }];
const MODES = ['ok', 'drop', 'later']; /* later: giao sau thao tác kế tiếp (đảo thứ tự/trễ) */
export function* exhaustive(maxOps = 3, kinds = KINDS) {
  const cells = [];
  for (let m = 0; m < 2; m++) for (const k of kinds) cells.push({ m, ...k });
  const seqs = [[]];
  for (let L = 1; L <= maxOps; L++) {
    const next = [];
    for (const sq of seqs.filter(x => x.length === L - 1)) for (const c of cells) next.push([...sq, c]);
    seqs.push(...next);
  }
  for (const sq of seqs) {
    if (!sq.length) continue;
    const modeCombos = [[]];
    for (let i = 0; i < sq.length; i++) { const nx = []; for (const mc of modeCombos.filter(x => x.length === i)) for (const md of MODES) nx.push([...mc, md]); modeCombos.push(...nx); }
    for (const mc of modeCombos.filter(x => x.length === sq.length)) {
      const steps = []; let held = false;
      sq.forEach((c, i) => {
        steps.push({ a: 'op', ...c });
        if (held) { steps.push({ a: 'deliverAll', mode: 'ok' }); held = false; }
        if (mc[i] === 'later') { held = true; steps.push({ a: 'wait', ms: 0 }); } else steps.push({ a: 'deliverAll', mode: mc[i] });
      });
      yield steps;
    }
  }
}

/* ---------- thu gọn: bỏ từng bước, giữ nếu vẫn vi phạm ---------- */
export async function shrink(hub, steps, opts) {
  let cur = steps.slice();
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i < cur.length; i++) {
      const t = cur.slice(0, i).concat(cur.slice(i + 1));
      const r = await runScenario(hub, t, opts);
      if (!r.ok) { cur = t; changed = true; break; }
    }
  }
  return cur;
}
