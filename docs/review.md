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

## 4b. Trạng thái hiện tại (01/12/2026)
- Hub Mac mini: bản đang chạy xem dòng "Triển khai" mới nhất trong `kho-kenh/kenh.md`. Mã đã soi nên lấy ở thẻ này hoặc `main`.
- Thiết bị: Windows app Tauri 0.4.0 (Chủ); Mac mini app Swift (Chủ, ngừng phát triển từ 30/11/2026, là đường lui); Mac web app Safari (Kho.app, theo chuẩn `html.desktop`); iPhone PWA.
- Giao diện làm trên web trước; Mac/Tauri/PWA giống nhau tối đa.

## 4c. Phạm vi phiên reviewer
- Phần "giam-sat" của reviewer KHÔNG thay thế Auditor cho vùng tiền/tồn/đồng bộ/xác thực.

## 4d. Lịch sử Auditor (Opus, chỉ đọc)
- 2.40.x vòng 1+2 (gộp 409, lệch updatedAt): sửa 5 điểm + vòng 2 duyệt; còn 1 điểm nhỏ ghi handover. Báo cáo: G:\quan-ly-kho-tam\bao-cao-2026-11-30-1510-AV-auditor-vong2.md. Đã sửa/giới hạn ghi.
- 2.41.3 guard tồn âm (khôi phục phiếu nhập bị xóa/giảm): 2 lỗi thật (best không xét productId; hòa SL lấy B mất sửa giá). Đã sửa; giới hạn: đổi vị giữ SL, hai bên cùng bán quá tồn vẫn kẹp 0. Báo cáo: bao-cao-2026-11-30-1900-bc-2413.md.
- 2.41.4 vá 2 điểm: đã sửa, thêm ca test của Auditor (bao-cao-2026-11-30-2359-BD-2414.md).
- 2.41.5 sửa gốc "xóa hiện lại" (ownLandedBase) + lỗ hổng hai thẻ/KEY ghi lỗi: lỗi thật P1/P2 liên quan tiền; đã sửa. Còn P3 chưa sửa: guard mốc chốt theo best.date, toast kẹp 0 (§5b). Báo cáo riêng không còn; ghi ở CHANGELOG 2.41.5.
- Từ 2.41.6: chỉ bố cục/docs/Tauri, không gọi Auditor.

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
- RAM WebKit khi chuyển tab (CHE_DO=tab300): chạm trần ~75 MB rồi phẳng, DOM không tăng — đã xem, không làm.
- A2 (nghi rò bộ nhớ khi chuyển tab): không tái hiện ở Chromium (CDP, 20 vòng × 7 tab); chỉ giữ test chặn tái phát, không sửa mã.
- Gửi lại op chưa xác nhận sau khi mất phản hồi (hướng sửa gốc cho lớp "xóa hiện lại"): bị loại vì đổi >60 dòng ở vùng đồng bộ; giữ cách ownLandedBase của 2.41.5.
- Tauri "chưa duyệt" sau cài đè 01/12: thử cài đè lại đúng 0.4.0 (thoát bằng khay) vẫn giữ phiên, không tái hiện; nghi do chuỗi kill/cài đè liên tiếp trong ngày. Luật: không taskkill Tauri.
- R1 (soi 02/12, P3): vòng dọn Map `denyLogAt` trong logDeny không có test. CHẤP NHẬN: Map chỉ thêm tối đa 30 khóa/phút (trần chung) nên bị chặn; không lộ `denyLogAt.size` ra chỉ để test.
- R11 (soi 02/12, P3): bảng tháng chốt sổ làm tròn từng tháng, dòng BÁN `cost` null (dữ liệu cũ) có thể lệch 1 đồng và chặn chốt. KHÔNG sửa: hub 02/12/2026 có 0 dòng BÁN thiếu giá vốn (docs/chot-so.md). Test R12 ghi lại hành vi hiện tại.
- R12 (soi 02/12): khối "Dòng kiểm lệch" của closePlan không có test vì không tái hiện được: residual = sai số làm tròn ≤ tol (đã dò ngẫu nhiên 600 000 trạng thái, 0 ca). Giữ như lớp phòng thủ.

## 5b. Chờ gộp bản sau (từ bộ giả lập tests/sim, việc BA–BD)
- ĐÃ SỬA 2.41.5 (ownLandedBase; hồi quy tests/sim/regress.test.mjs) — THẬT (P2): máy A lưu một dòng (PUT tới hub nhưng mất phản hồi), rồi XÓA đúng dòng đó trước khi gửi lại, máy B ghi xen → 409 → gộp: B (bản gốc) không có dòng, H có (do chính op đã tới hub), L không có ⇒ dòng "hiện lại" trên hub (ownConflict chỉ nhận 'self'/'landed' khi mọi op sau base là của máy mình). Kịch bản thu gọn (--ext sim): A bán 2, B nhập 1, A xóa 2 dòng, PUT đầu mất phản hồi.
- Có chủ ý: hai máy cùng bán quá tồn (mỗi máy thấy đủ) → gộp kẹp tồn về 0 + cảnh báo "tồn âm sau gộp"; sim không tính là vi phạm I1.
- Giới hạn guard 2.41.3 (khôi phục phiếu nhập bị xóa/giảm/đổi vị làm tồn âm): chỉ khi có B; tối đa 100 phiếu mỗi lần gộp; không đụng dòng open hay phiếu trước mốc chốt; hai bên cùng bán quá tồn thì vẫn kẹp 0.
- ĐÃ SỬA 2.41.5 — THẬT (P1/P2, cùng gốc với dòng đầu nhưng liên quan TIỀN): đơn thuốc 2 vị lưu (PUT tới hub, mất phản hồi), tải lại trang, rồi xóa một vị của đơn → máy chỉ một người dùng vẫn hiện hộp "Dòng này bị sửa ở cả máy này và máy khác", dòng đã xóa hiện lại và Σ tiền các dòng lệch tiền đơn (sim: 21000 ≠ 14000). Kịch bản thu gọn: rx(PA,PB; thang 2; 7k) → nhập PB 2 → PUT đầu mất phản hồi → tải lại → xóa dòng thứ 3.
- CHƯA SỬA (Auditor 2.41.5, P3, chưa có kịch bản sim): guard 2.41.4 chỉ kiểm mốc chốt theo `bt.date` (phiếu B), không theo `best.date`; nếu L đã dời ngày phiếu về trước mốc thì guard có thể đưa lại dòng trước mốc.
- CHƯA SỬA (Auditor 2.41.5, P3): toast lọc theo `r.clamped` — vị vừa bị từ chối khôi phục vừa bị kẹp 0 chỉ còn câu "tồn âm", phiếu đã xóa hiện lại không có giải thích.
- CHƯA SỬA (P3, lớp đã biết): "xóa hiện lại" khi máy gửi thêm op trước lúc tải lại (op cũ đã tới hub nhưng mất phản hồi) — sim xếp vào lớp đã biết (isKnown, có thể kèm I7), chưa có bản sửa gọn.
- Chờ gộp vào bản code kế tiếp (KHÔNG làm riêng): P3-1 xóa `<symbol id="i-dots">` ở src/index.html:131 — KIỂM TRƯỚC: `svg('dots')` còn dùng ở src/app.js:2030 (nút menu dòng) và src/app.js:19 dựng `'#i-' + name`, nên KHÔNG được xóa; bỏ khỏi danh sách trừ khi đổi nút menu.
- CHƯA SỬA (P3): `sanitize` bỏ im lặng vị thuốc/đơn/vị đơn không hợp lệ (app.js:479,564,585-592) không ghi `drops`; chỉ với dữ liệu hỏng/khôi phục tay. Đề xuất thêm `drops.push`.
- GIỮ (soi 01/12, S7-1, P3): `#txEditQty` (src/index.html) không có `max`; `checkLimits` vẫn chặn khi lưu, không sửa.
- ĐÃ SỬA 2.41.12 (soi 01/12): CI chạy cả regress/multitab (`test:sim`); test thành viên tải lưu trữ 403, chốt thật 422, thân sai 400 (phá thử 1a/1b nay BẮT); 4 test dễ đỏ (nửa đêm, đồng hồ, in golden skip); chữ hộp khôi phục; lời nhắc auth.js; auth-reset launchd; docs WAL/truoc-ghi-de; compose restart "no" (docker-compose.yml và Caddyfile đã bỏ ở 2.41.20).
- Sim GIẢ LẬP đã sửa thêm (việc BD): bản app cũ sau "tải lại" còn ghi đè localStorage/IDB bằng dữ liệu cũ (sim nay vô hiệu hóa bản cũ); khóa chốt sổ khi tồn lệch hoặc không có gì để chốt không tính là lỗi; nháp thuốc chén cũng được dọn trước khi lắng.
- Sim đã phân loại GIẢ LẬP (đã sửa trong sim): hộp sửa giao dịch mở sau lỗi chặn đồng bộ (đúng UI thật, sim nay bấm Hủy); form thuốc chén dùng chung nên hai lần lưu chồng nhau lấy theo ô nhập cuối (tiền đơn tính theo bản đã lưu).
- ĐÃ SỬA 2.41.13 (soi 01/12): CT-A1/A3/A4, SIM-A1/A2/B1/B2, 10d-5..10, 10d-12, T1/T2/T4–T10, S10g-1/2. `autoRefresh` bỏ `dirty || conflictOpen` sau tải (thừa: takeServer chặn), có test hộp xung đột mở trong lúc tải.
- GIỮ (S10g-3, P3): luật `@media (max-width:600px)` (style.css ~423–478) không có `html:not(.desktop)` nên chạy cả desktop khi cửa sổ Safari thu < 600 px. Tauri tối thiểu 900 px không bị; chưa đổi vì chưa rõ bố cục mong muốn ở desktop hẹp — sửa khi đụng giao diện Safari hẹp.

- GHI NHẬN (BX, iPhone, chưa sửa): dải tiêu đề cột "TỜ GHI" nghi bị thanh trên (.top sticky, dịch --vv-top) đè nửa chữ khi cuộn — CHƯA kiểm WebKit (tools/kiem-webkit chỉ chạy Mac); kiểm trên Mac/iPhone, không tái hiện thì xóa dòng này.

### Backlog test (P3, soi 01/12; KHÔNG làm riêng, sửa khi chạm file)
- S10e-1..8: tests/server.test.mjs dọn rmDir/try-finally, vòng chờ healthz, X-Force khác '1', nhánh 500/503, PUT không cookie 401, test backup tự động yếu.
- AUTH-B1..B5: test joinFails reset, cookie > 200 ký tự, 404 thiết bị thu hồi lại, Sec-Fetch-Site join/revoke, last_seen.
- SIM-A3: I3 chưa so qty/price/total/cost. SIM-A4: sai số 1e-6. SIM-A5: writeSeen theo updatedAt.
- SIM-B3: chú thích del sai (sim.test). SIM-B4: ops trùng. SIM-B5: shrink. SIM-B6: multitab console.log/OLD.
- CT-A2, CT-A5–A8: client.test (A6 stub 200 thay 409; A7 dùng chung `app`; A8 chờ setImmediate cố định).
- CT-T1..T9, CT-S10c-1..12 (S10c-12: walk *.md quét cả file chưa commit), 10d-1..4, 10d-11, 10d-13: test client yếu/thừa.
- S7-1 (#txEditQty không max), P3-b (sanitize bỏ im lặng): giữ, xem trên.
- Auditor 2.41.13 (sim, P3): SIM-C1 engine.mjs mergeNotes dò tên vị trong toast theo tên hub cuối → vị bị kẹp rồi đổi tên (pedit ext) / tên "(2)" báo I1 oan; nên lấy id từ r.clamped/r.refused. SIM-C2 toast mất khi tải lại trang (boot) → miễn trừ trước reload không còn. SIM-C3 refusedOk miễn theo vị, chưa theo phiếu/ngày. randomUUID dùng Math.random: seed đỏ/xanh thất thường thì nghi đây trước.
- Soi 02/12 (R4, AUTH-B mở rộng; KHÔNG làm riêng): R4 tests/sim/engine.mjs ~277 mergeNotes, ~297 refusedOk: miễn trừ I1 theo vị tới hết lượt, I2 cho mọi phiếu NHAP của vị (cùng hướng SIM-C1: lấy id từ kết quả gộp). Đột biến auth.js còn sống (nhóm AUTH-B): `ago()` (99-105), biên ms (262, 264, 265, 297, 357, 391, 440, 491), dòng log, `req.secure`, `qInvPurge`, `journal_mode=WAL`.

## 6. Mẫu báo cáo
- Mỗi mục xếp P1 / P2 / P3, kèm `file:dòng` và cách tái hiện.
- Mục đã có ở bản báo cáo trước thì ghi "lặp".
- Lỗi đã xử lý: tra `BAO-CAO-REVIEW.md` trước khi báo.
