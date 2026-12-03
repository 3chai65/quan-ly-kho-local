# Ghi chú bàn giao (cập nhật mỗi lần triển khai; xóa dòng đã hết đúng)

## Hiện tại
- Hub: v2.41.25 (`24832cd`), đường lui `e171c1e` (03/12/2026); mới hơn thì theo dòng "Triển khai"/dòng Mac trong `kho-kenh/kenh.md`. Chi tiết: `CHANGELOG.md`. Trước khi triển khai, kiểm hash đường lui trong `~/kho/truoc-khi-bat.txt`.
- 2.38.2–2.38.25: điện thoại (bàn phím iOS/`--vv-top`, ô tên vào dòng nhập, viền mỏng) và desktop/Tauri tối giản (nền trong suốt, chỉ viền `--border`); bỏ kính; bảng Kho tồn/Lịch sử dòng cố định 50px.
- App Swift (repo 3chai65/quan-ly-kho-mac) là app chính trên Mac, PWA Safari (Kho.app) là phụ, Tauri là bản Windows. Swift và Tauri phải khớp web (chuẩn `html.desktop`); mọi đổi giao diện làm trên web trước.
- App Swift đang chạy `34aff75`, bản lùi `4199782` (repo quan-ly-kho-mac).
- Màu nút hành động (v2.41.23–24) và chip Kho tồn (v2.41.25): bảng mã theo từng nền nằm ở cuối `src/style.css` (`--act-b`, `--red-text`, `--st-*`, `--dot-*`), không chép ở đây; số đo trong báo cáo v2.41.23–25.
- Test (2.41.13): số ca ghi ở `docs/kiem-thu.md` §4. Giả lập đồng bộ: `docs/kiem-thu.md` §1.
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
- Xem thử: sinh trang tĩnh từ `PAGE` của `src/page.js` (ghép index.html + style.css + app.js) (placeholder như `server.js`, dữ liệu mẫu tự bịa), mở bằng `.claude/launch.json` (cổng 8899), đo bằng `getBoundingClientRect` ở 320/375/800/1300px.
- Kính: đã bỏ từ 2.38.22 (công tắc "Hiệu ứng kính", `html.glass`, `?glass=`, khóa `kho_glass_v2`, `--blur/--blurb/--glass-bar/--glass-dark`, `--spec/--k3*`). Desktop và điện thoại cùng phong cách tối giản: nền trong suốt, chỉ viền `var(--border)`; focus `--sel-bd`; vô hiệu mờ 50%. Không còn `backdrop-filter` nào có giá trị khác `none`. `--glass` còn là tên cũ của màu nền panel (`.card` gốc, `.stats`, `html.pt .note`).
- Khi lưu bị server từ chối (400/428), client hiện "Chưa lưu được: <lý do>" một lần và giữ nguyên tờ đơn.
- Ô nhập nằm trong `.note__foot` (fixed): không được ẩn thanh khi chính ô đó đang focus (2.38.1).
- App Mac/Tauri mở liên tục nhiều ngày: mọi giá trị "hôm nay" phải tính lại khi mở tab/focus, không chỉ lúc tải trang (2.38.3).
- Gợi ý đơn vị: "l" = lạng (chỉ trong gợi ý). Luật tìm kiếm trọn chữ dùng chung cho gợi ý tên, Kho tồn và Lịch sử.
- Quy tắc thường trực: mỗi bản có đổi giao diện desktop được triển khai thì chụp lại 8 ảnh mẫu desktop HD (1280x720) vào `kho-kenh/anh-mau-desktop/` (ghi đè), commit + push kênh, thêm 1 dòng kênh "Ảnh mẫu cập nhật theo v<x>". Lần gần nhất: v2.38.30.

## Mất hết thiết bị Chủ (cứu hộ, đã có sẵn từ 2.8: không cần công cụ mới)
Dùng khi không còn thiết bị Chủ nào vào được (cookie hỏng, máy hỏng, bị thu hồi nhầm cả hai) nên không ai tạo được mã mời. Dữ liệu kho (`app.db`) KHÔNG bị đụng.
- **Ai chạy:** người dùng, trực tiếp trên Mac mini (hub) hoặc qua SSH; cần `sudo`. Worker/agent KHÔNG tự chạy (CLAUDE.md: không chạy `auth-reset` khi không được yêu cầu).
- **Lệnh** (trên hub):
  ```bash
  cd ~/kho/quan-ly-kho-local
  DATA_DIR=$HOME/kho/data PATH=/opt/homebrew/opt/node@22/bin:$PATH node scripts/auth-reset.mjs
  sudo launchctl kickstart -k system/vn.kho.server
  grep "Mã thiết lập" ~/kho/logs/server.out.log | tail -1
  ```
  Lệnh đầu xóa bảng `devices` và `invites` (mã mời chưa dùng) trong `auth.db`; tên cookie `qlk_dev_…` giữ nguyên. Lệnh hai khởi động lại để server in mã thiết lập mới (hoặc dùng mã cố định `QLK_SETUP_CODE` ≥ 12 ký tự nếu đã đặt, khi đó không in ra log).
- **Sau đó:** trên thiết bị muốn làm Chủ số 1, mở `https://192.168.2.46/auth/setup` bằng trình duyệt thường (Tauri: mở từ Start/khay, xem mục Tauri bên dưới), nhập mã, đặt tên. Rồi vào `/auth/devices` tạo mã mời cho thiết bị Chủ thứ 2 và các thiết bị thành viên.
- **Hệ quả:** MỌI thiết bị (cả thành viên) bị đăng xuất và phải nhập lại bằng mã mời; chỉ dùng khi không còn Chủ nào. Còn một thiết bị Chủ vào được thì KHÔNG reset: tạo mã mời ở `/auth/devices`.
- **Cửa sổ rủi ro:** từ lúc reset tới lúc có Chủ, ai vào được `/auth/setup` trong LAN và biết mã đều thành Chủ → chạy lệnh rồi thiết lập ngay, không để qua đêm.
- **Cảnh báo:** KHÔNG dán mã thiết lập hay mã mời vào chat/báo cáo/kênh; đọc mã trên màn hình hub rồi nhập thẳng vào thiết bị.
- Bản đầy đủ: `README-LOCAL.md` ("Mất thiết bị chủ / đổi máy: đặt lại"). Đề xuất chưa làm (cần Người duyệt quyết): công cụ chỉ tạo mã mời Chủ mà KHÔNG đăng xuất thành viên (giữ nguyên bảng `devices`).

## Tauri / PWA
- exe nằm ở `C:\Users\Yellows\AppData\Local\QuanLyKho\`; giao diện tải từ `https://192.168.2.46/?desktop=1` (hub lùi bản thì giao diện lùi theo). Dữ liệu WebView2 (cookie thiết bị) ở `%LOCALAPPDATA%\local.quanlykho.desktop\EBWebView`; identifier không đổi.
- Tauri 0.4.0: cửa sổ kéo giãn được, tối thiểu 900x600, mở lần đầu 1280x720, nhớ cỡ/vị trí (window-state).
- **Thoát Tauri: chỉ bằng khay hệ thống → "Thoát" (nút X chỉ ẩn xuống khay). KHÔNG `taskkill`/`Stop-Process`; cài đè NSIS thì thoát bằng khay trước.** Cài đè đúng bản đã thử 01/12: vẫn giữ phiên.
- **Không cài/chạy/mở Tauri từ phiên Claude** (gói MSIX `Claude_pzs8sxrjxfjjc` ảo hóa `%LOCALAPPDATA%` → kho EBWebView ảo ở `...\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Local\local.quanlykho.desktop`, cookie lệch kho thật → hub trả `ly-do=revoked`; sự cố BZ/BZ2 01/12/2026). Worker chỉ build/ký/tạo bộ cài; người dùng cài và mở từ Start/khay (app tự bật sau NSIS → thoát qua khay rồi mở lại từ Start). Kiểm Tauri qua Edge/Chromium hoặc kho thử riêng. "Mất phiên Tauri" → trước hết so `--user-data-dir` của msedgewebview2 (`Get-CimInstance`) với kho đang đọc; kho thật đọc qua `\\localhost\C$\Users\...` (đang chạy thì bị khóa).
- File tạm/báo cáo/ảnh đo: `G:\quan-ly-kho-tam\YYYY-MM-DD\` (thư mục con theo ngày, không đổ phẳng ở gốc), không để trong repo.
- PWA Edge phải cài từ `https://192.168.2.46`.
- **Đổi icon (`node tools/xuat-icon.mjs`) → đổi `?v=`** ở `pwa.js` (4 icon manifest) và `src/index.html` (`apple-touch-icon`, `favicon`) thành phiên bản của bản đó (sửa tay, không tự lấy từ package.json). iPhone lấy icon màn hình chính từ `apple-touch-icon`; đang là `?v=2.41.15` (icon đổi ở 2.41.10).
- Nút HD/FHD (`div.szpick`) chỉ hiện khi có `__TAURI__`; từ 2.41.10 không khóa lại cửa sổ sau khi đặt cỡ.
- `4feffae` là commit của repo quan-ly-kho-mac (app SwiftUI, chỉ trên Mac); không liên quan quan-ly-kho-local, không cần hợp nhất.
- Đơn ghi qua X-Force (ghi đè khi xung đột/khôi phục) không được đánh dấu chưa đọc — chấp nhận.
