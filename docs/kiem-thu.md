# Kiểm thử đồng bộ và WebKit
## 1. Bộ giả lập đồng bộ (tests/sim, scripts/sim.mjs)
Chạy MÃ THẬT: `server.js` (tiến trình con, DB tạm) + `src/app.js` (mỗi máy ảo một ngữ cảnh vm riêng, mạng giả giữa hai bên; giao ok / rớt phản hồi / mất / đảo thứ tự). Seed cố định → tái hiện được; ca hỏng tự thu gọn. Chỉ chạy trên Windows/CI.
- `npm run sim -- --n 5000 --seed 1`: ngẫu nhiên (seed0+i; i%10==0 thêm máy thứ 3 + chốt sổ). `--ext`: thêm thuốc chén, sửa giao dịch, sửa/xóa vị, chốt sổ, I7/I10. `--exhaustive 3`: vét cạn mọi dãy ≤3 thao tác (`0` = bỏ). `--mutant all|<id>`: gắn lỗi cũ vào mã, sim phải bắt được. `--max N`: số phản ví dụ tối đa trước khi dừng. Dải seed mới mỗi đợt dài; log vào thư mục tạm.
- CI chạy `npm run test:sim` = `tests/sim/*.test.mjs` (vét cạn nhỏ `sim.test.mjs` + hồi quy `regress.test.mjs`, `multitab.test.mjs`; trước 2.41.12 CI chỉ chạy `sim.test.mjs`). Bản đột biến (`--mutant`) chép mã vào `os.tmpdir()`, không ghi vào repo.
| Mã | Bất biến |
|---|---|
| I1 | tồn không âm (trừ bán quá tồn từ hai máy: gộp kẹp 0, có chủ ý) |
| I2 | không mất / trùng / hiện lại giao dịch (xóa rồi hiện lại = lớp đã biết) |
| I3 | mọi máy hội tụ về hub: hết "chưa gửi", base = updatedAt hub, cùng giao dịch và tồn |
| I4 | `updatedAt` hub tăng chặt |
| I5 | không mất đơn đang soạn |
| I6 | không máy nào gửi `X-Force` |
| I7 | tiền nguyên đồng; Σ tiền dòng = tiền đơn thuốc (kèm "xóa hiện lại" thì xếp cùng lớp) |
| I8 | chốt sổ: mốc D+1, không còn giao dịch trước mốc, tồn và tổng tháng không đổi |
| I9 | một máy thao tác một mình thì không hỏi xác nhận thừa |
| I10 | giao dịch không trỏ vào vị đã xóa |
**CHƯA phủ:** op chỉ sửa (không thêm giao dịch) sau mất phản hồi; IDB `sent` chỉ giữ thân op gần nhất; hạn chế 2 điểm Auditor 2.41.4 (docs/review.md §5b); ngắt điện giữa chừng ghi IDB; Safari/WebKit (sim chạy trong Node); nhiều hơn 3 máy; đồng hồ lệch thật.
## 2. Kiểm WebKit tự động (macOS, `tools/kiem-webkit/`)
Playwright WebKit, server thử cổng 18787 + DB tạm, không chạm dữ liệu thật; chi tiết `tools/kiem-webkit/README.md`. Chỉ chạy trên Mac, không thuộc CI. Cài: `cd tools/kiem-webkit && npm i && npx playwright install webkit`.
- `node do-bo-cuc.mjs`: sau mỗi thay đổi giao diện desktop. Đo tràn ngang, nút vượt khung, căn phải ô nhập ≤2 px, chip đè ô ở 1113x700 và 1280x720; exit 1 nếu LỖI; ảnh + txt vào `~/kho-tam/`.
- `node do-ram.mjs`: khi nghi rò bộ nhớ (tải lại/chuyển tab, đợi, phys_footprint WebContent) → MB/lần; chạy lâu (~30 phút).
- `CHE_DO=tab300 node do-ram.mjs`: 300 lần chuyển tab, ghi RAM WebContent + số node DOM theo mốc.
- Cách đọc: RAM chạm trần rồi phẳng (≈75 MB) = bình thường (WebKit tự thu hồi).
- Rò = RAM tăng đều qua các mốc VÀ node DOM tăng theo; chỉ một trong hai thì chưa kết luận.
Windows chỉ kiểm được Chromium (Edge headless: các ca đo trong `tests/client.test.mjs` bản 2.41.8+).
## 3. Quy tắc sửa mã đồng bộ
Vùng nhạy cảm: `sanitize`, `validateState`, `pushState`/`pullState`, `mergeState`/`mergeConflict`, `checkLimits`, `auth.js`, chia lợi nhuận thuốc chén.
1. Thêm ca vào `tests/gop-ca.json` (gộp) hoặc `tests/sim/regress.test.mjs` / `multitab.test.mjs` (thứ tự/mất phản hồi/nhiều tab).
2. Chạy `npm run sim -- --ext --n 5000` (seed mới) và sim cố định; ca hỏng mới phải phân loại THẬT/GIẢ LẬP.
3. Phá thử (đột biến): bỏ/đảo đoạn vừa sửa, test phải đỏ; khôi phục.
4. Auditor (Opus, chỉ đọc) một lượt trước khi triển khai; điểm chưa sửa ghi vào docs/review.md §5b.
## 4. Kết quả chạy đủ (01/12/2026, 2.41.13 trước commit)
- `npm run lint`, `lint:client`: OK. `test:client` 543 pass + 3 skip (in golden, cần `KHO_AB_PRINT`); server 68/68; auth 45/45; `npm run test:sim` 5/5 (sim cố định + ext 60 seed ≈ 27–29 s + regress/multitab). Đột biến `scripts/sim.mjs --mutant all`: 5/5 BẮT.

### Lần trước (main b8bd650 + docs BP)
- `npm run lint`, `lint:client`: OK. `test:client` 543/543; `npm test` (server) 68/68; `test:auth` 45/45; `tests/sim/sim.test.mjs` 1/1. Log: G:\quan-ly-kho-tam\test-BP-2026-12-01.out (không đưa vào repo; `.gitignore` đã chặn `*.out`, `*.log`, `tests/sim/.mut-*/`).
