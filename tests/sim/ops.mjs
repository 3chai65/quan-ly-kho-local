/**
 * Thao tác người dùng (gọi hàm THẬT của app), kịch bản, vét cạn, ngẫu nhiên, thu gọn. Xem engine.mjs.
 */
import { Sim, checkInvariants, startHub } from './engine.mjs';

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
    case 'draft': {
      if (a.getRetailItems().length) return false;
      a.setRetailItems([{ pid: 'PB', kg: 1, amount: 1500 }]);
      m.draftExpect = 1;
      break;
    }
    case 'focus': m.fire('focus'); break;
    case 'hide': m.fire('visibilitychange'); break;
    case 'reload': m.draftExpect = null; /* app hỏi xác nhận trước khi mất đơn nháp (draftOk) */ await m.reload(); break;
    case 'wait': await sim.advance(op.ms || 20000); break;
    default: throw new Error('op lạ ' + op.k);
  }
  await tick(4);
  return true;
}

/** Chốt sổ do chủ làm bằng CODE THẬT của client (closePreview → closeRun), ngày giả 2027-02-10, D = 2027-02-05. Chỉ gọi sau settle. */
export async function doClose(sim, mi = 0) {
  const m = sim.machines[mi], a = m.api;
  const hs0 = await sim.hub.state();
  const before = { stock: hs0.products.map(p => [p.id, p.stock]), months: monthTotals(hs0) };
  sim.t = Date.parse('2027-02-10T05:00:00Z');
  m.promptAnswer = '2027-02-05';
  const p = a.closePreview();
  await tick(); await sim.deliverAll('ok'); await p; await tick(4);
  m.els['#closeConfirm'].value = 'CHOT 2026';
  const r = a.closeRun();
  await tick(); await sim.deliverAll('ok'); await r; await tick(4);
  await sim.settle();
  const hs = await sim.hub.state();
  const v = [];
  if (!hs.closed) { v.push({ code: 'I8', msg: 'chốt sổ không thành' }); return { v, closed: false }; }
  if (hs.closed.cutoff !== '2027-02-06') v.push({ code: 'I8', msg: 'mốc chốt ' + hs.closed.cutoff + ' ≠ 2027-02-06 (D + 1)' });
  for (const t of hs.transactions) if (!t.open && t.date < hs.closed.cutoff) v.push({ code: 'I8', msg: 'còn giao dịch trước mốc: ' + t.id + ' ' + t.date });
  const dropped = hs.transactions.filter(t => t.date < '2027-02-06' && !t.open).length;
  if (dropped) v.push({ code: 'I8', msg: dropped + ' giao dịch < mốc' });
  if (JSON.stringify(hs.products.map(p => [p.id, p.stock])) !== JSON.stringify(before.stock)) v.push({ code: 'I8', msg: 'tồn từng vị đổi sau chốt' });
  const after = monthTotals(hs);
  if (JSON.stringify(after) !== JSON.stringify(before.months)) v.push({ code: 'I8', msg: 'tổng tiền theo tháng đổi sau chốt: ' + JSON.stringify(before.months) + ' → ' + JSON.stringify(after) });
  sim.expect.clear(); sim.removed.clear();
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
/** step: {a:'op', ...op} | {a:'deliver', idx, mode} | {a:'wait', ms} | {a:'settle'} | {a:'close'} ; mode mặc định 'ok' */
export async function runScenario(hub0, steps, { seed = 1, mutate = null, machines = 2, solo = false, closeAtEnd = false, srcDir } = {}) {
  /* chốt sổ khóa hub (không đặt lại được): kịch bản có chốt dùng hub riêng */
  const hub = closeAtEnd ? await startHub({ srcDir }) : hub0;
  /* I9: chỉ một máy thao tác (máy kia ngồi yên) → không được hiện hộp hỏi 409 */
  solo = solo || steps.every(x => x.a !== 'op' || !x.m);
  const sim = new Sim(hub, { seed, mutate, machines });
  await sim.init();
  const trace = [];
  try {
    for (const s of steps) {
      trace.push(JSON.stringify(s));
      if (s.a === 'op') await doOp(sim, s);
      else if (s.a === 'deliver') { const p = sim.pending(); if (p.length) await sim.deliver(p[s.idx % p.length], s.mode || 'ok'); }
      else if (s.a === 'deliverAll') await sim.deliverAll(s.mode || 'ok');
      else if (s.a === 'wait') await sim.advance(s.ms || 20000);
      else if (s.a === 'settle') await sim.settle();
      await tick(2);
    }
    /* I5 kiểm khi còn đang soạn; rồi người dùng soạn xong/hủy để máy được phép gửi lại (busyEditing chặn gửi lại) */
    let viol = (await checkInvariants(sim, { settled: false, solo })).filter(x => x.code === 'I5');
    /* đang soạn vẫn phải kéo bản mới (2.39.10): máy không dirty phải theo kịp hub sau các nhịp autoRefresh */
    const lag = async () => { const hu = String((await hub.state()).updatedAt); return sim.machines.filter(m => !m.api.isDirty() && !m.api.isConflictOpen() && String(m.api.getBase()) !== hu); };
    for (let i = 0; i < 12 && (await lag()).length; i++) { await sim.advance(20000); await sim.deliverAll('ok'); }
    { const hu = String((await hub.state()).updatedAt); for (const m of await lag()) viol.push({ code: 'I3', msg: m.name + ' đang soạn/không dirty nhưng không kéo bản hub (base ' + m.api.getBase() + ' ≠ ' + hu + ')' }); }
    for (const m of sim.machines) { m.api.setRetailItems([]); m.api.setNhapList([]); m.draftExpect = null; }
    const settled = await sim.settle();
    viol = viol.concat(await checkInvariants(sim, { settled: true, solo }));
    if (solo && sim.conflicts409) viol.push({ code: 'I9', msg: 'hub trả 409 không nhận ra được lần ghi của chính máy đó ' + sim.conflicts409 + ' lần khi chỉ một máy ghi (409 giả)' });
    if (!settled) viol.push({ code: 'I3', msg: 'không lắng được: máy chưa hội tụ sau 40 vòng' });
    if (closeAtEnd && !viol.length) { const c = await doClose(sim); viol = viol.concat(c.v); viol = viol.concat(await checkInvariants(sim, { settled: true, solo })); }
    return { ok: !viol.length, violations: viol, trace };
  } finally { sim.stop(); if (closeAtEnd) hub.stop(); }
}

/* ---------- ngẫu nhiên ---------- */
export function randomSteps(seed, { n = 10, machines = 2, del = true } = {}) {
  const sim = { rand: null };
  // dùng PRNG riêng, độc lập engine
  let s = (seed * 2654435761) >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const steps = [];
  for (let i = 0; i < n; i++) {
    const r = rnd(), m = Math.floor(rnd() * machines);
    if (r < 0.28) steps.push({ a: 'op', m, k: 'nhap', pid: pick(PIDS), qty: 1 + Math.floor(rnd() * 3) });
    else if (r < 0.50) steps.push({ a: 'op', m, k: 'ban', pid: pick(PIDS), qty: 1 + Math.floor(rnd() * 2) });
    else if (r < 0.56) { const i = Math.floor(rnd() * 5); if (del) steps.push({ a: 'op', m, k: 'del', i }); }
    else if (r < 0.62) steps.push({ a: 'op', m, k: 'draft' });
    else if (r < 0.68) steps.push({ a: 'op', m, k: 'focus' });
    else if (r < 0.72) steps.push({ a: 'op', m, k: 'reload' });
    else if (r < 0.78) steps.push({ a: 'wait', ms: pick([0, 500, 4000, 16000, 70000]) });
    else steps.push({ a: 'deliver', idx: Math.floor(rnd() * 4), mode: pick(['ok', 'ok', 'ok', 'ok', 'drop', 'lose']) });
  }
  return steps;
}
void Sim;

/* ---------- vét cạn: 2 máy × ≤ L thao tác, mỗi thao tác một chế độ mạng ---------- */
const KINDS = [{ k: 'nhap', pid: 'PA', qty: 2 }, { k: 'ban', pid: 'PA', qty: 1 }];
const MODES = ['ok', 'drop', 'later']; /* later: giao sau thao tác kế tiếp (đảo thứ tự/trễ) */
export function* exhaustive(maxOps = 3) {
  const cells = [];
  for (let m = 0; m < 2; m++) for (const k of KINDS) cells.push({ m, ...k });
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
