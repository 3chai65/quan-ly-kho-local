# Hướng dẫn cho agent

## Reviewer
- Soi repo: đọc docs/viec-reviewer.md và làm theo; báo cáo là file .md ở G:\quan-ly-kho-tam\, trả lời chat bằng đường dẫn và tóm tắt ngắn.

## File phát sinh (luật chung)
- File KHÔNG phải mã nguồn/tài liệu của app (báo cáo, ảnh chụp, số đo, script dùng một lần, log thử, bản build thử) ghi vào thư mục tạm NGOÀI repo và NGOÀI data/: Windows G:\quan-ly-kho-tam\ ; Mac ~/kho-tam/ (phẳng, không chia tháng). Tên file kèm ngày YYYY-MM-DD. Không để file tạm ở gốc repo, ~/kho, Downloads, Documents.
- Không xóa/sửa file tạm không phải của mình (dọn do Người dùng quyết).

## Mẫu báo cáo của worker/Auditor (thay mọi mẫu cũ; không áp cho reviewer)
- ≤ 10 dòng, mỗi dòng ≤ 25 từ, KHÔNG diễn giải lý do. Đúng mẫu: `Việc X → vN (hash, CI). Làm: … Chưa làm: … Auditor: có/không. Số liệu: … KÊNH: …`
- Việc chưa làm hoặc bỏ phải ghi ở "Chưa làm", không giấu trong đoạn văn.

## Tauri
- KHÔNG dừng Tauri bằng taskkill/Stop-Process (mất phiên/cookie). Chỉ đóng bằng nút X (WM_CLOSE; X chỉ ẩn xuống khay, thoát thật = khay "Thoát") và chờ tự thoát; cài đè NSIS thì thoát app trước.
