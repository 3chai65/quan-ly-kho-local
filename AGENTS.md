# Hướng dẫn cho agent

## Reviewer
- Soi repo: đọc docs/viec-reviewer.md và làm theo; báo cáo là file .md ở G:\quan-ly-kho-tam\, trả lời chat bằng đường dẫn và tóm tắt ngắn.

## File phát sinh (luật chung)
- File KHÔNG phải mã nguồn/tài liệu của app (báo cáo, ảnh chụp, số đo, script dùng một lần, log thử, bản build thử) ghi vào thư mục tạm NGOÀI repo và NGOÀI data/: Windows G:\quan-ly-kho-tam\ ; Mac ~/kho-tam/ (phẳng, không chia tháng). Tên file kèm ngày YYYY-MM-DD. Windows: mỗi lần làm việc ghi vào thư mục con theo ngày `G:\quan-ly-kho-tam\YYYY-MM-DD\`, không đổ phẳng ở gốc (gốc chỉ giữ cache `tauri-target` và gói cài Tauri mới nhất). Không để file tạm ở gốc repo, ~/kho, Downloads, Documents.
- Không xóa/sửa file tạm không phải của mình (dọn do Người dùng quyết).
- Thư mục chính (repo) chỉ chứa mã nguồn và đúng một bản chạy/phát hành. Bản dựng thử, beta, test, gói cài thử, báo cáo, ảnh, script tạm, bản sao soi của reviewer chỉ ở G:\quan-ly-kho-tam\. Gói cài Tauri: giữ MỘT bản mới nhất ở đó, xóa bản cũ. Đầu ra dựng Tauri nằm ngoài repo (src-tauri/.cargo/config.toml của quan-ly-kho-tauri).

## Mẫu báo cáo của worker/Auditor (thay mọi mẫu cũ; không áp cho reviewer)
- ≤ 10 dòng, mỗi dòng ≤ 25 từ, KHÔNG diễn giải lý do. Đúng mẫu: `Việc X → vN (hash, CI). Làm: … Chưa làm: … Auditor: có/không. Số liệu: … KÊNH: …`
- Việc chưa làm hoặc bỏ phải ghi ở "Chưa làm", không giấu trong đoạn văn.

## Tauri
- KHÔNG dừng Tauri bằng taskkill/Stop-Process (mất phiên/cookie). Chỉ đóng bằng nút X (WM_CLOSE; X chỉ ẩn xuống khay, thoát thật = khay "Thoát") và chờ tự thoát; cài đè NSIS thì thoát app trước.
- Phiên agent trong gói MSIX (Claude desktop) bị ảo hóa `%LOCALAPPDATA%`: Tauri mở từ phiên đó dùng kho EBWebView ẢO, lệch cookie với kho THẬT → hub trả revoked. Vì vậy:
  1. Worker KHÔNG cài, KHÔNG chạy, KHÔNG mở Tauri (kể cả NSIS tự mở app sau cài): chỉ build, ký, tạo bộ cài. Người dùng tự cài, mở từ Start/khay; app tự bật sau cài thì thoát qua khay "Thoát" rồi mở lại từ Start.
  2. Kiểm Tauri chỉ qua Edge/Chromium hoặc kho thử riêng, không qua app thật.
  3. Báo "mất phiên Tauri" → việc đầu tiên: so kho ảo và kho thật (`Get-CimInstance` msedgewebview2 → `--user-data-dir`; kho thật đọc qua `\\localhost\C$\...`).
