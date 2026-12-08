# Quản Lý Kho — bản local (Node 22 + Express + better-sqlite3, hub trên Mac mini)
Quy ước tiền/tồn: `README.md` (mục Phạm vi, Logic cốt lõi). Vận hành: `README-LOCAL.md`. Lịch sử: `CHANGELOG.md`.
Lỗi reviewer đã xử lý: `BAO-CAO-REVIEW.md` — tra trước khi báo/sửa lỗi tương tự.
**Luật worker (cách làm, báo cáo, tự làm / hỏi trước / không bao giờ, thư mục): `docs/luat-worker.md`.** File này chỉ ghi điều riêng của repo.

## Đọc thêm khi cần
- Triển khai, đường lui, vận hành Mac, sao lưu, khôi phục → BẮT BUỘC đọc `docs/deploy.md` và `README-LOCAL.md` (sao lưu, khôi phục, thiết bị chủ) trước.
- Đầu mỗi task mới, việc giao diện, Tauri/PWA → đọc `docs/handover.md`.
- Trạng thái máy bên kia: đọc kênh theo đường dẫn trong ~/.claude/CLAUDE.md của máy này.
- Reviewer (soi repo, mẫu báo cáo, các việc đã quyết không làm) → `docs/review.md`.

## Môi trường
- Hub: Mac mini M1 `192.168.2.46` (nối dây), LaunchDaemon `vn.kho.server` (8787) + Caddy (443), không Docker. Mã `~/kho/quan-ly-kho-local` (detached ở thẻ `vX.Y.Z`), dữ liệu `~/kho/data`, log `~/kho/logs/`. Node trên Mac: `PATH=/opt/homebrew/opt/node@22/bin:$PATH`.
- Windows (Wi-Fi `192.168.2.41`, dây `192.168.1.4` chỉ ra internet) chỉ để phát triển: `G:\quan-ly-kho-local`, Tauri `G:\quan-ly-kho-tauri`. Push `origin-local` (Windows) / `origin` (Mac), nhánh `main`; repo Worker `quan-ly-kho` không push. Người dùng chủ yếu: iPhone PWA, app Swift (Mac), app Tauri (Windows).

## Kiến trúc
- `server.js`, `auth.js`, `pwa.js`; client `src/index.html` + `src/style.css` + `src/app.js` (`src/page.js` chỉ ghép). File lớn: không đọc cả file. Tiền lưu đồng nguyên, ô nhập là nghìn đồng (`kToDong`/`kInput`).
- Chuẩn giao diện desktop = `html.desktop` trên web: đổi giao diện làm trên web trước, Swift (app chính trên Mac, repo 3chai65/quan-ly-kho-mac) và Tauri (Windows) phải khớp web; PWA Safari là phụ.

## Test
Trên máy Windows (Node 22 qua nvm), trước mỗi commit và push chạy `npm run kiem`; CI xanh mới coi là xong. Repo Mac thêm `swift test`. Lỗi better-sqlite3 → xóa node_modules + `npm ci` (không `npm rebuild`). Không chạy trên hub. Sau mỗi lần push, kiểm tab Actions.
Commit: `<version>: <tóm tắt không dấu>` cho bản có version; `docs: …` cho tài liệu; không amend commit đã push.

## Vùng nhạy cảm — sửa xong phải chạy test + phá thử (mutation) chứng minh test bắt được lỗi
`sanitize`, `validateState`, `allocateRemedyProfitEvenly`, `pushState`/`pullState`, `checkLimits`, `auth.js`.

## Vai trò
- Giám sát = Haiku (`.claude/agents/giam-sat.md`, chỉ đọc): chạy test, tóm tắt log, kiểm sau triển khai.
- Người làm = Sonnet (`.claude/agents/worker.md`): sửa mã/test; chỉ báo cáo cho Người duyệt, báo cáo và trả lời chat theo `docs/luat-worker.md` §2 (đường dẫn thêm trong ~/.claude/CLAUDE.md của từng máy), chỉ patch ngắn.
- Người duyệt = phiên chính (Sonnet): lập kế hoạch, giao việc, duyệt; không tự viết mã; chỉ đọc phần được dán.
- Opus = `.claude/agents/auditor.md` (chỉ đọc), khi chạm tiền/tồn/đồng bộ/xác thực, khi Sonnet không chắc, hoặc khi lỗi lặp lại. Một lượt trước "duyệt triển khai", báo cáo ≤10 dòng.

## Không được
- KHÔNG dừng Tauri bằng taskkill/Stop-Process (mất phiên/cookie). Nút X chỉ ẩn xuống khay; thoát thật = khay "Thoát" rồi chờ tự thoát; cài đè NSIS thì thoát trước.
- KHÔNG cài, chạy, mở Tauri từ phiên Claude (gói MSIX ảo hóa `%LOCALAPPDATA%` → lệch cookie, hub trả revoked). Worker chỉ build, ký, tạo bộ cài; kiểm qua Edge/Chromium hoặc kho thử riêng. Cách xử lý "mất phiên Tauri": `docs/handover.md` mục Tauri.
- Đụng `~/kho/data`, `~/kho/Caddyfile.mac`, `~/kho/caddy-data`; `git clean -fdx`; chạy `auth-reset` khi không được yêu cầu.
- Bật Docker kho trên Windows (bản lùi đóng băng từ 16/11/2026) cùng lúc với Mac.
- Commit khi test chưa xanh; mở hai phiên ghi song song; đổi tiền/tồn mà không nêu rủi ro trước.
- Báo giao diện "đã sửa/thẳng hàng" khi chưa có số đo trên trình duyệt hoặc lập luận từ mã.
- Viết test phụ thuộc lịch sử git (CI clone nông).
- Tin test tĩnh cho CSP/manifest/SW hay bàn phím iOS: phải thử trên trình duyệt/iPhone thật (`?kbdebug=1`).
- Dán mã thiết lập thiết bị (nằm trong `server.out.log`) vào chat hay báo cáo.

## Thư mục tạm
File không phải mã/tài liệu của app ghi ngoài repo, theo `docs/luat-worker.md` §6. Không xóa/sửa file tạm không phải của mình.

## Hạn mức
Mỗi task một chat/worker mới; dán đúng hàm/diff, yêu cầu 3–5 dòng; để Haiku tóm log trước; gộp các sửa nhỏ; không chạy lặp bộ test dài. Sau mỗi đợt giao diện lớn: dọn code chết (chỉ xóa khi 0 tham chiếu tĩnh lẫn động, rồi đo lại).
