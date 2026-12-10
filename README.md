# Quản Lý Kho — bản chạy local

App quản lý kho dược liệu cá nhân (1 người dùng): nhập hàng, bán lẻ, đơn thuốc chén,
tồn kho, thống kê doanh thu 12 tháng. Chạy **hoàn toàn trong mạng nội bộ**, dữ liệu là
**file SQLite trên ổ cứng** — không phụ thuộc cloud. Phiên bản mã: **2.41.28** (bản hub đang chạy: xem dòng "Triển khai" mới nhất trong `kho-kenh/kenh.md`); lịch sử ở `CHANGELOG.md`.

Hub thật chạy trên **Mac mini 192.168.2.46**, **không Docker**; Windows chỉ để phát triển. Vận hành, mạng, bản lùi: `README-LOCAL.md`.

## Phạm vi

- Mã nguồn phát triển ở `G:\quan-ly-kho-local` (Windows). Remote `origin-local` trỏ
  https://github.com/3chai65/quan-ly-kho-local , nhánh `main`; trên Mac remote tên `origin`.
  Mac chỉ nhận mã đã gắn thẻ `vX.Y.Z` và test xanh.
- Repo `quan-ly-kho` (Cloudflare Worker + D1) giữ nguyên, không sửa, không push.
- Một người dùng, nhiều thiết bị đã duyệt cùng dùng một kho: iPhone (PWA), PC/Mac qua
  trình duyệt, app desktop Tauri. Đồng bộ theo snapshot: bản gửi cũ bị máy chủ từ chối
  (409/428), không ghi đè âm thầm. Tab đang ẩn không tự tải (`document.hidden`).
- Giao diện có hai chế độ trong cùng client `src/index.html` + `src/style.css` + `src/app.js`: điện thoại, và desktop
  (`html.desktop`, bật trong app Tauri: thanh bên dọc, khung 1280x720 phóng đều,
  viền mảnh trong suốt). Phần dành riêng cho desktop không đổi giao diện điện thoại.

## Tinh thần dự án (đặt từ đầu)

- **PageSpeed/Lighthouse cao nhất có thể**: ít request nhất có thể. SEO cố ý để thấp vì app riêng tư gửi `noindex`.
- **Gọn nhẹ và đơn giản**: ít file nhất; không framework, không build step.
- **Tiền bạc và tồn kho phải chuẩn xác**: mọi thay đổi dữ liệu đi qua luồng của chính
  app, backup tự động.
- **CSS/JS/HTML ngữ nghĩa**: nhãn/aria đúng chuẩn để A11y tốt.

## Kiến trúc

```
Mac mini 192.168.2.46 (máy chủ)                 iPhone / PC / app Tauri (cùng WiFi)
┌───────────────────────────────┐
│ Caddy (brew services, root)   │  ◄── https://192.168.2.46
│  HTTPS :443, tls internal     │
│  ↓ reverse_proxy 127.0.0.1:8787
│ Node 22 + Express + SQLite    │
│  LaunchDaemon vn.kho.server   │
│  ↓ đọc/ghi                    │
│ ~/kho/data/app.db, auth.db    │
│ ~/kho/data/backups/ (tự động) │
└───────────────────────────────┘
```

- **Server**: Node 22 + Express + better-sqlite3 (`server.js`), nghe `127.0.0.1:8787` (biến `HOST`; Docker đặt `0.0.0.0`), chạy
  bằng LaunchDaemon `vn.kho.server` (tự chạy lại, ghi log `~/kho/logs/`).
- **Caddy (HTTPS)**: reverse proxy cổng 443, chứng chỉ `tls internal`; cấu hình chạy thật
  là `~/kho/Caddyfile.mac` (ngoài repo). Nội dung và cách nạp: `docs/deploy.md` mục "Caddy của hub".
- **Client**: HTML `src/index.html`, CSS `src/style.css`, JS `src/app.js`; `src/page.js` ghép lại lúc khởi động, nhúng inline khi trả trang.
- **Dữ liệu**: `~/kho/data/app.db` (kho) và `auth.db` (thiết bị), ngoài repo.
- **Truy cập**: mọi thiết bị vào `https://192.168.2.46`; trên Mac có thêm `https://localhost`.
- **Sao lưu**: `~/kho/sao-luu.sh` (LaunchAgent `vn.kho.saoluu`, 19:00 hằng ngày) chép
  `backups`, `auth.db`, `caddy-data`, `luu-tru` sang Google Drive `Kho-sao-luu`.

## Chế độ HTTPS

- Thiết bị phải có CA nội bộ của Caddy (`caddy-root.crt`); cách cài ở `README-LOCAL.md`.
  Mac dùng lại CA cũ lưu ở `~/kho/caddy-data/caddy` (có trong bản sao lưu): **mất thư mục
  này là phải cài lại CA trên mọi thiết bị**.
- Cổng 80 đóng; chỉ cổng 443 ra LAN; `default_sni` giữ cert khớp khi vào bằng IP.
- Tường lửa macOS bật: Caddy được phép, `node` bị chặn từ ngoài (chỉ Caddy gọi qua loopback).
- IP máy chủ phải cố định (DHCP Binding trên router). Đổi IP = cert không khớp, phải cài lại.
- Chỉ dùng trong LAN, không mở ra Internet.

## Chạy

Server chạy sẵn bằng LaunchDaemon, tự lên lại sau khi Mac khởi động; không cần chạy tay.

```bash
curl -s http://127.0.0.1:8787/healthz            # -> ok
curl -k https://192.168.2.46/healthz             # -> ok (qua Caddy)
sudo launchctl kickstart -k system/vn.kho.server # khởi động lại server
```

- Dùng **Node 22** (`/opt/homebrew/opt/node@22/bin`); Node 24+/26 không build được
  better-sqlite3. Cài phụ thuộc: `PATH=/opt/homebrew/opt/node@22/bin:$PATH npm ci --omit=dev`.
- Chạy thử ngoài dịch vụ: `DATA_DIR=<thư mục tạm> npm start` (đừng trỏ vào `~/kho/data`).
- Máy Mac cần: không ngủ (`pmset sleep 0`), tự khởi động lại khi mất điện (`autorestart 1`),
  Google Drive mở khi đăng nhập để sao lưu 19:00 chạy được.

**Triển khai bản mới và đường lui:** `docs/deploy.md`.

## Chạy test

```bash
npm run kiem    # đủ 6 bộ (Node 22)
```

Test server/auth dùng `DATA_DIR` tạm, không chạm dữ liệu thật; CI chạy chúng trong Docker.
Chỉ chạy test trên Windows/CI, **không** chạy trên Mac hub.

Kiểm đồng bộ và WebKit: xem [`docs/kiem-thu.md`](docs/kiem-thu.md).
- Giả lập đồng bộ (mã thật, nhiều máy ảo, mất/đảo/rớt phản hồi): `npm run sim -- --ext --n 5000` (`tests/sim/`).
- Kiểm bố cục + RAM trên WebKit thật (chỉ macOS, Playwright): `tools/kiem-webkit/`.
- Quy tắc sửa mã đồng bộ (ca hồi quy, phá thử, Auditor): cùng file.

## Tài liệu

- Reviewer: [`docs/review.md`](docs/review.md) (soi gì, việc đã quyết không làm, mẫu báo cáo).
- Kiểm thử đồng bộ/WebKit: [`docs/kiem-thu.md`](docs/kiem-thu.md).
- Triển khai, đường lui, vận hành Mac: [`docs/deploy.md`](docs/deploy.md); bàn giao/trạng thái: [`docs/handover.md`](docs/handover.md).
- Việc của reviewer khi được bảo soi repo: [`docs/viec-reviewer.md`](docs/viec-reviewer.md).
- Chốt sổ năm: [`docs/chot-so.md`](docs/chot-so.md); gộp xung đột đồng bộ: [`docs/gop-xung-dot.md`](docs/gop-xung-dot.md).

## Logic cốt lõi — KHÔNG được phá vỡ khi sửa

1. **Tồn kho** (`products.stock_kg`, đơn vị kg, kiểu REAL): `NHAP` cộng, `BAN` trừ;
   bán/xuất phải kiểm tra đủ hàng trước (sai số cho phép `1e-9`). App có màn
   **đối soát tồn kho**: so `stock_kg` với tổng từ `transactions`, cho phép sửa về `calc`.
2. **Tiền lưu bằng đồng nguyên**, người dùng vẫn gõ và đọc theo **nghìn đồng**.
   Cột SQLite `price_vnd`, `total_vnd`, `cost_vnd`, `cost_price_vnd`, `unit_price_vnd`
   là đồng. `GET /api/state` kèm `moneyUnit: "dong"`.
   - Ô nhập nhận nghìn (`kInput` đổ ra ô, `kToDong` đổi lúc lưu: gõ `135` thành `135000`).
   - `fmtMoney` hiện nghìn, tối đa 3 số lẻ: `400` đồng → `0,4`, `13500` → `13,5`, `135000` → `135`.
   - `money()` làm tròn tới đồng gần nhất, cả client lẫn `validateState` trên server.
   - Vốn một vị đơn thuốc = làm tròn `kg × giá nhập` tới đồng. Lãi chia đều, dòng cuối
     nhận số dư. Giá một thang và tổng các dòng có thể lệch vài đồng.
   - JSON hoặc localStorage **không** có `moneyUnit: "dong"` là bản nghìn cũ: client TỪ CHỐI
     (không nhân 1000, không áp, không PUT) với câu "Dữ liệu kiểu cũ (tiền theo nghìn), không
     dùng được với bản này." (2.39.3).
   - Server: `app.db` có dữ liệu mà `app_meta.money_unit` khác `dong` thì không khởi động; DB trống
     được ghi nhãn `dong`.
3. **Số kg**: dùng `dec()` để khử sai số dấu phẩy động nhị phân; hiển thị 1 kg = 10 lạng = 1000 g.
4. **Đồng bộ**: `PUT /api/state` ghi snapshot toàn bộ trong 1 transaction SQLite.
   Client gửi `X-Base-Updated: <updatedAt>`; server so với `app_meta.source_updated_at`,
   nếu bản trên server mới hơn → **409 conflict**: từ 2.40.7 client tự gộp ba bên (bản gốc/hub/máy, `docs/gop-xung-dot.md`)
   rồi gửi lại; chỉ hỏi khi hai máy sửa khác nhau cùng một dòng. `X-Force: 1` (ghi đè) chỉ dùng khi khôi phục từ file. Header `X-Base-Updated` thiếu (và không có `X-Force: 1`) → **428**; không hợp lệ → **400**. Server kiểm tra snapshot trước khi ghi (tồn/tiền không âm, ngày
   `YYYY-MM-DD`, đủ 3 bảng, không trùng khoá) và trả **400** kèm chi tiết; JSON hỏng cũng
   trả **400**. Server **cảnh báo** (không chặn) khi giao dịch/dòng đơn trỏ tới `productId`
   không tồn tại.
   - Huy hiệu “Chưa đồng bộ” hiện khi lưu lỗi, bộ nhớ trình duyệt đầy, hoặc bản nháp bẩn từ 4 giây. Lưu thành công nhanh thì không nháy.
   - **400** và **428** không gửi lại. Nút “Bỏ thay đổi chưa gửi, lấy bản máy chủ” hỏi xác nhận, tải `kho-nhap-bi-tu-choi-….json` trước, rồi lấy bản máy chủ. Tải thất bại thì giữ dữ liệu trên máy.
   - Mất mạng và **5xx** thử lại sau 4 giây, rồi 8, 16, tối đa 60. `PUT` thành công đưa bước chờ về 4 giây.
   - **409**: tự gộp rồi gửi lại (tối đa 3 lần liên tiếp, sau đó chờ nhịp sau); 409 "sổ đã chốt" không gộp, báo lỗi và giữ thay đổi.
5. **Xác thực thiết bị** (từ 2.8.0): chỉ thiết bị đã được duyệt mới vào kho; xem mục “Xác thực thiết bị” trong `README-LOCAL.md`.

## Backup & khôi phục

Sao lưu tự động, khôi phục `app.db`, mất thiết bị chủ: `README-LOCAL.md`.

## Quy ước làm việc

- `data/` là source of truth; mọi thay đổi đọc/ghi qua `/api/state`.
- Danh sách tồn kho mặc định sắp xếp theo **bán chạy nhất** (tổng kg đã bán, `BAN`).
  Cột: **Tên – Đã bán – Tồn kho – Giá nhập**.
- Sửa logic tiền/tồn kho = vùng nhạy cảm nhất — **chạy test trước khi commit**.
- Mỗi thay đổi đáng kể → ghi vào `CHANGELOG.md`.
- **Không** đưa thông tin cá nhân hay secret vào repo.
