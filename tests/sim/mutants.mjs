/** Lỗi cũ đã sửa, trả lại có chủ ý để chứng minh bộ giả lập bắt được (docs: scripts/sim.mjs --mutant). Mỗi mục: client(js)→js hoặc server(file,text)→text. */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './engine.mjs';

const sub = (a, b) => s => { if (!s.includes(a)) throw new Error('đột biến không khớp mã: ' + a.slice(0, 50)); return s.replace(a, () => b); };

export const MUTANTS = [
  { id: '2.39.10', desc: 'autoRefresh bỏ nhịp khi busyEditing (đang soạn không kéo bản mới)', client: sub('if (refreshing || authLost || dirty || conflictOpen || doc.hidden)', 'if (refreshing || authLost || dirty || conflictOpen || doc.hidden || busyEditing())') },
  { id: '2.40.3', desc: 'touch() lấy Date.now() thô (cùng 1 ms trùng updatedAt)', client: sub('db.updatedAt = Math.max(Date.now(), num(db.updatedAt) + 1);', 'db.updatedAt = Date.now();') },
  { id: '2.40.6', desc: 'hub không nhận op trùng (gửi lại sau rớt phản hồi bị 409 giả, không có danh sách ops để nhận ra lần ghi của chính mình)', server: { 'server.js': t => sub('opsComplete: since.complete });', 'opsComplete: false, ops: [] });')(sub('if (lastOp && lastOp.id === opId) {', 'if (false && lastOp && lastOp.id === opId) {')(t)) } },
  { id: '2.40.8', desc: 'touch() làm tròn updatedAt bằng dec()', client: sub('db.updatedAt = Math.max(Date.now(), num(db.updatedAt) + 1);', 'db.updatedAt = dec(Math.max(Date.now(), num(db.updatedAt) + 1));') },
  { id: 'AY', desc: 'mốc chốt lệch một năm (lấy Tết trước thay vì Tết ngay sau D)', client: sub('var c = nextDayISO(d);', 'var c = nextDayISO(d); if (TET.indexOf(c) > 0) c = TET[TET.indexOf(c) - 1];') },
];

/** Bản sao mã hub (đặt trong repo để Node tìm node_modules) đã đột biến; trả thư mục. */
export function makeServerDir(mut) {
  const dir = path.join(ROOT, 'tests', 'sim', '.mut-' + mut.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(ROOT)) if (/\.(js|json)$/.test(f) && f !== 'package-lock.json') fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  fs.cpSync(path.join(ROOT, 'src'), path.join(dir, 'src'), { recursive: true });
  for (const [f, fn] of Object.entries(mut.server || {})) fs.writeFileSync(path.join(dir, f), fn(fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n')));
  return dir;
}
