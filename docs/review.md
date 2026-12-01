# Hướng dẫn cho reviewer

## 1. Soi gì
- Nhánh `main`, thẻ mới nhất. Báo cáo ghi rõ **hash đã soi** (`git rev-parse --short HEAD`).

## 2. Chạy kiểm
`nvm use 22` → `npm ci` → rồi lần lượt:
`npm run lint`, `npm run lint:client`, `npm run test:client`, `npm test` (server), `npm run test:auth`.
Lỗi better-sqlite3: xóa `node_modules` rồi `npm ci` (không dùng `npm rebuild`).

## 3. Số liệu
- KHÔNG dùng `data/app.db` cục bộ (bản cũ, không đại diện).
- Cần số thật (kích cỡ dữ liệu, thời gian) thì ghi "cần hub đo", đừng suy từ bản cục bộ.

## 4. Bối cảnh thiết kế
- Một chủ dùng, chạy trong LAN sau Caddy HTTPS.
- Mọi giao dịch (Nhập, Bán lẻ, Thuốc chén) luôn ghi ngày hôm nay.
- Đồng bộ: `PUT /api/state` gửi toàn bộ snapshot, có `X-Base-Updated` (409/428) và `X-Op-Id`.
- Client tách `src/index.html` + `src/style.css` + `src/app.js` (từ 2.40.5); `src/page.js` chỉ ghép lại thành `PAGE`. Soi JS client ở `src/app.js`, HTML/SVG ở `src/index.html`.
- Dữ liệu trên máy lưu ở IndexedDB (rớt về localStorage nếu lỗi); gửi nén gzip; trần 32 MB sau giải nén.

## 5. Đã quyết KHÔNG làm (đừng báo lại trừ khi có bằng chứng mới)
- Ghi theo delta / bỏ snapshot 15 giây (chưa cần trước vài chục nghìn giao dịch).
- Tải bản sao lưu `.db` từ giao diện.
- Khóa đăng nhập theo IP.
- CSP bỏ `unsafe-inline`.
- Rate-limit `/api/state`.
- Ẩn mục Xóa vị.
- Server kiểm ngày.
- Cache giao diện để mở khi mất mạng.
- Hộp xác nhận kiểu trình duyệt.
- Host so sánh phân biệt hoa/thường.
- Request không Origin (đã có `SameSite=Lax` + `Sec-Fetch-Site`).
- `sanitize` cắt tên dài vs server từ chối.
- `ts=0`.
- `MAX_INLINE` đếm ký tự.
- Ký tự bidi trong tên thiết bị.
- Log kích thước PUT.
- Backup trước chốt sổ không tự dọn — cố ý, ~1 file/năm.
- RAM WebKit khi chuyển tab (CHE_DO=tab300): chạm trần ~75 MB rồi phẳng — đã xem, không làm.

## 5b. Chờ gộp bản sau (từ bộ giả lập tests/sim, việc BA–BD)
- ĐÃ SỬA 2.41.5 (ownLandedBase; hồi quy tests/sim/regress.test.mjs) — THẬT (P2): máy A lưu một dòng (PUT tới hub nhưng mất phản hồi), rồi XÓA đúng dòng đó trước khi gửi lại, máy B ghi xen → 409 → gộp: B (bản gốc) không có dòng, H có (do chính op đã tới hub), L không có ⇒ dòng "hiện lại" trên hub (ownConflict chỉ nhận 'self'/'landed' khi mọi op sau base là của máy mình). Kịch bản thu gọn (--ext sim): A bán 2, B nhập 1, A xóa 2 dòng, PUT đầu mất phản hồi.
- Có chủ ý: hai máy cùng bán quá tồn (mỗi máy thấy đủ) → gộp kẹp tồn về 0 + cảnh báo "tồn âm sau gộp"; sim không tính là vi phạm I1.
- Giới hạn guard 2.41.3 (khôi phục phiếu nhập bị xóa/giảm/đổi vị làm tồn âm): chỉ khi có B; tối đa 100 phiếu mỗi lần gộp; không đụng dòng open hay phiếu trước mốc chốt; hai bên cùng bán quá tồn thì vẫn kẹp 0.
- ĐÃ SỬA 2.41.5 — THẬT (P1/P2, cùng gốc với dòng đầu nhưng liên quan TIỀN): đơn thuốc 2 vị lưu (PUT tới hub, mất phản hồi), tải lại trang, rồi xóa một vị của đơn → máy chỉ một người dùng vẫn hiện hộp "Dòng này bị sửa ở cả máy này và máy khác", dòng đã xóa hiện lại và Σ tiền các dòng lệch tiền đơn (sim: 21000 ≠ 14000). Kịch bản thu gọn: rx(PA,PB; thang 2; 7k) → nhập PB 2 → PUT đầu mất phản hồi → tải lại → xóa dòng thứ 3.
- CHƯA SỬA (Auditor 2.41.5, P3, chưa có kịch bản sim): guard 2.41.4 chỉ kiểm mốc chốt theo `bt.date` (phiếu B), không theo `best.date`; nếu L đã dời ngày phiếu về trước mốc thì guard có thể đưa lại dòng trước mốc.
- CHƯA SỬA (Auditor 2.41.5, P3): toast lọc theo `r.clamped` — vị vừa bị từ chối khôi phục vừa bị kẹp 0 chỉ còn câu "tồn âm", phiếu đã xóa hiện lại không có giải thích.
- Sim GIẢ LẬP đã sửa thêm (việc BD): bản app cũ sau "tải lại" còn ghi đè localStorage/IDB bằng dữ liệu cũ (sim nay vô hiệu hóa bản cũ); khóa chốt sổ khi tồn lệch hoặc không có gì để chốt không tính là lỗi; nháp thuốc chén cũng được dọn trước khi lắng.
- Sim đã phân loại GIẢ LẬP (đã sửa trong sim): hộp sửa giao dịch mở sau lỗi chặn đồng bộ (đúng UI thật, sim nay bấm Hủy); form thuốc chén dùng chung nên hai lần lưu chồng nhau lấy theo ô nhập cuối (tiền đơn tính theo bản đã lưu).

## 6. Mẫu báo cáo
- Mỗi mục xếp P1 / P2 / P3, kèm `file:dòng` và cách tái hiện.
- Mục đã có ở bản báo cáo trước thì ghi "lặp".
- Lỗi đã xử lý: tra `BAO-CAO-REVIEW.md` trước khi báo.
