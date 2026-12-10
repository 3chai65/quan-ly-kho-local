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
