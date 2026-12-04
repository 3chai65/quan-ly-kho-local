# Triển khai & vận hành (Mac, không Docker)

## Điều kiện
Chỉ triển khai khi có cả "duyệt triển khai" của Người duyệt lẫn "bật" của người dùng. Test chạy trên Windows/CI trước; Mac chỉ nhận mã đã xanh và đã gắn thẻ.

## Quy tắc dòng kênh triển khai
Trước khi ghi dòng, đọc kênh lấy dòng triển khai gần nhất Mac đã đánh [x] (bản hub đang chạy) làm `v<cũ>`; không ghi khoảng rộng "phòng hờ". Dòng liệt kê ĐỦ mọi hash trong `v<cũ>..v<mới>` (`git log --oneline`), không chỉ mốc cuối. Thêm commit sau khi đã ghi dòng thì sửa lại CHÍNH dòng đó, không thêm dòng "cập nhật mốc" riêng.

Mẫu dòng: `Triển khai v<mới> = <hash>; khoảng v<hub>..v<mới> = <n> commit: <hash…>; ĐIỀU KIỆN: thẻ v<mới> đã có trên origin (người dùng chỉ gắn sau CI xanh); chờ "bật".` Không ghi "chờ CI" kiểu khiến Mac phải hỏi lại.

## Các bước
- Windows: dùng Node 22 (nvm use 22); nếu better-sqlite3 lỗi thì xóa node_modules + npm ci (không dùng npm rebuild). Trước mỗi commit chạy đủ `npm run lint`, `npm run lint:client`, `npm run test:client`, `npm test`, `npm run test:auth`, `npm run test:sim`.
- Windows: Người làm được tự commit + push thẳng `main` (`git push origin-local main`) khi test trên Windows xanh; không force-push. Đẩy thẻ và deploy chờ Người duyệt đồng ý; thẻ chỉ người dùng gắn: `git tag vX.Y.Z <hash>`, `git push origin-local vX.Y.Z`.
- Mac (Người làm chạy, người dùng nhập `sudo`), trong `~/kho/quan-ly-kho-local`:
  1. `git rev-parse --short HEAD > ~/kho/truoc-khi-bat.txt` (đường lui);
  2. `~/kho/sao-luu.sh` (phải ra "xong", không CẢNH BÁO);
  3. `git fetch origin --tags`; kiểm thông điệp thẻ, `git rev-list --count <thẻ cũ>..<thẻ mới>` và `git log --oneline <thẻ cũ>..<thẻ mới>` phải khớp danh sách commit đã duyệt, khác thì dừng lại hỏi; rồi `git checkout --detach vX.Y.Z`;
  4. `PATH=/opt/homebrew/opt/node@22/bin:$PATH npm ci --omit=dev`;
  5. `sudo launchctl kickstart -k system/vn.kho.server` (gặp `Input/output error` thì chờ vài giây rồi thử lại);
  6. kiểm: `healthz` ok ở `127.0.0.1:8787` và `https://192.168.2.46`; từ máy Windows `curl http://192.168.2.46:8787/healthz` PHẢI thất bại (server chỉ nghe 127.0.0.1 từ 2.38.36; LaunchDaemon và `~/kho/Caddyfile.mac` không được đặt `HOST` khác, Caddy proxy tới `127.0.0.1:8787`/`localhost:8787`) còn `https://192.168.2.46/healthz` phải ok; `package.json` đúng version; `pragma integrity_check` ok; số sản phẩm không đổi; `/` chưa đăng nhập trả 401; `~/kho/logs/server.err.log` không có lỗi mới.
- Sau đó Giám sát (Haiku) kiểm lại. Báo cáo của Người làm ≤10 dòng, kèm hash trước/sau và "đã tự kiểm 3 câu". Cập nhật mục "Hiện tại" trong `docs/handover.md`.

## Đường lui
- Mã: `git checkout --detach $(cat ~/kho/truoc-khi-bat.txt)`, `npm ci --omit=dev`, `kickstart`.
- `app.db` hỏng: `sudo launchctl bootout system/vn.kho.server`; cất `app.db` CÙNG `app.db-wal`, `app.db-shm` sang tên `.hong-<giờ>` (xem README-LOCAL), rồi chép bản mới nhất trong `~/kho/data/backups/` thành `app.db` (xóa `-wal`/`-shm`); `sudo launchctl bootstrap system /Library/LaunchDaemons/vn.kho.server.plist`.
- Khôi phục đầy đủ: xem `README-LOCAL.md` mục "Khôi phục từ bản sao lưu"; nên diễn tập trên thư mục thử, dùng cổng khác cổng thật.

## Tauri (Windows) và đường lui giao diện
- Cài đè Tauri: thoát app bằng khay "Thoát" (không taskkill), chạy `QuanLyKho_<bản>_x64-setup.exe /S` (bản mới nhất ở `G:\quan-ly-kho-tam\`; dựng từ repo quan-ly-kho-tauri, đầu ra `G:\quan-ly-kho-tam\tauri-target\release\bundle\nsis\`), mở lại; identifier `local.quanlykho.desktop` không đổi nên phiên giữ nguyên.
- App Swift (repo quan-ly-kho-mac) là app chính trên Mac; PWA Safari (Kho.app) là phụ, dùng được khi app Swift hỏng. Tauri là bản Windows.
- File phát sinh khi triển khai/đo: Windows `G:\quan-ly-kho-tam\`, Mac `~/kho-tam/`.

## Mac
`pmset sleep 0`, `autorestart 1`, FileVault tắt (để hub tự lên lại sau mất điện), tường lửa bật (Caddy được phép). Node Homebrew mặc định (26) bị hỏng → luôn dùng node@22.

## Sao lưu
- Server: `data/backups/backup-<ngày>.db` (giữ 30 bản) + `truoc-ghi-de` (giữ 10 bản) + `truoc-chot-<mốc>` (mỗi lần chốt sổ, giữ vĩnh viễn).
- `~/kho/sao-luu.sh` (LaunchAgent `vn.kho.saoluu`, 19:00) chép `backups`, `auth.db` (`sqlite3 .backup`), `caddy-data`, `luu-tru` sang Drive `Kho-sao-luu`, không dùng `--delete`. Cần Google Drive đang mở. Script bỏ qua `certificates/`, `last_clean.json`, `intermediate.*` (Caddy tự sinh lại); `root.*` vẫn được chép. Bản cũ: `~/kho/sao-luu.sh.bak-19-11`, `.bak-21-11`.
- Hỏng thì không có thông báo: đọc dòng cuối `~/kho/logs/sao-luu.log`. Báo `Operation not permitted` → cấp Full Disk Access cho `/bin/zsh` và `/usr/bin/rsync`.
- Tài khoản Drive này chỉ dùng cho sao lưu kho; rà lại dung lượng khi vượt ~1 GB. Mất `caddy-data` nghĩa là phải cài lại chứng chỉ trên mọi thiết bị.

## Mất thiết bị chủ
`scripts/auth-reset.mjs` (xóa `devices` + `invites`, không đụng `app.db`), rồi người dùng tự đọc mã trong log và nhập tại `/auth/setup`.

## Dung lượng dữ liệu (2.39.0)
- Server nhận body gzip (`Content-Encoding: gzip`) và thường; trần 32 MB tính sau giải nén. Client lưu db bằng IndexedDB (rớt về localStorage nếu lỗi).
- Caddy (ngoài repo): thêm `encode gzip` vào khối site trong `~/kho/Caddyfile.mac`, kiểm `caddy validate --config ~/kho/Caddyfile.mac`, nạp lại `caddy reload`. Quay lui: bỏ dòng đó rồi reload.
- Quay lui về bản < 2.39: trước khi lùi, mọi máy phải đã đồng bộ hết (không còn bản nháp chưa gửi); bản cũ chỉ đọc localStorage nên bản nháp trong IndexedDB sẽ không thấy.

## Caddy của hub
- Cấu hình chạy thật: `/opt/homebrew/etc/Caddyfile` (bản gốc `~/kho/Caddyfile.mac`; sửa ở bản gốc rồi chép đè). Caddy cài bằng Homebrew, chạy dưới LaunchDaemon `sh.brew.caddy.plist`; khởi động lại: `sudo brew services restart caddy`.
- Kiểm trước khi nạp: `caddy validate --config ~/kho/Caddyfile.mac`; nạp lại không ngắt: `caddy reload`. CA nội bộ ở `~/kho/caddy-data/caddy` (mất là phải cài lại chứng chỉ mọi thiết bị).
- Repo KHÔNG còn `Caddyfile`/`docker-compose.yml` (bản Docker cũ: thiếu storage file_system, reverse_proxy kiểu container; bỏ ở 2.41.20). Hub thật chỉ dùng `~/kho/Caddyfile.mac`.
- Nội dung `~/kho/Caddyfile.mac` (không có khóa/bí mật); bản tham chiếu từ hub ngày 02/12/2026; thay đổi trên hub thì cập nhật chỗ này:

```caddyfile
{
	storage file_system {
		root /Users/thangnt/kho/caddy-data/caddy
	}
	auto_https disable_redirects
	default_sni 192.168.2.46
}

https://192.168.2.46, https://localhost {
	tls internal
	reverse_proxy 127.0.0.1:8787
	encode zstd gzip
}
```
