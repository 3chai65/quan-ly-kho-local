// Kiểm bố cục desktop trên WebKit thật (Playwright) — server thử cổng riêng, DB thử, KHÔNG dùng dữ liệu thật.
// Chạy: node do-bo-cuc.mjs  (trong tools/kiem-webkit sau khi npm i). Ảnh + kết quả ghi vào $OUT (mặc định ~/kho-tam).
import fs from 'node:fs'; import path from 'node:path';
import { batServer, moTrinhDuyet, napMau, URL0 } from './do/chung.mjs';
const OUT = process.env.OUT || path.join(process.env.HOME, 'kho-tam');
const NGAY = new Date().toISOString().slice(0, 10);
const CO = [[1113, 700], [1280, 720]];

/* Đo trong trang: tràn ngang, nút vượt khung, căn phải ô nhập ≤2px so với số dòng thường, chip đè ô nhập. */
function doTrongTrang(boxId) {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const box = document.getElementById(boxId); const dlg = [...document.querySelectorAll('dialog[open]')].filter(vis);
  const roots = [box, ...dlg].filter(Boolean); const loi = []; const so = {};
  const R = e => e.getBoundingClientRect(); const px = (e, p) => parseFloat(getComputedStyle(e)[p]) || 0;
  const ten = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]) + (e.getAttribute('aria-label') ? '[' + e.getAttribute('aria-label') + ']' : '');
  const se = document.scrollingElement;
  if (se.scrollWidth > se.clientWidth + 1) loi.push('trang tràn ngang ' + se.scrollWidth + '>' + se.clientWidth);
  for (const root of roots) for (const e of [root, ...root.querySelectorAll('*')]) {
    if (!vis(e) || /^(INPUT|SELECT|TEXTAREA|OPTION)$/.test(e.tagName)) continue;
    const ox = getComputedStyle(e).overflowX;
    if ((ox === 'auto' || ox === 'scroll') && e.scrollWidth > e.clientWidth + 1) loi.push('thanh cuộn ngang ' + ten(e) + ' ' + e.scrollWidth + '>' + e.clientWidth);
  }
  for (const root of roots) for (const b of root.querySelectorAll('button')) {
    if (!vis(b)) continue; const r = R(b);
    let c = b.parentElement; while (c && c !== document.body && getComputedStyle(c).overflowX === 'visible') c = c.parentElement;
    const k = c && c !== document.body ? R(c) : { left: 0, right: innerWidth };
    if (r.right > k.right + 0.5 || r.left < k.left - 0.5) loi.push('nút vượt khung ' + ten(b) + ' phải ' + r.right.toFixed(1) + ' > ' + k.right.toFixed(1));
  }
  const canh = [];
  for (const root of roots) for (const t of root.querySelectorAll('table')) {
    if (!vis(t)) continue;
    const rows = [...t.querySelectorAll('tr')].filter(vis);
    const thuong = rows.find(r => !r.querySelector('input:not([disabled])') && !r.classList.contains('is-empty') && r.querySelector('td.num'));
    for (const r of rows) for (const inp of r.querySelectorAll('input[type=number]:not([disabled])')) {
      const td = inp.closest('td'); if (!td || !thuong) continue;
      const ref = thuong.children[td.cellIndex]; if (!ref || getComputedStyle(ref).textAlign !== 'right' && !ref.classList.contains('num')) continue;
      const a = R(inp).right - px(inp, 'paddingRight') - px(inp, 'borderRightWidth'), bb = R(ref).right - px(ref, 'paddingRight');
      canh.push(+(a - bb).toFixed(1));
      if (Math.abs(a - bb) > 2) loi.push('ô ' + (inp.getAttribute('aria-label') || '') + ' lệch căn phải ' + (a - bb).toFixed(1) + 'px so với dòng thường');
    }
    for (const h of t.querySelectorAll('.qty-hint')) {
      if (!vis(h) || h.hidden) continue; const hr = R(h);
      for (const inp of h.closest('tr').querySelectorAll('input')) {
        const ir = R(inp); const cat = hr.left < ir.right && hr.right > ir.left && hr.top < ir.bottom && hr.bottom > ir.top;
        const trong = hr.left >= ir.left && hr.right <= ir.right;
        if (cat && !trong) loi.push('chip "' + h.textContent.trim() + '" đè ô ' + (inp.getAttribute('aria-label') || ''));
      }
    }
  }
  so.canhPhai = canh; so.dialog = dlg.length;
  return { loi, so };
}

const ketQua = [];
async function ghi(pg, w, tab, trangThai, boxId, ghiChu = '') {
  await pg.waitForTimeout(250);
  const r = await pg.evaluate(doTrongTrang, boxId);
  const anh = path.join(OUT, `webkit-${w}-${tab}-${trangThai}-${NGAY}.png`);
  await pg.screenshot({ path: anh });
  ketQua.push({ co: w, tab, trangThai, dat: r.loi.length === 0, loi: r.loi, so: r.so, anh, ghiChu });
}
async function chonVi(pg, sel, ten) { await pg.fill(sel, ten); await pg.waitForTimeout(250); await pg.keyboard.press('Enter'); await pg.waitForTimeout(250); }
async function suaDong(pg, bodySel) {
  // Dòng đầu tiên có mục "Sửa…" trong menu (vd Lịch sử bán: dòng đơn chỉ có "Xóa đơn", dòng giao dịch có "Sửa giao dịch").
  const m = pg.locator(bodySel + ' tr .rowmenu:has([role=menuitem]:has-text("Sửa")) [aria-haspopup=menu]').first();
  if (!(await m.count())) return false;
  try {
    await m.click({ timeout: 3000 }); await pg.waitForTimeout(150);
    const s = m.locator('xpath=..').locator('[role=menuitem]:has-text("Sửa")').first();
    if (!(await s.count())) { await pg.keyboard.press('Escape'); return false; }
    await s.click({ timeout: 3000 }); await pg.waitForTimeout(300); return true;
  } catch { await pg.keyboard.press('Escape'); return false; }
}
async function moTab(pg, box) { await pg.click(`#tabs [data-tab=${box}]`); await pg.waitForTimeout(400); }

for (const [w, h] of CO) {
  const s = await batServer();  // mỗi cỡ một server + DB thử mới (thiết bị chủ thử mới)
  try {
    const { b, pg } = await moTrinhDuyet(w, h); await napMau(pg);
    await pg.goto(URL0 + '/'); await pg.waitForTimeout(1200);
    const cls = await pg.evaluate(() => document.documentElement.className);
    if (!/desktop/.test(cls)) ketQua.push({ co: w, tab: '-', trangThai: 'bố cục', dat: false, loi: ['không vào desktop: ' + cls] });
    // Bán lẻ
    await moTab(pg, 'retailBox'); await ghi(pg, w, 'ban-le', 'trong', 'retailBox');
    await chonVi(pg, '#retailSearch', 'Cam'); await pg.fill('#retailBody .retail-qty', '1.5'); await pg.fill('#retailBody .retail-money', '450');
    await ghi(pg, w, 'ban-le', 'dang-them', 'retailBox');
    await pg.click('#retailBody [data-action=note-add]');
    await chonVi(pg, '#retailSearch', 'Hoàng'); await pg.fill('#retailBody .retail-qty', '0.3'); await pg.fill('#retailBody .retail-money', '120'); await pg.click('#retailBody [data-action=note-add]');
    await ghi(pg, w, 'ban-le', 'thuong', 'retailBox');
    if (await suaDong(pg, '#retailNoteBody')) await ghi(pg, w, 'ban-le', 'dang-sua', 'retailBox');
    else ketQua.push({ co: w, tab: 'ban-le', trangThai: 'dang-sua', dat: false, loi: ['không mở được Sửa dòng'] });
    // Thuốc chén
    await moTab(pg, 'remedyBox'); await ghi(pg, w, 'thuoc-chen', 'trong', 'remedyBox');
    await chonVi(pg, '#remedySearch', 'A Giao'); await pg.fill('#remedyBody .remedy-qty', '11');
    await ghi(pg, w, 'thuoc-chen', 'dang-them', 'remedyBox');
    await pg.click('#remedyBody [data-action=rnote-add]');
    await chonVi(pg, '#remedySearch', 'Bạch'); await pg.fill('#remedyBody .remedy-qty', '150'); await pg.click('#remedyBody [data-action=rnote-add]');
    await ghi(pg, w, 'thuoc-chen', 'thuong', 'remedyBox');
    if (await suaDong(pg, '#remedyNoteBody')) await ghi(pg, w, 'thuoc-chen', 'dang-sua', 'remedyBox');
    else ketQua.push({ co: w, tab: 'thuoc-chen', trangThai: 'dang-sua', dat: false, loi: ['không mở được Sửa dòng'] });
    // Nhập hàng
    await moTab(pg, 'nhapBox'); await ghi(pg, w, 'nhap-hang', 'trong', 'nhapBox');
    await chonVi(pg, '#nhapSearch', 'Cam'); await pg.fill('#nhapQty', '2'); await pg.fill('#nhapPrice', '180');
    await ghi(pg, w, 'nhap-hang', 'dang-them', 'nhapBox');
    await pg.click('#nhapPendingBody [data-action=nhap-add]'); await ghi(pg, w, 'nhap-hang', 'thuong', 'nhapBox');
    if (await suaDong(pg, '#nhapListBody')) { await ghi(pg, w, 'nhap-hang', 'dang-sua', 'nhapBox', 'sửa qua hộp thoại'); await pg.keyboard.press('Escape'); }
    else ketQua.push({ co: w, tab: 'nhap-hang', trangThai: 'dang-sua', dat: true, loi: [], ghiChu: 'không có sửa tại chỗ (đúng thiết kế)' });
    // Kho tồn, Lịch sử nhập, Lịch sử bán: dòng thường + sửa (nếu có, thường là hộp thoại)
    for (const [box, tab] of [['invBox', 'kho-ton'], ['impBox', 'lich-su-nhap'], ['expBox', 'lich-su-ban']]) {
      await moTab(pg, box); await ghi(pg, w, tab, 'thuong', box);
      if (await suaDong(pg, '#' + box)) { await ghi(pg, w, tab, 'dang-sua', box, 'sửa qua hộp thoại/tại chỗ'); await pg.keyboard.press('Escape'); }
      else ketQua.push({ co: w, tab, trangThai: 'dang-sua', dat: false, loi: [], ghiChu: 'không mở được Sửa ở dòng' });
    }
    await b.close();
  } finally { s.tat(); }
}

const txt = ketQua.map(k => `${k.dat ? 'ĐẠT' : 'LỖI'} ${k.co} ${k.tab} ${k.trangThai}${k.ghiChu ? ' (' + k.ghiChu + ')' : ''}${k.so ? ' căn phải Δ=' + JSON.stringify(k.so.canhPhai) : ''}${k.loi.length ? ' :: ' + k.loi.join(' | ') : ''}${!k.dat && k.anh ? ' ảnh ' + k.anh : ''}`).join('\n');
fs.writeFileSync(path.join(OUT, `webkit-bo-cuc-${NGAY}.txt`), txt + '\n');
console.log(txt);
process.exitCode = ketQua.some(k => !k.dat) ? 1 : 0;
