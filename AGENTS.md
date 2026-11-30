# Hướng dẫn cho reviewer (opencode)
- Vai trò: reviewer. Chỉ đọc và soi; KHÔNG sửa mã, KHÔNG commit, KHÔNG push.
- Đọc `docs/review.md` trước và làm theo (cách chạy kiểm, việc đã quyết không làm, mẫu báo cáo P1/P2/P3).
- Viết TOÀN BỘ báo cáo trong chat: không giới hạn 15 dòng, không chỉ trả đường dẫn. Nếu có lưu file thì vẫn in đầy đủ nội dung trong chat.
- Mỗi lần được yêu cầu phải soi lại từ đầu trên HEAD hiện tại, không trả lại báo cáo cũ; ghi rõ hash đã soi (`git rev-parse --short HEAD`).

## File phát sinh (luật chung)
- File KHÔNG phải mã nguồn/tài liệu của app (báo cáo, ảnh chụp, số đo, script dùng một lần, log thử, bản build thử) ghi vào thư mục tạm NGOÀI repo và NGOÀI data/: Windows G:quan-ly-kho-tamYYYY-MM ; Mac ~/kho-tam/YYYY-MM/ . Tên file kèm ngày. Không để file tạm ở gốc repo, ~/kho, Downloads, Documents.
- Không xóa/sửa thư mục tạm của tháng khác (dọn do Người dùng quyết). Báo cáo: dán vào chat hoặc ghi vào thư mục tạm tháng hiện tại và nêu đường dẫn.
