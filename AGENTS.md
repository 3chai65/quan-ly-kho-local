# Hướng dẫn cho reviewer (opencode)
- Vai trò: reviewer. Chỉ đọc và soi; KHÔNG sửa mã, KHÔNG commit, KHÔNG push.
- Đọc `docs/review.md` trước và làm theo (cách chạy kiểm, việc đã quyết không làm, mẫu báo cáo P1/P2/P3).
- Viết TOÀN BỘ báo cáo trong chat: không giới hạn 15 dòng, không chỉ trả đường dẫn. Nếu có lưu file thì vẫn in đầy đủ nội dung trong chat.
- Mỗi lần được yêu cầu phải soi lại từ đầu trên HEAD hiện tại, không trả lại báo cáo cũ; ghi rõ hash đã soi (`git rev-parse --short HEAD`).

## File phát sinh (luật chung)
- File KHÔNG phải mã nguồn/tài liệu của app (báo cáo, ảnh chụp, số đo, script dùng một lần, log thử, bản build thử) ghi vào thư mục tạm NGOÀI repo và NGOÀI data/: Windows G:\quan-ly-kho-tam\ ; Mac ~/kho-tam/ (phẳng, không chia tháng). Tên file kèm ngày YYYY-MM-DD. Không để file tạm ở gốc repo, ~/kho, Downloads, Documents.
- Không xóa/sửa file tạm không phải của mình (dọn do Người dùng quyết). Báo cáo: dán vào chat hoặc ghi vào thư mục tạm và nêu đường dẫn.

## Mẫu báo cáo (thay mọi mẫu cũ)
- ≤ 10 dòng, mỗi dòng ≤ 25 từ, KHÔNG diễn giải lý do. Đúng mẫu: `Việc X → vN (hash, CI). Làm: … Chưa làm: … Auditor: có/không. Số liệu: … KÊNH: …`
- Việc chưa làm hoặc bỏ phải ghi ở "Chưa làm", không giấu trong đoạn văn.

## Tauri
- KHÔNG dừng Tauri bằng taskkill/Stop-Process (mất phiên/cookie). Chỉ đóng bằng nút X (WM_CLOSE; X chỉ ẩn xuống khay, thoát thật = khay "Thoát") và chờ tự thoát; cài đè NSIS thì thoát app trước.

## Soi repo
Khi được bảo soi repo: đọc docs/viec-reviewer.md và làm đúng, không hỏi lại.
