# Ghi chú bàn giao (cập nhật mỗi lần triển khai; xóa dòng đã hết đúng)

## Hiện tại
- Hub: v2.41.26 (`1592cb7`), đường lui `24832cd` (08/12/2026); mới hơn thì theo dòng "Triển khai"/dòng Mac trong `kho-kenh/kenh.md`. Chi tiết: `CHANGELOG.md`. Trước khi triển khai, kiểm hash đường lui trong `~/kho/truoc-khi-bat.txt`.
- App Swift đang chạy `34aff75`, bản lùi `4199782` (repo quan-ly-kho-mac).
- Màu nút hành động (v2.41.23–24) và chip Kho tồn (v2.41.25): bảng mã theo từng nền nằm ở cuối `src/style.css` (`--act-b`, `--red-text`, `--st-*`, `--dot-*`), không chép ở đây; số đo trong báo cáo v2.41.23–25.
- 2.39.3: đã bỏ `migrateMoneyToDong` và đọc `truoc-lam-tron-*.json`. Dữ liệu kiểu cũ (tiền theo nghìn, không có `moneyUnit: "dong"`) bị TỪ CHỐI: server không khởi động khi DB có dữ liệu mà `app_meta.money_unit` khác `dong`; client không áp bản máy chủ/localStorage/file khôi phục kiểu cũ (không PUT).
- **XÓA SAU 31/12/2026:** nhánh migration `kho_fix_upd_2408` (2.40.8, `src/app.js`: `FIX_UPD_KEY`, `rescueStuck`, `fixPending`/`resolveStuckFix`, biến `fixDone/stuck/fixWait` trong `init`, chặn `fixPending` trong `pushState`) cùng test "2.40.8 AV: lần mở đầu…" và khóa IDB `unsent2408`. Chỉ phục vụ máy kẹt do `dec()` làm tròn `updatedAt`; sau mốc này mọi máy đã mở bản ≥ 2.40.8. Giữ nguyên `num()` cho `updatedAt` và test sanitize/server. Biết trước (Auditor vòng 2, chưa sửa): hub lớn + GET khởi động lỗi + người dùng lưu đơn mới trong lúc chờ thì đơn mới cũng bị gỡ khỏi db cùng bản kẹt (chỉ còn file nháp/IDB, chưa có màn hình đọc lại `unsent2408`).

## Chưa thử / chưa làm có chủ ý
- `window.confirm/prompt` (xác nhận, tên đơn) và nút Thoát chưa thử trên Tauri/iPhone thật.
- Chưa làm: Hoàn tác khôi phục, server làm chứng cho sao lưu, ngày phiếu nhập lùi (P2.4), quản lý thiết bị ngay trong app desktop (dùng trang `/auth/devices`).
- Sao lưu tự động phía trình duyệt có thể bị chặn tải mà không báo; có thể đè lên thông báo đang hiện (G17).
- Chưa đo FPS khi có hơn 164 sản phẩm hoặc khi bật Chế độ nguồn điện thấp.

## Lỗ hổng kiểm trần đã biết
`saveRetail` không kiểm `cost`; xóa/giảm đơn bán có thể làm tồn vượt trần; sửa gram đơn thuốc chén có thể làm đơn giá vượt trần; `applyRemedyBalance`/`allocateRemedyProfitEvenly` chưa kiểm trần đơn giá khi kg rất nhỏ.

## Giao diện
- Xem thử: sinh trang tĩnh từ `PAGE` của `src/page.js` (placeholder như `server.js`, dữ liệu mẫu tự bịa), đo bằng `getBoundingClientRect` ở 320/375/800/1300px.
- Khi lưu bị server từ chối (400/428), client hiện "Chưa lưu được: <lý do>" một lần và giữ nguyên tờ đơn.
- Ô nhập nằm trong `.note__foot` (fixed): không được ẩn thanh khi chính ô đó đang focus (2.38.1).
- App Mac/Tauri mở liên tục nhiều ngày: mọi giá trị "hôm nay" phải tính lại khi mở tab/focus, không chỉ lúc tải trang (2.38.3).
- Gợi ý đơn vị: "l" = lạng (chỉ trong gợi ý). Luật tìm kiếm trọn chữ dùng chung cho gợi ý tên, Kho tồn và Lịch sử.
- Quy tắc thường trực: mỗi bản có đổi giao diện desktop được triển khai thì chụp lại 8 ảnh mẫu desktop HD (1280x720) vào `kho-kenh/anh-mau-desktop/` (ghi đè), commit + push kênh, thêm 1 dòng kênh "Ảnh mẫu cập nhật theo v<x>". Lần gần nhất: v2.38.30.

## Mất hết thiết bị Chủ
`README-LOCAL.md` mục "Mất thiết bị chủ / đổi máy". Worker/agent KHÔNG tự chạy `auth-reset`.

## Tauri / PWA
- exe nằm ở `C:\Users\Yellows\AppData\Local\QuanLyKho\`; giao diện tải từ `https://192.168.2.46/?desktop=1` (hub lùi bản thì giao diện lùi theo). Dữ liệu WebView2 (cookie thiết bị) ở `%LOCALAPPDATA%\local.quanlykho.desktop\EBWebView`; identifier không đổi.
- Tauri 0.4.0: cửa sổ kéo giãn được, tối thiểu 900x600, mở lần đầu 1280x720, nhớ cỡ/vị trí (window-state).
- **Thoát Tauri: chỉ bằng khay hệ thống → "Thoát" (nút X chỉ ẩn xuống khay). KHÔNG `taskkill`/`Stop-Process`; cài đè NSIS thì thoát bằng khay trước.** Cài đè đúng bản đã thử 01/12: vẫn giữ phiên.
- **Không cài/chạy/mở Tauri từ phiên Claude** (gói MSIX `Claude_pzs8sxrjxfjjc` ảo hóa `%LOCALAPPDATA%` → kho EBWebView ảo ở `...\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Local\local.quanlykho.desktop`, cookie lệch kho thật → hub trả `ly-do=revoked`; sự cố BZ/BZ2 01/12/2026). Worker chỉ build/ký/tạo bộ cài; người dùng cài và mở từ Start/khay (app tự bật sau NSIS → thoát qua khay rồi mở lại từ Start). Kiểm Tauri qua Edge/Chromium hoặc kho thử riêng. "Mất phiên Tauri" → trước hết so `--user-data-dir` của msedgewebview2 (`Get-CimInstance`) với kho đang đọc; kho thật đọc qua `\\localhost\C$\Users\...` (đang chạy thì bị khóa).
- PWA Edge phải cài từ `https://192.168.2.46`.
- **Đổi icon (`node tools/xuat-icon.mjs`) → đổi `?v=`** ở `pwa.js` (4 icon manifest) và `src/index.html` (`apple-touch-icon`, `favicon`) thành phiên bản của bản đó (sửa tay, không tự lấy từ package.json). iPhone lấy icon màn hình chính từ `apple-touch-icon`; đang là `?v=2.41.15` (icon đổi ở 2.41.10).
- Nút HD/FHD (`div.szpick`) chỉ hiện khi có `__TAURI__`; từ 2.41.10 không khóa lại cửa sổ sau khi đặt cỡ.
- Đơn ghi qua X-Force (ghi đè khi xung đột/khôi phục) không được đánh dấu chưa đọc — chấp nhận.
