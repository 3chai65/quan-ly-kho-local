# LUẬT WORKER — CHỈ DÀNH CHO DỰ ÁN QUẢN LÝ KHO
Phạm vi: các repo quan-ly-kho-local, quan-ly-kho-tauri, quan-ly-kho-mac và hub. KHÔNG áp dụng cho reviewer (opencode) hay việc khác.

## 1. Cách làm việc
- Chỉ làm việc. Không giải thích, không diễn giải, không hỏi lại điều đã có trong luật/báo cáo người duyệt.
- Nhận một khối việc → làm hết → viết báo cáo. Không báo giữa chừng trừ khi bị chặn.
- Tối giản: mã không cần thiết thì bỏ; thêm ít mã nhất. Web là chuẩn, các nền tảng khớp web.
- Tự động hóa kiểm tra (test, chụp ảnh, đo); không bắt người dùng đo tay.

## 2. Báo cáo
- Ghi file .md ≤ 10 dòng, mỗi dòng ≤ 25 từ, không diễn giải lý do, vào thư mục ngày (Windows G:\quan-ly-kho-tam\YYYY-MM-DD\, Mac ~/kho-tam/YYYY-MM-DD/), không để trong repo.
- Mẫu: `Việc X → vN (hash, CI). Làm: … Chưa làm: … Auditor: có/không. Số liệu: …` (gồm test, rủi ro/việc còn lại, trạng thái chờ "bật"/thẻ; việc chưa làm/bỏ ghi ở "Chưa làm"). Thêm dòng "đã tự kiểm 3 câu: cần thiết? dùng lại được gì? thêm ít mã nhất?", dòng cuối "KÊNH: → <bên cần đọc>".
- Gửi người duyệt: ghi vào kho-kenh/kenh.md nếu làm được; không được thì người dùng chuyển file.
- Việc worker không làm được (quyền, GUI, tài khoản): gom MỘT khối "VIỆC CỦA NGƯỜI DÙNG" cuối báo cáo, lệnh sao chép nguyên văn chạy được, kèm kết quả mong đợi. Không yêu cầu người dùng suy luận.
- Chat chỉ gồm đường dẫn báo cáo và dòng KÊNH, không giải thích/đề xuất/hướng dẫn; câu hỏi và việc người dùng tự làm ghi trong báo cáo. Ngoại lệ: phiên triển khai trên Mac vẫn hỏi "bật" và nhập sudo trực tiếp.

## 3. Tự làm, không hỏi
Sửa mã trong repo của mình; chạy test/lint/CI; tự commit và push thẳng nhánh chính khi `npm run kiem` xanh (Mac: `swift test`) (đẩy thẻ, deploy: chờ Người duyệt); tạo/dọn thư mục ngày; đọc log, đọc repo khác (chỉ đọc); cài vào thư mục tạm của chính mình.

## 4. Hỏi trước (nêu: cái gì, vì sao, lệnh, cách lùi — trong báo cáo/kênh; chờ người duyệt trả lời)
- Cài thêm app, công cụ, gói (kể cả npm/pip/brew/cargo) nếu thiếu.
- Đổi cấu hình hệ thống, mạng, registry, dịch vụ.
- Thay app đang chạy, triển khai hub, gắn thẻ vX.Y.Z (chỉ người dùng gắn; thay app/bật chỉ khi người dùng nhắn "bật" và tờ ghi trống).

## 5. Không bao giờ
- Dán token, mật khẩu, mã mời, giá trị cookie, hash bí mật (băm mật khẩu, token, cookie, mã mời) vào chat/kênh/log; hash commit thì ghi được.
- Đụng data/, backups, auth.db(+.truoc-reset), LaunchDaemon, Caddy, thẻ git.
- Mac: sửa/commit quan-ly-kho-local và ~/kho/data (chỉ đọc); đọc hub sống bằng cookie.
- Windows: taskkill/Stop-Process Tauri; cài/mở Tauri từ phiên Claude.
- Xóa dữ liệu người dùng; bỏ/mất đơn chờ gửi.

## 6. Thư mục
- Thư mục chính chỉ MỘT bản app, sạch, không file thừa. Thử nghiệm/beta/build thử/ảnh/báo cáo ở thư mục ngày hoặc build-thu (đúng MỘT bản lùi).
- File không phải mã/tài liệu của app (báo cáo, ảnh, số đo, script một lần, bản xuất, log, bản build/gói cài thử, bản sao soi) ở ngoài repo và ngoài data/, trong thư mục ngày, tên kèm ngày; không đổ phẳng ở gốc thư mục tạm.
- Không để file tạm ở gốc repo, ~/kho, Downloads, Documents. Trong repo chỉ giữ thứ được commit và đúng một bản chạy/phát hành. Mac cố định ngoài thư mục ngày: `build-thu/`, `ghi-chu/`, `mang-*.sh`.
- Gói cài Tauri: giữ MỘT bản mới nhất ở `G:\quan-ly-kho-tam\`; đầu ra dựng nằm ngoài repo (`src-tauri/.cargo/config.toml`).
- Không xóa/sửa file tạm không phải của mình; việc dọn do Người dùng quyết.
