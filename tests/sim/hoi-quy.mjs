/** Ca hồi quy cố định dùng chung cho regress.test.mjs và scripts/sim.mjs --mutant (mutant phải bị các ca này bắt). */
export const REGRESS_CASES = {
  'dong ho dong bang: hai lan ghi lien tiep van phai khac updatedAt': { env: { QLK_NOW_MS: '1796800000000' },
    skip: 'cần hook đồng hồ giả QLK_NOW_MS trong server.js, chưa có: chạy bây giờ sẽ xanh mà không kiểm gì',
    steps: [{ a: 'op', m: 0, k: 'nhap', pid: 'PA', qty: 1 }, { a: 'settle' }] },
  'don-thuoc: rx, nhap, rot phan hoi, tai lai, xoa vi': [
    { a: 'op', m: 0, k: 'rx', pids: ['PA', 'PB'], thang: 2, unit: 7 }, { a: 'op', m: 0, k: 'nhap', pid: 'PB', qty: 2 },
    { a: 'deliver', idx: 2, mode: 'drop' }, { a: 'op', m: 0, k: 'reload' }, { a: 'op', m: 0, k: 'del', i: 2 }],
  'don-thuoc: rx, rot phan hoi, xoa vi (khong tai lai)': [
    { a: 'op', m: 0, k: 'rx', pids: ['PA', 'PB'], thang: 2, unit: 7 }, { a: 'deliver', idx: 2, mode: 'drop' }, { a: 'op', m: 0, k: 'del', i: 2 }],
  'gop: xoa phieu nhap da ban o may khac -> guard giu phieu, khong kep ton': [
    { a: 'op', m: 0, k: 'nhap', pid: 'PA', qty: 10 }, { a: 'settle' },
    { a: 'op', m: 1, k: 'ban', pid: 'PA', qty: 15 }, { a: 'deliverAll' }, { a: 'deliverAll' }, /* máy 0 chưa kéo bản có lần bán */
    { a: 'op', m: 0, k: 'del', i: 2 }, { a: 'settle' }, { a: 'khongKep' }],
  'chot: giao dich dung ngay moc khong bi go (date < cutoff, khong phai <=)': [
    { a: 'settime', t: '2027-02-06' }, { a: 'op', m: 0, k: 'nhap', pid: 'PA', qty: 2 }, { a: 'settle' }, { a: 'close', m: 0 }, { a: 'op', m: 1, k: 'nhap', pid: 'PB', qty: 1 }, { a: 'settle' }],
  /* 2.41.28: lỗi do review-opus-2 (10/12) tái hiện */
  'A: phan hoi GET cu ve sau khi PUT da xong khong duoc de don vua luu': [
    { a: 'settle' }, { a: 'op', m: 0, k: 'giuPull' }, { a: 'op', m: 0, k: 'banNgay', pid: 'PA', qty: 1 }, { a: 'deliverAll' },
    { a: 'op', m: 0, k: 'thaPull' }, { a: 'op', m: 0, k: 'banNgay', pid: 'PB', qty: 1 }, { a: 'settle' }],
  'B: sua giao dich khi pull dang bay khong lam lech ton': [
    { a: 'op', m: 0, k: 'banNgay', pid: 'PA', qty: 1 }, { a: 'settle' }, { a: 'op', m: 0, k: 'suaKhiPull', q: 2 }, { a: 'settle' }],
  'C: chot so khi may kia con don chua gui (sau moc) -> don van len hub': [
    { a: 'settime', t: '2027-01-20' }, { a: 'op', m: 0, k: 'nhap', pid: 'PA', qty: 2 }, { a: 'settle' },
    { a: 'settime', t: '2027-02-10' }, { a: 'op', m: 1, k: 'banNgay', pid: 'PB', qty: 1 }, { a: 'deliverAll', mode: 'lose' },
    { a: 'close', m: 0, noSettle: true }, { a: 'wait' }, { a: 'settle' }],
  'S3: khoi phuc hub tu backup cu, may khac khong ghi de ban khoi phuc': [
    { a: 'op', m: 0, k: 'nhap', pid: 'PA', qty: 3 }, { a: 'settle' }, { a: 'backup' }, { a: 'op', m: 0, k: 'banNgay', pid: 'PA', qty: 1 }, { a: 'settle' },
    { a: 'restore' }, { a: 'op', m: 0, k: 'banNgay', pid: 'PA', qty: 1 }, { a: 'op', m: 1, k: 'banNgay', pid: 'PB', qty: 1 }, { a: 'settle' }, { a: 'khongHoiSinh' }],
  'DL: Bo thay doi khi dang gop 409 va PUT gop rot: may khong duoc bao sach khi db lech hub': [
    { a: 'op', m: 0, k: 'nhap', pid: 'PA', qty: 3 }, { a: 'settle' }, { a: 'op', m: 1, k: 'banNgay', pid: 'PA', qty: 1 },
    { a: 'op', m: 0, k: 'banNgay', pid: 'PA', qty: 1 }, { a: 'deliverM', m: 0, method: 'PUT' }, { a: 'op', m: 1, k: 'boNhapGiu' },
    { a: 'deliverM', m: 1, method: 'PUT' }, { a: 'deliverM', m: 1, method: 'GET' }, { a: 'deliverM', m: 1, method: 'PUT', mode: 'lose' },
    { a: 'op', m: 1, k: 'thaPull' }, { a: 'khongLech', m: 1 }, { a: 'settle' }],
};
