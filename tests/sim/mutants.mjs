/** Lỗi cũ đã sửa, trả lại có chủ ý để chứng minh bộ giả lập bắt được (docs: scripts/sim.mjs --mutant). Mỗi mục: client(js)→js hoặc server(file,text)→text. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { ROOT } from './engine.mjs';

const sub = (a, b) => s => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('đột biến cần đúng 1 mỏ neo, thấy ' + n + ': ' + a.slice(0, 50)); return s.replace(a, () => b); };

export const MUTANTS = [
  { id: '2.39.10', desc: 'autoRefresh bỏ nhịp khi busyEditing (đang soạn không kéo bản mới)', client: sub('if (refreshing || authLost || dirty || conflictOpen || doc.hidden)', 'if (refreshing || authLost || dirty || conflictOpen || doc.hidden || busyEditing())') },
  { id: '2.40.3', desc: 'touch() lấy Date.now() thô (cùng 1 ms trùng updatedAt)', client: sub('db.updatedAt = Math.max(Date.now(), num(db.updatedAt) + 1);', 'db.updatedAt = Date.now();') },
  { id: '2.40.6', desc: 'hub không nhận op trùng (gửi lại sau rớt phản hồi bị 409 giả, không có danh sách ops để nhận ra lần ghi của chính mình)', server: { 'server.js': t => sub('opsComplete: since.complete });', 'opsComplete: false, ops: [] });')(sub('if (lastOp && lastOp.id === opId) {', 'if (false && lastOp && lastOp.id === opId) {')(t)) } },
  { id: '2.40.8', desc: 'touch() làm tròn updatedAt bằng dec()', client: sub('db.updatedAt = Math.max(Date.now(), num(db.updatedAt) + 1);', 'db.updatedAt = dec(Math.max(Date.now(), num(db.updatedAt) + 1));') },
  { id: 'AY', desc: 'mốc chốt lệch một năm (lấy Tết trước thay vì Tết ngay sau D)', client: sub('var c = nextDayISO(d);', 'var c = nextDayISO(d); if (TET.indexOf(c) > 0) c = TET[TET.indexOf(c) - 1];') },
  { id: 'chot-lt', desc: 'chốt sổ gỡ cả giao dịch đúng ngày mốc (date <= cutoff thay vì <)', server: { 'server.js': sub("db.prepare('DELETE FROM transactions WHERE date < ?').run(plan.cutoff);", "db.prepare('DELETE FROM transactions WHERE date <= ?').run(plan.cutoff);") } },
  { id: 'chot-touch', desc: 'writeState quên tăng chặt updatedAt (đồng hồ thô, trùng mili-giây bỏ lọt 409)', server: { 'server.js': sub('\n    now = Math.max(Date.now(), getSourceUpdatedAt() + 1);', '\n    now = Date.now();') } },
  { id: 'chot-open', desc: 'sanitize rơi cờ open của dòng tồn đầu kỳ', client: sub('if (t.open === true) tx.open = true;', '') },
  { id: 'chot-baove', desc: 'gỡ luật Bảo vệ: không chặn giao dịch trước mốc đã chốt', server: { 'server.js': sub("if (state.transactions.some(t => t.date < cutoff)) return 'Sổ đã chốt đến ' + cutoff + ': có giao dịch trước mốc, hãy Tải lại';", '') } },
  { id: 'chot-openqty', desc: 'luật Bảo vệ bỏ so số lượng dòng tồn đầu kỳ', server: { 'server.js': sub('Math.abs(decNum(r.qty) - t.qty) > 1e-9', 'false') } },
  { id: '2.41.3-guard', desc: 'tắt guard khôi phục phiếu nhập khi gộp làm tồn âm', client: sub('if (B) for (var guardN = 0; guardN < 100; guardN++) {', 'if (false) for (var guardN = 0; guardN < 100; guardN++) {') },
  { id: '2.41.5-landed', desc: 'ownLandedBase luôn null (mất B sau khi op đã tới hub nhưng mất phản hồi)', client: sub('function ownLandedBase(d){', 'function ownLandedBase(d){ return null;') },
  /* 2.41.28 (review-opus-2): mỗi lỗi một mutant; test: file test bắt (mặc định tests/server.test.mjs cho mutant server) */
  { id: 'A-base0', desc: 'pullState áp bản GET cũ dù một PUT đã xong trong lúc GET bay (mất đơn vừa lưu)', client: sub('if ((!wasDirty && dirty) || cloudBase !== base0 || dialogOpen()) return !manual;', 'if ((!wasDirty && dirty) || dialogOpen()) return !manual;') },
  { id: 'B-dialog', desc: 'pullState thay db khi hộp sửa giao dịch đang mở (lệch tồn)', client: sub('if ((!wasDirty && dirty) || cloudBase !== base0 || dialogOpen()) return !manual;', 'if ((!wasDirty && dirty) || cloudBase !== base0) return !manual;') },
  { id: 'C-thutu', desc: 'luật Bảo vệ chạy TRƯỚC kiểm base: máy có đơn chưa gửi lúc chốt bị 409 "sổ đã chốt", kẹt', server: { 'server.js': t => { const g = "    const closedErr = closedGuard(checked.state);\n    if (closedErr) {\n      putLog(req, '409 sổ đã chốt', getSourceUpdatedAt());\n      return res.status(409).json({ success: false, closed: true, cutoff: getMeta('close_cutoff'), error: closedErr });\n    }\n"; return sub("    const opHdr = req.get('X-Op-Id');\n", g + "    const opHdr = req.get('X-Op-Id');\n")(sub(g, '')(t)); } } },
  { id: 'S3-tuonglai', desc: 'hub nhận PUT base MỚI hơn hub (sau khôi phục backup, máy khác ghi đè bản khôi phục)', server: { 'server.js': sub('if (current !== baseNum) {', 'if (current > baseNum) {') } },
  { id: 'E-thutu', desc: 'bộ đọc thân 32 MiB đứng trước đường công khai PWA (chưa đăng nhập vẫn bị giải nén)', server: { 'server.js': sub("mountPwa(app);\napp.use(express.text({ type: '*/*', limit: MAX_BODY, inflate: true }));", "app.use(express.text({ type: '*/*', limit: MAX_BODY, inflate: true }));\nmountPwa(app);") } },
  { id: 'D-khoiphuc', desc: 'khôi phục từ file khi đang gửi: thay db rồi mất cờ X-Force', test: 'tests/client.test.mjs', testPattern: '2\\.41\\.28 D', server: { 'src/app.js': sub('    if (pushing || conflictOpen || fixPending) { toast(\'Đang gửi hoặc đang gộp dữ liệu, thử lại sau vài giây\', \'error\'); return; }\n', '') } },
  { id: 'DL-manual', desc: 'Bỏ thay đổi: pullState báo xong dù bản GET cũ/không áp (máy báo sạch, db lệch hub)', client: sub('if ((!wasDirty && dirty) || cloudBase !== base0 || dialogOpen()) return !manual;', 'if ((!wasDirty && dirty) || cloudBase !== base0 || dialogOpen()) return true;') },
  { id: 'money-floor', desc: 'money() làm tròn xuống thay vì tròn gần nhất', server: { 'server.js': sub('return Number.isFinite(n) ? Math.round(n) : 0;', 'return Number.isFinite(n) ? Math.floor(n) : 0;') } }
];

/** Bản sao mã hub đã đột biến trong os.tmpdir() (node_modules nối bằng junction/symlink, không chép); trả thư mục. 2.41.12: không ghi vào repo. */
export function makeServerDir(mut) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qlk-mut-' + mut.id + '-'));
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'), 'junction');
  for (const f of fs.readdirSync(ROOT)) if (/\.(js|json)$/.test(f) && f !== 'package-lock.json') fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  fs.cpSync(path.join(ROOT, 'src'), path.join(dir, 'src'), { recursive: true });
  for (const [f, fn] of Object.entries(mut.server || {})) fs.writeFileSync(path.join(dir, f), fn(fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n')));
  return dir;
}
/** Gỡ liên kết node_modules trước (không bao giờ xóa node_modules thật), rồi xóa bản sao. */
export function removeServerDir(dir) {
  try { fs.unlinkSync(path.join(dir, 'node_modules')); } catch (e) { /* chưa có */ }
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
}
