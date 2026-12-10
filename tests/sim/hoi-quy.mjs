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
};
